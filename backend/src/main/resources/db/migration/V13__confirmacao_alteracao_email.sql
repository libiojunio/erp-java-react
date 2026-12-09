-- ============================================================================
-- V13__confirmacao_alteracao_email.sql
-- Adiciona controle de e-mail pendente e token de confirmação enviado ao
-- e-mail atual/antigo antes de efetivar a troca para o novo e-mail.
-- ============================================================================

ALTER TABLE usuario ADD email_pendente VARCHAR2(150);
ALTER TABLE usuario ADD token_alteracao_email VARCHAR2(120);
ALTER TABLE usuario ADD token_alteracao_email_expira_em TIMESTAMP;

CREATE INDEX idx_usuario_token_alt_email ON usuario(token_alteracao_email);
