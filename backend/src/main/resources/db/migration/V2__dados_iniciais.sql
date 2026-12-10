-- ============================================================================
-- V2__dados_iniciais.sql
-- Delta Lubrificantes - Carga inicial do sistema (Perfis, Empresa única,
-- Administrador inicial e catálogo básico de marcas, modelos e cores)
-- ============================================================================

-- 1. Perfis de Acesso
INSERT INTO perfil (nome, descricao, situacao, criado_por)
VALUES ('ROLE_ADMIN', 'Administrador do Sistema', 1, 'SISTEMA');

INSERT INTO perfil (nome, descricao, situacao, criado_por)
VALUES ('ROLE_OPERADOR', 'Operador do Sistema', 1, 'SISTEMA');

-- 2. Empresa Inicial (única)
INSERT INTO empresa (razao_social, nome_fantasia, situacao, criado_por)
VALUES ('DELTA LUBRIFICANTES', 'Delta Lubrificantes', 1, 'SISTEMA');

-- 3. Usuário Administrador Inicial (sincronizado com BCrypt no DataInitializer)
INSERT INTO usuario (nome, email, senha, situacao, email_confirmado, confirmado_em, tentativas_login_falhas, criado_por)
VALUES ('Administrador', 'libiojss@gmail.com', 'PENDENTE_BCRYPT', 1, 1, CURRENT_TIMESTAMP, 0, 'SISTEMA');

INSERT INTO usuario_perfil (usuario_id, perfil_id)
SELECT u.id, p.id FROM usuario u, perfil p
WHERE u.email = 'libiojss@gmail.com' AND p.nome = 'ROLE_ADMIN';

INSERT INTO usuario_empresa (usuario_id, empresa_id, padrao)
SELECT u.id, e.id, 1 FROM usuario u, empresa e
WHERE u.email = 'libiojss@gmail.com' AND e.razao_social = 'DELTA LUBRIFICANTES';

-- ============================================================================
-- V9__seed_marcas_modelos_cores.sql
-- Carga inicial de Cores básicas e Marcas/Modelos populares no Brasil (1990-2026)
-- ============================================================================

-- Cores básicas populares
INSERT INTO cor (nome) VALUES ('Amarelo');
INSERT INTO cor (nome) VALUES ('Azul');
INSERT INTO cor (nome) VALUES ('Bege');
INSERT INTO cor (nome) VALUES ('Bordô');
INSERT INTO cor (nome) VALUES ('Branco');
INSERT INTO cor (nome) VALUES ('Cinza');
INSERT INTO cor (nome) VALUES ('Dourado');
INSERT INTO cor (nome) VALUES ('Grafite');
INSERT INTO cor (nome) VALUES ('Laranja');
INSERT INTO cor (nome) VALUES ('Marrom');
INSERT INTO cor (nome) VALUES ('Prata');
INSERT INTO cor (nome) VALUES ('Preto');
INSERT INTO cor (nome) VALUES ('Rosa');
INSERT INTO cor (nome) VALUES ('Roxo');
INSERT INTO cor (nome) VALUES ('Verde');
INSERT INTO cor (nome) VALUES ('Vermelho');

-- Marcas populares no Brasil (1990 a 2026)
INSERT INTO marca (nome) VALUES ('Audi');
INSERT INTO marca (nome) VALUES ('BMW');
INSERT INTO marca (nome) VALUES ('BYD');
INSERT INTO marca (nome) VALUES ('Caoa Chery');
INSERT INTO marca (nome) VALUES ('Chevrolet');
INSERT INTO marca (nome) VALUES ('Citroën');
INSERT INTO marca (nome) VALUES ('Fiat');
INSERT INTO marca (nome) VALUES ('Ford');
INSERT INTO marca (nome) VALUES ('GWM');
INSERT INTO marca (nome) VALUES ('Honda');
INSERT INTO marca (nome) VALUES ('Hyundai');
INSERT INTO marca (nome) VALUES ('Iveco');
INSERT INTO marca (nome) VALUES ('Jeep');
INSERT INTO marca (nome) VALUES ('Kia');
INSERT INTO marca (nome) VALUES ('Mercedes-Benz');
INSERT INTO marca (nome) VALUES ('Mitsubishi');
INSERT INTO marca (nome) VALUES ('Nissan');
INSERT INTO marca (nome) VALUES ('Peugeot');
INSERT INTO marca (nome) VALUES ('Renault');
INSERT INTO marca (nome) VALUES ('Scania');
INSERT INTO marca (nome) VALUES ('Suzuki');
INSERT INTO marca (nome) VALUES ('Toyota');
INSERT INTO marca (nome) VALUES ('Volkswagen');
INSERT INTO marca (nome) VALUES ('Volvo');

-- Modelos Volkswagen
INSERT INTO modelo (marca_id, nome) SELECT id, 'Amarok' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fox' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fusca' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Gol' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Golf' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Jetta' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Kombi' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Nivus' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Parati' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Polo' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Santana' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Saveiro' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'SpaceFox' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'T-Cross' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Taos' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tera' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tiguan' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Up!' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Virtus' FROM marca WHERE nome = 'Volkswagen';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Voyage' FROM marca WHERE nome = 'Volkswagen';

-- Modelos Chevrolet
INSERT INTO modelo (marca_id, nome) SELECT id, 'Astra' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Blazer' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Celta' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Classic' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Cobalt' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Corsa' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Cruze' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Equinox' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Kadett' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Meriva' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Montana' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Monza' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Omega' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Onix' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Onix Plus' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Prisma' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'S10' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Spin' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tracker' FROM marca WHERE nome = 'Chevrolet';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Vectra' FROM marca WHERE nome = 'Chevrolet';

-- Modelos Fiat
INSERT INTO modelo (marca_id, nome) SELECT id, 'Argo' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Bravo' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Cronos' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Doblo' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Ducato' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Elba' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fastback' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fiorino' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Grand Siena' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Idea' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Linea' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Marea' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Mobi' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Palio' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Pulse' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Punto' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Siena' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Stilo' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Strada' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tempra' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Toro' FROM marca WHERE nome = 'Fiat';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Uno' FROM marca WHERE nome = 'Fiat';

-- Modelos Ford
INSERT INTO modelo (marca_id, nome) SELECT id, 'Belina' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Courier' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'EcoSport' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Escort' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'F-250' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fiesta' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Focus' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fusion' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Ka' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Maverick' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Pampa' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Ranger' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Territory' FROM marca WHERE nome = 'Ford';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Verona' FROM marca WHERE nome = 'Ford';

-- Modelos Toyota
INSERT INTO modelo (marca_id, nome) SELECT id, 'Bandeirante' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Corolla' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Corolla Cross' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Etios' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Hilux' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'RAV4' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'SW4' FROM marca WHERE nome = 'Toyota';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Yaris' FROM marca WHERE nome = 'Toyota';

-- Modelos Honda
INSERT INTO modelo (marca_id, nome) SELECT id, 'City' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Civic' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'CR-V' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fit' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'HR-V' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'WR-V' FROM marca WHERE nome = 'Honda';
INSERT INTO modelo (marca_id, nome) SELECT id, 'ZR-V' FROM marca WHERE nome = 'Honda';

-- Modelos Hyundai
INSERT INTO modelo (marca_id, nome) SELECT id, 'Azera' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Creta' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'HB20' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'HB20S' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'i30' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'ix35' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Santa Fe' FROM marca WHERE nome = 'Hyundai';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tucson' FROM marca WHERE nome = 'Hyundai';

-- Modelos Renault
INSERT INTO modelo (marca_id, nome) SELECT id, 'Captur' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Clio' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Duster' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Fluence' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Kardian' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Kwid' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Logan' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Master' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Megane' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Oroch' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Sandero' FROM marca WHERE nome = 'Renault';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Scenic' FROM marca WHERE nome = 'Renault';

-- Modelos Nissan
INSERT INTO modelo (marca_id, nome) SELECT id, 'Frontier' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Kicks' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Livina' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'March' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Sentra' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tiida' FROM marca WHERE nome = 'Nissan';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Versa' FROM marca WHERE nome = 'Nissan';

-- Modelos Jeep
INSERT INTO modelo (marca_id, nome) SELECT id, 'Commander' FROM marca WHERE nome = 'Jeep';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Compass' FROM marca WHERE nome = 'Jeep';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Renegade' FROM marca WHERE nome = 'Jeep';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Wrangler' FROM marca WHERE nome = 'Jeep';

-- Modelos Peugeot
INSERT INTO modelo (marca_id, nome) SELECT id, '206' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '207' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '208' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '2008' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '307' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '308' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, '3008' FROM marca WHERE nome = 'Peugeot';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Partner' FROM marca WHERE nome = 'Peugeot';

-- Modelos Citroën
INSERT INTO modelo (marca_id, nome) SELECT id, 'Aircross' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Basalt' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Berlingo' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'C3' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'C4 Cactus' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'C4 Pallas' FROM marca WHERE nome = 'Citroën';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Xsara Picasso' FROM marca WHERE nome = 'Citroën';

-- Modelos Mitsubishi
INSERT INTO modelo (marca_id, nome) SELECT id, 'ASX' FROM marca WHERE nome = 'Mitsubishi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Eclipse Cross' FROM marca WHERE nome = 'Mitsubishi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'L200 Triton' FROM marca WHERE nome = 'Mitsubishi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Outlander' FROM marca WHERE nome = 'Mitsubishi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Pajero' FROM marca WHERE nome = 'Mitsubishi';

-- Modelos BYD e GWM
INSERT INTO modelo (marca_id, nome) SELECT id, 'Dolphin' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Dolphin Mini' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'King' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Seal' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Song Plus' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Yuan Plus' FROM marca WHERE nome = 'BYD';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Haval H6' FROM marca WHERE nome = 'GWM';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Ora 03' FROM marca WHERE nome = 'GWM';

-- Modelos Caoa Chery, Kia, Suzuki
INSERT INTO modelo (marca_id, nome) SELECT id, 'Arrizo 6' FROM marca WHERE nome = 'Caoa Chery';
INSERT INTO modelo (marca_id, nome) SELECT id, 'QQ' FROM marca WHERE nome = 'Caoa Chery';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tiggo 5X' FROM marca WHERE nome = 'Caoa Chery';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tiggo 7' FROM marca WHERE nome = 'Caoa Chery';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tiggo 8' FROM marca WHERE nome = 'Caoa Chery';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Bongo' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Cerato' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Picanto' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Sorento' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Soul' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Sportage' FROM marca WHERE nome = 'Kia';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Grand Vitara' FROM marca WHERE nome = 'Suzuki';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Jimny' FROM marca WHERE nome = 'Suzuki';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Vitara' FROM marca WHERE nome = 'Suzuki';

-- Modelos Premium e Utilitários/Caminhões (Audi, BMW, Mercedes-Benz, Volvo, Scania, Iveco)
INSERT INTO modelo (marca_id, nome) SELECT id, 'A3' FROM marca WHERE nome = 'Audi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'A4' FROM marca WHERE nome = 'Audi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Q3' FROM marca WHERE nome = 'Audi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Q5' FROM marca WHERE nome = 'Audi';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Série 1' FROM marca WHERE nome = 'BMW';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Série 3' FROM marca WHERE nome = 'BMW';
INSERT INTO modelo (marca_id, nome) SELECT id, 'X1' FROM marca WHERE nome = 'BMW';
INSERT INTO modelo (marca_id, nome) SELECT id, 'X3' FROM marca WHERE nome = 'BMW';
INSERT INTO modelo (marca_id, nome) SELECT id, 'X5' FROM marca WHERE nome = 'BMW';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Accelo' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Atego' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Classe A' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Classe C' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'GLA' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Sprinter' FROM marca WHERE nome = 'Mercedes-Benz';
INSERT INTO modelo (marca_id, nome) SELECT id, 'FH 460' FROM marca WHERE nome = 'Volvo';
INSERT INTO modelo (marca_id, nome) SELECT id, 'FH 540' FROM marca WHERE nome = 'Volvo';
INSERT INTO modelo (marca_id, nome) SELECT id, 'XC40' FROM marca WHERE nome = 'Volvo';
INSERT INTO modelo (marca_id, nome) SELECT id, 'XC60' FROM marca WHERE nome = 'Volvo';
INSERT INTO modelo (marca_id, nome) SELECT id, 'G 420' FROM marca WHERE nome = 'Scania';
INSERT INTO modelo (marca_id, nome) SELECT id, 'R 450' FROM marca WHERE nome = 'Scania';
INSERT INTO modelo (marca_id, nome) SELECT id, 'R 500' FROM marca WHERE nome = 'Scania';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Daily' FROM marca WHERE nome = 'Iveco';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Stralis' FROM marca WHERE nome = 'Iveco';
INSERT INTO modelo (marca_id, nome) SELECT id, 'Tector' FROM marca WHERE nome = 'Iveco';



-- ============================================================================
-- Carga inicial de Unidades de Medida, Formas de Pagamento, Motivos de Baixa,
-- Tipos de Produto, Marcas de Produto e Catálogo Inicial de Produtos
-- ============================================================================

-- Unidades de Medida
INSERT INTO unidade_medida (nome) VALUES ('Unidade (UN)');
INSERT INTO unidade_medida (nome) VALUES ('Litro (L)');
INSERT INTO unidade_medida (nome) VALUES ('Mililitro (ML)');
INSERT INTO unidade_medida (nome) VALUES ('Quilograma (KG)');
INSERT INTO unidade_medida (nome) VALUES ('Kit (KIT)');
INSERT INTO unidade_medida (nome) VALUES ('Caixa (CX)');
INSERT INTO unidade_medida (nome) VALUES ('Par (PAR)');

-- Formas de Pagamento
INSERT INTO forma_pagamento (nome, permite_parcelamento, maximo_parcelas) VALUES ('PIX', 0, 1);
INSERT INTO forma_pagamento (nome, permite_parcelamento, maximo_parcelas) VALUES ('Dinheiro', 0, 1);
INSERT INTO forma_pagamento (nome, permite_parcelamento, maximo_parcelas) VALUES ('Cartão de Crédito', 1, 24);
INSERT INTO forma_pagamento (nome, permite_parcelamento, maximo_parcelas) VALUES ('Cartão de Débito', 0, 1);
INSERT INTO forma_pagamento (nome, permite_parcelamento, maximo_parcelas) VALUES ('Faturado / A Prazo', 1, 24);

-- Motivos de Baixa de Estoque
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Item estragado / danificado');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Furto / roubo');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Extravio / desaparecimento');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Produto vencido / validade expirada');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Uso interno / consumo próprio');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Avaria no transporte / manuseio');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Ajuste de inventário / divergência de contagem');
INSERT INTO motivo_baixa_estoque (nome) VALUES ('Devolução ao fornecedor');

-- Tipos de Produto
INSERT INTO tipo_produto (nome) VALUES ('Lubrificante');
INSERT INTO tipo_produto (nome) VALUES ('Filtro');
INSERT INTO tipo_produto (nome) VALUES ('Aditivo / Fluido');
INSERT INTO tipo_produto (nome) VALUES ('Freio');
INSERT INTO tipo_produto (nome) VALUES ('Correia / Tensor');
INSERT INTO tipo_produto (nome) VALUES ('Ignição / Elétrica');
INSERT INTO tipo_produto (nome) VALUES ('Suspensão / Direção');
INSERT INTO tipo_produto (nome) VALUES ('Óleo');
INSERT INTO tipo_produto (nome) VALUES ('Condicionador de metais');
INSERT INTO tipo_produto (nome) VALUES ('Filtros de óleo');
INSERT INTO tipo_produto (nome) VALUES ('Filtros de ar');
INSERT INTO tipo_produto (nome) VALUES ('Filtros de combustível');
INSERT INTO tipo_produto (nome) VALUES ('Filtros de cabine (ar condicionado)');
INSERT INTO tipo_produto (nome) VALUES ('Outros');

-- Marcas de Produto
INSERT INTO marca_produto (nome) VALUES ('Radnaq');
INSERT INTO marca_produto (nome) VALUES ('Speedy');
INSERT INTO marca_produto (nome) VALUES ('Falub');
INSERT INTO marca_produto (nome) VALUES ('Lubrax');
INSERT INTO marca_produto (nome) VALUES ('Selenia');
INSERT INTO marca_produto (nome) VALUES ('Syntium');
INSERT INTO marca_produto (nome) VALUES ('Motorcraft');
INSERT INTO marca_produto (nome) VALUES ('Acdelco');
INSERT INTO marca_produto (nome) VALUES ('Mopar');
INSERT INTO marca_produto (nome) VALUES ('Motril');
INSERT INTO marca_produto (nome) VALUES ('Max original vw');
INSERT INTO marca_produto (nome) VALUES ('Mobil');
INSERT INTO marca_produto (nome) VALUES ('Motul');
INSERT INTO marca_produto (nome) VALUES ('Castrol');
INSERT INTO marca_produto (nome) VALUES ('Ipiranga');
INSERT INTO marca_produto (nome) VALUES ('Outros');

-- Produtos populares das marcas e categorias cadastradas
-- Óleos
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00101', 'Óleo Lubrax Valora 5W-30 API SP Sintético 1L',
       'Lubrificante 100% sintético para motores flex, gasolina e GNV de alta performance.', 0, 6, 32.00, 48.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Lubrax' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00102', 'Óleo Lubrax Tecno 10W-40 Semissintético 1L',
       'Lubrificante semissintético API SN para motores flex e gasolina.', 0, 6, 26.00, 39.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Lubrax' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00103', 'Óleo Petronas Selenia K 15W-40 Semissintético 1L',
       'Lubrificante semissintético recomendado para linha Fiat Fire e flex.', 0, 6, 27.00, 42.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Selenia' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00104', 'Óleo Petronas Selenia K Pure Energy 5W-30 1L',
       'Lubrificante 100% sintético para motores modernos Fiat/Stellantis.', 0, 4, 38.00, 56.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Selenia' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00105', 'Óleo Petronas Syntium 3000 5W-30 CoolTech 1L',
       'Lubrificante 100% sintético com controle térmico CoolTech.', 0, 6, 39.00, 59.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Syntium' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00106', 'Óleo Petronas Syntium 3000 XS 5W-40 1L',
       'Lubrificante 100% sintético ACEA A3/B4 para motores de alta exigência.', 0, 4, 42.00, 62.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Syntium' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00107', 'Óleo Mobil Super 3000 5W-30 D1 Sintético 1L',
       'Lubrificante sintético API SP / ILSAC GF-6A.', 0, 6, 38.00, 56.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mobil' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00108', 'Óleo Mobil Super Original 10W-40 Semissintético 1L',
       'Lubrificante semissintético de proteção estendida para motores flex.', 0, 6, 30.00, 45.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mobil' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00109', 'Óleo Motul 8100 X-Cess Gen2 5W-40 Sintético 1L',
       'Lubrificante 100% sintético importado de alto desempenho ACEA A3/B4.', 0, 4, 58.00, 85.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motul' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00110', 'Óleo Motul 6100 Synergie+ 10W-40 1L',
       'Lubrificante Technosynthese para motores aspirados e turbo.', 0, 4, 44.00, 65.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motul' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00111', 'Óleo Castrol Magnatec 5W-30 Stop-Start 1L',
       'Óleo 100% sintético com moléculas inteligentes anti-desgaste na partida.', 0, 6, 42.00, 64.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Castrol' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00112', 'Óleo Castrol Magnatec 5W-40 A3/B4 Sintético 1L',
       'Lubrificante sintético para motores flex e gasolina europeus e nacionais.', 0, 4, 45.00, 68.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Castrol' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00113', 'Óleo Ipiranga F1 Master Sintético 5W-30 SP 1L',
       'Lubrificante sintético API SP com alta proteção contra pré-ignição.', 0, 6, 33.00, 50.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Ipiranga' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00114', 'Óleo Motorcraft 5W-30 Full Synthetic 1L',
       'Lubrificante genuíno Ford norma WSS-M2C961-A1.', 0, 4, 42.00, 62.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motorcraft' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00115', 'Óleo ACDelco 5W-30 Dexos1 Gen3 Sintético 1L',
       'Lubrificante genuíno GM Chevrolet para motores turbo e aspirados.', 0, 6, 36.00, 54.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00116', 'Óleo Mopar MaxPro 0W-20 Sintético 1L',
       'Lubrificante genuíno Stellantis para Fiat Firefly, Jeep e Ram.', 0, 4, 44.00, 66.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Mopar' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00117', 'Óleo Original VW Maxi Performance 5W-40 1L',
       'Lubrificante genuíno Volkswagen norma VW 508.88 / 509.99.', 0, 6, 46.00, 69.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Max original vw' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00118', 'Óleo Speedy Tech 5W-30 Sintético 1L',
       'Lubrificante automotivo sintético para motores flex e gasolina.', 0, 6, 24.00, 38.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Speedy' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00119', 'Óleo Falub Express 5W-30 Sintético 1L',
       'Lubrificante nacional sintético linha leve API SN/SP.', 0, 6, 22.00, 35.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Falub' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00120', 'Óleo Motril Synthetic 5W-30 API SP 1L',
       'Lubrificante sintético para revisões periódicas de motores leves.', 0, 4, 25.00, 39.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Óleo' AND mp.nome = 'Motril' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Condicionador de metais
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00121', 'Condicionador de Metais Miralub Radnaq 200ml',
       'Redutor de atrito para proteção do motor nas partidas a frio (trata até 5L de óleo).', 0, 4, 28.00, 48.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Condicionador de metais' AND mp.nome = 'Radnaq' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00122', 'Condicionador de Metais Militec-1 200ml',
       'Condicionador sintético de metais para motores, câmbios e diferenciais.', 0, 4, 65.00, 98.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Condicionador de metais' AND mp.nome = 'Outros' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Filtros de óleo
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00123', 'Filtro de Óleo ACDelco 88905845 (GM Onix/Prisma/Celta)',
       'Filtro de óleo blindado original linha Chevrolet.', 0, 5, 18.00, 32.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00124', 'Filtro de Óleo ACDelco 25FL5548 (VW Gol/Fox/Voyage)',
       'Filtro de óleo blindado aplicação motores VW EA111.', 0, 5, 17.00, 30.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00125', 'Filtro de Óleo Motorcraft BH2Z6731A (Ford Ka/Fiesta)',
       'Filtro de óleo original Ford linha Sigma e Rocam.', 0, 4, 22.00, 38.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00126', 'Filtro de Óleo Mopar 71754237 (Fiat/Jeep)',
       'Filtro de óleo genuíno Stellantis para Argo, Toro, Renegade e Compass.', 0, 4, 29.00, 49.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00127', 'Filtro de Óleo Original VW JZZ115561 (TSI/EA211)',
       'Filtro de óleo genuíno Volkswagen para Polo, Virtus, Up, Nivus e T-Cross.', 0, 4, 34.00, 56.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de óleo' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Filtros de ar
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00128', 'Filtro de Ar ACDelco 19350511 (Onix/Prisma)',
       'Elemento filtrante de ar do motor para linha Chevrolet Onix e Prisma.', 0, 4, 24.00, 42.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00129', 'Filtro de Ar Motorcraft GN159601AA (Ford Ka)',
       'Filtro de ar do motor original Ford Ka 1.0/1.5.', 0, 3, 28.00, 46.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00130', 'Filtro de Ar Mopar 51977574 (Toro/Compass/Renegade)',
       'Filtro de ar do motor genuíno Stellantis.', 0, 3, 42.00, 68.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00131', 'Filtro de Ar Original VW 04C129620C (Polo/Up/Gol MPI)',
       'Elemento filtrante de ar genuíno Volkswagen 1.0 MPI.', 0, 4, 34.00, 55.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de ar' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Filtros de combustível
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00132', 'Filtro de Combustível ACDelco 25FC0225 (Flex)',
       'Filtro de combustível engate rápido para veículos flex nacionais.', 0, 6, 15.00, 28.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00133', 'Filtro de Combustível Mopar 51806073 (Fiat Flex)',
       'Filtro de combustível genuíno Fiat Fire/Firefly.', 0, 5, 19.00, 34.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00134', 'Filtro de Combustível Original VW 6QE201511C',
       'Filtro de combustível genuíno Volkswagen Gol/Fox/Voyage/Polo.', 0, 5, 22.00, 38.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de combustível' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Filtros de cabine (ar condicionado)
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00135', 'Filtro de Cabine ACDelco 19522071 (Onix/Prisma/Spin)',
       'Filtro de ar-condicionado original GM Chevrolet.', 0, 4, 21.00, 36.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Acdelco' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00136', 'Filtro de Cabine Motorcraft E3BZ19N619A (Ka/Fiesta)',
       'Filtro antipólen original Ford.', 0, 4, 24.00, 40.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Motorcraft' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00137', 'Filtro de Cabine Mopar 52046268 (Argo/Cronos/Toro)',
       'Filtro de cabine original Stellantis.', 0, 4, 26.00, 44.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Mopar' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00138', 'Filtro de Cabine Original VW 6R0820367 (Gol/Polo/Virtus)',
       'Filtro de cabine genuíno Volkswagen.', 0, 4, 28.00, 48.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Filtros de cabine (ar condicionado)' AND mp.nome = 'Max original vw' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);

-- Outros produtos populares das marcas
INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00139', 'Aditivo Concentrado Para Radiador Radnaq Radier 1L',
       'Fluido orgânico concentrado anticorrosivo para sistema de arrefecimento.', 0, 6, 18.00, 32.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Outros' AND mp.nome = 'Radnaq' AND um.nome = 'Litro (L)'
  AND e.id = (SELECT MIN(id) FROM empresa);

INSERT INTO produto (empresa_id, tipo_produto_id, marca_produto_id, unidade_medida_id, codigo, nome, descricao, estoque_atual, estoque_minimo, ultimo_custo, preco_venda)
SELECT e.id, tp.id, mp.id, um.id, 'PRD-00140', 'Fluido de Freio Radnaq DOT 4 500ml',
       'Fluido hidráulico de alto ponto de ebulição para sistemas de freio e embreagem.', 0, 6, 14.00, 26.00
FROM empresa e, tipo_produto tp, marca_produto mp, unidade_medida um
WHERE tp.nome = 'Outros' AND mp.nome = 'Radnaq' AND um.nome = 'Unidade (UN)'
  AND e.id = (SELECT MIN(id) FROM empresa);
