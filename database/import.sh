#!/usr/bin/env bash
# Loads database/data/*.json into the "stockroom" database (replaces existing documents).
# Needs the MongoDB Database Tools (mongoimport), or use the Docker variant below.
set -e
URI="${MONGO_URI:-mongodb://127.0.0.1:27017/stockroom}"
cd "$(dirname "$0")/data"
for c in suppliers items stockmovements settings; do
  mongoimport --uri "$URI" --collection "$c" --drop --jsonArray --file "$c.json"
done
# Docker variant (no local tools):  docker exec stockroom-mongo sh -c \
#   'for c in suppliers items stockmovements settings; do mongoimport --db stockroom --collection $c --drop --jsonArray --file /seed-data/$c.json; done'
