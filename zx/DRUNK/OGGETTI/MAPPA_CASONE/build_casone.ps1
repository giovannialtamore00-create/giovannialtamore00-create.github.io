# Ricostruisce casone_interno.html dal template, copiando gli sprite di Arold e Dante da GAME\index.html.
# Gli intervalli sono righe 0-based di GAME\index.html: da ricalibrare se si modificano le righe sopra gli sprite.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$g = Get-Content -Encoding UTF8 (Join-Path $root '..\GAME\index.html')
$t = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'casone.tpl.html')
$hero  = ($g[764..862]   -join "`n")
$dante = ($g[2607..2650] -join "`n")
$frag = $t.Replace('/*@@HERO@@*/',$hero).Replace('/*@@DANTE@@*/',$dante)
$html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + $frag + '</body></html>'
[IO.File]::WriteAllText((Join-Path $root 'casone_interno.html'),$html,(New-Object Text.UTF8Encoding $false))
