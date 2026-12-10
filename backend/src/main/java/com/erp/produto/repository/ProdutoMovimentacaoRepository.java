package com.erp.produto.repository;

import com.erp.produto.domain.ProdutoMovimentacao;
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
public interface ProdutoMovimentacaoRepository extends JpaRepository<ProdutoMovimentacao, Long> {

  @EntityGraph(attributePaths = {"fornecedor", "motivoBaixa"})
  Page<ProdutoMovimentacao> findByProdutoIdAndEmpresaId(Long produtoId, Long empresaId, Pageable pageable);

  boolean existsByProdutoId(Long produtoId);

  boolean existsByMotivoBaixaId(Long motivoBaixaId);

  boolean existsByFornecedorId(Long fornecedorId);

  @EntityGraph(attributePaths = {"produto", "produto.unidadeMedida"})
  @Query("SELECT m FROM ProdutoMovimentacao m " +
      "WHERE m.empresaId = :empresaId " +
      "AND m.dataMovimentacao >= :inicio AND m.dataMovimentacao < :fim " +
      "ORDER BY m.dataMovimentacao ASC, m.id ASC")
  List<ProdutoMovimentacao> findMovimentacoesDoDia(
      @Param("empresaId") Long empresaId,
      @Param("inicio") LocalDateTime inicio,
      @Param("fim") LocalDateTime fim);
}
