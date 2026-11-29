#!/usr/bin/env bash
# Vendor the geocoder bundle and its test fixtures from anncsu-viewer.
#
# Usage: scripts/update_geocoder.sh <commit>
#
# The commit must be on origin/main of anncsu-viewer. The script builds the
# bundle in a temporary clone, checks it, then overwrites
# widgets/vendor/anncsu-geocoder.js, tests/fixtures/geocoding/ and
# geocoder.lock. Nothing in the repository changes if a step before the copy
# fails.
set -euo pipefail

if [ "$#" -ne 1 ] || ! [[ "$1" =~ ^[0-9a-f]{40}$ ]]; then
  echo "usage: $0 <40-hex commit on anncsu-viewer main>" >&2
  exit 2
fi
commit=$1

repo_root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d /tmp/update-geocoder.XXXXXX)
trap 'rm -rf "$work"' EXIT

export GIT_LFS_SKIP_SMUDGE=1
clone="$work/anncsu-viewer"
git clone --quiet --filter=blob:none --no-checkout \
  https://github.com/anncsu-open/anncsu-viewer "$clone"
cd "$clone"
git fetch --quiet origin main
if ! git merge-base --is-ancestor "$commit" origin/main; then
  echo "error: $commit is not an ancestor of origin/main" >&2
  exit 1
fi
git checkout --quiet "$commit"

npm ci --silent
npm run bundle --workspace packages/geocoder --silent

pkg=packages/geocoder
bundle="$pkg/dist/bundle/anncsu-geocoder.js"
fixtures="$pkg/test/fixtures"
for path in "$bundle" "$fixtures/data" "$fixtures/vacone"; do
  [ -e "$path" ] || { echo "error: missing $path" >&2; exit 1; }
done
[ -s "$bundle" ] || { echo "error: empty bundle" >&2; exit 1; }
lfs=$(git ls-files -z -- "$fixtures/data" "$fixtures/vacone" \
  | xargs -0 git check-attr filter | grep -v 'filter: unspecified' || true)
if [ -n "$lfs" ]; then
  echo "error: fixtures are tracked by a filter (LFS), not real files:" >&2
  echo "$lfs" >&2
  exit 1
fi

sha=$(shasum -a 256 "$bundle" | cut -d' ' -f1)

dest="$repo_root/tests/fixtures/geocoding"
mkdir -p "$repo_root/widgets/vendor"
rm -rf "$dest"
mkdir -p "$dest"
cp -R "$fixtures/data" "$dest/data"
cp -R "$fixtures/vacone" "$dest/vacone"
cp "$bundle" "$repo_root/widgets/vendor/anncsu-geocoder.js"
printf 'commit %s\nsha256 %s\n' "$commit" "$sha" > "$repo_root/geocoder.lock"

size=$(wc -c < "$bundle" | tr -d ' ')
echo "Vendored $size bytes from anncsu-viewer $commit"
