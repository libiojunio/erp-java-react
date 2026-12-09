package com.erp.venda.repository;

import com.erp.venda.domain.Venda;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VendaRepository extends JpaRepository<Venda, Long>, JpaSpecificationExecutor<Venda> {

  @Override
  @EntityGraph(attributePaths = {"veiculo", "veiculo.marca", "veiculo.modelo", "cliente", "formaPagamento"})
  Page<Venda> findAll(Specification<Venda> spec, Pageable pageable);

  Optional<Venda> findByIdAndEmpresaId(Long id, Long empresaId);

  @EntityGraph(attributePaths = {
      "veiculo", "veiculo.marca", "veiculo.modelo", "veiculo.cor",
      "cliente", "formaPagamento",
      "itens", "itens.peca", "itens.peca.tipoPeca", "itens.peca.unidadeMedida"
  })
  @Query("SELECT v FROM Venda v WHERE v.id = :id AND v.empresaId = :empresaId")
  Optional<Venda> findWithDetailsByIdAndEmpresaId(@Param("id") Long id, @Param("empresaId") Long empresaId);

  boolean existsByFormaPagamentoId(Long formaPagamentoId);

  long countByVeiculoIdAndEmpresaId(Long veiculoId, Long empresaId);
}
