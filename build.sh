#!/bin/sh
# Rebuilds car-tracker.zip. The skill folder must be the top item inside the zip.
set -e
cd "$(dirname "$0")"
rm -f car-tracker.zip
zip -r -X car-tracker.zip car-tracker -x "*.DS_Store"
