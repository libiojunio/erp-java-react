package com.erp.peca.repository;

import com.erp.peca.domain.PecaMovimentacao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PecaMovimentacaoRepository extends JpaRepository<PecaMovimentacao, Long> {

  @EntityGraph(attributePaths = {"fornecedor", "motivoBaixa"})
  Page<PecaMovimentacao> findByPecaIdAndEmpresaId(Long pecaId, Long empresaId, Pageable pageable);

  boolean existsByPecaId(Long pecaId);

  boolean existsByMotivoBaixaId(Long motivoBaixaId);

  boolean existsByFornecedorId(Long fornecedorId);

  @EntityGraph(attributePaths = {"peca", "peca.unidadeMedida"})
  @Query("SELECT m FROM PecaMovimentacao m " +
      "WHERE m.empresaId = :empresaId " +
      "AND m.dataMovimentacao >= :inicio AND m.dataMovimentacao < :fim " +
      "ORDER BY m.dataMovimentacao ASC, m.id ASC")
  List<PecaMovimentacao> findMovimentacoesDoDia(
      @Param("empresaId") Long empresaId,
      @Param("inicio") LocalDateTime inicio,
      @Param("fim") LocalDateTime fim);
}
