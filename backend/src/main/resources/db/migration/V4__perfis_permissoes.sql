-- ============================================================================
-- V4__perfis_permissoes.sql
-- Estrutura de permissões granulares por tela nos perfis e remoção de ROLE_OPERADOR
-- ============================================================================

CREATE TABLE perfil_permissao (
    perfil_id NUMBER NOT NULL,
    permissao VARCHAR2(80) NOT NULL,
    CONSTRAINT pk_perfil_permissao PRIMARY KEY (perfil_id, permissao),
    CONSTRAINT fk_perf_perm_perfil FOREIGN KEY (perfil_id) REFERENCES perfil(id) ON DELETE CASCADE
);

-- Remove vínculos e cadastro do antigo perfil ROLE_OPERADOR
DELETE FROM usuario_perfil
WHERE perfil_id IN (SELECT id FROM perfil WHERE UPPER(nome) = 'ROLE_OPERADOR');

DELETE FROM perfil
WHERE UPPER(nome) = 'ROLE_OPERADOR';
