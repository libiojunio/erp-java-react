package com.erp.comum.config;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.repository.PerfilRepository;
import com.erp.seguranca.repository.UsuarioEmpresaRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

  private static final String SENHA_PENDENTE_MARKER = "PENDENTE_BCRYPT";
  private static final String EMAIL_ADMIN_INICIAL = "libiojss@gmail.com";
  private static final String SENHA_ADMIN_INICIAL = "7103Delt1488@";

  private final PerfilRepository perfilRepository;
  private final EmpresaRepository empresaRepository;
  private final UsuarioRepository usuarioRepository;
  private final UsuarioEmpresaRepository usuarioEmpresaRepository;
  private final PasswordEncoder passwordEncoder;

  @Override
  @Transactional
  public void run(String... args) {
    log.info("Verificando carga inicial de segurança da Delta Lubrificantes...");

    Perfil adminPerfil = perfilRepository.findByNome(PermissoesConstantes.ROLE_ADMIN)
        .orElseGet(() -> perfilRepository.save(Perfil.builder()
            .nome(PermissoesConstantes.ROLE_ADMIN)
            .descricao("Administrador do Sistema")
            .situacao(SituacaoRegistroEnum.ATIVO)
            .build()));

    perfilRepository.findByNome(PermissoesConstantes.ROLE_CO)
        .orElseGet(() -> perfilRepository.save(Perfil.builder()
            .nome(PermissoesConstantes.ROLE_CO)
            .descricao("Dono da empresa")
            .situacao(SituacaoRegistroEnum.ATIVO)
            .build()));

    Empresa empresaPrincipal;
    List<Empresa> empresasExistentes = empresaRepository.findAll();
    if (empresasExistentes.isEmpty()) {
      empresaPrincipal = empresaRepository.save(Empresa.builder()
          .razaoSocial("DELTA LUBRIFICANTES")
          .nomeFantasia("Delta Lubrificantes")
          .situacao(SituacaoEmpresaEnum.ATIVO)
          .build());
    } else {
      empresaPrincipal = empresasExistentes.get(0);
    }

    Optional<Usuario> usuarioOpt = usuarioRepository.findByEmailIgnoreCase(EMAIL_ADMIN_INICIAL);
    Usuario adminUsuario = null;

    if (usuarioOpt.isPresent()) {
      adminUsuario = usuarioOpt.get();
      if (SENHA_PENDENTE_MARKER.equals(adminUsuario.getSenha())) {
        adminUsuario.setSenha(passwordEncoder.encode(SENHA_ADMIN_INICIAL));
        adminUsuario = usuarioRepository.save(adminUsuario);
        log.info("Senha inicial do administrador {} criptografada com sucesso.", EMAIL_ADMIN_INICIAL);
      }
    } else if (usuarioRepository.count() == 0) {
      adminUsuario = usuarioRepository.save(Usuario.builder()
          .nome("Administrador")
          .email(EMAIL_ADMIN_INICIAL)
          .senha(passwordEncoder.encode(SENHA_ADMIN_INICIAL))
          .situacao(SituacaoUsuarioEnum.ATIVO)
          .emailConfirmado(true)
          .confirmadoEm(LocalDateTime.now())
          .tentativasLoginFalhas(0)
          .perfis(Set.of(adminPerfil))
          .build());
      log.info("Usuário administrador inicial criado: {}", EMAIL_ADMIN_INICIAL);
    }

    if (adminUsuario != null) {
      final Usuario usuarioFinal = adminUsuario;
      usuarioEmpresaRepository.findByUsuarioIdAndEmpresaId(adminUsuario.getId(), empresaPrincipal.getId())
          .orElseGet(() -> usuarioEmpresaRepository.save(UsuarioEmpresa.builder()
              .usuario(usuarioFinal)
              .empresa(empresaPrincipal)
              .padrao(1)
              .build()));
    }

    log.info("Inicialização de dados concluída.");
  }
}
