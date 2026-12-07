package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.veiculo.domain.Modelo;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModeloRepository extends JpaRepository<Modelo, Long> {

    @EntityGraph(attributePaths = {"marca"})
    List<Modelo> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

    @EntityGraph(attributePaths = {"marca"})
    List<Modelo> findByMarcaIdAndSituacaoOrderByNomeAsc(Long marcaId, SituacaoRegistroEnum situacao);

    @EntityGraph(attributePaths = {"marca"})
    List<Modelo> findByMarcaIdInAndSituacaoOrderByNomeAsc(List<Long> marcaIds, SituacaoRegistroEnum situacao);
}
