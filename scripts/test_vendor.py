# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "pytest",
# ]
# ///
"""Tests for the vendored geocoder bundle and its fixtures.

The bundle is built from a commit on anncsu-viewer main by
scripts/update_geocoder.sh, which records the commit and the bundle's SHA-256
in geocoder.lock.

Usage:
    uv run scripts/test_vendor.py
"""

import hashlib
import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
LOCK = ROOT / "geocoder.lock"
BUNDLE = ROOT / "widgets" / "vendor" / "anncsu-geocoder.js"
FIXTURES = ROOT / "tests" / "fixtures" / "geocoding"
ADDRESS_INDEX_SCHEMA = re.compile(r"/address-index/v0\.[^/]+/schema\.json$")


def lock_lines() -> list[str]:
    return LOCK.read_text(encoding="utf-8").splitlines()


def test_lock_has_commit_and_sha256_lines():
    lines = lock_lines()
    assert len(lines) == 2
    assert re.fullmatch(r"commit [0-9a-f]{40}", lines[0])
    assert re.fullmatch(r"sha256 [0-9a-f]{64}", lines[1])


def test_bundle_matches_the_recorded_sha256():
    recorded = lock_lines()[1].split(" ", 1)[1]
    actual = hashlib.sha256(BUNDLE.read_bytes()).hexdigest()
    assert actual == recorded


def test_address_index_fixture_declares_the_schema():
    collection = json.loads(
        (FIXTURES / "data" / "indirizzi-index" / "collection.json").read_text(
            encoding="utf-8"
        )
    )
    assert any(
        ADDRESS_INDEX_SCHEMA.search(url)
        for url in collection.get("stac_extensions", [])
    )


if __name__ == "__main__":
    sys.exit(pytest.main([__file__, "-v"]))
