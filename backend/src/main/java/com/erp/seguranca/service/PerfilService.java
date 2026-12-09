package com.erp.seguranca.service;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.CadastroSituacaoDadosIniciaisResponse;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.dto.PerfilFiltroForm;
import com.erp.seguranca.dto.PerfilRequest;
import com.erp.seguranca.dto.PerfilResponse;
import com.erp.seguranca.mapper.PerfilMapeador;
import com.erp.seguranca.repository.PerfilRepository;
import com.erp.seguranca.repository.PerfilSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PerfilService {

  public static final String ROLE_ADMIN = "ROLE_ADMIN";

  private final PerfilRepository perfilRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(PerfilFiltroForm filtroForm, Pageable pageable) {
    Pageable pageableEfetivo = pageable;
    if (filtroForm != null) {
      pageableEfetivo = filtroForm.toPageable(pageable);
    }

    PerfilMapeador mapeador = new PerfilMapeador(
        PerfilMapeador.ID,
        PerfilMapeador.NOME,
        PerfilMapeador.DESCRICAO,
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
  public CadastroSituacaoDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(s -> new OpcaoSelectDto(s.getCodigo(), s.getDescricao()))
        .collect(Collectors.toList());
    return CadastroSituacaoDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .build();
  }

  @Transactional(readOnly = true)
  public PerfilResponse buscarPorId(Long id) {
    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));
    return PerfilResponse.fromEntity(perfil);
  }

  @Transactional
  public PerfilResponse criar(PerfilRequest request) {
    String codigoNormalizado = normalizarCodigoPerfil(request.getNome());
    String descricaoLimpa = normalizarDescricao(request.getDescricao());

    if (perfilRepository.existsByNomeIgnoreCase(codigoNormalizado)) {
      throw new BusinessException("Já existe um perfil cadastrado com o código '" + codigoNormalizado + "'.");
    }

    Perfil perfil = Perfil.builder()
        .nome(codigoNormalizado)
        .descricao(descricaoLimpa)
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    Perfil salvo = perfilRepository.save(perfil);
    log.info("Perfil cadastrado com sucesso: ID={}, Nome={}", salvo.getId(), salvo.getNome());
    return PerfilResponse.fromEntity(salvo);
  }

  @Transactional
  public PerfilResponse atualizar(Long id, PerfilRequest request) {
    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(perfil.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String codigoNormalizado = normalizarCodigoPerfil(request.getNome());
    String descricaoLimpa = normalizarDescricao(request.getDescricao());

    if (ROLE_ADMIN.equalsIgnoreCase(perfil.getNome()) && !ROLE_ADMIN.equalsIgnoreCase(codigoNormalizado)) {
      throw new BusinessException("Não é permitido alterar o código identificador do perfil administrativo padrão (ROLE_ADMIN).");
    }

    if (perfilRepository.existsByNomeIgnoreCaseAndIdNot(codigoNormalizado, id)) {
      throw new BusinessException("Já existe outro perfil cadastrado com o código '" + codigoNormalizado + "'.");
    }

    perfil.setNome(codigoNormalizado);
    perfil.setDescricao(descricaoLimpa);

    Perfil atualizado = perfilRepository.save(perfil);
    log.info("Perfil atualizado com sucesso: ID={}, Nome={}", atualizado.getId(), atualizado.getNome());
    return PerfilResponse.fromEntity(atualizado);
  }

  @Transactional
  public PerfilResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoRegistroEnum situacaoEnum = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
    }

    Perfil perfil = perfilRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Perfil não encontrado com ID: " + id));

    if (ROLE_ADMIN.equalsIgnoreCase(perfil.getNome()) && SituacaoRegistroEnum.INATIVO.equals(situacaoEnum)) {
      throw new BusinessException("Não é permitido inativar o perfil administrativo padrão (ROLE_ADMIN).");
    }

    perfil.setSituacao(situacaoEnum);
    Perfil salvo = perfilRepository.save(perfil);
    log.info("Situação do perfil ID={} alterada para: {}", id, salvo.getSituacao());
    return PerfilResponse.fromEntity(salvo);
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

  private String normalizarDescricao(String descricao) {
    if (descricao == null || descricao.trim().isEmpty()) {
      throw new BusinessException("A descrição do perfil é obrigatória.");
    }
    return descricao.trim();
  }

  private String formatarDescricaoOpcao(Perfil perfil) {
    if (perfil.getDescricao() != null && !perfil.getDescricao().isBlank()) {
      return perfil.getDescricao() + " (" + perfil.getNome() + ")";
    }
    return perfil.getNome();
  }
}
