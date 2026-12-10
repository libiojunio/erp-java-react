package com.erp.produto.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.Produto;
import com.erp.produto.dto.ProdutoFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class ProdutoSpecification {

  private ProdutoSpecification() {
  }

  public static Specification<Produto> comFiltros(Long empresaId, ProdutoFiltroForm filtro) {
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

      if (filtro.getTipoProdutoId() != null) {
        predicates.add(cb.equal(root.get("tipoProduto").get("id"), filtro.getTipoProdutoId()));
      }

      if (filtro.getMarcaProdutoId() != null) {
        predicates.add(cb.equal(root.get("marcaProduto").get("id"), filtro.getMarcaProdutoId()));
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
