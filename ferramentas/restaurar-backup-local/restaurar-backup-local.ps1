param(
  [string]$ArquivoBackup = '',
  [switch]$Forcar,
  [string]$ContainerDb = 'erp-oracle-free',
  [string]$OracleAdminPassword = 'oracle_admin_password',
  [string]$DbUser = 'erp_user',
  [string]$DbPassword = 'erp_password123',
  [string]$PdbName = 'FREEPDB1',
  [string]$SchemaOrigem = 'ERP_USER'
)

$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = $ScriptDir
while ($ProjectDir -and -not (Test-Path (Join-Path $ProjectDir 'docker-compose.yml'))) {
  $ProjectDir = Split-Path -Parent $ProjectDir
}
if (-not $ProjectDir) { $ProjectDir = Split-Path -Parent (Split-Path -Parent $ScriptDir) }
Set-Location $ProjectDir

function Invoke-RemoteBashInContainer {
  param(
    [string]$Container,
    [string]$Conteudo,
    [string]$Comando
  )
  $lf = (($Conteudo -replace "`r`n", "`n") -replace "`r", "`n")
  $b64 = [Convert]::ToBase64String([System.Text.UTF8Encoding]::new($false).GetBytes($lf))
  & docker.exe exec $Container sh -c "echo '$b64' | base64 -d | $Comando"
  if ($LASTEXITCODE -ne 0) {
    throw "Falha ao executar comando no container ${Container}: $Comando"
  }
}

Write-Host '=====================================================================' -ForegroundColor Cyan
Write-Host '     RESTAURACAO DE BACKUP NO AMBIENTE LOCAL - DELTA LUBRIFICANTES' -ForegroundColor Cyan
Write-Host '=====================================================================' -ForegroundColor Cyan
Write-Host ""

$backupsDir = Join-Path $ProjectDir 'backups'

if ([string]::IsNullOrWhiteSpace($ArquivoBackup)) {
  if (-not (Test-Path $backupsDir)) {
    throw "Pasta de backups nao encontrada: $backupsDir. Execute backup-banco-producao.bat primeiro ou informe -ArquivoBackup."
  }

  $arquivos = @(
    Get-ChildItem -Path $backupsDir -File |
      Where-Object { $_.Name -like '*.tar.gz' -or $_.Name -like '*.dmp' } |
      Sort-Object LastWriteTime -Descending
  )

  if ($arquivos.Count -eq 0) {
    throw "Nenhum arquivo de backup (.tar.gz ou .dmp) encontrado em $backupsDir."
  }

  Write-Host "Backups disponiveis em ${backupsDir}:" -ForegroundColor Yellow
  for ($i = 0; $i -lt $arquivos.Count; $i++) {
    $arq = $arquivos[$i]
    $tamMb = [Math]::Round($arq.Length / 1MB, 2)
    $dataFmt = $arq.LastWriteTime.ToString('dd/MM/yyyy HH:mm:ss')
    Write-Host ("  [{0}] {1} ({2} MB - {3})" -f ($i + 1), $arq.Name, $tamMb, $dataFmt)
  }
  Write-Host ""

  $escolha = Read-Host "Escolha o numero do backup para restaurar (padrao 1 - mais recente)"
  if ([string]::IsNullOrWhiteSpace($escolha)) {
    $indice = 0
  } else {
    $num = 0
    if (-not [int]::TryParse($escolha.Trim(), [ref]$num) -or $num -lt 1 -or $num -gt $arquivos.Count) {
      throw "Opcao invalida: $escolha"
    }
    $indice = $num - 1
  }

  $ArquivoBackup = $arquivos[$indice].FullName
} elseif (-not (Test-Path $ArquivoBackup)) {
  $candidato = Join-Path $backupsDir $ArquivoBackup
  if (Test-Path $candidato) {
    $ArquivoBackup = $candidato
  } else {
    throw "Arquivo de backup nao encontrado: $ArquivoBackup"
  }
}

$ArquivoBackup = (Resolve-Path $ArquivoBackup).Path

if (-not $Forcar) {
  Write-Host ""
  Write-Host "ATENCAO: Todos os dados atuais do schema local '${DbUser}' serao substituidos pelo backup:" -ForegroundColor Red
  Write-Host "  $ArquivoBackup" -ForegroundColor White
  Write-Host "  (Certifique-se de que o backend local nao esteja em execucao)" -ForegroundColor DarkYellow
  Write-Host ""
  $confirma = Read-Host 'Digite S para confirmar a restauracao'
  if ($confirma.Trim().ToUpper() -ne 'S') {
    Write-Host 'Restauracao cancelada pelo usuario.' -ForegroundColor Yellow
    exit 0
  }
}

Write-Host ""
Write-Host "[1/5] Verificando container Oracle local (${ContainerDb})..." -ForegroundColor Yellow
$rodando = & {
  $ErrorActionPreference = 'Continue'
  & docker.exe ps --format '{{.Names}}' 2>$null
} | Where-Object { $_ -eq $ContainerDb }
if (-not $rodando) {
  Write-Host "      Subindo container via docker compose up -d..." -ForegroundColor Gray
  & docker.exe compose up -d
  if ($LASTEXITCODE -ne 0) {
    throw 'Falha ao subir o container Oracle local.'
  }
}

$sqlCheck = @"
WHENEVER SQLERROR EXIT 1
CONNECT system/"${OracleAdminPassword}"@//localhost:1521/${PdbName}
SET HEADING OFF FEEDBACK OFF PAGESIZE 0
SELECT 1 FROM DUAL;
EXIT;
"@
$sqlCheckLf = (($sqlCheck -replace "`r`n", "`n") -replace "`r", "`n")
$sqlCheckB64 = [Convert]::ToBase64String([System.Text.UTF8Encoding]::new($false).GetBytes($sqlCheckLf))

$pronto = $false
for ($t = 1; $t -le 45; $t++) {
  $check = & {
    $ErrorActionPreference = 'Continue'
    & docker.exe exec $ContainerDb sh -c "echo '$sqlCheckB64' | base64 -d | sqlplus -s /nolog" 2>$null
  }
  if ($LASTEXITCODE -eq 0 -and ($check -match '\b1\b')) {
    $pronto = $true
    break
  }
  Start-Sleep -Seconds 2
}
if (-not $pronto) {
  throw "Oracle local em ${ContainerDb} (${PdbName}) nao ficou pronto a tempo."
}

$tempDir = Join-Path $env:TEMP ("delta-restore-" + [DateTime]::Now.ToString('yyyyMMddHHmmss'))
$containerRestoreDir = '/opt/oracle/restore'
$parFileName = "restore_" + [DateTime]::Now.ToString('yyyyMMddHHmmss') + ".par"
$logFileName = "restore_" + [DateTime]::Now.ToString('yyyyMMddHHmmss') + ".log"
$dmpFileName = ''

try {
  Write-Host '[2/5] Preparando arquivo .dmp para importacao...' -ForegroundColor Yellow
  if ($ArquivoBackup.ToLower().EndsWith('.tar.gz') -or $ArquivoBackup.ToLower().EndsWith('.tgz')) {
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
    & tar.exe -xzf $ArquivoBackup -C $tempDir
    if ($LASTEXITCODE -ne 0) {
      throw "Falha ao extrair o arquivo $ArquivoBackup"
    }
    $dmpEncontrado = Get-ChildItem -Path $tempDir -Recurse -File -Filter '*.dmp' | Select-Object -First 1
    if (-not $dmpEncontrado) {
      throw "Nenhum arquivo .dmp encontrado dentro de $ArquivoBackup"
    }
    $dmpPath = $dmpEncontrado.FullName
  } elseif ($ArquivoBackup.ToLower().EndsWith('.dmp')) {
    $dmpPath = $ArquivoBackup
  } else {
    throw "Formato de arquivo nao suportado: $ArquivoBackup (use .tar.gz ou .dmp)"
  }

  $dmpFileName = Split-Path -Leaf $dmpPath

  Write-Host "[3/5] Copiando ${dmpFileName} para dentro do container..." -ForegroundColor Yellow
  & docker.exe exec $ContainerDb mkdir -p $containerRestoreDir
  if ($LASTEXITCODE -ne 0) { throw "Falha ao criar diretorio no container." }

  & docker.exe cp $dmpPath "${ContainerDb}:${containerRestoreDir}/${dmpFileName}"
  if ($LASTEXITCODE -ne 0) { throw "Falha ao copiar .dmp para o container." }

  $dbUserUpper = $DbUser.ToUpper()
  $schemaOrigemUpper = $SchemaOrigem.ToUpper()

  Write-Host "[4/5] Recriando schema local ${dbUserUpper} e diretorio RESTORE_DIR..." -ForegroundColor Yellow
  $sqlPreparo = @"
WHENEVER SQLERROR EXIT SQL.SQLCODE
CONNECT system/"${OracleAdminPassword}"@//localhost:1521/${PdbName}
BEGIN
  FOR s IN (SELECT sid, serial# FROM v`$session WHERE username = '${dbUserUpper}') LOOP
    EXECUTE IMMEDIATE 'ALTER SYSTEM KILL SESSION ''' || s.sid || ',' || s.serial# || ''' IMMEDIATE';
  END LOOP;
END;
/
BEGIN
  EXECUTE IMMEDIATE 'DROP USER ${dbUserUpper} CASCADE';
EXCEPTION
  WHEN OTHERS THEN
    IF SQLCODE != -1918 THEN RAISE; END IF;
END;
/
CREATE USER ${dbUserUpper} IDENTIFIED BY "${DbPassword}"
  DEFAULT TABLESPACE USERS
  TEMPORARY TABLESPACE TEMP
  QUOTA UNLIMITED ON USERS;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE SEQUENCE, CREATE TABLE, CREATE PROCEDURE TO ${dbUserUpper};
GRANT UNLIMITED TABLESPACE TO ${dbUserUpper};
CREATE OR REPLACE DIRECTORY RESTORE_DIR AS '${containerRestoreDir}';
GRANT READ, WRITE ON DIRECTORY RESTORE_DIR TO ${dbUserUpper};
EXIT;
"@

  Invoke-RemoteBashInContainer -Container $ContainerDb -Conteudo $sqlPreparo -Comando "cat > ${containerRestoreDir}/preparo.sql && sqlplus -s /nolog @${containerRestoreDir}/preparo.sql"

  Write-Host "[5/5] Executando impdp para restaurar os dados..." -ForegroundColor Yellow
  $parLinhas = @(
    "USERID=system/`"${OracleAdminPassword}`"@//localhost:1521/${PdbName}",
    "DIRECTORY=RESTORE_DIR",
    "DUMPFILE=${dmpFileName}",
    "LOGFILE=${logFileName}",
    "SCHEMAS=${schemaOrigemUpper}"
  )
  if ($schemaOrigemUpper -ne $dbUserUpper) {
    $parLinhas += "REMAP_SCHEMA=${schemaOrigemUpper}:${dbUserUpper}"
  }
  $parConteudo = ($parLinhas -join "`n") + "`n"

  Invoke-RemoteBashInContainer -Container $ContainerDb -Conteudo $parConteudo -Comando "cat > ${containerRestoreDir}/${parFileName}"

  & docker.exe exec $ContainerDb impdp parfile="${containerRestoreDir}/${parFileName}"
  $impdpExit = $LASTEXITCODE
  if ($impdpExit -ne 0 -and $impdpExit -ne 5) {
    throw "impdp encerrou com codigo de erro $impdpExit. Verifique o log em ${containerRestoreDir}/${logFileName} dentro do container."
  }

  $sqlQtd = @"
WHENEVER SQLERROR EXIT 1
CONNECT ${DbUser}/"${DbPassword}"@//localhost:1521/${PdbName}
SET HEADING OFF FEEDBACK OFF PAGESIZE 0
SELECT COUNT(*) FROM user_tables;
EXIT;
"@
  $qtdTabelas = Invoke-RemoteBashInContainer -Container $ContainerDb -Conteudo $sqlQtd -Comando 'sqlplus -s /nolog'
  $qtdLimpa = (($qtdTabelas | Out-String) -replace '\s+', ' ').Trim()

  Write-Host ""
  Write-Host "Restauracao local concluida com sucesso! Tabelas no schema ${dbUserUpper}: ${qtdLimpa}" -ForegroundColor Green
  if ($impdpExit -eq 5) {
    Write-Host "(impdp finalizou com avisos menores - codigo 5; dados restaurados.)" -ForegroundColor DarkYellow
  }
}
finally {
  if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
  if (-not [string]::IsNullOrWhiteSpace($dmpFileName)) {
    $ErrorActionPreference = 'Continue'
    & docker.exe exec $ContainerDb rm -f `
      "${containerRestoreDir}/${dmpFileName}" `
      "${containerRestoreDir}/${parFileName}" `
      "${containerRestoreDir}/preparo.sql" 2>$null | Out-Null
  }
}
