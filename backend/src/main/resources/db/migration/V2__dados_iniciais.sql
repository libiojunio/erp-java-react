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

