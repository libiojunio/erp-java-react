package com.erp.veiculo.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.veiculo.domain.Marca;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarcaRepository extends JpaRepository<Marca, Long> {

    List<Marca> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);
}
