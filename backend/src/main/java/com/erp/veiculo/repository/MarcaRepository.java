package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.veiculo.domain.Marca;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarcaRepository extends JpaRepository<Marca, Long>, JpaSpecificationExecutor<Marca> {

  List<Marca> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
