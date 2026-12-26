"""Step 3: draw the map images of one year.

It writes landuse_<year>.png, water_<year>.png and bounds.json in the maps/ folder.
Outside the state, the images are transparent.

Run one year:  python pipeline/03_maps.py --year 2024
"""
import argparse
import io
import math

import ee
import geopandas as gpd
import requests
from PIL import Image

import common

PIXEL_METERS = 40  # size on the ground of one pixel of the image
TILE_SIZE = 500  # pixels; Earth Engine is much faster with small squares
WEB_MAP_CRS = "EPSG:3857"  # projection used by web maps, so the image fits without distortion

# Official Dynamic World colors, in class order from 0 (water) to 8 (snow and ice)
CLASS_COLORS = [
    "419bdf", "397d49", "88b053", "7a87c6", "e49635", "dfc35a", "c4281b", "a59b8f", "b39fe1",
]


def image_frame(municipalities):
    """Return the frame of the images: its corner, pixel size, width and height.

    The frame is the same for every year, because it only depends on the state limits.
    """
    west, south, east, north = municipalities.to_crs(WEB_MAP_CRS).total_bounds

    # Web maps stretch distances away from the equator. This corrects the pixel size.
    _, min_latitude, _, max_latitude = municipalities.to_crs("EPSG:4326").total_bounds
    latitude = (min_latitude + max_latitude) / 2
    pixel = PIXEL_METERS / math.cos(math.radians(latitude))

    return {
        "west": west,
        "north": north,
        "pixel": pixel,
        "width": math.ceil((east - west) / pixel),
        "height": math.ceil((north - south) / pixel),
    }


def image_bounds(frame):
    """Return the limits of the image in degrees, as the web map needs them."""
    east = frame["west"] + frame["width"] * frame["pixel"]
    south = frame["north"] - frame["height"] * frame["pixel"]
    corners = gpd.points_from_xy([frame["west"], east], [south, frame["north"]], crs=WEB_MAP_CRS)
    corners = corners.to_crs("EPSG:4326")
    return {
        "west": round(corners[0].x, 6),
        "south": round(corners[0].y, 6),
        "east": round(corners[1].x, 6),
        "north": round(corners[1].y, 6),
        "scale_m": PIXEL_METERS,
    }


def download_tile(start, end, zones, water_only, frame, left, top, width, height):
    """Draw one small square in Earth Engine and return it as an image."""
    west = frame["west"] + left * frame["pixel"]
    north = frame["north"] - top * frame["pixel"]
    east = west + width * frame["pixel"]
    south = north - height * frame["pixel"]
    square = ee.Geometry.Rectangle([west, south, east, north], WEB_MAP_CRS, False)

    # Only the satellite images that touch this square are used, which saves a lot of time.
    area = ee.FeatureCollection([ee.Feature(square.transform("EPSG:4326", 1))])
    classes = common.most_common_class(area, start, end).clipToCollection(zones)
    if water_only:
        classes = classes.updateMask(classes.eq(common.WATER))
    picture = classes.visualize(min=0, max=8, palette=CLASS_COLORS)

    url = picture.getThumbURL({
        "region": square,
        "dimensions": f"{width}x{height}",
        "crs": WEB_MAP_CRS,
        "format": "png",
    })
    response = requests.get(url, timeout=300)
    response.raise_for_status()
    return Image.open(io.BytesIO(response.content)).convert("RGBA")


def draw_map(start, end, zones, water_only, frame, path):
    """Download every square, paste them together and save the full image."""
    picture = Image.new("RGBA", (frame["width"], frame["height"]))  # starts transparent
    for top in range(0, frame["height"], TILE_SIZE):
        for left in range(0, frame["width"], TILE_SIZE):
            width = min(TILE_SIZE, frame["width"] - left)
            height = min(TILE_SIZE, frame["height"] - top)
            tile = download_tile(start, end, zones, water_only, frame, left, top, width, height)
            picture.paste(tile, (left, top))
        print(f"  {min(top + TILE_SIZE, frame['height'])} of {frame['height']} rows")

    path.parent.mkdir(parents=True, exist_ok=True)
    picture.save(path, optimize=True)
    print("Wrote", path, "-", round(path.stat().st_size / 1e6, 2), "MB")


def main():
    """Draw the two images of one year."""
    parser = argparse.ArgumentParser(description="Draw the map images of one year.")
    parser.add_argument("--year", type=int, required=True, choices=common.YEARS)
    year = parser.parse_args().year

    common.start_earth_engine()
    municipalities = common.load_municipalities()
    zones = common.to_earth_engine(municipalities, "mun_code")
    frame = image_frame(municipalities)
    folder = common.DATA_DIR / "maps"

    print("Land use, full year")
    draw_map(f"{year}-01-01", f"{year + 1}-01-01", zones, False, frame, folder / f"landuse_{year}.png")

    print("Water, March to May")
    draw_map(f"{year}-03-01", f"{year}-06-01", zones, True, frame, folder / f"water_{year}.png")

    common.write_json(folder / "bounds.json", image_bounds(frame))


if __name__ == "__main__":
    main()
