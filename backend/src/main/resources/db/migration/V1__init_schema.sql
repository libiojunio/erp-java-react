-- ============================================================================
-- V1__estrutura_inicial.sql
-- Delta Lubrificantes - Criação completa da estrutura inicial do banco (Oracle)
-- ============================================================================

-- 1. Tabela de Perfis
CREATE TABLE perfil (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(50) NOT NULL UNIQUE,
    descricao VARCHAR2(255),
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100)
);

-- 2. Tabela de Empresas
CREATE TABLE empresa (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    razao_social VARCHAR2(255) NOT NULL,
    nome_fantasia VARCHAR2(255),
    cnpj VARCHAR2(14) UNIQUE,
    inscricao_estadual VARCHAR2(30),
    cep VARCHAR2(8),
    logradouro VARCHAR2(255),
    numero VARCHAR2(50),
    complemento VARCHAR2(100),
    bairro VARCHAR2(100),
    cidade VARCHAR2(100),
    uf NUMBER(3),
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100)
);

-- 3. Tabela central de Arquivos (BLOB)
CREATE TABLE arquivo (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER,
    nome VARCHAR2(255) NOT NULL,
    extensao VARCHAR2(30) NOT NULL,
    tipo VARCHAR2(100) NOT NULL,
    tamanho NUMBER NOT NULL,
    dados BLOB NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_arquivo_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id) ON DELETE SET NULL
);

CREATE INDEX idx_arquivo_empresa ON arquivo(empresa_id);

-- Vinculação de anexo na tabela Empresa
ALTER TABLE empresa ADD arquivo_id NUMBER;
ALTER TABLE empresa ADD CONSTRAINT fk_empresa_arquivo FOREIGN KEY (arquivo_id) REFERENCES arquivo(id) ON DELETE SET NULL;
CREATE INDEX idx_empresa_arquivo ON empresa(arquivo_id);

-- 4. Tabela de Usuários
CREATE TABLE usuario (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(150) NOT NULL,
    email VARCHAR2(150) NOT NULL UNIQUE,
    senha VARCHAR2(255) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    email_confirmado NUMBER(1) DEFAULT 0 NOT NULL,
    token_confirmacao VARCHAR2(120),
    token_confirmacao_expira_em TIMESTAMP,
    confirmado_em TIMESTAMP,
    senha_pendente VARCHAR2(255),
    token_alteracao_senha VARCHAR2(120),
    token_alteracao_senha_expira_em TIMESTAMP,
    email_pendente VARCHAR2(150),
    token_alteracao_email VARCHAR2(120),
    token_alteracao_email_expira_em TIMESTAMP,
    tentativas_login_falhas NUMBER(3) DEFAULT 0 NOT NULL,
    bloqueado_em TIMESTAMP,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100)
);

CREATE INDEX idx_usuario_token_confirmacao ON usuario(token_confirmacao);
CREATE INDEX idx_usuario_token_alt_senha ON usuario(token_alteracao_senha);
CREATE INDEX idx_usuario_token_alt_email ON usuario(token_alteracao_email);

-- 5. Associação Usuário x Perfil
CREATE TABLE usuario_perfil (
    usuario_id NUMBER NOT NULL,
    perfil_id NUMBER NOT NULL,
    CONSTRAINT pk_usuario_perfil PRIMARY KEY (usuario_id, perfil_id),
    CONSTRAINT fk_usu_perf_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
    CONSTRAINT fk_usu_perf_perfil FOREIGN KEY (perfil_id) REFERENCES perfil(id) ON DELETE CASCADE
);

-- 6. Associação Usuário x Empresa
CREATE TABLE usuario_empresa (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id NUMBER NOT NULL,
    empresa_id NUMBER NOT NULL,
    padrao NUMBER(1) DEFAULT 0 NOT NULL,
    CONSTRAINT uk_usuario_empresa UNIQUE (usuario_id, empresa_id),
    CONSTRAINT fk_usu_emp_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
    CONSTRAINT fk_usu_emp_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id) ON DELETE CASCADE
);

-- 7. Tabela de Clientes
CREATE TABLE cliente (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    tipo_pessoa NUMBER(3) NOT NULL, -- 1=PF, 2=PJ
    documento VARCHAR2(14),
    nome_razao_social VARCHAR2(255) NOT NULL,
    nome_fantasia VARCHAR2(255),
    inscricao_estadual VARCHAR2(30),
    data_nascimento DATE,
    email VARCHAR2(150),
    telefone VARCHAR2(20),
    situacao NUMBER(3) DEFAULT 1 NOT NULL, -- 1=ATIVO, 2=INATIVO
    arquivo_id NUMBER,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_cliente_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_cliente_arquivo FOREIGN KEY (arquivo_id) REFERENCES arquivo(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX uk_cliente_empresa_doc
    ON cliente (CASE WHEN documento IS NOT NULL THEN empresa_id END, documento);
CREATE INDEX idx_cliente_empresa ON cliente(empresa_id);
CREATE INDEX idx_cliente_nome ON cliente(nome_razao_social);
CREATE INDEX idx_cliente_arquivo ON cliente(arquivo_id);

-- 8. Tabela de Endereços do Cliente
CREATE TABLE cliente_endereco (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id NUMBER NOT NULL,
    tipo NUMBER(3) DEFAULT 1 NOT NULL, -- 1=PRINCIPAL, 2=ENTREGA, 3=COBRANCA, 4=OUTRO
    cep VARCHAR2(8) NOT NULL,
    logradouro VARCHAR2(255) NOT NULL,
    numero VARCHAR2(50),
    complemento VARCHAR2(100),
    bairro VARCHAR2(100) NOT NULL,
    cidade VARCHAR2(100) NOT NULL,
    uf NUMBER(3) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_endereco_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id) ON DELETE CASCADE
);

CREATE INDEX idx_endereco_cliente ON cliente_endereco(cliente_id);

-- 9. Tabela de Contatos do Cliente
CREATE TABLE cliente_contato (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id NUMBER NOT NULL,
    nome VARCHAR2(150) NOT NULL,
    cargo VARCHAR2(100),
    email VARCHAR2(150),
    telefone VARCHAR2(20),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_contato_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id) ON DELETE CASCADE
);

CREATE INDEX idx_contato_cliente ON cliente_contato(cliente_id);

-- 10. Tabela de Marcas de Veículos
CREATE TABLE marca (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_marca_nome UNIQUE (nome)
);

-- 11. Tabela de Modelos de Veículos
CREATE TABLE modelo (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    marca_id NUMBER NOT NULL,
    nome VARCHAR2(120) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_modelo_marca FOREIGN KEY (marca_id) REFERENCES marca(id),
    CONSTRAINT uk_modelo_marca_nome UNIQUE (marca_id, nome)
);

CREATE INDEX idx_modelo_marca ON modelo(marca_id);

-- 12. Tabela de Cores de Veículos
CREATE TABLE cor (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(60) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_cor_nome UNIQUE (nome)
);

-- 13. Tabela de Veículos
CREATE TABLE veiculo (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    placa VARCHAR2(7) NOT NULL,
    placa_anterior VARCHAR2(7),
    tipo VARCHAR2(10) NOT NULL,
    marca_id NUMBER,
    modelo_id NUMBER,
    ano_fabricacao NUMBER(4),
    cor_id NUMBER,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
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

-- 14. Tabela Associativa Veículo x Cliente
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
