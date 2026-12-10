package com.erp.produto.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.MotivoBaixaEstoque;
import com.erp.produto.dto.MotivoBaixaEstoqueFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class MotivoBaixaEstoqueSpecification {

  private MotivoBaixaEstoqueSpecification() {
  }

  public static Specification<MotivoBaixaEstoque> comFiltros(MotivoBaixaEstoqueFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getNome() != null && !filtro.getNome().trim().isEmpty()) {
        String pattern = "%" + filtro.getNome().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("nome")), pattern));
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
