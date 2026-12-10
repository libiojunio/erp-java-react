package com.erp.produto.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.MotivoBaixaEstoque;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MotivoBaixaEstoqueRepository extends JpaRepository<MotivoBaixaEstoque, Long>, JpaSpecificationExecutor<MotivoBaixaEstoque> {

  List<MotivoBaixaEstoque> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  List<MotivoBaixaEstoque> findBySituacaoAndNomeContainingIgnoreCaseOrderByNomeAsc(
      SituacaoRegistroEnum situacao,
      String nome,
      Pageable pageable
  );

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
