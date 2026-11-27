<#
  Fenômenos da Natureza — gera a versão em ARQUIVO ÚNICO
  ------------------------------------------------------
  Junta index.html + css + todos os js em dist/fenomenos-da-natureza.html,
  um único arquivo fácil de enviar por e-mail, pendrive ou WhatsApp.

  Uso (na pasta do projeto):
      powershell -ExecutionPolicy Bypass -File tools\build.ps1
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$enc  = New-Object System.Text.UTF8Encoding($false)
function Read-Text($rel) { [System.IO.File]::ReadAllText((Join-Path $root $rel), $enc) }

$html = Read-Text 'index.html'

# CSS embutido
$html = [regex]::Replace($html, '<link rel="stylesheet" href="([^"]+)">', {
  param($m) "<style>`n" + (Read-Text $m.Groups[1].Value) + "</style>"
})

# Scripts embutidos, na mesma ordem do index.html
$count = 0
$html = [regex]::Replace($html, '<script defer src="([^"]+)"></script>', {
  param($m) $script:count++; "<script>`n" + (Read-Text $m.Groups[1].Value) + "</script>"
})

# Ícone embutido; manifesto e ícone PNG não existem fora da pasta, então saem
$svg  = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $root 'assets\icons\icon.svg')))
$html = $html -replace '<link rel="icon"[^>]*>', "<link rel=""icon"" type=""image/svg+xml"" href=""data:image/svg+xml;base64,$svg"">"
$html = $html -replace '<link rel="manifest"[^>]*>\r?\n', '' -replace '<link rel="apple-touch-icon"[^>]*>\r?\n', ''

$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$out = Join-Path $dist 'fenomenos-da-natureza.html'
[System.IO.File]::WriteAllText($out, $html, $enc)
$kb = [math]::Round((Get-Item $out).Length / 1KB)
Write-Host "OK: $count scripts embutidos -> dist\fenomenos-da-natureza.html ($kb KB)"
