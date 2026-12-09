package com.erp.fornecedor.service;

import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.fornecedor.domain.Fornecedor;
import com.erp.fornecedor.dto.FornecedorDadosIniciaisResponse;
import com.erp.fornecedor.dto.FornecedorFiltroForm;
import com.erp.fornecedor.dto.FornecedorRequest;
import com.erp.fornecedor.dto.FornecedorResponse;
import com.erp.fornecedor.mapper.FornecedorMapeador;
import com.erp.fornecedor.repository.FornecedorRepository;
import com.erp.fornecedor.repository.FornecedorSpecification;
import com.erp.peca.repository.PecaMovimentacaoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FornecedorService {

  private final FornecedorRepository fornecedorRepository;
  private final PecaMovimentacaoRepository movimentacaoRepository;

  @Transactional(readOnly = true)
  public Page<Map<String, Object>> listarPaginado(FornecedorFiltroForm filtro, Pageable pageable) {
    Long empresaId = obterEmpresaAtivaId();
    Pageable paginacao = filtro != null ? filtro.toPageable(pageable) : pageable;

    FornecedorMapeador mapeador = new FornecedorMapeador(
        FornecedorMapeador.ID,
        FornecedorMapeador.TIPO_PESSOA,
        FornecedorMapeador.DOCUMENTO,
        FornecedorMapeador.NOME_RAZAO_SOCIAL,
        FornecedorMapeador.NOME_FANTASIA,
        FornecedorMapeador.TELEFONE,
        FornecedorMapeador.SITUACAO
    );

    return mapeador.mapearPagina(
        fornecedorRepository.findAll(FornecedorSpecification.comFiltros(empresaId, filtro), paginacao)
    );
  }

  @Transactional(readOnly = true)
  public List<Map<String, Object>> buscarPorTermo(String termo, Integer limite) {
    Long empresaId = obterEmpresaAtivaId();
    String termoLimpo = termo != null ? termo.trim() : "";
    if (termoLimpo.length() < 2) {
      return List.of();
    }

    int limiteEfetivo = limite != null ? Math.min(Math.max(limite, 1), 50) : 50;

    List<Fornecedor> fornecedores = fornecedorRepository.buscarAtivosPorTermo(
        empresaId,
        SituacaoRegistroEnum.ATIVO,
        termoLimpo,
        PageRequest.of(0, limiteEfetivo)
    );

    FornecedorMapeador mapeador = new FornecedorMapeador(
        FornecedorMapeador.ID,
        FornecedorMapeador.TIPO_PESSOA,
        FornecedorMapeador.DOCUMENTO,
        FornecedorMapeador.NOME_RAZAO_SOCIAL,
        FornecedorMapeador.NOME_FANTASIA,
        FornecedorMapeador.SITUACAO
    );

    return mapeador.mapearLista(fornecedores);
  }

  @Transactional(readOnly = true)
  public FornecedorDadosIniciaisResponse obterDadosIniciais() {
    List<OpcaoSelectDto> tipos = Arrays.stream(TipoPessoaEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());

    return FornecedorDadosIniciaisResponse.builder()
        .tiposPessoa(tipos)
        .situacoes(situacoes)
        .build();
  }

  @Transactional(readOnly = true)
  public FornecedorResponse buscarPorId(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Fornecedor fornecedor = fornecedorRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Fornecedor não encontrado com ID: " + id));
    return FornecedorResponse.fromEntity(fornecedor);
  }

  @Transactional
  public FornecedorResponse criar(FornecedorRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    TipoPessoaEnum tipo = resolverTipoPessoa(request.getTipoPessoa());
    String docLimpo = normalizarDocumento(request.getDocumento());

    if (docLimpo != null && fornecedorRepository.existsByEmpresaIdAndDocumento(empresaId, docLimpo)) {
      throw new BusinessException("Já existe um fornecedor cadastrado com o documento '" + docLimpo + "' nesta empresa.");
    }

    Fornecedor fornecedor = Fornecedor.builder()
        .empresaId(empresaId)
        .tipoPessoa(tipo)
        .documento(docLimpo)
        .nomeRazaoSocial(normalizarTextoObrigatorio(request.getNomeRazaoSocial(), "Nome / Razão Social"))
        .nomeFantasia(normalizarTextoOpcional(request.getNomeFantasia()))
        .email(normalizarTextoOpcional(request.getEmail()))
        .telefone(normalizarTextoOpcional(request.getTelefone()))
        .observacoes(normalizarTextoOpcional(request.getObservacoes()))
        .situacao(SituacaoRegistroEnum.ATIVO)
        .build();

    return FornecedorResponse.fromEntity(fornecedorRepository.save(fornecedor));
  }

  @Transactional
  public FornecedorResponse atualizar(Long id, FornecedorRequest request) {
    Long empresaId = obterEmpresaAtivaId();
    Fornecedor fornecedor = fornecedorRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Fornecedor não encontrado com ID: " + id));

    if (request.getVersao() != null && !request.getVersao().equals(fornecedor.getVersao())) {
      throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
    }

    TipoPessoaEnum tipo = resolverTipoPessoa(request.getTipoPessoa());
    String docLimpo = normalizarDocumento(request.getDocumento());

    if (docLimpo != null && fornecedorRepository.existsByEmpresaIdAndDocumentoAndIdNot(empresaId, docLimpo, id)) {
      throw new BusinessException("Já existe outro fornecedor cadastrado com o documento '" + docLimpo + "' nesta empresa.");
    }

    fornecedor.setTipoPessoa(tipo);
    fornecedor.setDocumento(docLimpo);
    fornecedor.setNomeRazaoSocial(normalizarTextoObrigatorio(request.getNomeRazaoSocial(), "Nome / Razão Social"));
    fornecedor.setNomeFantasia(normalizarTextoOpcional(request.getNomeFantasia()));
    fornecedor.setEmail(normalizarTextoOpcional(request.getEmail()));
    fornecedor.setTelefone(normalizarTextoOpcional(request.getTelefone()));
    fornecedor.setObservacoes(normalizarTextoOpcional(request.getObservacoes()));

    return FornecedorResponse.fromEntity(fornecedorRepository.save(fornecedor));
  }

  @Transactional
  public FornecedorResponse alterarSituacao(Long id, String novaSituacao) {
    Long empresaId = obterEmpresaAtivaId();
    Fornecedor fornecedor = fornecedorRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Fornecedor não encontrado com ID: " + id));

    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(novaSituacao);
    if (situacao == null) {
      throw new BusinessException("Situação inválida. Valores permitidos: ATIVO ou INATIVO.");
    }

    fornecedor.setSituacao(situacao);
    return FornecedorResponse.fromEntity(fornecedorRepository.save(fornecedor));
  }

  @Transactional
  public void deletar(Long id) {
    Long empresaId = obterEmpresaAtivaId();
    Fornecedor fornecedor = fornecedorRepository.findByIdAndEmpresaId(id, empresaId)
        .orElseThrow(() -> new ResourceNotFoundException("Fornecedor não encontrado com ID: " + id));

    if (movimentacaoRepository.existsByFornecedorId(id)) {
      throw new BusinessException("Não é possível excluir este fornecedor pois existem entradas de estoque vinculadas a ele. Utilize a inativação.");
    }

    fornecedorRepository.delete(fornecedor);
  }

  private TipoPessoaEnum resolverTipoPessoa(String valor) {
    TipoPessoaEnum tipo = TipoPessoaEnum.fromValor(valor);
    if (tipo == null) {
      throw new BusinessException("Tipo de pessoa inválido. Valores permitidos: PF ou PJ.");
    }
    return tipo;
  }

  private String normalizarDocumento(String doc) {
    if (doc == null || doc.trim().isEmpty()) {
      return null;
    }
    String limpo = doc.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    return limpo.isEmpty() ? null : limpo;
  }

  private String normalizarTextoObrigatorio(String valor, String campo) {
    if (valor == null || valor.trim().isEmpty()) {
      throw new BusinessException(campo + " é obrigatório.");
    }
    return valor.trim();
  }

  private String normalizarTextoOpcional(String valor) {
    if (valor == null || valor.trim().isEmpty()) {
      return null;
    }
    return valor.trim();
  }

  private Long obterEmpresaAtivaId() {
    Long empresaId = TenantContext.getTenantId();
    if (empresaId == null) {
      throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
    }
    return empresaId;
  }
}
