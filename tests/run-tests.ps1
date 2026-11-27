<#
  Fenômenos da Natureza — roda o teste automático das 8 fases
  ----------------------------------------------------------
  Abre o jogo no Microsoft Edge sem janela, joga todas as fases sozinho
  e mostra OK / FALHOU para cada verificação.

  Uso (na pasta do projeto):
      powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1          (projeto em pastas)
      powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Dist    (arquivo único gerado pelo build)
#>
param([switch]$Dist)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$enc  = New-Object System.Text.UTF8Encoding($false)

$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
          "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { Write-Host 'Microsoft Edge nao encontrado.'; exit 2 }

# página temporária = index.html + o script de teste
if ($Dist) { $page = 'dist\fenomenos-da-natureza.html'; $dir = Join-Path $root 'dist'; $testSrc = '../tests/playthrough.js' }
else       { $page = 'index.html';                     $dir = $root;                  $testSrc = 'tests/playthrough.js' }
if (-not (Test-Path (Join-Path $root $page))) { Write-Host "Arquivo $page nao existe (rode tools\build.ps1 antes)."; exit 2 }
$html = [System.IO.File]::ReadAllText((Join-Path $root $page), $enc)
$html = $html -replace '</body>', "<script defer src=""$testSrc""></script>`n</body>"
$tmp  = Join-Path $dir '.test-run.html'
[System.IO.File]::WriteAllText($tmp, $html, $enc)
$profileDir = Join-Path $env:TEMP 'natureza-test-profile'

try {
  $url = 'file:///' + ($tmp -replace '\\', '/')
  $ErrorActionPreference = 'Continue'   # o Edge escreve avisos inofensivos no stderr
  $dom = & $edge --headless=new --disable-gpu --mute-audio "--user-data-dir=$profileDir" --window-size=1600,900 --virtual-time-budget=30000 --dump-dom $url 2>$null | Out-String
} finally { Remove-Item $tmp -ErrorAction SilentlyContinue }

$m = [regex]::Match($dom, 'data-out="([^"]*)"')
if (-not $m.Success) { Write-Host 'FALHOU: o teste nao terminou (veja erros de script no navegador).'; exit 1 }
$res = ([System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value)) | ConvertFrom-Json

$fail = 0
foreach ($c in $res.checks) {
  if ($c[1]) { Write-Host ('  OK      ' + $c[0]) -ForegroundColor Green }
  else       { Write-Host ('  FALHOU  ' + $c[0]) -ForegroundColor Red; $fail++ }
}
foreach ($e in $res.errors) { Write-Host ('  ERRO    ' + $e) -ForegroundColor Red; $fail++ }
Write-Host ''
if ($fail -eq 0) { Write-Host ("Tudo certo: {0} verificacoes passaram." -f $res.checks.Count) -ForegroundColor Green; exit 0 }
Write-Host ("{0} problema(s) encontrado(s)." -f $fail) -ForegroundColor Red; exit 1
