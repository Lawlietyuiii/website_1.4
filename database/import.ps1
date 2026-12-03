# Windows PowerShell: loads database/data/*.json into the "stockroom" database.
# Requires MongoDB Database Tools (mongoimport) on PATH, or use the Docker command in README.md.
$uri = if ($env:MONGO_URI) { $env:MONGO_URI } else { "mongodb://127.0.0.1:27017/stockroom" }
Set-Location (Join-Path $PSScriptRoot "data")
foreach ($c in "suppliers","items","stockmovements","settings") {
  mongoimport --uri $uri --collection $c --drop --jsonArray --file "$c.json"
}
