package com.erp.veiculo.repository;

import com.erp.veiculo.domain.Veiculo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface VeiculoRepository extends JpaRepository<Veiculo, Long>, JpaSpecificationExecutor<Veiculo> {

  @Override
  @EntityGraph(attributePaths = {"marca", "modelo", "cor"})
  Page<Veiculo> findAll(Specification<Veiculo> spec, Pageable pageable);

  Optional<Veiculo> findByIdAndEmpresaId(Long id, Long empresaId);

  @EntityGraph(attributePaths = {"marca", "modelo", "cor", "clientes", "clientes.cliente"})
  @Query("SELECT v FROM Veiculo v WHERE v.id = :id AND v.empresaId = :empresaId")
  Optional<Veiculo> findWithDetailsByIdAndEmpresaId(@Param("id") Long id, @Param("empresaId") Long empresaId);

  boolean existsByEmpresaIdAndPlaca(Long empresaId, String placa);

  boolean existsByEmpresaIdAndPlacaAndIdNot(Long empresaId, String placa, Long id);

  boolean existsByEmpresaId(Long empresaId);

  long countByEmpresaIdAndCriadoEmGreaterThanEqualAndCriadoEmLessThan(
      Long empresaId, LocalDateTime inicio, LocalDateTime fim);

  @Query("SELECT CASE WHEN COUNT(vc) > 0 THEN true ELSE false END FROM VeiculoCliente vc WHERE vc.cliente.id = :clienteId")
  boolean existsByClienteId(@Param("clienteId") Long clienteId);

  boolean existsByMarcaId(Long marcaId);

  boolean existsByModeloId(Long modeloId);

  boolean existsByCorId(Long corId);
}
