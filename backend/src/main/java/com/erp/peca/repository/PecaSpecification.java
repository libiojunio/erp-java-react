package com.erp.peca.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.peca.domain.Peca;
import com.erp.peca.dto.PecaFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class PecaSpecification {

  private PecaSpecification() {
  }

  public static Specification<Peca> comFiltros(Long empresaId, PecaFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();
      predicates.add(cb.equal(root.get("empresaId"), empresaId));

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getCodigo() != null && !filtro.getCodigo().trim().isEmpty()) {
        String pattern = "%" + filtro.getCodigo().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("codigo")), pattern));
      }

      if (filtro.getNome() != null && !filtro.getNome().trim().isEmpty()) {
        String pattern = "%" + filtro.getNome().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("nome")), pattern));
      }

      if (filtro.getTipoPecaId() != null) {
        predicates.add(cb.equal(root.get("tipoPeca").get("id"), filtro.getTipoPecaId()));
      }

      if (filtro.getMarcaPecaId() != null) {
        predicates.add(cb.equal(root.get("marcaPeca").get("id"), filtro.getMarcaPecaId()));
      }

      if (Boolean.TRUE.equals(filtro.getApenasEstoqueBaixo())) {
        predicates.add(cb.lessThanOrEqualTo(root.get("estoqueAtual"), root.get("estoqueMinimo")));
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
