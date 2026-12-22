package com.erp.seguranca.service;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.context.ContextoErp;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.util.ServiceUtils;
import com.erp.seguranca.constants.PermissoesConstantes;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.enums.PermissaoSistemaEnum;
import com.erp.seguranca.domain.enums.SituacaoUsuarioEnum;
import com.erp.seguranca.dto.PerfilDadosIniciaisResponse;
import com.erp.seguranca.dto.PerfilFiltroForm;
import com.erp.seguranca.dto.PerfilRequest;
import com.erp.seguranca.dto.PerfilResponse;
import com.erp.seguranca.dto.PermissaoCatalogoDto;
import com.erp.seguranca.mapper.PerfilMapeador;
import com.erp.seguranca.repository.PerfilRepository;
import com.erp.seguranca.repository.PerfilSpecification;
import com.erp.seguranca.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PerfilService {

  public static final String ROLE_ADMIN = PermissoesConstantes.ROLE_ADMIN;

  private final PerfilRepository perfilRepository;
  private final UsuarioRepository usuarioRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(PerfilFiltroForm filtroForm, Pageable pageable) {
    Pageable pageableEfetivo = ServiceUtils.resolverPageable(filtroForm, pageable);

    PerfilMapeador mapeador = new PerfilMapeador(
        PerfilMapeador.ID,
        PerfilMapeador.NOME,
        PerfilMapeador.DESCRICAO,
        PerfilMapeador.PERMISSOES,
        PerfilMapeador.SITUACAO
    );

    return perfilRepository.findAll(PerfilSpecification.comFiltros(filtroForm), pageableEfetivo)
        .map(mapeador::mapear);
  }

  @Transactional(readOnly = true)
  public List<OpcaoSelectDto> listarOpcoes() {
    return perfilRepository.findBySituacaoOrderByNomeAsc(SituacaoRegistroEnum.ATIVO).stream()
        .map(perfil -> new OpcaoSelectDto(
            perfil.getId().toString(),
            formatarDescricaoOpcao(perfil)
        ))
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public PerfilDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(s -> new OpcaoSelectDto(s.getCodigo(), s.getDescricao()))
        .collect(Collectors.toList());

    List<PermissaoCatalogoDto> permissoesCatalogo = Arrays.stream(PermissaoSistemaEnum.values())
        .map(PermissaoCatalogoDto::fromEnum)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> usuarios = usuarioRepository.findAllByOrderByNomeAsc().stream()
        .map(u -> new OpcaoSelectDto(
            u.getId().toString(),
            formatarRotuloUsuario(u)
        ))
        .collect(Collectors.toList());

    return PerfilDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .permissoesCatalogo(permissoesCatalogo)
        .usuarios(usuarios)
        .build();
  }

  @Transactional(readOnly = true)
  public PerfilResponse buscarPorId(Long id) {
    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));
    List<Usuario> vinculados = usuarioRepository.findByPerfilId(id);
    return PerfilResponse.fromEntity(perfil, vinculados);
  }

  @Transactional
  public PerfilResponse criar(PerfilRequest request) {
    String codigoNormalizado = normalizarCodigoPerfil(request.getNome());
    String descricaoLimpa = ServiceUtils.normalizarTextoObrigatorio(request.getDescricao(), "A descrição do perfil é obrigatória.");

    if (perfilRepository.existsByNomeIgnoreCase(codigoNormalizado)) {
      throw new BusinessException("Já existe um perfil cadastrado com o código '" + codigoNormalizado + "'.");
    }

    Set<String> permissoesNormalizadas = resolverPermissoesParaPerfil(codigoNormalizado, request.getPermissoes());

    Perfil perfil = Perfil.builder()
        .nome(codigoNormalizado)
        .descricao(descricaoLimpa)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .permissoes(permissoesNormalizadas)
        .build();

    Perfil salvo = perfilRepository.save(perfil);
    List<Usuario> vinculados = sincronizarUsuariosDoPerfil(salvo, request.getUsuariosIds());

    log.info("Perfil cadastrado com sucesso: ID={}, Nome={}, Permissoes={}",
        salvo.getId(), salvo.getNome(), salvo.getPermissoes().size());
    return PerfilResponse.fromEntity(salvo, vinculados);
  }

  @Transactional
  public PerfilResponse atualizar(Long id, PerfilRequest request) {
    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));

    ServiceUtils.validarVersao(request.getVersao(), perfil.getVersao());

    String codigoNormalizado = normalizarCodigoPerfil(request.getNome());
    String descricaoLimpa = ServiceUtils.normalizarTextoObrigatorio(request.getDescricao(), "A descrição do perfil é obrigatória.");

    if (ROLE_ADMIN.equalsIgnoreCase(perfil.getNome()) && !ROLE_ADMIN.equalsIgnoreCase(codigoNormalizado)) {
      throw new BusinessException("Não é permitido alterar o código identificador do perfil administrativo padrão (ROLE_ADMIN).");
    }

    if (perfilRepository.existsByNomeIgnoreCaseAndIdNot(codigoNormalizado, id)) {
      throw new BusinessException("Já existe outro perfil cadastrado com o código '" + codigoNormalizado + "'.");
    }

    perfil.setNome(codigoNormalizado);
    perfil.setDescricao(descricaoLimpa);

    if (ROLE_ADMIN.equalsIgnoreCase(codigoNormalizado)) {
      perfil.getPermissoes().clear();
      perfil.getPermissoes().addAll(PermissaoSistemaEnum.todosCodigos());
    } else if (request.getPermissoes() != null) {
      Set<String> permissoesNormalizadas = resolverPermissoesParaPerfil(codigoNormalizado, request.getPermissoes());
      perfil.getPermissoes().clear();
      perfil.getPermissoes().addAll(permissoesNormalizadas);
    }

    Perfil atualizado = perfilRepository.save(perfil);
    List<Usuario> vinculados = sincronizarUsuariosDoPerfil(atualizado, request.getUsuariosIds());

    log.info("Perfil atualizado com sucesso: ID={}, Nome={}", atualizado.getId(), atualizado.getNome());
    return PerfilResponse.fromEntity(atualizado, vinculados);
  }

  @Transactional
  public PerfilResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoRegistroEnum situacaoEnum = ServiceUtils.resolverSituacaoRegistro(novaSituacao, MensagensComuns.ERRO_SITUACAO_PADRAO);

    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));

    if (ROLE_ADMIN.equalsIgnoreCase(perfil.getNome()) && SituacaoRegistroEnum.INATIVO.equals(situacaoEnum)) {
      throw new BusinessException("Não é permitido inativar o perfil administrativo padrão (ROLE_ADMIN).");
    }

    perfil.setSituacao(situacaoEnum);
    Perfil salvo = perfilRepository.save(perfil);
    log.info("Situação do perfil ID={} alterada para: {}", id, salvo.getSituacao());
    List<Usuario> vinculados = usuarioRepository.findByPerfilId(id);
    return PerfilResponse.fromEntity(salvo, vinculados);
  }

  @Transactional
  public void deletar(Long id) {
    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));

    if (ROLE_ADMIN.equalsIgnoreCase(perfil.getNome())) {
      throw new BusinessException("Não é permitido excluir o perfil administrativo padrão (ROLE_ADMIN).");
    }

    if (perfilRepository.existsUsuarioVinculado(id)) {
      throw new BusinessException("Não é possível excluir este perfil pois existem usuários vinculados a ele.");
    }

    perfilRepository.delete(perfil);
    log.info("Perfil ID={} excluído com sucesso", id);
  }

  private Set<String> resolverPermissoesParaPerfil(String codigoPerfil, List<String> permissoesRequest) {
    if (ROLE_ADMIN.equalsIgnoreCase(codigoPerfil)) {
      return PermissaoSistemaEnum.todosCodigos();
    }
    if (permissoesRequest == null || permissoesRequest.isEmpty()) {
      return new LinkedHashSet<>();
    }
    Set<String> validas = new LinkedHashSet<>();
    for (String codigo : permissoesRequest) {
      if (codigo == null || codigo.isBlank()) {
        continue;
      }
      PermissaoSistemaEnum encontrada = PermissaoSistemaEnum.fromCodigo(codigo)
          .orElseThrow(() -> new BusinessException("Permissão inválida informada para o perfil: '" + codigo + "'."));
      validas.add(encontrada.name());
    }
    return PermissaoSistemaEnum.expandirComLeiturasImplicitas(validas);
  }

  private List<Usuario> sincronizarUsuariosDoPerfil(Perfil perfil, List<Long> usuariosIdsRequest) {
    if (usuariosIdsRequest == null) {
      return usuarioRepository.findByPerfilId(perfil.getId());
    }

    Set<Long> desejadosIds = usuariosIdsRequest.stream()
        .filter(Objects::nonNull)
        .collect(Collectors.toCollection(LinkedHashSet::new));

    List<Usuario> usuariosDesejados = desejadosIds.isEmpty()
        ? Collections.emptyList()
        : usuarioRepository.findAllById(desejadosIds);

    if (usuariosDesejados.size() != desejadosIds.size()) {
      throw new BusinessException("Um ou mais usuários selecionados para o perfil não foram encontrados.");
    }

    List<Usuario> atuaisVinculados = usuarioRepository.findByPerfilId(perfil.getId());
    String emailLogado = ContextoErp.atual().getUsuarioEmail();
    boolean ehAdmin = ROLE_ADMIN.equalsIgnoreCase(perfil.getNome());

    List<Usuario> paraRemover = new ArrayList<>();
    for (Usuario atual : atuaisVinculados) {
      if (!desejadosIds.contains(atual.getId())) {
        if (ehAdmin && emailLogado != null && emailLogado.equalsIgnoreCase(atual.getEmail())) {
          throw new BusinessException("Não é permitido desvincular o perfil administrativo padrão (ROLE_ADMIN) do próprio usuário autenticado.");
        }
        paraRemover.add(atual);
      }
    }

    if (ehAdmin && !paraRemover.isEmpty()) {
      long adminsAtivosRestantes = usuariosDesejados.stream()
          .filter(u -> SituacaoUsuarioEnum.ATIVO.equals(u.getSituacao()))
          .count();
      if (adminsAtivosRestantes == 0) {
        throw new BusinessException("Deve permanecer ao menos um usuário ativo vinculado ao perfil administrativo (ROLE_ADMIN).");
      }
    }

    for (Usuario usuarioRemover : paraRemover) {
      if (usuarioRemover.getPerfis() != null) {
        usuarioRemover.getPerfis().removeIf(p -> p.getId() != null && p.getId().equals(perfil.getId()));
        usuarioRepository.save(usuarioRemover);
      }
    }

    Set<Long> atuaisIds = atuaisVinculados.stream()
        .map(Usuario::getId)
        .collect(Collectors.toSet());

    for (Usuario usuarioAdicionar : usuariosDesejados) {
      if (!atuaisIds.contains(usuarioAdicionar.getId())) {
        if (usuarioAdicionar.getPerfis() == null) {
          usuarioAdicionar.setPerfis(new LinkedHashSet<>());
        }
        usuarioAdicionar.getPerfis().add(perfil);
        usuarioRepository.save(usuarioAdicionar);
      }
    }

    return usuariosDesejados.stream()
        .sorted(Comparator.comparing(Usuario::getNome, String.CASE_INSENSITIVE_ORDER))
        .collect(Collectors.toList());
  }

  private String normalizarCodigoPerfil(String nome) {
    if (nome == null || nome.trim().isEmpty()) {
      throw new BusinessException("O código do perfil é obrigatório.");
    }
    String limpo = nome.trim()
        .toUpperCase(Locale.ROOT)
        .replaceAll("\\s+", "_");
    if (!limpo.startsWith("ROLE_")) {
      limpo = "ROLE_" + limpo;
    }
    if (limpo.length() > 50) {
      throw new BusinessException("O código do perfil deve ter no máximo 50 caracteres.");
    }
    return limpo;
  }

  private String formatarDescricaoOpcao(Perfil perfil) {
    if (perfil.getDescricao() != null && !perfil.getDescricao().isBlank()) {
      return perfil.getDescricao() + " (" + perfil.getNome() + ")";
    }
    return perfil.getNome();
  }

  private String formatarRotuloUsuario(Usuario usuario) {
    String base = usuario.getNome() + " (" + usuario.getEmail() + ")";
    if (usuario.getSituacao() != null && !SituacaoUsuarioEnum.ATIVO.equals(usuario.getSituacao())) {
      return base + " - " + usuario.getSituacao().getDescricao();
    }
    return base;
  }
}
