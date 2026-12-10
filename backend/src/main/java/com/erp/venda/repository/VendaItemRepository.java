package com.erp.venda.repository;

import com.erp.venda.domain.VendaItem;
import com.erp.venda.domain.enums.StatusVendaEnum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VendaItemRepository extends JpaRepository<VendaItem, Long> {

  boolean existsByProdutoId(Long produtoId);

  boolean existsByProdutoIdAndVendaStatus(Long produtoId, StatusVendaEnum status);

  boolean existsByProdutoTipoProdutoIdAndVendaStatus(Long tipoProdutoId, StatusVendaEnum status);

  boolean existsByProdutoMarcaProdutoIdAndVendaStatus(Long marcaProdutoId, StatusVendaEnum status);

  boolean existsByProdutoUnidadeMedidaIdAndVendaStatus(Long unidadeMedidaId, StatusVendaEnum status);
}
