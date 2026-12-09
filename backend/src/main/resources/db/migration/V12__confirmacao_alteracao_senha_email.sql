-- ============================================================================
-- V12__confirmacao_alteracao_senha_email.sql
-- Adiciona controle de senha pendente e token de confirmação por e-mail
-- para efetivar alterações de senha somente após confirmação do usuário.
-- ============================================================================

ALTER TABLE usuario ADD senha_pendente VARCHAR2(255);
ALTER TABLE usuario ADD token_alteracao_senha VARCHAR2(120);
ALTER TABLE usuario ADD token_alteracao_senha_expira_em TIMESTAMP;

CREATE INDEX idx_usuario_token_alt_senha ON usuario(token_alteracao_senha);
