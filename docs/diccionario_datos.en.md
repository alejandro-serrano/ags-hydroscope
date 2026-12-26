# Data dictionary · ags-hydroscope

*Versión en español: [diccionario_datos.md](diccionario_datos.md)*

Source of truth for the contract between `pipeline/` and `web/`. Every file lives in
`web/public/data/` and is written by a script; nobody edits them by hand. If you change a field, change
this file, its Spanish counterpart `diccionario_datos.md` and `tests/test_data.py` in the same commit.

File and field names are in English because they are part of the code. Text shown to users (class
names, labels, summaries) exists in Spanish and English.

Years: 2017 to 2026. Every series is a list of 10 values in the order of `years`; a year without data
holds `null`, never an interpolated value. One 10 m pixel = 0.01 ha.

## municipalities.geojson
FeatureCollection of 11 simplified polygons (tolerance ~50 m). Written by `01_zones.py`.

| Property | Type | Rule | Origin |
| --- | --- | --- | --- |
| `mun_code` | str (3) | unique, `001` to `011` (municipality code) | INEGI Marco Geoestadístico |
| `name` | str | official name, same in both languages | INEGI |

## industrial_zones.geojson
OpenStreetMap `landuse=industrial` polygons within the state. Written by `01_zones.py`.

| Property | Type | Rule | Origin |
| --- | --- | --- | --- |
| `id` | str | OSM id, unique | OpenStreetMap |
| `name` | str or null | | `name` tag |
| `mun_code` | str | municipality containing the centroid | join with municipalities |

## dams.geojson
Dynamic World water outlines present in some dry season 2017–2026, larger than 20 ha.
Written by `01_zones.py`; names are assigned by hand in `data/inputs/dam_names.csv`.

| Property | Type | Rule | Origin |
| --- | --- | --- | --- |
| `id` | str | `dam_01`, … sorted by maximum area | `01_zones.py` |
| `name` | str or null | proper name, same in both languages | `dam_names.csv` |
| `mun_code` | str | municipality containing the centroid | join with municipalities |
| `max_ha` | float | > 20 | outline area |

## indicators.json
Written by `02_indicators.py`.

```json
{
  "years": [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
  "state": { "water_ha": [...], "built_ha": [...], ... },
  "municipalities": { "001": { "water_ha": [...], ... }, ... },
  "dams": { "dam_01": { "water_ha": [...] }, ... }
}
```

| Series | On screen (es / en) | Unit | Rule | Computation |
| --- | --- | --- | --- | --- |
| `water_ha` | Agua / Water | ha | ≥ 0 | class 0 (water) pixels in the March–May mode × 0.01 |
| `built_ha` | Construido / Built area | ha | ≥ 0 | class 6 (built) pixels in the annual mode × 0.01 |
| `industrial_ha` | Industria / Industry | ha | ≥ 0, ≤ `built_ha` | built pixels inside industrial zones × 0.01 |
| `crops_ha` | Cultivo / Crops | ha | ≥ 0 | class 4 (crops) pixels in the annual mode × 0.01 |
| `urban_on_crops_ha` | Urbano sobre cultivo / Urban on cropland | ha | ≥ 0; 2017 = 0 | pixels that were crops in 2017 and are built that year and the previous one × 0.01 |
| `rain_mm` | Lluvia / Rainfall | mm | ≥ 0 | CHIRPS, sum from May of the previous year to April, municipal mean |
| `green_dry_season_ha` (Should) | Cultivo verde en secas / Green cropland in dry season | ha | ≥ 0 | crop pixels with NDVI ≥ 0.4 in the April Sentinel-2 median × 0.01 |

On-screen labels live in `web/src/i18n/es.json` and `en.json`, not in this data file.

## summaries.json
Written by `04_summaries.py`. Object `{mun_code: {...}}`. Each summary is generated in Spanish and
English from the same series, in a single call, so both say the same thing.

```json
{ "001": { "text": { "es": "…", "en": "…" }, "model": "…", "date": "…", "reviewed": false } }
```

| Field | Type | Rule |
| --- | --- | --- |
| `text.es` | str | ≤ 150 words; only figures present in that municipality's `indicators.json`; no causal claims |
| `text.en` | str | same rules; contains exactly the same figures as `text.es` |
| `model` | str | id of the Claude model used |
| `date` | str | ISO 8601 |
| `reviewed` | bool | `true` only after a human has reviewed **both** languages |

## maps/
Written by `03_maps.py`.

| File | Content |
| --- | --- |
| `landuse_<year>.png` | Dynamic World annual mode with the official palette, 30–40 m, clipped to the state, transparent background |
| `water_<year>.png` | March–May water in blue, same extent |
| `bounds.json` | `{"west":…, "south":…, "east":…, "north":…, "scale_m":…}` in WGS84, identical for every year |

## sources.json
Object with `data_version` (for example `"1.0"`), `cutoff_date` (ISO 8601) and `sources`: a list with
`name`, `id_or_url`, `accessed` (access date), `license`, `attribution`. Written by `01_zones.py`; the
site shows the version and cutoff date in the footer. `name`, `license` and `attribution` are copied
as each provider publishes them (not translated); the surrounding labels come from `web/src/i18n/`.

## Dynamic World class catalog
Lives in `web/src/classes.js` (code, not data).

| Value | On screen (es) | On screen (en) | Official color | Used in indicators |
| --- | --- | --- | --- | --- |
| 0 | Agua | Water | #419bdf | `water_ha` |
| 1 | Árboles | Trees | #397d49 | — |
| 2 | Pasto | Grass | #88b053 | — |
| 3 | Vegetación inundada | Flooded vegetation | #7a87c6 | — |
| 4 | Cultivos | Crops | #e49635 | `crops_ha` |
| 5 | Matorral | Shrub and scrub | #dfc35a | — |
| 6 | Construido | Built area | #c4281b | `built_ha`, `industrial_ha` |
| 7 | Suelo desnudo | Bare ground | #a59b8f | — |
| 8 | Nieve y hielo | Snow and ice | #b39fe1 | — |

## Pipeline inputs (not read by the site)
| File | Content | Written by |
| --- | --- | --- |
| `data/inputs/dam_names.csv` | `id`, `name` of each dam | the author, by hand |
| `data/inputs/change_review.csv` | review of 50 "crops → built" points: `point_id`, `lon`, `lat`, `verdict` (`real` or `error`) | the author, with the review page |
