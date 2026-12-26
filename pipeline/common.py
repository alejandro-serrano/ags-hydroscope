"""Settings and small helpers shared by the pipeline scripts."""
import json
import os
from datetime import date
from pathlib import Path

import ee
import geopandas as gpd
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

DATA_DIR = ROOT / os.environ.get("DATA_OUTPUT_DIR", "web/public/data")
INPUTS_DIR = ROOT / "data" / "inputs"

YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
METERS_CRS = "EPSG:32613"  # map projection in meters (UTM zone 13N)
PIXEL_SIZE = 10  # meters
PIXEL_HA = 0.01  # hectares in one 10 m x 10 m pixel

# Class numbers in Dynamic World
WATER = 0
CROPS = 4
BUILT = 6


def start_earth_engine():
    """Connect to Earth Engine with the project named in EE_PROJECT."""
    ee.Initialize(project=os.environ["EE_PROJECT"])


def today():
    """Return today's date as text, for example "2027-01-22"."""
    return date.today().isoformat()


def read_json(path):
    """Read a JSON file."""
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    """Write a JSON file, creating its folder if needed."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Wrote", path)


def load_municipalities():
    """Return the 11 municipalities with full detail, as downloaded from INEGI."""
    inegi = read_json(INPUTS_DIR / "inegi_municipalities.json")
    # EPSG:6365 is the coordinate system used by INEGI.
    table = gpd.GeoDataFrame.from_features(inegi["features"], crs="EPSG:6365")
    table = table.rename(columns={"cve_mun": "mun_code", "nomgeo": "name"})
    table = table[["mun_code", "name", "geometry"]]
    return table.sort_values("mun_code").reset_index(drop=True)


def to_earth_engine(table, id_column):
    """Convert a table of polygons to Earth Engine zones, keeping only the id."""
    zones = []
    for _, row in table.to_crs("EPSG:4326").iterrows():
        polygon = ee.Geometry(row.geometry.__geo_interface__, "EPSG:4326", False)
        zones.append(ee.Feature(polygon, {id_column: row[id_column]}))
    return ee.FeatureCollection(zones)


def most_common_class(zones, start, end):
    """Return an image with the most frequent land use class of each pixel.

    It uses every Dynamic World image from `start` up to the day before `end`.
    """
    images = ee.ImageCollection("GOOGLE/DYNAMICWORLD/V1").select("label")
    return images.filterBounds(zones.geometry().bounds()).filterDate(start, end).mode()


def dry_season_class(zones, year):
    """Return the most frequent class from March to May of one year."""
    return most_common_class(zones, f"{year}-03-01", f"{year}-06-01")


def annual_class(zones, year):
    """Return the most frequent class of one full year."""
    return most_common_class(zones, f"{year}-01-01", f"{year + 1}-01-01")
