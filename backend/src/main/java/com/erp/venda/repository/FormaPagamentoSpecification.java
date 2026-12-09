package com.erp.venda.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.venda.domain.FormaPagamento;
import com.erp.venda.dto.FormaPagamentoFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class FormaPagamentoSpecification {

  private FormaPagamentoSpecification() {
  }

  public static Specification<FormaPagamento> comFiltros(FormaPagamentoFiltroForm filtro) {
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
