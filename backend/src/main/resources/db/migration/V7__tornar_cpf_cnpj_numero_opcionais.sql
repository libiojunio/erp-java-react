-- ============================================================================
-- V7__tornar_cpf_cnpj_numero_opcionais.sql
-- Torna opcionais os campos CPF/CNPJ (cliente.documento, empresa.cnpj)
-- e Número do endereço (cliente_endereco.numero).
-- ============================================================================

-- 1. Empresa: tornar cnpj opcional
ALTER TABLE empresa MODIFY (cnpj NULL);

-- 2. Cliente: tornar documento opcional e substituir constraint única composta por índice único condicional
ALTER TABLE cliente DROP CONSTRAINT uk_cliente_empresa_doc;
ALTER TABLE cliente MODIFY (documento NULL);
CREATE UNIQUE INDEX uk_cliente_empresa_doc
    ON cliente (CASE WHEN documento IS NOT NULL THEN empresa_id END, documento);

-- 3. Endereço do Cliente: tornar numero opcional
ALTER TABLE cliente_endereco MODIFY (numero NULL);
