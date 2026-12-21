-- ============================================================================
-- V3__usuario_reenvios_confirmacao.sql
-- Controle de tentativas de reenvio de e-mail de confirmação na tela de login
-- ============================================================================

ALTER TABLE usuario ADD reenvios_confirmacao NUMBER(3) DEFAULT 0 NOT NULL;
