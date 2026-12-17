param([Parameter(Mandatory)][string]$Csv)
$ErrorActionPreference = 'Stop'
$rows = Import-Csv -LiteralPath $Csv -Encoding utf8
$culture = [Globalization.CultureInfo]::InvariantCulture
$lines = foreach ($row in $rows) {
    if ($row.type -notin 'large_airport','medium_airport','small_airport' -or
        $row.iata_code -cnotmatch '^[A-Z]{3}$') { continue }
    $lat = [Math]::Round([double]::Parse($row.latitude_deg, $culture), 5)
    $lng = [Math]::Round([double]::Parse($row.longitude_deg, $culture), 5)
    if ([Math]::Abs($lat) -gt 90 -or [Math]::Abs($lng) -gt 180) { throw $row.ident }
    $radius = switch ($row.type) { large_airport { 6 } medium_airport { 3 } default { 1.5 } }
    ConvertTo-Json -InputObject @($row.iata_code, $lat, $lng, $radius, $row.name) -Compress
}
if ($lines.Count -lt 8000) { throw 'Check the input airports.csv file.' }
$out = Join-Path $PSScriptRoot '../GoogleMaps-IATA'
[IO.Directory]::CreateDirectory($out) | Out-Null
$src = Get-Content -LiteralPath "$PSScriptRoot/script.js" -Raw -Encoding utf8
$hosts = 'www.google.com','www.google.co.jp','www.google.com.hk','www.google.com.tw',
         'www.google.com.sg','www.google.co.kr','www.google.co.uk','www.google.com.au',
         'www.google.ca','www.google.de','www.google.fr','www.google.es','www.google.it',
         'www.google.co.in','www.google.co.th','www.google.com.br','www.google.co.nz',
         'www.google.com.my','www.google.co.id','www.google.com.vn','www.google.com.ph'
$matchesList = @(foreach ($site in $hosts) { "https://$site/maps*" }) +
               @('https://maps.google.com/*','https://maps.google.co.jp/*')
$meta = ($matchesList | ForEach-Object { "// @match        $_" }) -join "`n"
$src = $src.Replace('// MATCH_LIST', $meta).Replace('/* AIRPORT_ROWS */', ($lines -join ",`n"))
Set-Content -LiteralPath "$out/GoogleMaps-IATA.user.js" -Value $src -Encoding utf8NoBOM
Write-Output "Built $($lines.Count) airport records in $out"
