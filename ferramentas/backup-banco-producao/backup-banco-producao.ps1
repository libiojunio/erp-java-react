param(
  [string]$VpsHost = '189.11.181.20',
  [string]$VpsUser = 'root'
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = $ScriptDir
while ($ProjectDir -and -not (Test-Path (Join-Path $ProjectDir 'docker-compose.yml'))) {
  $ProjectDir = Split-Path -Parent $ProjectDir
}
if (-not $ProjectDir) { $ProjectDir = Split-Path -Parent (Split-Path -Parent $ScriptDir) }
Set-Location $ProjectDir

$DestinoLocal = Join-Path $ProjectDir 'backups'

if (-not (Test-Path $DestinoLocal)) {
  New-Item -ItemType Directory -Path $DestinoLocal -Force | Out-Null
}

$scriptRemotoLocal = Join-Path $ProjectDir 'deploy\backup_remoto.sh'
if (-not (Test-Path $scriptRemotoLocal)) {
  throw "Script remoto nao encontrado: $scriptRemotoLocal"
}

$timestamp = [DateTime]::Now.ToString('yyyyMMdd_HHmmss')
$arquivoBackup = "erp_backup_${timestamp}.tar.gz"
$caminhoRemoto = "/root/backups/${arquivoBackup}"
$caminhoLocal = Join-Path $DestinoLocal $arquivoBackup
$destinoSsh = "${VpsUser}@${VpsHost}"

Write-Host '=====================================================================' -ForegroundColor Cyan
Write-Host '      BACKUP DO BANCO DE PRODUCAO - DELTA LUBRIFICANTES (ORACLE)' -ForegroundColor Cyan
Write-Host '=====================================================================' -ForegroundColor Cyan
Write-Host ""
Write-Host "Servidor : $destinoSsh" -ForegroundColor Gray
Write-Host "Destino  : $caminhoLocal" -ForegroundColor Gray
Write-Host ""

Write-Host '[1/2] Gerando backup do banco Oracle na VPS...' -ForegroundColor Yellow
$conteudoScript = ((Get-Content -Raw -Encoding UTF8 $scriptRemotoLocal) -replace "`r`n", "`n") -replace "`r", "`n"
$bytesScript = [System.Text.UTF8Encoding]::new($false).GetBytes($conteudoScript)
$scriptBase64 = [Convert]::ToBase64String($bytesScript)
$comandoRemoto = "set -e; mkdir -p /opt/delta-lubrificantes/deploy; echo '${scriptBase64}' | base64 -d > /opt/delta-lubrificantes/deploy/backup_remoto.sh; chmod +x /opt/delta-lubrificantes/deploy/backup_remoto.sh; bash /opt/delta-lubrificantes/deploy/backup_remoto.sh ${timestamp}"
& ssh.exe $destinoSsh $comandoRemoto
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao gerar o backup na VPS ($destinoSsh)."
}

Write-Host ""
Write-Host '[2/2] Baixando arquivo de backup para este computador...' -ForegroundColor Yellow
& scp.exe "${destinoSsh}:${caminhoRemoto}" "$caminhoLocal"
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $caminhoLocal)) {
  throw "Falha ao baixar o arquivo de backup de ${destinoSsh}:${caminhoRemoto}."
}

$tamanhoMb = [Math]::Round((Get-Item $caminhoLocal).Length / 1MB, 2)
Write-Host ""
Write-Host "Backup concluido com sucesso! (${tamanhoMb} MB)" -ForegroundColor Green
Write-Host "Arquivo salvo em: $caminhoLocal" -ForegroundColor Green
