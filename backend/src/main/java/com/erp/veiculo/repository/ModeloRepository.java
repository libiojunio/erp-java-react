package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.veiculo.domain.Modelo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ModeloRepository extends JpaRepository<Modelo, Long>, JpaSpecificationExecutor<Modelo> {

  @Override
  @EntityGraph(attributePaths = {"marca"})
  Page<Modelo> findAll(Specification<Modelo> spec, Pageable pageable);

  @EntityGraph(attributePaths = {"marca"})
  Optional<Modelo> findWithMarcaById(Long id);

  @EntityGraph(attributePaths = {"marca"})
  List<Modelo> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  @EntityGraph(attributePaths = {"marca"})
  List<Modelo> findByMarcaIdAndSituacaoOrderByNomeAsc(Long marcaId, SituacaoRegistroEnum situacao);

  @EntityGraph(attributePaths = {"marca"})
  List<Modelo> findByMarcaIdInAndSituacaoOrderByNomeAsc(List<Long> marcaIds, SituacaoRegistroEnum situacao);

  boolean existsByMarcaId(Long marcaId);

  boolean existsByMarcaIdAndNomeIgnoreCase(Long marcaId, String nome);

  boolean existsByMarcaIdAndNomeIgnoreCaseAndIdNot(Long marcaId, String nome, Long id);
}
