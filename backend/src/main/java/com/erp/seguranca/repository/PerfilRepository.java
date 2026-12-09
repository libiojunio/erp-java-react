package com.erp.seguranca.repository;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.seguranca.domain.Perfil;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PerfilRepository extends JpaRepository<Perfil, Long>, JpaSpecificationExecutor<Perfil> {

  Optional<Perfil> findByNome(String nome);

  Optional<Perfil> findByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCase(String nome);

  boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

  List<Perfil> findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum situacao);

  @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM Usuario u JOIN u.perfis p WHERE p.id = :perfilId")
  boolean existsUsuarioVinculado(@Param("perfilId") Long perfilId);
}
