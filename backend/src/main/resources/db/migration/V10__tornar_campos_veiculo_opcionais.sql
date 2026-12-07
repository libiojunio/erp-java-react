-- ============================================================================
-- V10__tornar_campos_veiculo_opcionais.sql
-- Torna opcionais marca_id, modelo_id, ano_fabricacao e cor_id em veiculo.
-- Permanecem obrigatórios apenas tipo, placa e vínculo com cliente.
-- ============================================================================

ALTER TABLE veiculo MODIFY (marca_id NULL);
ALTER TABLE veiculo MODIFY (modelo_id NULL);
ALTER TABLE veiculo MODIFY (ano_fabricacao NULL);
ALTER TABLE veiculo MODIFY (cor_id NULL);
