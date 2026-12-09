-- ============================================================================
-- V6__fornecedor_e_motivo_baixa_estoque.sql
-- Delta Lubrificantes - Cadastro de Motivos de Baixa de Estoque, Fornecedores
-- e vínculos no histórico de movimentações das peças
-- ============================================================================

-- 1. Tabela de Motivos de Baixa de Estoque
CREATE TABLE motivo_baixa_estoque (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_motivo_baixa_nome UNIQUE (nome)
);

-- 2. Tabela de Fornecedores (vinculada à Empresa)
CREATE TABLE fornecedor (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    tipo_pessoa NUMBER(3) DEFAULT 2 NOT NULL,
    documento VARCHAR2(14),
    nome_razao_social VARCHAR2(255) NOT NULL,
    nome_fantasia VARCHAR2(255),
    email VARCHAR2(150),
    telefone VARCHAR2(20),
    observacoes VARCHAR2(1000),
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_fornecedor_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id)
);

CREATE UNIQUE INDEX uk_fornecedor_empresa_doc
    ON fornecedor (CASE WHEN documento IS NOT NULL THEN empresa_id END, documento);
CREATE INDEX idx_fornecedor_empresa ON fornecedor(empresa_id);
CREATE INDEX idx_fornecedor_nome ON fornecedor(nome_razao_social);

-- 3. Vínculos opcionais na movimentação de peças
ALTER TABLE peca_movimentacao ADD fornecedor_id NUMBER;
ALTER TABLE peca_movimentacao ADD motivo_baixa_id NUMBER;

ALTER TABLE peca_movimentacao ADD CONSTRAINT fk_pm_fornecedor
    FOREIGN KEY (fornecedor_id) REFERENCES fornecedor(id) ON DELETE SET NULL;
ALTER TABLE peca_movimentacao ADD CONSTRAINT fk_pm_motivo_baixa
    FOREIGN KEY (motivo_baixa_id) REFERENCES motivo_baixa_estoque(id);

CREATE INDEX idx_pm_fornecedor ON peca_movimentacao(fornecedor_id);
CREATE INDEX idx_pm_motivo_baixa ON peca_movimentacao(motivo_baixa_id);

-- 4. Motivos iniciais de baixa/subtração de estoque
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Item estragado / danificado');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Furto / roubo');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Extravio / desaparecimento');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Produto vencido / validade expirada');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Uso interno / consumo próprio');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Avaria no transporte / manuseio');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Ajuste de inventário / divergência de contagem');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Devolução ao fornecedor');
