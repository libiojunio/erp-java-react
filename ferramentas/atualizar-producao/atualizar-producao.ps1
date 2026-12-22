param(
  [ValidateSet('frontend', 'backend', 'all', '')]
  [string]$Modo = '',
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

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "     ATUALIZADOR DE PRODUCAO - DELTA LUBRIFICANTES (HOSTINGER)" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""

if ([string]::IsNullOrWhiteSpace($Modo)) {
  Write-Host "Escolha o que deseja atualizar na VPS ($VpsUser@$VpsHost):" -ForegroundColor Yellow
  Write-Host "  [1] Somente Frontend (site publico e telas React - mais rapido)"
  Write-Host "  [2] Somente Backend (API Java / Spring Boot)"
  Write-Host "  [3] Completo (Frontend + Backend)"
  Write-Host ""
  $opcao = Read-Host "Digite 1, 2 ou 3 (padrao 3)"
  switch ($opcao.Trim()) {
    '1' { $Modo = 'frontend' }
    '2' { $Modo = 'backend' }
    default { $Modo = 'all' }
  }
}

$tarPath = Join-Path $env:TEMP ("delta-update-" + [DateTime]::Now.ToString("yyyyMMddHHmmss") + ".tar.gz")
$remoteTar = "/tmp/delta-update.tar.gz"
$destino = "${VpsUser}@${VpsHost}"

try {
  Write-Host ""
  Write-Host "[1/3] Empacotando codigo atual (modo: $Modo)..." -ForegroundColor Yellow

  $itens = @('deploy')
  if ($Modo -eq 'frontend' -or $Modo -eq 'all') {
    $itens += 'frontend'
  }
  if ($Modo -eq 'backend' -or $Modo -eq 'all') {
    $itens += 'backend'
  }

  & tar.exe --exclude=node_modules --exclude=frontend/dist --exclude=backend/target --exclude=.git -czf $tarPath @itens
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $tarPath)) {
    throw "Falha ao gerar arquivo compactado em $tarPath"
  }

  $tamanhoMb = [Math]::Round((Get-Item $tarPath).Length / 1MB, 2)
  Write-Host "      Pacote gerado: $tamanhoMb MB" -ForegroundColor Gray

  Write-Host "[2/3] Enviando pacote para a VPS ($destino)..." -ForegroundColor Yellow
  & scp.exe $tarPath "${destino}:${remoteTar}"
  if ($LASTEXITCODE -ne 0) {
    throw "Falha no envio via SCP para $destino"
  }

  Write-Host "[3/3] Aplicando atualizacao e validando no servidor..." -ForegroundColor Yellow
  $remoteCmd = "set -e; mkdir -p /opt/delta-lubrificantes; tar -xzf ${remoteTar} -C /opt/delta-lubrificantes; rm -f ${remoteTar}; sed -i 's/\r$//' /opt/delta-lubrificantes/deploy/atualizar_remoto.sh; chmod +x /opt/delta-lubrificantes/deploy/atualizar_remoto.sh; bash /opt/delta-lubrificantes/deploy/atualizar_remoto.sh ${Modo}"
  & ssh.exe $destino $remoteCmd
  if ($LASTEXITCODE -ne 0) {
    throw "Falha ao executar atualizacao remota na VPS"
  }

  Write-Host ""
  Write-Host "Atualizacao finalizada! Site disponivel em: https://www.deltalubrificantes.com.br" -ForegroundColor Green
}
finally {
  if (Test-Path $tarPath) {
    Remove-Item $tarPath -Force -ErrorAction SilentlyContinue
  }
}
