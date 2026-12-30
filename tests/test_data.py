"""Checks the data files of the site against docs/diccionario_datos.md."""

import json
from pathlib import Path

DATA = Path(__file__).parent.parent / "web" / "public" / "data"
YEARS = list(range(2017, 2027))
SERIES = {"water_ha", "built_ha", "industrial_ha", "crops_ha", "urban_on_crops_ha", "rain_mm"}


def load(name):
    """Read one JSON or GeoJSON file of the data folder."""
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def properties(name):
    """Return the properties of every feature of a GeoJSON file."""
    return [feature["properties"] for feature in load(name)["features"]]


INDICATORS = load("indicators.json")
MUN_CODES = [f"{number:03d}" for number in range(1, 12)]


def check_series(series):
    """A series has one value per year: null, or a number that is not negative."""
    assert len(series) == len(YEARS)
    assert all(value is None or value >= 0 for value in series)


def test_years():
    """The indicators cover 2017 to 2026."""
    assert INDICATORS["years"] == YEARS


def test_municipalities():
    """The 11 municipalities are in the map and in the indicators."""
    assert sorted(p["mun_code"] for p in properties("municipalities.geojson")) == MUN_CODES
    assert sorted(INDICATORS["municipalities"]) == MUN_CODES
    assert all(p["name"] for p in properties("municipalities.geojson"))


def test_state_and_municipality_series():
    """The state and each municipality have every series; industry is part of the built area."""
    for zone in [INDICATORS["state"], *INDICATORS["municipalities"].values()]:
        assert SERIES <= set(zone)
        for name in SERIES:
            check_series(zone[name])
        for industrial, built in zip(zone["industrial_ha"], zone["built_ha"]):
            assert industrial is None or built is None or industrial <= built
        assert zone["urban_on_crops_ha"][0] == 0


def test_dams():
    """Each dam has a known municipality, more than 20 ha and a water series."""
    dams = properties("dams.geojson")
    assert {dam["id"] for dam in dams} == set(INDICATORS["dams"])
    for dam in dams:
        assert dam["mun_code"] in MUN_CODES
        assert dam["max_ha"] > 20
        check_series(INDICATORS["dams"][dam["id"]]["water_ha"])


def test_data_notes():
    """The notes of the site about doubtful data name places and years that exist."""
    notes_file = DATA.parent.parent / "src" / "dataNotes.json"
    notes = json.loads(notes_file.read_text(encoding="utf-8"))
    dam_names = [dam["name"] for dam in properties("dams.geojson")]
    mun_names = [mun["name"] for mun in properties("municipalities.geojson")]
    for name in notes["unconfirmedDams"]:
        assert name in dam_names
    for note in notes["unreliableWater"]:
        assert note["place"] is None or note["place"] in dam_names + mun_names
        assert note["year"] in YEARS


def test_industrial_zones():
    """Industrial zones have a unique id and a known municipality."""
    zones = properties("industrial_zones.geojson")
    assert len({zone["id"] for zone in zones}) == len(zones)
    assert all(zone["mun_code"] in MUN_CODES for zone in zones)


def test_maps():
    """There is one land use image and one water image per year, with valid bounds."""
    for year in YEARS:
        assert (DATA / "maps" / f"landuse_{year}.png").is_file()
        assert (DATA / "maps" / f"water_{year}.png").is_file()
    bounds = load("maps/bounds.json")
    assert bounds["west"] < bounds["east"]
    assert bounds["south"] < bounds["north"]


def test_sources():
    """Every source has its license and attribution, and the file has version and cutoff date."""
    sources = load("sources.json")
    assert sources["data_version"]
    assert sources["cutoff_date"]
    # The credits of the site look for these two sources by name.
    names = [source["name"] for source in sources["sources"]]
    assert "Dynamic World V1" in names
    assert "OpenStreetMap" in names
    for source in sources["sources"]:
        for field in ("name", "id_or_url", "accessed", "license", "attribution"):
            assert source[field], f"{source['name']}: {field}"
