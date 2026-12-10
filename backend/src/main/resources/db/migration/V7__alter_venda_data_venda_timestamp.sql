-- ============================================================================
-- V7__alter_venda_data_venda_timestamp.sql
-- Delta Lubrificantes - Armazena hora e minutos no campo data_venda da venda
-- ============================================================================

ALTER TABLE venda MODIFY data_venda TIMESTAMP;
