package com.erp.fornecedor.repository;

import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.fornecedor.dto.FornecedorFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class FornecedorSpecification {

  private FornecedorSpecification() {
  }

  public static Specification<Fornecedor> comFiltros(Long empresaId, FornecedorFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();
      predicates.add(cb.equal(root.get("empresaId"), empresaId));

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getNomeRazaoSocial() != null && !filtro.getNomeRazaoSocial().trim().isEmpty()) {
        String pattern = "%" + filtro.getNomeRazaoSocial().trim().toLowerCase() + "%";
        predicates.add(cb.or(
            cb.like(cb.lower(root.get("nomeRazaoSocial")), pattern),
            cb.like(cb.lower(cb.coalesce(root.get("nomeFantasia"), "")), pattern)
        ));
      }

      if (filtro.getDocumento() != null && !filtro.getDocumento().trim().isEmpty()) {
        String docLimpo = filtro.getDocumento().replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        if (!docLimpo.isEmpty()) {
          predicates.add(cb.like(root.get("documento"), "%" + docLimpo + "%"));
        }
      }

      List<TipoPessoaEnum> tipos = EnumPersistivelUtils.fromValores(TipoPessoaEnum.class, filtro.getTiposPessoa());
      if (!tipos.isEmpty()) {
        predicates.add(root.get("tipoPessoa").in(tipos));
      }

      List<SituacaoRegistroEnum> situacoes = EnumPersistivelUtils.fromValores(SituacaoRegistroEnum.class, filtro.getSituacoes());
      if (!situacoes.isEmpty()) {
        predicates.add(root.get("situacao").in(situacoes));
      }

      return cb.and(predicates.toArray(new Predicate[0]));
    };
  }
}
