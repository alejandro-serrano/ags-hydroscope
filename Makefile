# ags-hydroscope · main commands
# Requires: source .venv/bin/activate  (and .env with EE_PROJECT and ANTHROPIC_API_KEY)

YEARS = 2017 2018 2019 2020 2021 2022 2023 2024 2025 2026

.PHONY: data test web

data:
	python pipeline/01_zones.py
	for y in $(YEARS); do python pipeline/02_indicators.py --year $$y; done
	for y in $(YEARS); do python pipeline/03_maps.py --year $$y; done
	@echo "AI summaries (es + en): run 'python pipeline/04_summaries.py' separately and review them by hand."

test:
	python -m pytest -q
	cd web && npm run build

web:
	cd web && npm run dev
