package com.erp.produto.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.produto.domain.Produto;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long>, JpaSpecificationExecutor<Produto> {

  @Override
  @EntityGraph(attributePaths = {"tipoProduto", "marcaProduto", "unidadeMedida"})
  Page<Produto> findAll(Specification<Produto> spec, Pageable pageable);

  @EntityGraph(attributePaths = {"tipoProduto", "marcaProduto", "unidadeMedida"})
  Optional<Produto> findWithDetailsByIdAndEmpresaId(Long id, Long empresaId);

  Optional<Produto> findByIdAndEmpresaId(Long id, Long empresaId);

  boolean existsByEmpresaId(Long empresaId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT p FROM Produto p WHERE p.id = :id AND p.empresaId = :empresaId")
  Optional<Produto> findByIdAndEmpresaIdComLock(@Param("id") Long id, @Param("empresaId") Long empresaId);

  @EntityGraph(attributePaths = {"tipoProduto", "marcaProduto", "unidadeMedida"})
  @Query("""
      SELECT p FROM Produto p
      WHERE p.empresaId = :empresaId
        AND p.situacao = :situacao
        AND (
          LOWER(p.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(COALESCE(p.codigo, '')) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(p.tipoProduto.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(p.marcaProduto.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
        )
      ORDER BY p.nome ASC
      """)
  List<Produto> buscarAtivasPorTermo(
      @Param("empresaId") Long empresaId,
      @Param("situacao") SituacaoRegistroEnum situacao,
      @Param("termo") String termo,
      Pageable pageable);

  boolean existsByEmpresaIdAndCodigoIgnoreCase(Long empresaId, String codigo);

  boolean existsByEmpresaIdAndCodigoIgnoreCaseAndIdNot(Long empresaId, String codigo, Long id);

  boolean existsByTipoProdutoId(Long tipoProdutoId);

  boolean existsByMarcaProdutoId(Long marcaProdutoId);

  boolean existsByUnidadeMedidaId(Long unidadeMedidaId);
}
