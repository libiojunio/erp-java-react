package com.erp.produto.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.MarcaProduto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarcaProdutoRepository extends JpaRepository<MarcaProduto, Long>, JpaSpecificationExecutor<MarcaProduto> {

  List<MarcaProduto> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
