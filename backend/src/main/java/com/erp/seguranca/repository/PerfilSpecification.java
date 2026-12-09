package com.erp.seguranca.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.dto.PerfilFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class PerfilSpecification {

  private PerfilSpecification() {
  }

  public static Specification<Perfil> comFiltros(PerfilFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getNome() != null && !filtro.getNome().trim().isEmpty()) {
        String pattern = "%" + filtro.getNome().trim().toLowerCase() + "%";
        Predicate matchNome = cb.like(cb.lower(root.get("nome")), pattern);
        Predicate matchDescricao = cb.like(cb.lower(cb.coalesce(root.get("descricao"), "")), pattern);
        predicates.add(cb.or(matchNome, matchDescricao));
      }

      List<SituacaoRegistroEnum> situacoes = EnumPersistivelUtils.fromValores(
          SituacaoRegistroEnum.class,
          filtro.getSituacoes()
      );
      if (!situacoes.isEmpty()) {
        predicates.add(root.get("situacao").in(situacoes));
      }

      return cb.and(predicates.toArray(new Predicate[0]));
    };
  }
}
