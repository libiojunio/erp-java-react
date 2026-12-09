-- ============================================================================
-- V5__parcelamento_venda_e_forma_pagamento.sql
-- Delta Lubrificantes - Configuração de parcelamento em Forma de Pagamento
-- e quantidade de parcelas (1x a 24x) na Venda
-- ============================================================================

-- 1. Configuração de parcelamento em forma_pagamento
ALTER TABLE forma_pagamento ADD permite_parcelamento NUMBER(1) DEFAULT 0 NOT NULL;
ALTER TABLE forma_pagamento ADD maximo_parcelas NUMBER(3) DEFAULT 1 NOT NULL;

UPDATE forma_pagamento
SET permite_parcelamento = 1,
    maximo_parcelas = 24
WHERE UPPER(nome) LIKE '%CRÉDITO%'
   OR UPPER(nome) LIKE '%CREDITO%'
   OR UPPER(nome) LIKE '%PRAZO%';

-- 2. Quantidade de parcelas utilizada na venda
ALTER TABLE venda ADD quantidade_parcelas NUMBER(3) DEFAULT 1 NOT NULL;
