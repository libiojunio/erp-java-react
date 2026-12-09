package com.erp.venda.repository;

import com.erp.venda.domain.VendaItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VendaItemRepository extends JpaRepository<VendaItem, Long> {

  boolean existsByPecaId(Long pecaId);
}
