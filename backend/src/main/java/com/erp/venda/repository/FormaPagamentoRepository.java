package com.erp.venda.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.venda.domain.FormaPagamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FormaPagamentoRepository extends JpaRepository<FormaPagamento, Long>, JpaSpecificationExecutor<FormaPagamento> {

  List<FormaPagamento> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
