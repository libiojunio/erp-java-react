package com.erp.seguranca.repository;

import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long>, JpaSpecificationExecutor<Usuario> {

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  Optional<Usuario> findByEmail(String email);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  Optional<Usuario> findByEmailIgnoreCase(String email);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes", "usuarioEmpresas", "usuarioEmpresas.empresa"})
  Optional<Usuario> findDetalhesById(Long id);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  @Override
  Page<Usuario> findAll(Specification<Usuario> spec, Pageable pageable);

  boolean existsByEmail(String email);

  boolean existsByEmailIgnoreCase(String email);

  boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  Optional<Usuario> findByTokenConfirmacao(String tokenConfirmacao);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  Optional<Usuario> findByTokenAlteracaoSenha(String tokenAlteracaoSenha);

  @EntityGraph(attributePaths = {"perfis", "perfis.permissoes"})
  Optional<Usuario> findByTokenAlteracaoEmail(String tokenAlteracaoEmail);

  @Query("SELECT COUNT(DISTINCT u.id) FROM Usuario u JOIN u.perfis p WHERE UPPER(p.nome) = '" + PermissoesConstantes.ROLE_ADMIN + "' AND u.situacao = :situacao")
  long countByPerfilAdminAndSituacao(@Param("situacao") SituacaoUsuarioEnum situacao);

  @Query("SELECT DISTINCT u FROM Usuario u JOIN u.perfis p WHERE p.id = :perfilId ORDER BY u.nome ASC")
  List<Usuario> findByPerfilId(@Param("perfilId") Long perfilId);

  List<Usuario> findAllByOrderByNomeAsc();
}
