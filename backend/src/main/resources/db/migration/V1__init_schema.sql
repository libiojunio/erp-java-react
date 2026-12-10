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


-- 15. Tabela de Tipos de Produto
CREATE TABLE tipo_produto (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_tipo_produto_nome UNIQUE (nome)
);

-- 16. Tabela de Marcas de Produto
CREATE TABLE marca_produto (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_marca_produto_nome UNIQUE (nome)
);

-- 17. Tabela de Unidades de Medida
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

-- 18. Tabela de Motivos de Baixa de Estoque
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

-- 19. Tabela de Fornecedores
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

-- 20. Tabela de Produtos
CREATE TABLE produto (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    tipo_produto_id NUMBER NOT NULL,
    marca_produto_id NUMBER NOT NULL,
    unidade_medida_id NUMBER NOT NULL,
    codigo VARCHAR2(50),
    nome VARCHAR2(150) NOT NULL,
    descricao VARCHAR2(500),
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
    CONSTRAINT fk_produto_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_produto_tipo FOREIGN KEY (tipo_produto_id) REFERENCES tipo_produto(id),
    CONSTRAINT fk_produto_marca FOREIGN KEY (marca_produto_id) REFERENCES marca_produto(id),
    CONSTRAINT fk_produto_unidade FOREIGN KEY (unidade_medida_id) REFERENCES unidade_medida(id)
);

CREATE UNIQUE INDEX uk_produto_empresa_codigo
    ON produto (CASE WHEN codigo IS NOT NULL THEN empresa_id END, codigo);
CREATE INDEX idx_produto_empresa ON produto(empresa_id);
CREATE INDEX idx_produto_tipo ON produto(tipo_produto_id);
CREATE INDEX idx_produto_marca ON produto(marca_produto_id);
CREATE INDEX idx_produto_unidade ON produto(unidade_medida_id);
CREATE INDEX idx_produto_nome ON produto(nome);

-- 21. Tabela de Formas de Pagamento
CREATE TABLE forma_pagamento (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    permite_parcelamento NUMBER(1) DEFAULT 0 NOT NULL,
    maximo_parcelas NUMBER(3) DEFAULT 1 NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_forma_pagamento_nome UNIQUE (nome)
);

-- 22. Tabela de Vendas
CREATE TABLE venda (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    empresa_id NUMBER NOT NULL,
    veiculo_id NUMBER NOT NULL,
    cliente_id NUMBER NOT NULL,
    forma_pagamento_id NUMBER NOT NULL,
    data_venda TIMESTAMP NOT NULL,
    quantidade_parcelas NUMBER(3) DEFAULT 1 NOT NULL,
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
    CONSTRAINT fk_venda_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id),
    CONSTRAINT fk_venda_forma_pgto FOREIGN KEY (forma_pagamento_id) REFERENCES forma_pagamento(id)
);

CREATE INDEX idx_venda_empresa ON venda(empresa_id);
CREATE INDEX idx_venda_veiculo ON venda(veiculo_id);
CREATE INDEX idx_venda_cliente ON venda(cliente_id);
CREATE INDEX idx_venda_forma_pgto ON venda(forma_pagamento_id);
CREATE INDEX idx_venda_data ON venda(data_venda);

-- 23. Tabela de Itens da Venda
CREATE TABLE venda_item (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    venda_id NUMBER NOT NULL,
    produto_id NUMBER NOT NULL,
    quantidade NUMBER(12,3) NOT NULL,
    valor_unitario NUMBER(15,2) NOT NULL,
    custo_unitario NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_subtotal NUMBER(15,2) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_vi_venda FOREIGN KEY (venda_id) REFERENCES venda(id) ON DELETE CASCADE,
    CONSTRAINT fk_vi_produto FOREIGN KEY (produto_id) REFERENCES produto(id)
);

CREATE INDEX idx_vi_venda ON venda_item(venda_id);
CREATE INDEX idx_vi_produto ON venda_item(produto_id);

-- 24. Tabela de Histórico de Movimentação de Estoque e Preços dos Produtos
CREATE TABLE produto_movimentacao (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    produto_id NUMBER NOT NULL,
    empresa_id NUMBER NOT NULL,
    tipo VARCHAR2(20) NOT NULL,
    quantidade NUMBER(12,3) NOT NULL,
    saldo_anterior NUMBER(12,3) NOT NULL,
    saldo_posterior NUMBER(12,3) NOT NULL,
    preco_custo_unitario NUMBER(15,2) DEFAULT 0 NOT NULL,
    valor_total NUMBER(15,2) DEFAULT 0 NOT NULL,
    venda_id NUMBER,
    fornecedor_id NUMBER,
    motivo_baixa_id NUMBER,
    observacao VARCHAR2(500),
    data_movimentacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT fk_pm_produto FOREIGN KEY (produto_id) REFERENCES produto(id) ON DELETE CASCADE,
    CONSTRAINT fk_pm_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id),
    CONSTRAINT fk_pm_venda FOREIGN KEY (venda_id) REFERENCES venda(id) ON DELETE SET NULL,
    CONSTRAINT fk_pm_fornecedor FOREIGN KEY (fornecedor_id) REFERENCES fornecedor(id) ON DELETE SET NULL,
    CONSTRAINT fk_pm_motivo_baixa FOREIGN KEY (motivo_baixa_id) REFERENCES motivo_baixa_estoque(id)
);

CREATE INDEX idx_pm_produto ON produto_movimentacao(produto_id);
CREATE INDEX idx_pm_empresa ON produto_movimentacao(empresa_id);
CREATE INDEX idx_pm_venda ON produto_movimentacao(venda_id);
CREATE INDEX idx_pm_fornecedor ON produto_movimentacao(fornecedor_id);
CREATE INDEX idx_pm_motivo_baixa ON produto_movimentacao(motivo_baixa_id);
