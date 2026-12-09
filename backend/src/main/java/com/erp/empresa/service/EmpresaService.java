package com.erp.empresa.service;

import com.erp.arquivo.dto.ArquivoDto;
import com.erp.arquivo.service.ArquivoService;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.domain.enums.UfEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.validation.CnpjValidator;
import com.erp.empresa.domain.Empresa;
import com.erp.empresa.domain.enums.SituacaoEmpresaEnum;
import com.erp.empresa.dto.EmpresaDadosIniciaisResponse;
import com.erp.empresa.dto.EmpresaFiltroForm;
import com.erp.empresa.dto.EmpresaRequest;
import com.erp.empresa.dto.EmpresaResponse;
import com.erp.empresa.mapper.EmpresaMapeador;
import com.erp.empresa.repository.EmpresaRepository;
import com.erp.empresa.repository.EmpresaSpecification;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.peca.repository.PecaRepository;
import com.erp.seguranca.domain.Usuario;
import com.erp.seguranca.domain.UsuarioEmpresa;
import com.erp.seguranca.repository.UsuarioEmpresaRepository;
import com.erp.seguranca.repository.UsuarioRepository;
import com.erp.veiculo.repository.VeiculoRepository;
import com.erp.venda.domain.enums.StatusVendaEnum;
import com.erp.venda.repository.VendaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmpresaService {

  private final EmpresaRepository empresaRepository;
  private final UsuarioRepository usuarioRepository;
  private final UsuarioEmpresaRepository usuarioEmpresaRepository;
  private final ArquivoService arquivoService;
  private final ClienteRepository clienteRepository;
  private final FornecedorRepository fornecedorRepository;
  private final VeiculoRepository veiculoRepository;
  private final PecaRepository pecaRepository;
  private final VendaRepository vendaRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listar(EmpresaFiltroForm form) {
    EmpresaFiltroForm filtro = form;
    if (filtro == null) {
      filtro = new EmpresaFiltroForm();
    }
    log.info("Listando empresas com formulário: {}", filtro);
    EmpresaMapeador mapeador = new EmpresaMapeador(
        EmpresaMapeador.ID,
        EmpresaMapeador.CNPJ,
        EmpresaMapeador.RAZAO_SOCIAL,
        EmpresaMapeador.SITUACAO
    );
    return mapeador.mapearPagina(
        empresaRepository.findAll(EmpresaSpecification.comFiltros(filtro), filtro.toPageable())
    );
  }

  @Transactional(readOnly = true)
  public List<EmpresaResponse> listarTodas() {
    return empresaRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "id")).stream()
        .map(this::carregarResponse)
        .collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public EmpresaResponse buscarPorId(Long id) {
    Empresa empresa = empresaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Empresa não encontrada com ID: " + id));
    return carregarResponse(empresa);
  }

  @Transactional
  public EmpresaResponse criar(EmpresaRequest request) {
    String cnpjLimpo = normalizarCnpj(request.getCnpj());
    String cnpjPersistir = null;

    if (!cnpjLimpo.isEmpty()) {
      if (!CnpjValidator.isValido(cnpjLimpo)) {
        throw new BusinessException("O CNPJ informado é inválido");
      }
      if (empresaRepository.existsByCnpj(cnpjLimpo)) {
        throw new BusinessException("Já existe uma empresa cadastrada com o CNPJ informado");
      }
      cnpjPersistir = cnpjLimpo;
    }

    String nomeFantasia = null;
    if (request.getNomeFantasia() != null) {
      nomeFantasia = request.getNomeFantasia().trim();
    }

    String cep = null;
    if (request.getCep() != null) {
      cep = request.getCep().replaceAll("\\D", "");
    }

    UfEnum ufEnum = UfEnum.fromValor(request.getUf());

    Empresa empresa = Empresa.builder()
        .razaoSocial(request.getRazaoSocial().trim())
        .nomeFantasia(nomeFantasia)
        .cnpj(cnpjPersistir)
        .inscricaoEstadual(request.getInscricaoEstadual())
        .cep(cep)
        .logradouro(request.getLogradouro())
        .numero(request.getNumero())
        .complemento(request.getComplemento())
        .bairro(request.getBairro())
        .cidade(request.getCidade())
        .uf(ufEnum)
        .arquivoId(request.getArquivoId())
        .situacao(SituacaoEmpresaEnum.ATIVO)
        .build();

    empresa = empresaRepository.save(empresa);
    log.info("Empresa criada com sucesso ID: {}, CNPJ: {}", empresa.getId(), empresa.getCnpj());

    // Vincula a nova empresa ao usuário logado para que ele possa acessá-la imediatamente
    vincularAoUsuarioLogado(empresa);

    return carregarResponse(empresa);
  }

  @Transactional
  public EmpresaResponse atualizar(Long id, EmpresaRequest request) {
    Empresa empresa = empresaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Empresa não encontrada com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(empresa.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    String cnpjLimpo = normalizarCnpj(request.getCnpj());
    String cnpjPersistir = null;

    if (!cnpjLimpo.isEmpty()) {
      if (!CnpjValidator.isValido(cnpjLimpo)) {
        throw new BusinessException("O CNPJ informado é inválido");
      }
      if (empresaRepository.existsByCnpjAndIdNot(cnpjLimpo, id)) {
        throw new BusinessException("Outra empresa já está cadastrada com este CNPJ");
      }
      cnpjPersistir = cnpjLimpo;
    }

    empresa.setRazaoSocial(request.getRazaoSocial().trim());

    if (request.getNomeFantasia() != null) {
      empresa.setNomeFantasia(request.getNomeFantasia().trim());
    } else {
      empresa.setNomeFantasia(null);
    }

    empresa.setCnpj(cnpjPersistir);
    empresa.setInscricaoEstadual(request.getInscricaoEstadual());

    if (request.getCep() != null) {
      empresa.setCep(request.getCep().replaceAll("\\D", ""));
    } else {
      empresa.setCep(null);
    }

    empresa.setLogradouro(request.getLogradouro());
    empresa.setNumero(request.getNumero());
    empresa.setComplemento(request.getComplemento());
    empresa.setBairro(request.getBairro());
    empresa.setCidade(request.getCidade());
    empresa.setUf(UfEnum.fromValor(request.getUf()));

    Long arquivoAntigoId = empresa.getArquivoId();
    empresa.setArquivoId(request.getArquivoId());

    if (arquivoAntigoId != null) {
      boolean arquivoFoiAlterado = false;
      if (request.getArquivoId() == null) {
        arquivoFoiAlterado = true;
      } else if (!arquivoAntigoId.equals(request.getArquivoId())) {
        arquivoFoiAlterado = true;
      }

      if (arquivoFoiAlterado) {
        try {
          arquivoService.deletar(arquivoAntigoId);
        } catch (Exception e) {
          log.warn("Não foi possível excluir arquivo antigo ID {}: {}", arquivoAntigoId, e.getMessage());
        }
      }
    }

    empresa = empresaRepository.save(empresa);
    log.info("Empresa atualizada com sucesso ID: {}", empresa.getId());

    return carregarResponse(empresa);
  }

  @Transactional
  public EmpresaResponse alterarSituacao(Long id, String novaSituacao) {
    SituacaoEmpresaEnum situacaoEnum = SituacaoEmpresaEnum.fromValor(novaSituacao);
    if (situacaoEnum == null) {
      throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
    }

    Empresa empresa = empresaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Empresa não encontrada com ID: " + id));

    if (SituacaoEmpresaEnum.INATIVO.equals(situacaoEnum)) {
      if (id.equals(TenantContext.getTenantId())) {
        throw new BusinessException("Não é possível inativar a empresa que está ativa na sessão atual.");
      }
      if (vendaRepository.existsByEmpresaIdAndStatus(id, StatusVendaEnum.ORCAMENTO)) {
        throw new BusinessException("Não é possível inativar esta empresa pois existem vendas/orçamentos em andamento vinculados a ela.");
      }
    }

    empresa.setSituacao(situacaoEnum);
    empresa = empresaRepository.save(empresa);
    log.info("Situação da empresa ID {} alterada para: {}", empresa.getId(), empresa.getSituacao());

    return carregarResponse(empresa);
  }

  @Transactional
  public void deletar(Long id) {
    Empresa empresa = empresaRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Empresa não encontrada com ID: " + id));

    if (id.equals(TenantContext.getTenantId())) {
      throw new BusinessException("Não é possível excluir a empresa que está ativa na sessão atual.");
    }
    if (usuarioEmpresaRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem usuários vinculados a ela. Utilize a inativação.");
    }
    if (clienteRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem clientes vinculados a ela. Utilize a inativação.");
    }
    if (fornecedorRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem fornecedores vinculados a ela. Utilize a inativação.");
    }
    if (veiculoRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem veículos vinculados a ela. Utilize a inativação.");
    }
    if (pecaRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem produtos vinculados a ela. Utilize a inativação.");
    }
    if (vendaRepository.existsByEmpresaId(id)) {
      throw new BusinessException("Não é possível excluir esta empresa pois existem vendas/orçamentos vinculados a ela. Utilize a inativação.");
    }

    Long arquivoId = empresa.getArquivoId();
    empresa.setArquivoId(null);
    empresaRepository.delete(empresa);
    log.info("Empresa ID {} excluída com sucesso", id);

    if (arquivoId != null) {
      arquivoService.deletar(arquivoId);
      log.info("Arquivo vinculado ID {} excluído após a remoção da empresa", arquivoId);
    }
  }

  private EmpresaResponse carregarResponse(Empresa empresa) {
    if (empresa == null) {
      return null;
    }
    ArquivoDto arquivoDto = null;
    if (empresa.getArquivoId() != null) {
      try {
        arquivoDto = arquivoService.buscarDtoPorId(empresa.getArquivoId());
      } catch (Exception e) {
        log.warn("Arquivo ID {} não encontrado para empresa ID {}", empresa.getArquivoId(), empresa.getId());
      }
    }
    return EmpresaResponse.fromEntity(empresa, arquivoDto);
  }

  private String normalizarCnpj(String cnpj) {
    return CnpjValidator.normalizar(cnpj);
  }

  private void vincularAoUsuarioLogado(Empresa empresa) {
    try {
      Authentication auth = SecurityContextHolder.getContext().getAuthentication();
      if (auth != null && auth.isAuthenticated()) {
        usuarioRepository.findByEmail(auth.getName()).ifPresent(usuario -> {
          boolean jaExiste = usuarioEmpresaRepository
              .findByUsuarioIdAndEmpresaId(usuario.getId(), empresa.getId())
              .isPresent();
          if (!jaExiste) {
            usuarioEmpresaRepository.save(UsuarioEmpresa.builder()
                .usuario(usuario)
                .empresa(empresa)
                .padrao(0)
                .build());
            log.info("Empresa ID {} vinculada automaticamente ao usuário {}", empresa.getId(), usuario.getEmail());
          }
        });
      }
    } catch (Exception e) {
      log.warn("Não foi possível vincular a empresa criada ao usuário da sessão: {}", e.getMessage());
    }
  }

  @Transactional(readOnly = true)
  public EmpresaDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoEmpresaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return EmpresaDadosIniciaisResponse.builder()
        .situacoes(situacoes)
        .build();
  }
}
