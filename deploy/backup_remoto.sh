#!/bin/bash
set -euo pipefail

TIMESTAMP="${1:-$(date +%Y%m%d_%H%M%S)}"
APP_DIR="/opt/delta-lubrificantes"
ENV_FILE="${APP_DIR}/.env"
CONTAINER_DB="erp-oracle-free"
CONTAINER_BKP_DIR="/opt/oracle/backup"
HOST_BKP_DIR="/root/backups"

DUMP_FILE="erp_backup_${TIMESTAMP}.dmp"
LOG_FILE="erp_backup_${TIMESTAMP}.log"
PAR_FILE="erp_backup_${TIMESTAMP}.par"
TAR_FILE="erp_backup_${TIMESTAMP}.tar.gz"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[ERRO] Arquivo de configuração não encontrado em ${ENV_FILE}"
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

DB_USERNAME="${DB_USERNAME:-erp_user}"
if [[ -z "${ORACLE_ADMIN_PASSWORD:-}" || -z "${DB_PASSWORD:-}" ]]; then
  echo "[ERRO] ORACLE_ADMIN_PASSWORD e DB_PASSWORD precisam estar definidos em ${ENV_FILE}"
  exit 1
fi

if ! docker ps --format '{{.Names}}' | grep -qx "${CONTAINER_DB}"; then
  echo "[ERRO] Container ${CONTAINER_DB} não está em execução."
  exit 1
fi

mkdir -p "${HOST_BKP_DIR}"
docker exec "${CONTAINER_DB}" mkdir -p "${CONTAINER_BKP_DIR}"

limpar_temporarios_container() {
  docker exec "${CONTAINER_DB}" rm -f \
    "${CONTAINER_BKP_DIR}/${PAR_FILE}" \
    "${CONTAINER_BKP_DIR}/${DUMP_FILE}" \
    "${CONTAINER_BKP_DIR}/${LOG_FILE}" >/dev/null 2>&1 || true
}
trap limpar_temporarios_container EXIT

echo "[*] Configurando diretório Oracle BKP_DIR em FREEPDB1..."
docker exec -i "${CONTAINER_DB}" sqlplus -s /nolog >/dev/null <<EOF
WHENEVER SQLERROR EXIT SQL.SQLCODE
CONNECT system/"${ORACLE_ADMIN_PASSWORD}"@//localhost:1521/FREEPDB1
CREATE OR REPLACE DIRECTORY BKP_DIR AS '${CONTAINER_BKP_DIR}';
GRANT READ, WRITE ON DIRECTORY BKP_DIR TO ${DB_USERNAME};
EXIT;
EOF

echo "[*] Gerando dump do schema ${DB_USERNAME} via expdp..."
docker exec -i "${CONTAINER_DB}" sh -c "cat > '${CONTAINER_BKP_DIR}/${PAR_FILE}'" <<EOF
USERID=${DB_USERNAME}/"${DB_PASSWORD}"@//localhost:1521/FREEPDB1
SCHEMAS=${DB_USERNAME}
DIRECTORY=BKP_DIR
DUMPFILE=${DUMP_FILE}
LOGFILE=${LOG_FILE}
REUSE_DUMPFILES=Y
EOF

docker exec "${CONTAINER_DB}" expdp parfile="${CONTAINER_BKP_DIR}/${PAR_FILE}"

echo "[*] Copiando e compactando backup em ${HOST_BKP_DIR}/${TAR_FILE}..."
docker cp "${CONTAINER_DB}:${CONTAINER_BKP_DIR}/${DUMP_FILE}" "${HOST_BKP_DIR}/${DUMP_FILE}"
docker cp "${CONTAINER_DB}:${CONTAINER_BKP_DIR}/${LOG_FILE}" "${HOST_BKP_DIR}/${LOG_FILE}"

tar -czf "${HOST_BKP_DIR}/${TAR_FILE}" -C "${HOST_BKP_DIR}" "${DUMP_FILE}" "${LOG_FILE}"
rm -f "${HOST_BKP_DIR}/${DUMP_FILE}" "${HOST_BKP_DIR}/${LOG_FILE}"

MAX_BACKUPS=3
echo "[*] Verificando retenção (máximo de ${MAX_BACKUPS} backups em ${HOST_BKP_DIR})..."
BACKUPS_ORDENADOS=()
while IFS= read -r linha; do
  [[ -n "${linha}" ]] && BACKUPS_ORDENADOS+=("${linha}")
done < <(ls -1t "${HOST_BKP_DIR}"/erp_backup_*.tar.gz 2>/dev/null || true)

if [[ "${#BACKUPS_ORDENADOS[@]}" -gt "${MAX_BACKUPS}" ]]; then
  for ((i = MAX_BACKUPS; i < ${#BACKUPS_ORDENADOS[@]}; i++)); do
    echo "    Removendo backup antigo: ${BACKUPS_ORDENADOS[$i]}"
    rm -f "${BACKUPS_ORDENADOS[$i]}"
  done
fi

echo "[OK] Backup gerado na VPS: ${HOST_BKP_DIR}/${TAR_FILE}"
