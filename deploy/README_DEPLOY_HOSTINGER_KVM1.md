# Deploy na Hostinger VPS KVM 1 (Ubuntu 24.04 LTS)

Guia passo a passo para publicar o site e o ERP da Delta Lubrificantes na VPS **KVM 1** (4 GB RAM / 50 GB NVMe).

---

## 1. Apontamento DNS na Hostinger
No painel da Hostinger → **Domínios / Zona DNS** (já que o Registro.br aponta para a Hostinger), garanta os dois registros abaixo apontando para o **IP público da sua VPS**:
- Tipo `A` | Nome `@` | Aponta para `IP_DA_VPS`
- Tipo `A` (ou `CNAME`) | Nome `www` | Aponta para `IP_DA_VPS`

---

## 2. Acesso inicial e Swap de 4 GB (essencial na KVM 1)
Acesse via SSH (`ssh root@IP_DA_VPS`) e execute:

```bash
# Atualizar sistema
apt update && apt upgrade -y

# Criar Swap de 4 GB (protege Oracle + Java + build na VPS de 4 GB RAM)
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
free -h
```

---

## 3. Firewall básico (liberar somente SSH, HTTP e HTTPS)
```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
ufw status
```
> Nunca libere as portas `1521` (Oracle) nem `8080` (Spring Boot) no firewall público.

---

## 4. Instalar Docker, Java 21, Maven, Node 20, Nginx e Certbot
```bash
# Docker oficial
curl -fsSL https://get.docker.com | sh

# Java 21, Maven, Nginx, Certbot e utilitários
apt install -y openjdk-21-jdk maven nginx certbot python3-certbot-nginx git unzip

# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

java -version
node -v
docker -v
```

---

## 5. Enviar o projeto para `/opt/delta-lubrificantes`
Clone via Git (ou envie os arquivos via SFTP/WinSCP para `/opt/delta-lubrificantes`):
```bash
mkdir -p /opt/delta-lubrificantes
cd /opt/delta-lubrificantes
# Exemplo com Git:
# git clone SEU_REPOSITORIO .
```

---

## 6. Configurar variáveis de produção (`.env`)
```bash
cp /opt/delta-lubrificantes/deploy/.env.example /opt/delta-lubrificantes/.env
chmod 600 /opt/delta-lubrificantes/.env

# Gere uma chave Base64 forte para o JWT e copie o resultado:
openssl rand -base64 48
```
Edite o arquivo com `nano /opt/delta-lubrificantes/.env` e preencha:
- `APP_FRONTEND_URL` e `CORS_ALLOWED_ORIGINS` com `https://www.deltalubrificantes.com.br` e `https://deltalubrificantes.com.br` (já preenchidos no exemplo)
- `ORACLE_ADMIN_PASSWORD` e `DB_PASSWORD` com senhas fortes próprias
- `JWT_SECRET` com a chave Base64 gerada acima
- `MAIL_USERNAME` e `MAIL_PASSWORD` (Senha de App do Gmail)

---

## 7. Subir o Oracle Database Free
```bash
cd /opt/delta-lubrificantes
docker compose --env-file .env -f deploy/docker-compose.prod.yml up -d
```
Aguarde ~60 segundos até aparecer `(healthy)`:
```bash
docker ps
```

---

## 8. Compilar Backend e Frontend
```bash
# 1) Build do Backend Java (gera target/erp-backend-0.0.1-SNAPSHOT.jar)
cd /opt/delta-lubrificantes/backend
mvn clean package -DskipTests

# 2) Build do Frontend React (gera dist/)
cd /opt/delta-lubrificantes/frontend
npm ci
npm run build

# 3) Publicar arquivos estáticos do frontend para o Nginx
mkdir -p /var/www/delta-lubrificantes
rm -rf /var/www/delta-lubrificantes/*
cp -r /opt/delta-lubrificantes/frontend/dist/* /var/www/delta-lubrificantes/
```

---

## 9. Configurar serviço `systemd` do Backend
```bash
cp /opt/delta-lubrificantes/deploy/erp-backend.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable erp-backend
systemctl start erp-backend

# Acompanhar inicialização e migrations do Flyway:
journalctl -u erp-backend -f
```
Pressione `Ctrl+C` após ver a mensagem de que a aplicação subiu na porta `8080`.
Teste rápido local na VPS:
```bash
curl -I http://127.0.0.1:8080/api/status
```

---

## 10. Configurar Nginx e HTTPS (Let's Encrypt)
```bash
cp /opt/delta-lubrificantes/deploy/nginx-delta.conf /etc/nginx/sites-available/delta

ln -sf /etc/nginx/sites-available/delta /etc/nginx/sites-enabled/delta
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Emitir certificado HTTPS gratuito:
certbot --nginx -d deltalubrificantes.com.br -d www.deltalubrificantes.com.br
```

---

## 11. Verificações finais
1. Acesse `https://www.deltalubrificantes.com.br` no navegador e no celular (site Delta Lubrificantes).
2. Acesse `https://www.deltalubrificantes.com.br/login` e faça login como administrador.
3. No painel da Hostinger, confirme que o **Backup semanal da VPS** está habilitado.

---

## 12. Atualizações futuras com 1 clique
Sempre que alterar o projeto no seu computador, execute na raiz do projeto:
- `atualizar-producao.bat` (ou `.\atualizar-producao.ps1 -Modo frontend`, `-Modo backend` ou `-Modo all`).

Ele empacota o código atual, envia via `scp` para `/opt/delta-lubrificantes`, executa `deploy/atualizar_remoto.sh` e valida a resposta HTTPS automaticamente (sem sobrescrever o `.env` nem o banco Oracle).

*(Dica: para não digitar a senha SSH a cada envio, gere uma chave pessoal com `ssh-keygen -t ed25519` e cadastre em `/root/.ssh/authorized_keys` na VPS.)*
