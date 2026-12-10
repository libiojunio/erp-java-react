package com.erp.venda.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.venda.domain.Venda;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.dto.VendaFiltroForm;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class VendaSpecification {

  private VendaSpecification() {
  }

  public static Specification<Venda> comFiltros(Long empresaId, VendaFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();
      predicates.add(cb.equal(root.get("empresaId"), empresaId));

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getVeiculoId() != null) {
        predicates.add(cb.equal(root.get("veiculo").get("id"), filtro.getVeiculoId()));
      }

      if (filtro.getPlaca() != null && !filtro.getPlaca().trim().isEmpty()) {
        String placaLimpa = filtro.getPlaca().replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        if (!placaLimpa.isEmpty()) {
          predicates.add(cb.like(root.get("veiculo").get("placa"), "%" + placaLimpa + "%"));
        }
      }

      if (filtro.getClienteNome() != null && !filtro.getClienteNome().trim().isEmpty()) {
        String pattern = "%" + filtro.getClienteNome().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("cliente").get("nomeRazaoSocial")), pattern));
      }

      List<StatusVendaEnum> statuses = EnumPersistivelUtils.fromValores(StatusVendaEnum.class, filtro.getStatuses());
      if (!statuses.isEmpty()) {
        predicates.add(root.get("status").in(statuses));
      }

      if (filtro.getFormaPagamentoIds() != null && !filtro.getFormaPagamentoIds().isEmpty()) {
        predicates.add(root.get("formaPagamento").get("id").in(filtro.getFormaPagamentoIds()));
      }

      if (filtro.getDataInicio() != null) {
        predicates.add(cb.greaterThanOrEqualTo(root.get("dataVenda"), filtro.getDataInicio().atStartOfDay()));
      }

      if (filtro.getDataFim() != null) {
        predicates.add(cb.lessThan(root.get("dataVenda"), filtro.getDataFim().plusDays(1).atStartOfDay()));
      }

      return cb.and(predicates.toArray(new Predicate[0]));
    };
  }
}
