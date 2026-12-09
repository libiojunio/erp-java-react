-- ============================================================================
-- V11__gerenciamento_usuarios_perfis_e_confirmacao_email.sql
-- Evolui tabelas PERFIL e USUARIO para suportar CRUD completo, auditoria,
-- controle de versão otimista e confirmação de cadastro por e-mail.
-- ============================================================================

-- 1. Evolução da tabela PERFIL
ALTER TABLE perfil ADD situacao NUMBER(3) DEFAULT 1 NOT NULL;
ALTER TABLE perfil ADD versao NUMBER(19) DEFAULT 0 NOT NULL;
ALTER TABLE perfil ADD criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL;
ALTER TABLE perfil ADD criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL;
ALTER TABLE perfil ADD alterado_em TIMESTAMP;
ALTER TABLE perfil ADD alterado_por VARCHAR2(100);

-- 2. Evolução da tabela USUARIO
ALTER TABLE usuario ADD versao NUMBER(19) DEFAULT 0 NOT NULL;
ALTER TABLE usuario ADD email_confirmado NUMBER(1) DEFAULT 0 NOT NULL;
ALTER TABLE usuario ADD token_confirmacao VARCHAR2(120);
ALTER TABLE usuario ADD token_confirmacao_expira_em TIMESTAMP;
ALTER TABLE usuario ADD confirmado_em TIMESTAMP;

-- Marca usuários pré-existentes (como o admin inicial) como já confirmados
UPDATE usuario
SET email_confirmado = 1,
    confirmado_em = CURRENT_TIMESTAMP
WHERE email_confirmado = 0;

CREATE INDEX idx_usuario_token_confirmacao ON usuario(token_confirmacao);
