package com.erp.fornecedor.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.fornecedor.domain.Fornecedor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FornecedorRepository extends JpaRepository<Fornecedor, Long>, JpaSpecificationExecutor<Fornecedor> {

  Optional<Fornecedor> findByIdAndEmpresaId(Long id, Long empresaId);

  boolean existsByEmpresaId(Long empresaId);

  boolean existsByEmpresaIdAndDocumento(Long empresaId, String documento);

  boolean existsByEmpresaIdAndDocumentoAndIdNot(Long empresaId, String documento, Long id);

  @Query("""
      SELECT f FROM Fornecedor f
      WHERE f.empresaId = :empresaId
        AND f.situacao = :situacao
        AND (
          LOWER(f.nomeRazaoSocial) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(COALESCE(f.nomeFantasia, '')) LIKE LOWER(CONCAT('%', :termo, '%'))
          OR LOWER(COALESCE(f.documento, '')) LIKE LOWER(CONCAT('%', :termo, '%'))
        )
      ORDER BY f.nomeRazaoSocial ASC
      """)
  List<Fornecedor> buscarAtivosPorTermo(
      @Param("empresaId") Long empresaId,
      @Param("situacao") SituacaoRegistroEnum situacao,
      @Param("termo") String termo,
      Pageable pageable);
}
