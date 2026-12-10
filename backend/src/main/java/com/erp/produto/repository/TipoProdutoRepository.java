package com.erp.produto.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.TipoProduto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TipoProdutoRepository extends JpaRepository<TipoProduto, Long>, JpaSpecificationExecutor<TipoProduto> {

  List<TipoProduto> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
