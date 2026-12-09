-- ============================================================================
-- V4__unidade_medida_e_forma_pagamento.sql
-- Delta Lubrificantes - Criação das tabelas unidade_medida e forma_pagamento
-- e vinculação nas tabelas peca e venda
-- ============================================================================

-- 1. Tabela de Unidades de Medida
CREATE TABLE unidade_medida (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_unidade_medida_nome UNIQUE (nome)
);

INSERT INTO unidade_medida (nome) VALUES ('Unidade (UN)');
INSERT INTO unidade_medida (nome) VALUES ('Litro (L)');
INSERT INTO unidade_medida (nome) VALUES ('Mililitro (ML)');
INSERT INTO unidade_medida (nome) VALUES ('Quilograma (KG)');
INSERT INTO unidade_medida (nome) VALUES ('Kit (KIT)');
INSERT INTO unidade_medida (nome) VALUES ('Caixa (CX)');
INSERT INTO unidade_medida (nome) VALUES ('Par (PAR)');

-- 2. Vincula unidade_medida em peca
ALTER TABLE peca ADD unidade_medida_id NUMBER;

UPDATE peca p
SET unidade_medida_id = CASE UPPER(p.unidade)
    WHEN 'L' THEN (SELECT id FROM unidade_medida WHERE nome = 'Litro (L)')
    WHEN 'ML' THEN (SELECT id FROM unidade_medida WHERE nome = 'Mililitro (ML)')
    WHEN 'KG' THEN (SELECT id FROM unidade_medida WHERE nome = 'Quilograma (KG)')
    WHEN 'KIT' THEN (SELECT id FROM unidade_medida WHERE nome = 'Kit (KIT)')
    WHEN 'CX' THEN (SELECT id FROM unidade_medida WHERE nome = 'Caixa (CX)')
    WHEN 'PAR' THEN (SELECT id FROM unidade_medida WHERE nome = 'Par (PAR)')
    ELSE (SELECT id FROM unidade_medida WHERE nome = 'Unidade (UN)')
END;

ALTER TABLE peca MODIFY unidade_medida_id NUMBER NOT NULL;
ALTER TABLE peca ADD CONSTRAINT fk_peca_unidade FOREIGN KEY (unidade_medida_id) REFERENCES unidade_medida(id);
CREATE INDEX idx_peca_unidade ON peca(unidade_medida_id);
ALTER TABLE peca DROP COLUMN unidade;

-- 3. Tabela de Formas de Pagamento
CREATE TABLE forma_pagamento (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_forma_pagamento_nome UNIQUE (nome)
);

INSERT INTO forma_pagamento (nome) VALUES ('PIX');
INSERT INTO forma_pagamento (nome) VALUES ('Dinheiro');
INSERT INTO forma_pagamento (nome) VALUES ('Cartão de Crédito');
INSERT INTO forma_pagamento (nome) VALUES ('Cartão de Débito');
INSERT INTO forma_pagamento (nome) VALUES ('Faturado / A Prazo');

-- 4. Vincula forma_pagamento em venda
ALTER TABLE venda ADD forma_pagamento_id NUMBER;

UPDATE venda v
SET forma_pagamento_id = CASE UPPER(v.forma_pagamento)
    WHEN 'DINHEIRO' THEN (SELECT id FROM forma_pagamento WHERE nome = 'Dinheiro')
    WHEN 'CARTAO_CREDITO' THEN (SELECT id FROM forma_pagamento WHERE nome = 'Cartão de Crédito')
    WHEN 'CARTAO_DEBITO' THEN (SELECT id FROM forma_pagamento WHERE nome = 'Cartão de Débito')
    WHEN 'A_PRAZO' THEN (SELECT id FROM forma_pagamento WHERE nome = 'Faturado / A Prazo')
    ELSE (SELECT id FROM forma_pagamento WHERE nome = 'PIX')
END;

ALTER TABLE venda MODIFY forma_pagamento_id NUMBER NOT NULL;
ALTER TABLE venda ADD CONSTRAINT fk_venda_forma_pgto FOREIGN KEY (forma_pagamento_id) REFERENCES forma_pagamento(id);
CREATE INDEX idx_venda_forma_pgto ON venda(forma_pagamento_id);
ALTER TABLE venda DROP COLUMN forma_pagamento;
