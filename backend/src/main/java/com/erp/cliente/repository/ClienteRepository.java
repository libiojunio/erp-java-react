package com.erp.cliente.repository;

import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.comum.domain.enums.UfEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long>, JpaSpecificationExecutor<Cliente> {

  List<Cliente> findByEmpresaId(Long empresaId);

  List<Cliente> findByEmpresaIdOrderByIdDesc(Long empresaId);

  Page<Cliente> findByEmpresaId(Long empresaId, Pageable pageable);

  Optional<Cliente> findByIdAndEmpresaId(Long id, Long empresaId);

  boolean existsByEmpresaId(Long empresaId);

  long countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(
      Long empresaId, LocalDateTime inicio, LocalDateTime fim);

  @EntityGraph(attributePaths = {"enderecos", "contatos"})
  @Query("SELECT c FROM Cliente c WHERE c.id = :id AND c.empresaId = :empresaId")
  Optional<Cliente> findWithDetailsByIdAndEmpresaId(@Param("id") Long id, @Param("empresaId") Long empresaId);

  boolean existsByEmpresaIdAndDocumento(Long empresaId, String documento);

  boolean existsByEmpresaIdAndDocumentoAndIdNot(Long empresaId, String documento, Long id);

  @Modifying
  @Query("UPDATE Cliente c SET c.arquivoId = NULL WHERE c.arquivoId = :arquivoId")
  void desvincularArquivo(@Param("arquivoId") Long arquivoId);

  @Query("SELECT DISTINCT e.cidade FROM ClienteEndereco e WHERE e.uf = :uf AND e.cidade IS NOT NULL AND TRIM(e.cidade) <> ''")
  List<String> buscarCidadesDistintasPorUf(@Param("uf") UfEnum uf);

  @Query("SELECT DISTINCT e.cidade FROM ClienteEndereco e WHERE e.cidade IS NOT NULL AND TRIM(e.cidade) <> ''")
  List<String> buscarTodasCidadesDistintas();

  @Query("SELECT c FROM Cliente c WHERE c.empresaId = :empresaId " +
     "AND c.situacao = :situacao " +
     "AND (LOWER(c.nomeRazaoSocial) LIKE LOWER(CONCAT('%', :termo, '%')) " +
     "     OR (c.nomeFantasia IS NOT NULL AND LOWER(c.nomeFantasia) LIKE LOWER(CONCAT('%', :termo, '%'))) " +
     "     OR (:termoLimpo <> '' AND c.documento IS NOT NULL AND UPPER(c.documento) LIKE CONCAT('%', :termoLimpo, '%'))) " +
     "ORDER BY c.nomeRazaoSocial ASC")
  List<Cliente> buscarAtivosPorNome(
      @Param("empresaId") Long empresaId,
      @Param("situacao") SituacaoClienteEnum situacao,
      @Param("termo") String termo,
      @Param("termoLimpo") String termoLimpo,
      Pageable pageable);

  @Query("SELECT c FROM Cliente c WHERE c.empresaId = :empresaId " +
     "AND (:situacao IS NULL OR c.situacao = :situacao) " +
     "AND (:termo IS NULL OR :termo = '' " +
     "     OR LOWER(c.nomeRazaoSocial) LIKE LOWER(CONCAT('%', :termo, '%')) " +
     "     OR (c.nomeFantasia IS NOT NULL AND LOWER(c.nomeFantasia) LIKE LOWER(CONCAT('%', :termo, '%'))) " +
     "     OR c.documento LIKE CONCAT('%', :termoLimpo, '%')) " +
     "ORDER BY c.id DESC")
  Page<Cliente> pesquisarClientes(
      @Param("empresaId") Long empresaId,
      @Param("termo") String termo,
      @Param("termoLimpo") String termoLimpo,
      @Param("situacao") SituacaoClienteEnum situacao,
      Pageable pageable);
}
