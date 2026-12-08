package com.erp.comum.context;

import com.erp.comum.multitenancy.TenantContext;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Contexto de execução da requisição atual disponibilizado aos mapeadores de entidades.
 */
@Getter
@Builder
@AllArgsConstructor
public class ContextoErp {

  private final Long empresaAtivaId;
  private final String usuarioEmail;

  @Builder.Default
  private final Set<String> perfis = Collections.emptySet();

  public boolean possuiPerfil(String perfil) {
    if (perfil == null || perfis == null) {
      return false;
    }
    return perfis.contains(perfil);
  }

  public static ContextoErp atual() {
    Long empresaId = TenantContext.getTenantId();
    String email = null;
    Set<String> authorities = new LinkedHashSet<>();

    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth != null && auth.isAuthenticated()) {
      email = auth.getName();
      if (auth.getAuthorities() != null) {
        for (GrantedAuthority authority : auth.getAuthorities()) {
          if (authority != null && authority.getAuthority() != null) {
            authorities.add(authority.getAuthority());
          }
        }
      }
    }

    return ContextoErp.builder()
        .empresaAtivaId(empresaId)
        .usuarioEmail(email)
        .perfis(Collections.unmodifiableSet(authorities))
        .build();
  }
}
