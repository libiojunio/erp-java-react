#!/bin/bash
set -euo pipefail

MODO="${1:-all}"
APP_DIR="/opt/delta-lubrificantes"
WEB_DIR="/var/www/delta-lubrificantes"

if [[ "$MODO" != "frontend" && "$MODO" != "backend" && "$MODO" != "all" ]]; then
  echo "Uso: $0 [frontend|backend|all]"
  exit 1
fi

if [[ "$MODO" == "frontend" || "$MODO" == "all" ]]; then
  echo "[*] Compilando Frontend (React/Vite)..."
  cd "${APP_DIR}/frontend"
  npm ci --no-audit --no-fund
  npm run build

  echo "[*] Publicando arquivos estáticos em ${WEB_DIR}..."
  mkdir -p "${WEB_DIR}"
  rm -rf "${WEB_DIR:?}/"*
  cp -r "${APP_DIR}/frontend/dist/"* "${WEB_DIR}/"
  nginx -t
  systemctl reload nginx
  echo "[OK] Frontend atualizado no Nginx."
fi

if [[ "$MODO" == "backend" || "$MODO" == "all" ]]; then
  echo "[*] Compilando Backend (Java/Spring Boot)..."
  cd "${APP_DIR}/backend"
  mvn clean package -DskipTests

  cp "${APP_DIR}/deploy/erp-backend.service" /etc/systemd/system/erp-backend.service
  systemctl daemon-reload
  echo "[*] Reiniciando serviço erp-backend..."
  systemctl restart erp-backend

  echo "[*] Aguardando API responder em http://127.0.0.1:8080/api/status..."
  SUCESSO=0
  for i in $(seq 1 45); do
    if curl -fsS http://127.0.0.1:8080/api/status >/dev/null 2>&1; then
      SUCESSO=1
      break
    fi
    sleep 2
  done

  if [[ "$SUCESSO" -ne 1 ]]; then
    echo "[ERRO] Backend não respondeu a tempo. Últimos logs:"
    journalctl -u erp-backend -n 50 --no-pager
    exit 1
  fi
  echo "[OK] Backend operacional."
fi

echo ""
echo "[*] Verificando resposta pública HTTPS:"
curl -fsSI https://www.deltalubrificantes.com.br | head -n 4
curl -fsS https://www.deltalubrificantes.com.br/api/status
echo ""
echo "[OK] Atualização concluída com sucesso!"
