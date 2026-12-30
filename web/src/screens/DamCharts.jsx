import KeyFigure from "../components/KeyFigure.jsx";
import WaterAndRain from "../components/WaterAndRain.jsx";
import WaterShapes from "../components/WaterShapes.jsx";
import { mapImageUrl } from "../data.js";
import { useAmount, useT } from "../i18n/language.jsx";
import { waterNotes, waterWarning } from "../places.js";

/** Charts of a dam: its water, the rainfall of its municipality and its shape in each year. */
export default function DamCharts({ data, place, year, onChangeYear }) {
  const t = useT();
  const formatAmount = useAmount();
  const { years, mapBounds } = data;
  const { water_ha: water, rain_mm: rain } = place.series;
  const yearIndex = years.indexOf(year);
  const shapes = years.map((item, index) => {
    const textKey = waterWarning(place, item) ? "timeline.unreliable" : "timeline.year";
    return {
      year: item,
      imageUrl: mapImageUrl("water", item),
      label: t(textKey, { year: item, water: formatAmount(water[index], "ha") }),
    };
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-7">
        <KeyFigure
          label={t("charts.waterIn", { year })}
          amount={formatAmount(water[yearIndex], "ha")}
        />
        <KeyFigure label={t("charts.rainInside")} amount={formatAmount(rain[yearIndex], "mm")} />
      </div>
      <WaterAndRain
        series={place.series}
        years={years}
        year={year}
        notes={waterNotes(place, years)}
        onPickYear={onChangeYear}
      />
      <section className="flex flex-col gap-2 border-t border-line pt-3">
        <h2>{t("charts.shapes")}</h2>
        <WaterShapes
          items={shapes}
          feature={place.feature}
          bounds={mapBounds}
          year={year}
          onPickYear={onChangeYear}
        />
        <p className="text-note text-muted">{t("charts.shapesHelp", { meters: mapBounds.scale_m })}</p>
      </section>
    </div>
  );
}
