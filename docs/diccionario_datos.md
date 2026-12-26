# Diccionario de datos · ags-hydroscope

*English version: [diccionario_datos.en.md](diccionario_datos.en.md)*

Fuente de verdad del contrato entre `pipeline/` y `web/`. Todos los archivos viven en
`web/public/data/` y los escribe un script; nadie los edita a mano. Si cambias un campo, cambia este
archivo, su par en inglés `diccionario_datos.en.md` y `tests/test_data.py` en el mismo commit.

Los nombres de archivos y campos están en inglés porque son parte del código. Los textos que ve el
usuario (nombres de clases, etiquetas, resúmenes) existen en español e inglés.

Años: 2017 a 2026. Toda serie es una lista de 10 valores en el orden de `years`; un año sin dato
lleva `null`, nunca un valor interpolado. Un píxel de 10 m = 0.01 ha.

## municipalities.geojson
FeatureCollection de 11 polígonos simplificados (tolerancia ~50 m). Escribe `01_zones.py`.

| Propiedad | Tipo | Regla | Origen |
| --- | --- | --- | --- |
| `mun_code` | str (3) | única, de `001` a `011` (clave municipal) | Marco Geoestadístico INEGI |
| `name` | str | nombre oficial, igual en ambos idiomas | INEGI |

## industrial_zones.geojson
Polígonos `landuse=industrial` de OpenStreetMap dentro del estado. Escribe `01_zones.py`.

| Propiedad | Tipo | Regla | Origen |
| --- | --- | --- | --- |
| `id` | str | id de OSM, único | OpenStreetMap |
| `name` | str o null | | etiqueta `name` |
| `mun_code` | str | municipio que contiene el centroide | cruce con municipios |

## dams.geojson
Contornos de agua de Dynamic World presentes en alguna temporada seca 2017–2026, mayores a 20 ha.
Escribe `01_zones.py`; los nombres se asignan a mano en `data/inputs/dam_names.csv`.

| Propiedad | Tipo | Regla | Origen |
| --- | --- | --- | --- |
| `id` | str | `dam_01`, … ordenadas por área máxima | `01_zones.py` |
| `name` | str o null | nombre propio, igual en ambos idiomas | `dam_names.csv` |
| `mun_code` | str | municipio que contiene el centroide | cruce con municipios |
| `max_ha` | float | > 20 | área del contorno |

## indicators.json
Escribe `02_indicators.py`.

```json
{
  "years": [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
  "state": { "water_ha": [...], "built_ha": [...], ... },
  "municipalities": { "001": { "water_ha": [...], ... }, ... },
  "dams": { "dam_01": { "water_ha": [...] }, ... }
}
```

| Serie | En pantalla (es / en) | Unidad | Regla | Cálculo |
| --- | --- | --- | --- | --- |
| `water_ha` | Agua / Water | ha | ≥ 0 | píxeles clase 0 (agua) en la moda de marzo–mayo × 0.01 |
| `built_ha` | Construido / Built area | ha | ≥ 0 | píxeles clase 6 (construido) en la moda del año × 0.01 |
| `industrial_ha` | Industria / Industry | ha | ≥ 0, ≤ `built_ha` | píxeles construido dentro de zonas industriales × 0.01 |
| `crops_ha` | Cultivo / Crops | ha | ≥ 0 | píxeles clase 4 (cultivos) en la moda del año × 0.01 |
| `urban_on_crops_ha` | Urbano sobre cultivo / Urban on cropland | ha | ≥ 0; 2017 = 0 | píxeles cultivo en 2017 y construido ese año y el anterior × 0.01 |
| `rain_mm` | Lluvia / Rainfall | mm | ≥ 0 | CHIRPS, suma de mayo del año previo a abril, media del municipio |
| `green_dry_season_ha` (Debería) | Cultivo verde en secas / Green cropland in dry season | ha | ≥ 0 | píxeles cultivo con NDVI ≥ 0.4 en la mediana de abril de Sentinel-2 × 0.01 |

Las etiquetas en pantalla viven en `web/src/i18n/es.json` y `en.json`, no en este archivo de datos.

## summaries.json
Escribe `04_summaries.py`. Objeto `{mun_code: {...}}`. Cada resumen se genera en español y en inglés a
partir de las mismas series, en una sola llamada, para que ambos digan lo mismo.

```json
{ "001": { "text": { "es": "…", "en": "…" }, "model": "…", "date": "…", "reviewed": false } }
```

| Campo | Tipo | Regla |
| --- | --- | --- |
| `text.es` | str | ≤ 150 palabras; solo cifras presentes en `indicators.json` de ese municipio; sin afirmar causas |
| `text.en` | str | mismas reglas; contiene exactamente las mismas cifras que `text.es` |
| `model` | str | id del modelo de Claude usado |
| `date` | str | ISO 8601 |
| `reviewed` | bool | `true` solo después de revisar a mano **ambos** idiomas |

## maps/
Escribe `03_maps.py`.

| Archivo | Contenido |
| --- | --- |
| `landuse_<year>.png` | moda anual de Dynamic World con la paleta oficial, 30–40 m, recortada al estado, fondo transparente |
| `water_<year>.png` | agua de marzo–mayo en azul, mismo encuadre |
| `bounds.json` | `{"west":…, "south":…, "east":…, "north":…, "scale_m":…}` en WGS84, igual para todos los años |

## sources.json
Objeto con `data_version` (por ejemplo `"1.0"`), `cutoff_date` (ISO 8601) y `sources`: lista con
`name`, `id_or_url`, `accessed` (fecha de consulta), `license`, `attribution`. Escribe `01_zones.py`;
la web muestra la versión y la fecha de corte en el pie de página. `name`, `license` y `attribution` se
copian tal como los publica cada proveedor (no se traducen); las etiquetas alrededor salen de
`web/src/i18n/`.

## Catálogo de clases de Dynamic World
Vive en `web/src/classes.js` (código, no datos).

| Valor | En pantalla (es) | En pantalla (en) | Color oficial | Uso en indicadores |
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

## Entradas del pipeline (no las lee la web)
| Archivo | Contenido | Quién lo escribe |
| --- | --- | --- |
| `data/inputs/dam_names.csv` | `id`, `name` de cada presa | el autor, a mano |
| `data/inputs/change_review.csv` | revisión de 50 puntos "cultivo → construido": `point_id`, `lon`, `lat`, `verdict` (`real` o `error`) | el autor, con la página de revisión |
