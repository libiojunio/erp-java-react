-- ============================================================================
-- V8__criar_tabelas_marca_modelo_cor_veiculo.sql
-- Estrutura de Marcas, Modelos, Cores, Veículos e Vínculo Veículo x Cliente
-- ============================================================================

-- 1. Tabela de Marcas (preparada para futuro CRUD)
CREATE TABLE marca (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_marca_nome UNIQUE (nome)
);

-- 2. Tabela de Modelos vinculados à Marca (preparada para futuro CRUD)
CREATE TABLE modelo (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    marca_id NUMBER NOT NULL,
    nome VARCHAR2(120) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_modelo_marca FOREIGN KEY (marca_id) REFERENCES marca(id),
    CONSTRAINT uk_modelo_marca_nome UNIQUE (marca_id, nome)
);

CREATE INDEX idx_modelo_marca ON modelo(marca_id);

-- 3. Tabela de Cores (preparada para futuro CRUD)
CREATE TABLE cor (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(60) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_cor_nome UNIQUE (nome)
);

-- 4. Tabela de Veículos
CREATE TABLE veiculo (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    placa VARCHAR2(7) NOT NULL,
    placa_anterior VARCHAR2(7),
    tipo VARCHAR2(10) NOT NULL,
    marca_id NUMBER NOT NULL,
    modelo_id NUMBER NOT NULL,
    ano_fabricacao NUMBER(4) NOT NULL,
    cor_id NUMBER NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_veiculo_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_veiculo_marca FOREIGN KEY (marca_id) REFERENCES marca(id),
    CONSTRAINT fk_veiculo_modelo FOREIGN KEY (modelo_id) REFERENCES modelo(id),
    CONSTRAINT fk_veiculo_cor FOREIGN KEY (cor_id) REFERENCES cor(id),
    CONSTRAINT uk_veiculo_empresa_placa UNIQUE (empresa_id, placa)
);

CREATE INDEX idx_veiculo_empresa ON veiculo(empresa_id);
CREATE INDEX idx_veiculo_placa ON veiculo(placa);

-- 5. Tabela Associativa Veículo x Cliente (múltiplos clientes sem duplicidade por placa/veículo)
CREATE TABLE veiculo_cliente (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    veiculo_id NUMBER NOT NULL,
    cliente_id NUMBER NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    CONSTRAINT fk_vc_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo(id) ON DELETE CASCADE,
    CONSTRAINT fk_vc_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id),
    CONSTRAINT uk_veiculo_cliente UNIQUE (veiculo_id, cliente_id)
);

CREATE INDEX idx_vc_veiculo ON veiculo_cliente(veiculo_id);
CREATE INDEX idx_vc_cliente ON veiculo_cliente(cliente_id);
