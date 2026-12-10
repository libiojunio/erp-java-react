package com.erp.comum.multitenancy;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.exception.BusinessException;

/**
 * Armazena o identificador da empresa ativa na thread atual da requisição.
 */
public final class TenantContext {

  private static final ThreadLocal<Long> CURRENT_TENANT = new ThreadLocal<>();

  private TenantContext() {
  }

  public static Long getTenantId() {
    return CURRENT_TENANT.get();
  }

  public static Long obterEmpresaAtivaId() {
    Long empresaId = CURRENT_TENANT.get();
    if (empresaId == null) {
      throw new BusinessException(MensagensComuns.ERRO_EMPRESA_NAO_IDENTIFICADA);
    }
    return empresaId;
  }

  public static void setTenantId(Long tenantId) {
    CURRENT_TENANT.set(tenantId);
  }

  public static void clear() {
    CURRENT_TENANT.remove();
  }
}
