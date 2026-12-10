package com.erp.peca.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.peca.domain.Peca;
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
public interface PecaRepository extends JpaRepository<Peca, Long>, JpaSpecificationExecutor<Peca> {

  @Override
  @EntityGraph(attributePaths = {"tipoPeca", "marcaPeca", "unidadeMedida"})
  Page<Peca> findAll(Specification<Peca> spec, Pageable pageable);

  @EntityGraph(attributePaths = {"tipoPeca", "marcaPeca", "unidadeMedida"})
  Optional<Peca> findWithDetailsByIdAndEmpresaId(Long id, Long empresaId);

  Optional<Peca> findByIdAndEmpresaId(Long id, Long empresaId);

  boolean existsByEmpresaId(Long empresaId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT p FROM Peca p WHERE p.id = :id AND p.empresaId = :empresaId")
  Optional<Peca> findByIdAndEmpresaIdComLock(@Param("id") Long id, @Param("empresaId") Long empresaId);

  @EntityGraph(attributePaths = {"tipoPeca", "marcaPeca", "unidadeMedida"})
  @Query("""
      SELECT p FROM Peca p
      WHERE p.empresaId = :empresaId
        AND p.situacao = :situacao
        AND (
          LOWER(p.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(COALESCE(p.codigo, '')) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(p.tipoPeca.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(p.marcaPeca.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
        )
      ORDER BY p.nome ASC
      """)
  List<Peca> buscarAtivasPorTermo(
      @Param("empresaId") Long empresaId,
      @Param("situacao") SituacaoRegistroEnum situacao,
      @Param("termo") String termo,
      Pageable pageable);

  boolean existsByEmpresaIdAndCodigoIgnoreCase(Long empresaId, String codigo);

  boolean existsByEmpresaIdAndCodigoIgnoreCaseAndIdNot(Long empresaId, String codigo, Long id);

  boolean existsByTipoPecaId(Long tipoPecaId);

  boolean existsByMarcaPecaId(Long marcaPecaId);

  boolean existsByUnidadeMedidaId(Long unidadeMedidaId);
}
