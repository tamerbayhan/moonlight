$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$Port = 8765
$Vendor = Join-Path $Root 'vendor/three.module.js'
$Urls = @(
  'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js',
  'https://unpkg.com/three@0.187.0/build/three.module.js'
)
# Keep a local copy for later offline play, but do not prevent the server from starting
# if the download is blocked (the browser has two CDN fallback URLs).
if (!(Test-Path $Vendor) -or (Get-Item $Vendor -ErrorAction SilentlyContinue).Length -lt 100000) {
  Write-Host 'Three.js (ilk kurulum) getirilmeye calisiliyor...' -ForegroundColor Cyan
  [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12
  foreach($u in $Urls) {
    try {
      Invoke-WebRequest -Uri $u -OutFile $Vendor -UseBasicParsing -TimeoutSec 9
      if ((Get-Item $Vendor).Length -gt 100000) { Write-Host 'Three.js yerel olarak kaydedildi.' -ForegroundColor Green; break }
    } catch { Write-Host 'Ayna sunucu kullanilamadi.' -ForegroundColor DarkYellow }
  }
  if (Test-Path $Vendor) {if ((Get-Item $Vendor).Length -lt 100000) {Remove-Item $Vendor -ErrorAction SilentlyContinue}}
}
$server = [System.Net.HttpListener]::new()
$server.Prefixes.Add("http://localhost:$Port/")
try { $server.Start() }
catch { Write-Host "Port $Port kullaniliyor veya HTTP sunucusu engellendi: $_" -ForegroundColor Red; exit 1 }
Write-Host "SON NOBET yerel sunucu: http://localhost:$Port/" -ForegroundColor Green
Start-Process "http://localhost:$Port/"
$rootSlash=$Root.TrimEnd([IO.Path]::DirectorySeparatorChar)+[IO.Path]::DirectorySeparatorChar
try {
  while($server.IsListening){
    $context=$server.GetContext();$response=$context.Response
    try {
      $route=[Uri]::UnescapeDataString($context.Request.Url.AbsolutePath)
      if ($route -eq '/') {$route='/index.html'}
      $route=$route.TrimStart('/').Replace('/',[IO.Path]::DirectorySeparatorChar)
      $filepath=[IO.Path]::GetFullPath((Join-Path $Root $route))
      if (!$filepath.StartsWith($rootSlash,[StringComparison]::OrdinalIgnoreCase) -or !(Test-Path $filepath -PathType Leaf)) {
        $response.StatusCode=404
        $bytes=[Text.Encoding]::UTF8.GetBytes('404: Dosya bulunamadi')
      } else {
        $ext=[IO.Path]::GetExtension($filepath).ToLowerInvariant()
        $response.ContentType=switch($ext){
          '.html' {'text/html; charset=utf-8'}
          '.js' {'text/javascript; charset=utf-8'}
          '.mjs' {'text/javascript; charset=utf-8'}
          '.css' {'text/css; charset=utf-8'}
          '.json' {'application/json'}
          '.png' {'image/png'}
          '.jpg' {'image/jpeg'}
          '.jpeg' {'image/jpeg'}
          '.webp' {'image/webp'}
          default {'application/octet-stream'}
        }
        $bytes=[IO.File]::ReadAllBytes($filepath)
      }
      $response.ContentLength64=$bytes.Length
      $response.OutputStream.Write($bytes,0,$bytes.Length)
    } catch {
      try {$response.StatusCode=500} catch {}
    } finally {
      try {$response.OutputStream.Close()} catch {}
      try {$response.Close()} catch {}
    }
  }
} finally {$server.Stop();$server.Close()}
