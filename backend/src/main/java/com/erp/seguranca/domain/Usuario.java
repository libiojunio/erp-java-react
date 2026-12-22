package com.erp.seguranca.domain;

import com.erp.comum.audit.AuditableEntity;
import com.erp.comum.domain.converter.BooleanNumericConverter;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.enums.PermissaoSistemaEnum;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Entity
@Table(name = "usuario")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario extends AuditableEntity implements UserDetails {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 150)
  private String nome;

  @Column(nullable = false, unique = true, length = 150)
  private String email;

  @Column(nullable = false, length = 255)
  private String senha;

  @Convert(converter = SituacaoUsuarioEnum.JpaConverter.class)
  @Column(nullable = false, columnDefinition = "NUMBER(3)")
  @Builder.Default
  private SituacaoUsuarioEnum situacao = SituacaoUsuarioEnum.ATIVO;

  @Convert(converter = BooleanNumericConverter.class)
  @Column(name = "email_confirmado", nullable = false, columnDefinition = "NUMBER(1)")
  @Builder.Default
  private Boolean emailConfirmado = false;

  @Column(name = "token_confirmacao", length = 120)
  private String tokenConfirmacao;

  @Column(name = "token_confirmacao_expira_em")
  private LocalDateTime tokenConfirmacaoExpiraEm;

  @Column(name = "confirmado_em")
  private LocalDateTime confirmadoEm;

  @Column(name = "senha_pendente", length = 255)
  private String senhaPendente;

  @Column(name = "token_alteracao_senha", length = 120)
  private String tokenAlteracaoSenha;

  @Column(name = "token_alteracao_senha_expira_em")
  private LocalDateTime tokenAlteracaoSenhaExpiraEm;

  @Column(name = "email_pendente", length = 150)
  private String emailPendente;

  @Column(name = "token_alteracao_email", length = 120)
  private String tokenAlteracaoEmail;

  @Column(name = "token_alteracao_email_expira_em")
  private LocalDateTime tokenAlteracaoEmailExpiraEm;

  @Builder.Default
  @Column(name = "tentativas_login_falhas", nullable = false, columnDefinition = "NUMBER(3)")
  private Integer tentativasLoginFalhas = 0;

  @Builder.Default
  @Column(name = "reenvios_confirmacao", nullable = false, columnDefinition = "NUMBER(3)")
  private Integer reenviosConfirmacao = 0;

  @Column(name = "bloqueado_em")
  private LocalDateTime bloqueadoEm;

  @Version
  @Builder.Default
  @Column(nullable = false)
  private Long versao = 0L;

  @ManyToMany(fetch = FetchType.EAGER)
  @JoinTable(
      name = "usuario_perfil",
      joinColumns = @JoinColumn(name = "usuario_id"),
      inverseJoinColumns = @JoinColumn(name = "perfil_id")
  )
  @Builder.Default
  private Set<Perfil> perfis = new HashSet<>();

  @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
  @Builder.Default
  private Set<UsuarioEmpresa> usuarioEmpresas = new HashSet<>();

  public Set<String> obterPermissoesEfetivas() {
    Set<String> permissoes = new LinkedHashSet<>();
    if (this.perfis == null) {
      return permissoes;
    }

    boolean possuiAdmin = this.perfis.stream()
        .filter(Objects::nonNull)
        .filter(p -> p.getSituacao() == null || SituacaoRegistroEnum.ATIVO.equals(p.getSituacao()))
        .anyMatch(p -> PermissoesConstantes.ROLE_ADMIN.equalsIgnoreCase(p.getNome()));

    if (possuiAdmin) {
      return PermissaoSistemaEnum.todosCodigos();
    }

    for (Perfil perfil : this.perfis) {
      if (perfil == null) {
        continue;
      }
      if (perfil.getSituacao() != null && !SituacaoRegistroEnum.ATIVO.equals(perfil.getSituacao())) {
        continue;
      }
      if (perfil.getPermissoes() != null) {
        permissoes.addAll(PermissaoSistemaEnum.expandirComLeiturasImplicitas(perfil.getPermissoes()));
      }
    }

    return permissoes;
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    Set<GrantedAuthority> authorities = new LinkedHashSet<>();
    if (this.perfis != null) {
      this.perfis.stream()
          .filter(Objects::nonNull)
          .filter(p -> p.getSituacao() == null || SituacaoRegistroEnum.ATIVO.equals(p.getSituacao()))
          .map(perfil -> new SimpleGrantedAuthority(perfil.getNome()))
          .forEach(authorities::add);
    }

    obterPermissoesEfetivas().stream()
        .map(SimpleGrantedAuthority::new)
        .forEach(authorities::add);

    return authorities;
  }

  @Override
  public String getPassword() {
    return this.senha;
  }

  @Override
  public String getUsername() {
    return this.email;
  }

  @Override
  public boolean isAccountNonExpired() {
    return true;
  }

  @Override
  public boolean isAccountNonLocked() {
    return !SituacaoUsuarioEnum.BLOQUEADO.equals(this.situacao);
  }

  @Override
  public boolean isCredentialsNonExpired() {
    return true;
  }

  @Override
  public boolean isEnabled() {
    return SituacaoUsuarioEnum.ATIVO.equals(this.situacao);
  }
}
