-- ============================================================================
-- V3__pecas_e_vendas.sql
-- Delta Lubrificantes - Estrutura de Tipos de Peças, Peças, Histórico de
-- Estoque/Custos e Vendas de Peças vinculadas a Veículo e Cliente
-- ============================================================================

-- 1. Tabela de Tipos de Peça
CREATE TABLE tipo_peca (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_tipo_peca_nome UNIQUE (nome)
);

-- 2. Tabela de Peças / Produtos
CREATE TABLE peca (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    tipo_peca_id NUMBER NOT NULL,
    codigo VARCHAR2(50),
    nome VARCHAR2(150) NOT NULL,
    descricao VARCHAR2(500),
    unidade VARCHAR2(20) DEFAULT 'UN' NOT NULL,
    estoque_atual NUMBER(12,3) DEFAULT 0 NOT NULL,
    estoque_minimo NUMBER(12,3) DEFAULT 0 NOT NULL,
    ultimo_custo NUMBER(15,2) DEFAULT 0 NOT NULL,
    preco_venda NUMBER(15,2) DEFAULT 0 NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_peca_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_peca_tipo FOREIGN KEY (tipo_peca_id) REFERENCES tipo_peca(id)
);

CREATE UNIQUE INDEX uk_peca_empresa_codigo
    ON peca (CASE WHEN codigo IS NOT NULL THEN empresa_id END, codigo);
CREATE INDEX idx_peca_empresa ON peca(empresa_id);
CREATE INDEX idx_peca_tipo ON peca(tipo_peca_id);
CREATE INDEX idx_peca_nome ON peca(nome);

-- 3. Tabela de Vendas de Peças
CREATE TABLE venda (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    veiculo_id NUMBER NOT NULL,
    cliente_id NUMBER NOT NULL,
    data_venda DATE NOT NULL,
    forma_pagamento VARCHAR2(30) NOT NULL,
    status VARCHAR2(20) NOT NULL,
    valor_subtotal NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_desconto NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_total NUMBER(15,2) DEFAULT 0 NOT NULL,
    observacoes VARCHAR2(2000),
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_venda_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_venda_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo(id),
    CONSTRAINT fk_venda_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id)
);

CREATE INDEX idx_venda_empresa ON venda(empresa_id);
CREATE INDEX idx_venda_veiculo ON venda(veiculo_id);
CREATE INDEX idx_venda_cliente ON venda(cliente_id);
CREATE INDEX idx_venda_data ON venda(data_venda);

-- 4. Tabela de Itens da Venda
CREATE TABLE venda_item (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    venda_id NUMBER NOT NULL,
    peca_id NUMBER NOT NULL,
    quantidade NUMBER(12,3) NOT NULL,
    valor_unitario NUMBER(15,2) NOT NULL,
    custo_unitario NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_subtotal NUMBER(15,2) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_vi_venda FOREIGN KEY (venda_id) REFERENCES venda(id) ON DELETE CASCADE,
    CONSTRAINT fk_vi_peca FOREIGN KEY (peca_id) REFERENCES peca(id)
);

CREATE INDEX idx_vi_venda ON venda_item(venda_id);
CREATE INDEX idx_vi_peca ON venda_item(peca_id);

-- 5. Tabela de Histórico de Movimentação de Estoque e Preços das Peças
CREATE TABLE peca_movimentacao (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    peca_id NUMBER NOT NULL,
    empresa_id NUMBER NOT NULL,
    tipo VARCHAR2(20) NOT NULL,
    quantidade NUMBER(12,3) NOT NULL,
    saldo_anterior NUMBER(12,3) NOT NULL,
    saldo_posterior NUMBER(12,3) NOT NULL,
    preco_custo_unitario NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_total NUMBER(15,2) DEFAULT 0 NOT NULL,
    venda_id NUMBER,
    observacao VARCHAR2(500),
    data_movimentacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_pm_peca FOREIGN KEY (peca_id) REFERENCES peca(id) ON DELETE CASCADE,
    CONSTRAINT fk_pm_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_pm_venda FOREIGN KEY (venda_id) REFERENCES venda(id) ON DELETE SET NULL
);

CREATE INDEX idx_pm_peca ON peca_movimentacao(peca_id);
CREATE INDEX idx_pm_empresa ON peca_movimentacao(empresa_id);
CREATE INDEX idx_pm_venda ON peca_movimentacao(venda_id);

-- 6. Tipos de Peça iniciais básicos
INSERT INTO tipo_peca (nome) VALUES ('Lubrificante');
INSERT INTO tipo_peca (nome) VALUES ('Filtro');
INSERT INTO tipo_peca (nome) VALUES ('Aditivo / Fluido');
INSERT INTO tipo_peca (nome) VALUES ('Freio');
INSERT INTO tipo_peca (nome) VALUES ('Correia / Tensor');
INSERT INTO tipo_peca (nome) VALUES ('Ignição / Elétrica');
INSERT INTO tipo_peca (nome) VALUES ('Suspensão / Direção');
INSERT INTO tipo_peca (nome) VALUES ('Outros');
