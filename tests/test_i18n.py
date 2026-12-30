"""Checks that the Spanish and English dictionaries of the site match."""

import json
import re
from pathlib import Path

I18N = Path(__file__).parent.parent / "web" / "src" / "i18n"
ES = json.loads((I18N / "es.json").read_text(encoding="utf-8"))
EN = json.loads((I18N / "en.json").read_text(encoding="utf-8"))


def placeholders(text):
    """Return the {names} that a text expects, for example {"year"}."""
    return set(re.findall(r"\{(\w+)\}", text))


def test_same_keys():
    """Both languages have the same keys, in the same order."""
    assert list(ES) == list(EN)


def test_same_placeholders():
    """Both versions of a text receive the same values."""
    for key in ES:
        assert placeholders(ES[key]) == placeholders(EN[key]), key


def test_no_empty_texts_or_figures():
    """No text is empty, and no figure is written by hand: figures come from the data files."""
    for dictionary in (ES, EN):
        for key, text in dictionary.items():
            assert text.strip(), key
            assert not re.search(r"\d", text), key
