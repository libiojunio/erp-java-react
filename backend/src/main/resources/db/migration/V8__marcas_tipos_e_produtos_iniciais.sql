-- ============================================================================
-- V8__marcas_tipos_e_produtos_iniciais.sql
-- Delta Lubrificantes - Tipos de Produtos, CRUD de Marcas de Produtos,
-- vínculo em peca e carga inicial de produtos populares por marca/categoria
-- ============================================================================

-- 1. Tipos de Produtos solicitados
INSERT INTO tipo_peca (nome)
SELECT 'Óleo' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Óleo'));

INSERT INTO tipo_peca (nome)
SELECT 'Condicionador de metais' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Condicionador de metais'));

INSERT INTO tipo_peca (nome)
SELECT 'Filtros de óleo' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Filtros de óleo'));

INSERT INTO tipo_peca (nome)
SELECT 'Filtros de ar' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Filtros de ar'));

INSERT INTO tipo_peca (nome)
SELECT 'Filtros de combustível' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Filtros de combustível'));

INSERT INTO tipo_peca (nome)
SELECT 'Filtros de cabine (ar condicionado)' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Filtros de cabine (ar condicionado)'));

INSERT INTO tipo_peca (nome)
SELECT 'Outros' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tipo_peca WHERE LOWER(nome) = LOWER('Outros'));

-- 2. Tabela de Marcas de Produtos
CREATE TABLE marca_peca (
    id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR2(100) NOT NULL,
    situacao NUMBER(3) DEFAULT 1 NOT NULL,
    versao NUMBER(19) DEFAULT 0 NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    criado_por VARCHAR2(100) DEFAULT 'SISTEMA' NOT NULL,
    alterado_em TIMESTAMP,
    alterado_por VARCHAR2(100),
    CONSTRAINT uk_marca_peca_nome UNIQUE (nome)
);

-- 3. Marcas de Produtos solicitadas
INSERT INTO marca_peca (nome) VALUES ('Radnaq');
INSERT INTO marca_peca (nome) VALUES ('Speedy');
INSERT INTO marca_peca (nome) VALUES ('Falub');
INSERT INTO marca_peca (nome) VALUES ('Lubrax');
INSERT INTO marca_peca (nome) VALUES ('Selenia');
INSERT INTO marca_peca (nome) VALUES ('Syntium');
INSERT INTO marca_peca (nome) VALUES ('Motorcraft');
INSERT INTO marca_peca (nome) VALUES ('Acdelco');
INSERT INTO marca_peca (nome) VALUES ('Mopar');
INSERT INTO marca_peca (nome) VALUES ('Motril');
INSERT INTO marca_peca (nome) VALUES ('Max original vw');
INSERT INTO marca_peca (nome) VALUES ('Mobil');
INSERT INTO marca_peca (nome) VALUES ('Motul');
INSERT INTO marca_peca (nome) VALUES ('Castrol');
INSERT INTO marca_peca (nome) VALUES ('Ipiranga');
INSERT INTO marca_peca (nome) VALUES ('Outros');

-- 4. Vincula marca_peca em peca
ALTER TABLE peca ADD marca_peca_id NUMBER;

UPDATE peca p
SET marca_peca_id = (SELECT id FROM marca_peca WHERE nome = 'Outros')
WHERE marca_peca_id IS NULL;

ALTER TABLE peca MODIFY marca_peca_id NUMBER NOT NULL;
ALTER TABLE peca ADD CONSTRAINT fk_peca_marca FOREIGN KEY (marca_peca_id) REFERENCES marca_peca(id);
CREATE INDEX idx_peca_marca ON peca(marca_peca_id);

-- 5. Carga inicial de produtos populares das marcas e categorias cadastradas
-- Óleos
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00101', 'Óleo Lubrax Valora 5W-30 API SP Sintético 1L',
       'Lubrificante 100% sintético para motores flex, gasolina e GNV de alta performance.', 0, 6, 32.00, 48.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Lubrax' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00101');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00102', 'Óleo Lubrax Tecno 10W-40 Semissintético 1L',
       'Lubrificante semissintético API SN para motores flex e gasolina.', 0, 6, 26.00, 39.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Lubrax' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00102');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00103', 'Óleo Petronas Selenia K 15W-40 Semissintético 1L',
       'Lubrificante semissintético recomendado para linha Fiat Fire e flex.', 0, 6, 27.00, 42.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Selenia' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00103');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00104', 'Óleo Petronas Selenia K Pure Energy 5W-30 1L',
       'Lubrificante 100% sintético para motores modernos Fiat/Stellantis.', 0, 4, 38.00, 56.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Selenia' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00104');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00105', 'Óleo Petronas Syntium 3000 5W-30 CoolTech 1L',
       'Lubrificante 100% sintético com controle térmico CoolTech.', 0, 6, 39.00, 59.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Syntium' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00105');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00106', 'Óleo Petronas Syntium 3000 XS 5W-40 1L',
       'Lubrificante 100% sintético ACEA A3/B4 para motores de alta exigência.', 0, 4, 42.00, 62.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Syntium' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00106');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00107', 'Óleo Mobil Super 3000 5W-30 D1 Sintético 1L',
       'Lubrificante sintético API SP / ILSAC GF-6A.', 0, 6, 38.00, 56.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mobil' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00107');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00108', 'Óleo Mobil Super Original 10W-40 Semissintético 1L',
       'Lubrificante semissintético de proteção estendida para motores flex.', 0, 6, 30.00, 45.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mobil' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00108');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00109', 'Óleo Motul 8100 X-Cess Gen2 5W-40 Sintético 1L',
       'Lubrificante 100% sintético importado de alto desempenho ACEA A3/B4.', 0, 4, 58.00, 85.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motul' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00109');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00110', 'Óleo Motul 6100 Synergie+ 10W-40 1L',
       'Lubrificante Technosynthese para motores aspirados e turbo.', 0, 4, 44.00, 65.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motul' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00110');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00111', 'Óleo Castrol Magnatec 5W-30 Stop-Start 1L',
       'Óleo 100% sintético com moléculas inteligentes anti-desgaste na partida.', 0, 6, 42.00, 64.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Castrol' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00111');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00112', 'Óleo Castrol Magnatec 5W-40 A3/B4 Sintético 1L',
       'Lubrificante sintético para motores flex e gasolina europeus e nacionais.', 0, 4, 45.00, 68.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Castrol' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00112');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00113', 'Óleo Ipiranga F1 Master Sintético 5W-30 SP 1L',
       'Lubrificante sintético API SP com alta proteção contra pré-ignição.', 0, 6, 33.00, 50.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Ipiranga' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00113');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00114', 'Óleo Motorcraft 5W-30 Full Synthetic 1L',
       'Lubrificante genuíno Ford norma WSS-M2C961-A1.', 0, 4, 42.00, 62.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motorcraft' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00114');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00115', 'Óleo ACDelco 5W-30 Dexos1 Gen3 Sintético 1L',
       'Lubrificante genuíno GM Chevrolet para motores turbo e aspirados.', 0, 6, 36.00, 54.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00115');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00116', 'Óleo Mopar MaxPro 0W-20 Sintético 1L',
       'Lubrificante genuíno Stellantis para Fiat Firefly, Jeep e Ram.', 0, 4, 44.00, 66.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mopar' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00116');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00117', 'Óleo Original VW Maxi Performance 5W-40 1L',
       'Lubrificante genuíno Volkswagen norma VW 508.88 / 509.99.', 0, 6, 46.00, 69.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Max original vw' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00117');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00118', 'Óleo Speedy Tech 5W-30 Sintético 1L',
       'Lubrificante automotivo sintético para motores flex e gasolina.', 0, 6, 24.00, 38.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Speedy' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00118');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00119', 'Óleo Falub Express 5W-30 Sintético 1L',
       'Lubrificante nacional sintético linha leve API SN/SP.', 0, 6, 22.00, 35.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Falub' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00119');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00120', 'Óleo Motril Synthetic 5W-30 API SP 1L',
       'Lubrificante sintético para revisões periódicas de motores leves.', 0, 4, 25.00, 39.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motril' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00120');

-- Condicionador de metais
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00121', 'Condicionador de Metais Miralub Radnaq 200ml',
       'Redutor de atrito para proteção do motor nas partidas a frio (trata até 5L de óleo).', 0, 4, 28.00, 48.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Condicionador de metais' AND mp.nome = 'Radnaq' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00121');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00122', 'Condicionador de Metais Militec-1 200ml',
       'Condicionador sintético de metais para motores, câmbios e diferenciais.', 0, 4, 65.00, 98.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Condicionador de metais' AND mp.nome = 'Outros' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00122');

-- Filtros de óleo
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00123', 'Filtro de Óleo ACDelco 88905845 (GM Onix/Prisma/Celta)',
       'Filtro de óleo blindado original linha Chevrolet.', 0, 5, 18.00, 32.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00123');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00124', 'Filtro de Óleo ACDelco 25FL5548 (VW Gol/Fox/Voyage)',
       'Filtro de óleo blindado aplicação motores VW EA111.', 0, 5, 17.00, 30.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00124');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00125', 'Filtro de Óleo Motorcraft BH2Z6731A (Ford Ka/Fiesta)',
       'Filtro de óleo original Ford linha Sigma e Rocam.', 0, 4, 22.00, 38.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00125');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00126', 'Filtro de Óleo Mopar 71754237 (Fiat/Jeep)',
       'Filtro de óleo genuíno Stellantis para Argo, Toro, Renegade e Compass.', 0, 4, 29.00, 49.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00126');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00127', 'Filtro de Óleo Original VW JZZ115561 (TSI/EA211)',
       'Filtro de óleo genuíno Volkswagen para Polo, Virtus, Up, Nivus e T-Cross.', 0, 4, 34.00, 56.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00127');

-- Filtros de ar
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00128', 'Filtro de Ar ACDelco 19350511 (Onix/Prisma)',
       'Elemento filtrante de ar do motor para linha Chevrolet Onix e Prisma.', 0, 4, 24.00, 42.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00128');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00129', 'Filtro de Ar Motorcraft GN159601AA (Ford Ka)',
       'Filtro de ar do motor original Ford Ka 1.0/1.5.', 0, 3, 28.00, 46.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00129');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00130', 'Filtro de Ar Mopar 51977574 (Toro/Compass/Renegade)',
       'Filtro de ar do motor genuíno Stellantis.', 0, 3, 42.00, 68.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00130');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00131', 'Filtro de Ar Original VW 04C129620C (Polo/Up/Gol MPI)',
       'Elemento filtrante de ar genuíno Volkswagen 1.0 MPI.', 0, 4, 34.00, 55.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00131');

-- Filtros de combustível
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00132', 'Filtro de Combustível ACDelco 25FC0225 (Flex)',
       'Filtro de combustível engate rápido para veículos flex nacionais.', 0, 6, 15.00, 28.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00132');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00133', 'Filtro de Combustível Mopar 51806073 (Fiat Flex)',
       'Filtro de combustível genuíno Fiat Fire/Firefly.', 0, 5, 19.00, 34.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00133');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00134', 'Filtro de Combustível Original VW 6QE201511C',
       'Filtro de combustível genuíno Volkswagen Gol/Fox/Voyage/Polo.', 0, 5, 22.00, 38.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00134');

-- Filtros de cabine (ar condicionado)
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00135', 'Filtro de Cabine ACDelco 19522071 (Onix/Prisma/Spin)',
       'Filtro de ar-condicionado original GM Chevrolet.', 0, 4, 21.00, 36.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00135');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00136', 'Filtro de Cabine Motorcraft E3BZ19N619A (Ka/Fiesta)',
       'Filtro antipólen original Ford.', 0, 4, 24.00, 40.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00136');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00137', 'Filtro de Cabine Mopar 52046268 (Argo/Cronos/Toro)',
       'Filtro de cabine original Stellantis.', 0, 4, 26.00, 44.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00137');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00138', 'Filtro de Cabine Original VW 6R0820367 (Gol/Polo/Virtus)',
       'Filtro de cabine genuíno Volkswagen.', 0, 4, 28.00, 48.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00138');

-- Outros produtos populares das marcas
INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00139', 'Aditivo Concentrado Para Radiador Radnaq Radier 1L',
       'Fluido orgânico concentrado anticorrosivo para sistema de arrefecimento.', 0, 6, 18.00, 32.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Outros' AND mp.nome = 'Radnaq' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00139');

INSERT INTO peca (empresa_id, tipo_peca_id, marca_peca_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PEC-00140', 'Fluido de Freio Radnaq DOT 4 500ml',
       'Fluido hidráulico de alto ponto de ebulição para sistemas de freio e embreagem.', 0, 6, 14.00, 26.00
FROM empresa e, tipo_peca tp, marca_peca mp, unidade_medida um
WHERE tp.nome = 'Outros' AND mp.nome = 'Radnaq' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa)
  AND NOT EXISTS (SELECT 1 FROM peca WHERE empresa_id = e.id AND codigo = 'PEC-00140');
