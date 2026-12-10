package com.erp.venda.repository;

import com.erp.venda.domain.VendaItem;
import com.erp.venda.domain.enums.StatusVendaEnum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VendaItemRepository extends JpaRepository<VendaItem, Long> {

  boolean existsByPecaId(Long pecaId);

  boolean existsByPecaIdAndVendaStatus(Long pecaId, StatusVendaEnum status);

  boolean existsByPecaTipoPecaIdAndVendaStatus(Long tipoPecaId, StatusVendaEnum status);

  boolean existsByPecaMarcaPecaIdAndVendaStatus(Long marcaPecaId, StatusVendaEnum status);

  boolean existsByPecaUnidadeMedidaIdAndVendaStatus(Long unidadeMedidaId, StatusVendaEnum status);
}
