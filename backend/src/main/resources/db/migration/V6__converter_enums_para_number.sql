-- ============================================================================
-- V6__converter_enums_para_number.sql
-- Converte todas as colunas baseadas em Enums de texto (VARCHAR2) para NUMBER(3)
-- utilizando o ID numérico definido em cada Enum do sistema.
-- ============================================================================

-- 1. Tabela EMPRESA: situacao (1=ATIVO, 2=INATIVO)
ALTER TABLE empresa ADD situacao_num NUMBER(3);

UPDATE empresa
SET situacao_num = CASE UPPER(TRIM(situacao))
    WHEN 'ATIVO' THEN 1
    WHEN 'INATIVO' THEN 2
    ELSE 1
END;

ALTER TABLE empresa DROP COLUMN situacao;
ALTER TABLE empresa RENAME COLUMN situacao_num TO situacao;
ALTER TABLE empresa MODIFY (situacao NUMBER(3) DEFAULT 1 NOT NULL);

-- 2. Tabela EMPRESA: uf (1=AC .. 27=TO)
ALTER TABLE empresa ADD uf_num NUMBER(3);

UPDATE empresa
SET uf_num = CASE UPPER(TRIM(uf))
    WHEN 'AC' THEN 1
    WHEN 'AL' THEN 2
    WHEN 'AP' THEN 3
    WHEN 'AM' THEN 4
    WHEN 'BA' THEN 5
    WHEN 'CE' THEN 6
    WHEN 'DF' THEN 7
    WHEN 'ES' THEN 8
    WHEN 'GO' THEN 9
    WHEN 'MA' THEN 10
    WHEN 'MT' THEN 11
    WHEN 'MS' THEN 12
    WHEN 'MG' THEN 13
    WHEN 'PA' THEN 14
    WHEN 'PB' THEN 15
    WHEN 'PR' THEN 16
    WHEN 'PE' THEN 17
    WHEN 'PI' THEN 18
    WHEN 'RJ' THEN 19
    WHEN 'RN' THEN 20
    WHEN 'RS' THEN 21
    WHEN 'RO' THEN 22
    WHEN 'RR' THEN 23
    WHEN 'SC' THEN 24
    WHEN 'SP' THEN 25
    WHEN 'SE' THEN 26
    WHEN 'TO' THEN 27
    ELSE NULL
END;

ALTER TABLE empresa DROP COLUMN uf;
ALTER TABLE empresa RENAME COLUMN uf_num TO uf;

-- 3. Tabela USUARIO: situacao (1=ATIVO, 2=INATIVO, 3=BLOQUEADO)
ALTER TABLE usuario ADD situacao_num NUMBER(3);

UPDATE usuario
SET situacao_num = CASE UPPER(TRIM(situacao))
    WHEN 'ATIVO' THEN 1
    WHEN 'INATIVO' THEN 2
    WHEN 'BLOQUEADO' THEN 3
    ELSE 1
END;

ALTER TABLE usuario DROP COLUMN situacao;
ALTER TABLE usuario RENAME COLUMN situacao_num TO situacao;
ALTER TABLE usuario MODIFY (situacao NUMBER(3) DEFAULT 1 NOT NULL);

-- 4. Tabela CLIENTE: tipo_pessoa (1=PF, 2=PJ)
ALTER TABLE cliente ADD tipo_pessoa_num NUMBER(3);

UPDATE cliente
SET tipo_pessoa_num = CASE UPPER(TRIM(tipo_pessoa))
    WHEN 'PF' THEN 1
    WHEN 'PJ' THEN 2
    ELSE 2
END;

ALTER TABLE cliente DROP COLUMN tipo_pessoa;
ALTER TABLE cliente RENAME COLUMN tipo_pessoa_num TO tipo_pessoa;
ALTER TABLE cliente MODIFY (tipo_pessoa NUMBER(3) NOT NULL);

-- 5. Tabela CLIENTE: situacao (1=ATIVO, 2=INATIVO)
ALTER TABLE cliente ADD situacao_num NUMBER(3);

UPDATE cliente
SET situacao_num = CASE UPPER(TRIM(situacao))
    WHEN 'ATIVO' THEN 1
    WHEN 'INATIVO' THEN 2
    ELSE 1
END;

ALTER TABLE cliente DROP COLUMN situacao;
ALTER TABLE cliente RENAME COLUMN situacao_num TO situacao;
ALTER TABLE cliente MODIFY (situacao NUMBER(3) DEFAULT 1 NOT NULL);

-- 6. Tabela CLIENTE_ENDERECO: tipo (1=PRINCIPAL, 2=ENTREGA, 3=COBRANCA, 4=OUTRO)
ALTER TABLE cliente_endereco ADD tipo_num NUMBER(3);

UPDATE cliente_endereco
SET tipo_num = CASE UPPER(TRIM(tipo))
    WHEN 'PRINCIPAL' THEN 1
    WHEN 'ENTREGA' THEN 2
    WHEN 'COBRANCA' THEN 3
    WHEN 'OUTRO' THEN 4
    ELSE 1
END;

ALTER TABLE cliente_endereco DROP COLUMN tipo;
ALTER TABLE cliente_endereco RENAME COLUMN tipo_num TO tipo;
ALTER TABLE cliente_endereco MODIFY (tipo NUMBER(3) DEFAULT 1 NOT NULL);

-- 7. Tabela CLIENTE_ENDERECO: uf (1=AC .. 27=TO)
ALTER TABLE cliente_endereco ADD uf_num NUMBER(3);

UPDATE cliente_endereco
SET uf_num = CASE UPPER(TRIM(uf))
    WHEN 'AC' THEN 1
    WHEN 'AL' THEN 2
    WHEN 'AP' THEN 3
    WHEN 'AM' THEN 4
    WHEN 'BA' THEN 5
    WHEN 'CE' THEN 6
    WHEN 'DF' THEN 7
    WHEN 'ES' THEN 8
    WHEN 'GO' THEN 9
    WHEN 'MA' THEN 10
    WHEN 'MT' THEN 11
    WHEN 'MS' THEN 12
    WHEN 'MG' THEN 13
    WHEN 'PA' THEN 14
    WHEN 'PB' THEN 15
    WHEN 'PR' THEN 16
    WHEN 'PE' THEN 17
    WHEN 'PI' THEN 18
    WHEN 'RJ' THEN 19
    WHEN 'RN' THEN 20
    WHEN 'RS' THEN 21
    WHEN 'RO' THEN 22
    WHEN 'RR' THEN 23
    WHEN 'SC' THEN 24
    WHEN 'SP' THEN 25
    WHEN 'SE' THEN 26
    WHEN 'TO' THEN 27
    ELSE NULL
END;

ALTER TABLE cliente_endereco DROP COLUMN uf;
ALTER TABLE cliente_endereco RENAME COLUMN uf_num TO uf;
ALTER TABLE cliente_endereco MODIFY (uf NUMBER(3) NOT NULL);
