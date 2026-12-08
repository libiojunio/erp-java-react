package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.veiculo.domain.Modelo;
import com.erp.veiculo.dto.ModeloFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class ModeloSpecification {

  private ModeloSpecification() {
  }

  public static Specification<Modelo> comFiltros(ModeloFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getMarcaIds() != null && !filtro.getMarcaIds().isEmpty()) {
        predicates.add(root.get("marca").get("id").in(filtro.getMarcaIds()));
      } else if (filtro.getMarcaId() != null) {
        predicates.add(cb.equal(root.get("marca").get("id"), filtro.getMarcaId()));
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
