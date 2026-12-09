package com.erp.seguranca.repository;

import com.erp.comum.domain.enums.EnumPersistivelUtils;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.UsuarioFiltroForm;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class UsuarioSpecification {

  private UsuarioSpecification() {
  }

  public static Specification<Usuario> comFiltros(UsuarioFiltroForm filtro) {
    return (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();

      if (filtro == null) {
        return cb.and(predicates.toArray(new Predicate[0]));
      }

      if (filtro.getNome() != null && !filtro.getNome().trim().isEmpty()) {
        String pattern = "%" + filtro.getNome().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("nome")), pattern));
      }

      if (filtro.getEmail() != null && !filtro.getEmail().trim().isEmpty()) {
        String pattern = "%" + filtro.getEmail().trim().toLowerCase() + "%";
        predicates.add(cb.like(cb.lower(root.get("email")), pattern));
      }

      if (filtro.getPerfilId() != null) {
        if (query != null) {
          query.distinct(true);
        }
        Join<Usuario, Perfil> perfilJoin = root.join("perfis", JoinType.INNER);
        predicates.add(cb.equal(perfilJoin.get("id"), filtro.getPerfilId()));
      }

      List<SituacaoUsuarioEnum> situacoes = EnumPersistivelUtils.fromValores(
          SituacaoUsuarioEnum.class,
          filtro.getSituacoes()
      );
      if (!situacoes.isEmpty()) {
        predicates.add(root.get("situacao").in(situacoes));
      }

      return cb.and(predicates.toArray(new Predicate[0]));
    };
  }
}
