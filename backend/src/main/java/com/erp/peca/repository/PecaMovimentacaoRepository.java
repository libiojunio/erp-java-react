package com.erp.peca.repository;

import com.erp.peca.domain.PecaMovimentacao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PecaMovimentacaoRepository extends JpaRepository<PecaMovimentacao, Long> {

  @EntityGraph(attributePaths = {"fornecedor", "motivoBaixa"})
  Page<PecaMovimentacao> findByPecaIdAndEmpresaId(Long pecaId, Long empresaId, Pageable pageable);

  boolean existsByPecaId(Long pecaId);

  boolean existsByMotivoBaixaId(Long motivoBaixaId);

  boolean existsByFornecedorId(Long fornecedorId);
}
