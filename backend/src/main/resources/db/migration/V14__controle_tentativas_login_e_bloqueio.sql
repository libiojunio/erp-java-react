-- ============================================================================
-- V14__controle_tentativas_login_e_bloqueio.sql
-- Adiciona contador de tentativas falhas de login e data de bloqueio
-- na tabela USUARIO para bloqueio após 5 erros consecutivos de senha.
-- ============================================================================

ALTER TABLE usuario ADD tentativas_login_falhas NUMBER(3) DEFAULT 0 NOT NULL;
ALTER TABLE usuario ADD bloqueado_em TIMESTAMP;
