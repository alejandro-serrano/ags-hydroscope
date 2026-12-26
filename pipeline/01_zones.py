"""Step 1: build the zones shown on the map.

It writes municipalities.geojson, industrial_zones.geojson, dams.geojson and sources.json.
The raw downloads are saved in data/inputs/. To download them again, delete those files.

Run it with: python pipeline/01_zones.py   (about 2 minutes)
"""
import ee
import geopandas as gpd
import pandas as pd
import requests
from shapely import coverage_simplify
from shapely.geometry import LineString
from shapely.ops import polygonize, unary_union

import common

INEGI_URL = "https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgem/01"
OSM_URL = "https://overpass-api.de/api/interpreter"
OSM_QUERY = """
[out:json][timeout:60];
area["ISO3166-2"="MX-AGU"][admin_level=4]->.state;
(way["landuse"="industrial"](area.state);
 relation["landuse"="industrial"](area.state););
out geom;
"""
MIN_DAM_HA = 20


def download_inputs():
    """Download the INEGI and OpenStreetMap files, only if they are not saved yet."""
    inegi_file = common.INPUTS_DIR / "inegi_municipalities.json"
    if not inegi_file.exists():
        response = requests.get(INEGI_URL, timeout=60)
        response.raise_for_status()
        common.write_json(inegi_file, {"accessed": common.today(), **response.json()})

    osm_file = common.INPUTS_DIR / "osm_industrial.json"
    if not osm_file.exists():
        # This public server is often busy. If it fails, wait a minute and run the script again.
        headers = {"User-Agent": "geo-pipeline/1.0"}
        response = requests.post(OSM_URL, data={"data": OSM_QUERY}, headers=headers, timeout=90)
        response.raise_for_status()
        common.write_json(osm_file, {"accessed": common.today(), **response.json()})


def add_mun_code(table, municipalities):
    """Add the code of the municipality that contains the center of each polygon."""
    centers = table.to_crs(common.METERS_CRS).centroid
    municipalities = municipalities.to_crs(common.METERS_CRS)
    table["mun_code"] = None
    for _, municipality in municipalities.iterrows():
        is_inside = centers.within(municipality.geometry)
        table.loc[is_inside, "mun_code"] = municipality["mun_code"]
    return table


def osm_polygon(element):
    """Build the polygon of one OpenStreetMap element.

    A "way" is a single outline. A "relation" is an outline split into several lines.
    """
    if element["type"] == "way":
        outlines = [element["geometry"]]
    else:
        outlines = [m["geometry"] for m in element["members"] if m["role"] == "outer"]

    lines = []
    for outline in outlines:
        lines.append(LineString([(point["lon"], point["lat"]) for point in outline]))
    return unary_union(list(polygonize(unary_union(lines))))


def build_industrial_zones(municipalities):
    """Return the OpenStreetMap industrial zones of the state."""
    osm = common.read_json(common.INPUTS_DIR / "osm_industrial.json")
    rows = []
    for element in osm["elements"]:
        rows.append({
            "id": f"{element['type']}/{element['id']}",
            "name": element["tags"].get("name"),
            "geometry": osm_polygon(element),
        })
    zones = gpd.GeoDataFrame(rows, crs="EPSG:4326")
    zones = add_mun_code(zones, municipalities)
    return zones.dropna(subset=["mun_code"])  # drop zones centered outside the state


def build_dams(municipalities):
    """Return the outline of every water body larger than 20 ha.

    A pixel belongs to a dam if it was water in at least one dry season.
    """
    zones = common.to_earth_engine(municipalities, "mun_code")

    # Add up the dry seasons: each pixel gets the number of years it was water.
    years_with_water = ee.Image(0)
    for year in common.YEARS:
        is_water = common.dry_season_class(zones, year).eq(common.WATER)
        years_with_water = years_with_water.add(is_water.unmask(0))

    # Keep the pixels inside the state with water in some year, and turn them into polygons.
    water = years_with_water.gt(0).selfMask().clipToCollection(zones)
    polygons = water.reduceToVectors(
        geometry=zones.geometry().bounds(),
        scale=common.PIXEL_SIZE,
        crs=common.METERS_CRS,
        eightConnected=True,
        maxPixels=1e10,
        tileScale=2,
    )
    # "count" is the number of pixels of each polygon.
    large = polygons.filter(ee.Filter.gt("count", MIN_DAM_HA / common.PIXEL_HA))

    dams = gpd.GeoDataFrame.from_features(large.getInfo()["features"], crs="EPSG:4326")
    dams["max_ha"] = (dams["count"] * common.PIXEL_HA).round(2)
    dams = dams.sort_values("max_ha", ascending=False).reset_index(drop=True)
    dams["id"] = [f"dam_{number:02d}" for number in range(1, len(dams) + 1)]
    return add_mun_code(dams, municipalities)


def add_dam_names(dams):
    """Add the names written by hand in data/inputs/dam_names.csv.

    The first time, the file is created with empty names. It is never overwritten.
    """
    names_file = common.INPUTS_DIR / "dam_names.csv"
    if not names_file.exists():
        empty = pd.DataFrame({"id": dams["id"], "name": ""})
        empty.to_csv(names_file, index=False)
        print("Fill in the names in", names_file, "and run this script again.")

    names = pd.read_csv(names_file, dtype=str)
    if list(names["id"]) != list(dams["id"]):
        raise SystemExit("The list of dams changed. Review dam_names.csv before you continue.")
    dams["name"] = names["name"].where(names["name"].notna(), None)
    return dams


def write_geojson(table, file_name, columns):
    """Write a table of polygons as GeoJSON, with 6 decimals (about 10 cm)."""
    path = common.DATA_DIR / file_name
    path.parent.mkdir(parents=True, exist_ok=True)
    table = table[columns + ["geometry"]].to_crs("EPSG:4326")
    table.to_file(path, driver="GeoJSON", COORDINATE_PRECISION=6)
    print("Wrote", path, "with", len(table), "polygons")


def build_sources():
    """Return the data sources, with the license and attribution text of each provider."""
    inegi = common.read_json(common.INPUTS_DIR / "inegi_municipalities.json")
    osm = common.read_json(common.INPUTS_DIR / "osm_industrial.json")
    inegi_name = inegi["metadatos"]["Fuente_informacion_vectorial"]
    today = common.today()

    dynamic_world = {
        "name": "Dynamic World V1",
        "id_or_url": "GOOGLE/DYNAMICWORLD/V1",
        "accessed": today,
        "license": "CC-BY-4.0",
        "attribution": "This dataset is produced for the Dynamic World Project by Google in "
                       "partnership with National Geographic Society and the World Resources "
                       "Institute.",
    }
    sentinel = {
        "name": "Copernicus Sentinel-2",
        "id_or_url": "https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice",
        "accessed": today,
        "license": "Sentinel Data Legal Notice",
        "attribution": "Contains modified Copernicus Sentinel data [2015-present].",
    }
    chirps = {
        "name": "CHIRPS Daily",
        "id_or_url": "UCSB-CHG/CHIRPS/DAILY",
        "accessed": today,
        "license": "Public domain",
        "attribution": "Climate Hazards Center Infrared Precipitation with Stations (CHIRPS), "
                       "UCSB/CHG. Funk et al. (2015), doi:10.1038/sdata.2015.66",
    }
    municipalities = {
        "name": inegi_name,
        "id_or_url": INEGI_URL,
        "accessed": inegi["accessed"],
        "license": "Términos de Libre Uso de la Información del INEGI",
        "attribution": "Fuente: " + inegi_name,
    }
    openstreetmap = {
        "name": "OpenStreetMap",
        "id_or_url": "https://www.openstreetmap.org/copyright",
        "accessed": osm["accessed"],
        "license": "ODbL",
        "attribution": "© OpenStreetMap contributors",
    }
    return {
        "data_version": "0.1",
        "cutoff_date": today,
        "sources": [dynamic_world, sentinel, chirps, municipalities, openstreetmap],
    }


def main():
    """Build every file, one after another."""
    common.start_earth_engine()
    download_inputs()

    municipalities = common.load_municipalities()
    simple = municipalities.to_crs(common.METERS_CRS)
    # Simplify all borders together (50 m), so neighbors still fit without gaps.
    simple["geometry"] = coverage_simplify(simple["geometry"].values, 50)
    write_geojson(simple, "municipalities.geojson", ["mun_code", "name"])

    industrial_zones = build_industrial_zones(municipalities)
    write_geojson(industrial_zones, "industrial_zones.geojson", ["id", "name", "mun_code"])

    print("Looking for dams in Earth Engine, about 2 minutes...")
    dams = add_dam_names(build_dams(municipalities))
    write_geojson(dams, "dams.geojson", ["id", "name", "mun_code", "max_ha"])

    common.write_json(common.DATA_DIR / "sources.json", build_sources())


if __name__ == "__main__":
    main()
