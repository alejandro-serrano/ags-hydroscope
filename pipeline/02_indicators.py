"""Step 2: measure hectares of each land use, and rainfall, for one year.

Run one year:  python pipeline/02_indicators.py --year 2024
Quick test:    python pipeline/02_indicators.py --year 2024 --mun 001

The quick test only prints the numbers. The full run saves them in indicators.json.
"""
import argparse
import time

import ee
import geopandas as gpd

import common

HECTARE_SERIES = ["water_ha", "built_ha", "industrial_ha", "crops_ha", "urban_on_crops_ha"]
RAIN_PIXEL_SIZE = 5566  # meters, size of a CHIRPS pixel


def land_use_image(zones, year):
    """Return an image with one band per series. Each band is 1 where the pixel counts."""
    dry_season = common.dry_season_class(zones, year)
    this_year = common.annual_class(zones, year)

    water = dry_season.eq(common.WATER)
    built = this_year.eq(common.BUILT)
    crops = this_year.eq(common.CROPS)

    # Industry: built pixels inside the OpenStreetMap industrial zones.
    industrial_table = gpd.read_file(common.DATA_DIR / "industrial_zones.geojson")
    industrial_zones = common.to_earth_engine(industrial_table, "id")
    inside_industrial = ee.Image(0).paint(industrial_zones, 1)
    industrial = built.And(inside_industrial)

    # Urban on crops: crops in 2017, and built both this year and the year before.
    if year == 2017:
        urban_on_crops = ee.Image(0)
    else:
        was_crops = common.annual_class(zones, 2017).eq(common.CROPS)
        was_built = common.annual_class(zones, year - 1).eq(common.BUILT)
        urban_on_crops = was_crops.And(was_built).And(built)

    # The order must match HECTARE_SERIES.
    bands = [water, built, industrial, crops, urban_on_crops]
    return ee.Image.cat(bands).rename(HECTARE_SERIES)


def measure_hectares(image, zones, series):
    """Count the pixels equal to 1 inside each zone and convert them to hectares."""
    reducer = ee.Reducer.sum().unweighted()
    if len(series) == 1:
        reducer = reducer.setOutputs(series)  # with a single band, the name must be given
    result = image.reduceRegions(
        collection=zones,
        reducer=reducer,
        scale=common.PIXEL_SIZE,
        crs=common.METERS_CRS,
        tileScale=4,
    )
    rows = []
    for feature in result.getInfo()["features"]:
        row = feature["properties"]
        for name in series:
            row[name] = round(row[name] * common.PIXEL_HA, 2)
        rows.append(row)
    return rows


def measure_rain(zone, year):
    """Return the average rainfall (mm) from May of the previous year to April."""
    days = ee.ImageCollection("UCSB-CHG/CHIRPS/DAILY").select("precipitation")
    total = days.filterDate(f"{year - 1}-05-01", f"{year}-05-01").sum()
    average = total.reduceRegion(ee.Reducer.mean(), zone.geometry(), RAIN_PIXEL_SIZE)
    return round(average.getInfo()["precipitation"], 1)


def measure_municipality(municipalities, code, year):
    """Return the hectares and rainfall of one municipality."""
    table = municipalities[municipalities["mun_code"] == code]
    if table.empty:
        raise SystemExit(f"There is no municipality with code {code}.")
    zone = common.to_earth_engine(table, "mun_code")
    values = measure_hectares(land_use_image(zone, year), zone, HECTARE_SERIES)[0]
    del values["mun_code"]
    values["rain_mm"] = measure_rain(zone, year)
    return values


def measure_state(municipalities, municipality_values, year):
    """Return the state totals: the sum of the hectares, and its average rainfall."""
    values = {}
    for name in HECTARE_SERIES:
        total = sum(row[name] for row in municipality_values.values())
        values[name] = round(total, 2)
    zone = common.to_earth_engine(municipalities, "mun_code")
    values["rain_mm"] = measure_rain(zone, year)
    return values


def measure_dams(year):
    """Return the hectares of water of each dam."""
    dams = common.to_earth_engine(gpd.read_file(common.DATA_DIR / "dams.geojson"), "id")
    water = common.dry_season_class(dams, year).eq(common.WATER).rename("water_ha")
    values = {}
    for row in measure_hectares(water, dams, ["water_ha"]):
        values[row["id"]] = {"water_ha": row["water_ha"]}
    return values


def save_year(year, state, municipalities, dams):
    """Put the values of one year in indicators.json. Years not measured yet stay as null."""
    path = common.DATA_DIR / "indicators.json"
    if path.exists():
        data = common.read_json(path)
    else:
        data = {"years": common.YEARS, "state": {}, "municipalities": {}, "dams": {}}

    position = common.YEARS.index(year)

    def save_values(target, values):
        """Write each value in its series, at the position of the year."""
        for name, value in values.items():
            if name not in target:
                target[name] = [None] * len(common.YEARS)
            target[name][position] = value

    save_values(data["state"], state)
    for code, values in municipalities.items():
        save_values(data["municipalities"].setdefault(code, {}), values)
    for dam_id, values in dams.items():
        save_values(data["dams"].setdefault(dam_id, {}), values)
    common.write_json(path, data)


def main():
    """Read the options and measure one year."""
    parser = argparse.ArgumentParser(description="Measure the indicators of one year.")
    parser.add_argument("--year", type=int, required=True, choices=common.YEARS)
    parser.add_argument("--mun", help="only test one municipality, for example 001")
    options = parser.parse_args()

    common.start_earth_engine()
    start_time = time.time()
    municipalities = common.load_municipalities()

    if options.mun:
        print(measure_municipality(municipalities, options.mun, options.year))
    else:
        results = {}
        for code in municipalities["mun_code"]:
            results[code] = measure_municipality(municipalities, code, options.year)
            print(code, results[code])
        state = measure_state(municipalities, results, options.year)
        save_year(options.year, state, results, measure_dams(options.year))

    print("Finished in", round(time.time() - start_time), "seconds")


if __name__ == "__main__":
    main()
