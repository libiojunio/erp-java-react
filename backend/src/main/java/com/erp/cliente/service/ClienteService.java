package com.erp.cliente.service;

import com.erp.arquivo.dto.ArquivoDto;
import com.erp.arquivo.service.ArquivoService;
import com.erp.cliente.domain.Cliente;
import com.erp.cliente.domain.ClienteContato;
import com.erp.cliente.domain.ClienteEndereco;
import com.erp.cliente.domain.enums.SituacaoClienteEnum;
import com.erp.cliente.domain.enums.TipoContatoEnum;
import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.dto.*;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.cliente.repository.ClienteSpecification;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.exception.ResourceNotFoundException;
import com.erp.comum.multitenancy.TenantContext;
import com.erp.comum.validation.CnpjValidator;
import com.erp.comum.validation.CpfValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final ArquivoService arquivoService;

    @Transactional(readOnly = true)
    public Page<ClienteListagemResponse> listarPaginado(ClienteFiltroForm filtroForm, Pageable pageable) {
        Long empresaId = obterEmpresaAtivaId();
        Pageable resolvedPageable = pageable;
        ClienteFiltroForm filtro = filtroForm;

        if (filtro == null) {
            filtro = new ClienteFiltroForm();
        } else {
            resolvedPageable = filtro.toPageable(pageable);
        }

        log.debug("Pesquisando clientes da empresa ID {} com filtros: {}", empresaId, filtro);

        return clienteRepository.findAll(ClienteSpecification.comFiltros(empresaId, filtro), resolvedPageable)
                .map(ClienteListagemResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<ClienteListagemResponse> listarPaginado(String termo, String situacao, Pageable pageable) {
        ClienteFiltroForm filtro = ClienteFiltroForm.builder()
                .termo(termo)
                .situacao(situacao)
                .build();
        return listarPaginado(filtro, pageable);
    }

    @Transactional(readOnly = true)
    public List<ClienteListagemResponse> buscarPorNome(String termo, Integer limite) {
        if (termo == null || termo.trim().length() < 3) {
            return List.of();
        }
        int limiteEfetivo = 50;
        if (limite != null && limite > 0 && limite < 50) {
            limiteEfetivo = limite;
        }
        Long empresaId = obterEmpresaAtivaId();
        return clienteRepository.buscarAtivosPorNome(
                        empresaId,
                        SituacaoClienteEnum.ATIVO,
                        termo.trim(),
                        org.springframework.data.domain.PageRequest.of(0, limiteEfetivo))
                .stream()
                .map(ClienteListagemResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ClienteResponse> listarTodos() {
        Long empresaId = obterEmpresaAtivaId();
        return clienteRepository.findByEmpresaIdOrderByIdDesc(empresaId).stream()
                .map(this::carregarResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ClienteResponse buscarPorId(Long id) {
        Long empresaId = obterEmpresaAtivaId();
        Cliente cliente = clienteRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

        return carregarResponse(cliente);
    }

    @Transactional
    public ClienteResponse criar(ClienteRequest request) {
        Long empresaId = obterEmpresaAtivaId();
        validarDadosCliente(request, null, empresaId);

        TipoPessoaEnum tipoPessoaEnum = TipoPessoaEnum.fromValor(request.getTipoPessoa());
        String docLimpo = normalizarDocumento(request.getDocumento(), tipoPessoaEnum);
        String docPersistir = null;
        if (!docLimpo.isEmpty()) {
            docPersistir = docLimpo;
        }

        String nomeFantasia = null;
        if (request.getNomeFantasia() != null) {
            nomeFantasia = request.getNomeFantasia().trim();
        }

        String inscricaoEstadual = null;
        if (request.getInscricaoEstadual() != null) {
            inscricaoEstadual = request.getInscricaoEstadual().trim();
        }

        String email = null;
        if (request.getEmail() != null) {
            email = request.getEmail().trim();
        }

        String telefone = null;
        if (request.getTelefone() != null) {
            telefone = request.getTelefone().replaceAll("\\D", "");
        }

        Cliente cliente = Cliente.builder()
                .empresaId(empresaId)
                .tipoPessoa(tipoPessoaEnum)
                .documento(docPersistir)
                .nomeRazaoSocial(request.getNomeRazaoSocial().trim())
                .nomeFantasia(nomeFantasia)
                .inscricaoEstadual(inscricaoEstadual)
                .dataNascimento(request.getDataNascimento())
                .email(email)
                .telefone(telefone)
                .arquivoId(request.getArquivoId())
                .situacao(SituacaoClienteEnum.ATIVO)
                .build();

        if (request.getEnderecos() != null) {
            for (ClienteEnderecoDto endDto : request.getEnderecos()) {
                ClienteEndereco end = endDto.toEntity();
                cliente.adicionarEndereco(end);
            }
        }

        if (request.getContatos() != null) {
            for (ClienteContatoDto ctoDto : request.getContatos()) {
                ClienteContato cto = ctoDto.toEntity();
                cliente.adicionarContato(cto);
            }
        }

        Cliente salvo = clienteRepository.save(cliente);
        log.info("Cliente criado com sucesso: ID={}, Nome={}, EmpresaID={}", salvo.getId(), salvo.getNomeRazaoSocial(), empresaId);
        return carregarResponse(salvo);
    }

    @Transactional
    public ClienteResponse atualizar(Long id, ClienteRequest request) {
        Long empresaId = obterEmpresaAtivaId();
        Cliente cliente = clienteRepository.findWithDetailsByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

        validarDadosCliente(request, id, empresaId);

        if (request.getVersao() != null && !request.getVersao().equals(cliente.getVersao())) {
            throw new BusinessException("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.");
        }

        TipoPessoaEnum tipoPessoaEnum = TipoPessoaEnum.fromValor(request.getTipoPessoa());
        String docLimpo = normalizarDocumento(request.getDocumento(), tipoPessoaEnum);
        String docPersistir = null;
        if (!docLimpo.isEmpty()) {
            docPersistir = docLimpo;
        }

        cliente.setTipoPessoa(tipoPessoaEnum);
        cliente.setDocumento(docPersistir);
        cliente.setNomeRazaoSocial(request.getNomeRazaoSocial().trim());

        if (request.getNomeFantasia() != null) {
            cliente.setNomeFantasia(request.getNomeFantasia().trim());
        } else {
            cliente.setNomeFantasia(null);
        }

        if (request.getInscricaoEstadual() != null) {
            cliente.setInscricaoEstadual(request.getInscricaoEstadual().trim());
        } else {
            cliente.setInscricaoEstadual(null);
        }

        cliente.setDataNascimento(request.getDataNascimento());

        if (request.getEmail() != null) {
            cliente.setEmail(request.getEmail().trim());
        } else {
            cliente.setEmail(null);
        }

        if (request.getTelefone() != null) {
            cliente.setTelefone(request.getTelefone().replaceAll("\\D", ""));
        } else {
            cliente.setTelefone(null);
        }

        Long arquivoAntigoId = cliente.getArquivoId();
        cliente.setArquivoId(request.getArquivoId());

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

        // Atualizar endereços (orphanRemoval gerencia a exclusão dos que não estão mais presentes)
        cliente.getEnderecos().clear();
        if (request.getEnderecos() != null) {
            for (ClienteEnderecoDto endDto : request.getEnderecos()) {
                ClienteEndereco end = endDto.toEntity();
                cliente.adicionarEndereco(end);
            }
        }

        // Atualizar contatos
        cliente.getContatos().clear();
        if (request.getContatos() != null) {
            for (ClienteContatoDto ctoDto : request.getContatos()) {
                ClienteContato cto = ctoDto.toEntity();
                cliente.adicionarContato(cto);
            }
        }

        Cliente atualizado = clienteRepository.save(cliente);
        log.info("Cliente atualizado com sucesso: ID={}, EmpresaID={}", atualizado.getId(), empresaId);
        return carregarResponse(atualizado);
    }

    @Transactional
    public ClienteResponse alterarSituacao(Long id, String novaSituacao) {
        SituacaoClienteEnum situacaoEnum = SituacaoClienteEnum.fromValor(novaSituacao);
        if (situacaoEnum == null) {
            throw new BusinessException("A situação deve ser ATIVO (1) ou INATIVO (2)");
        }

        Long empresaId = obterEmpresaAtivaId();
        Cliente cliente = clienteRepository.findByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

        cliente.setSituacao(situacaoEnum);
        Cliente salvo = clienteRepository.save(cliente);
        log.info("Situação do cliente ID={} alterada para: {}", id, salvo.getSituacao());
        return carregarResponse(salvo);
    }

    @Transactional
    public void deletar(Long id) {
        Long empresaId = obterEmpresaAtivaId();
        Cliente cliente = clienteRepository.findByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com ID: " + id));

        Long arquivoId = cliente.getArquivoId();
        cliente.setArquivoId(null);
        clienteRepository.delete(cliente);
        log.info("Cliente ID={} da empresa ID={} excluído com sucesso", id, empresaId);

        if (arquivoId != null) {
            arquivoService.deletar(arquivoId);
            log.info("Arquivo vinculado ID={} excluído após a remoção do cliente", arquivoId);
        }
    }

    private ClienteResponse carregarResponse(Cliente cliente) {
        if (cliente == null) {
            return null;
        }
        ArquivoDto arquivoDto = null;
        if (cliente.getArquivoId() != null) {
            try {
                arquivoDto = arquivoService.buscarDtoPorId(cliente.getArquivoId());
            } catch (Exception e) {
                log.warn("Arquivo ID {} não encontrado para cliente ID {}", cliente.getArquivoId(), cliente.getId());
            }
        }
        return ClienteResponse.fromEntity(cliente, arquivoDto);
    }

    private String normalizarDocumento(String documento, TipoPessoaEnum tipoPessoa) {
        if (documento == null) {
            return "";
        }
        if (TipoPessoaEnum.PJ.equals(tipoPessoa)) {
            return CnpjValidator.normalizar(documento);
        }
        return documento.replaceAll("\\D", "");
    }

    private void validarDadosCliente(ClienteRequest request, Long clienteId, Long empresaId) {
        TipoPessoaEnum tipo = TipoPessoaEnum.fromValor(request.getTipoPessoa());
        if (tipo == null) {
            throw new BusinessException("Tipo de pessoa deve ser PF (1) ou PJ (2)");
        }
        String docLimpo = normalizarDocumento(request.getDocumento(), tipo);

        if (TipoPessoaEnum.PF.equals(tipo)) {
            if (!docLimpo.isEmpty() && (docLimpo.length() != 11 || !CpfValidator.isValid(docLimpo))) {
                throw new BusinessException("CPF informado é inválido: " + request.getDocumento());
            }
            if (request.getDataNascimento() != null && request.getDataNascimento().isAfter(LocalDate.now())) {
                throw new BusinessException("Data de nascimento não pode ser no futuro");
            }
        } else if (TipoPessoaEnum.PJ.equals(tipo)) {
            if (!docLimpo.isEmpty() && (docLimpo.length() != 14 || !CnpjValidator.isValid(docLimpo))) {
                throw new BusinessException("CNPJ informado é inválido: " + request.getDocumento());
            }
        }

        // Unicidade na empresa (apenas quando documento foi informado)
        if (!docLimpo.isEmpty()) {
            if (clienteId == null) {
                if (clienteRepository.existsByEmpresaIdAndDocumento(empresaId, docLimpo)) {
                    throw new BusinessException("Já existe um cliente cadastrado com este documento (" + request.getDocumento() + ") nesta empresa.");
                }
            } else {
                if (clienteRepository.existsByEmpresaIdAndDocumentoAndIdNot(empresaId, docLimpo, clienteId)) {
                    throw new BusinessException("Já existe outro cliente cadastrado com este documento (" + request.getDocumento() + ") nesta empresa.");
                }
            }
        }

        // Regra de múltiplos endereços: se houver endereços, pelo menos um deve ser PRINCIPAL
        if (request.getEnderecos() != null && !request.getEnderecos().isEmpty()) {
            long principais = request.getEnderecos().stream()
                    .filter(e -> TipoEnderecoEnum.PRINCIPAL.equals(TipoEnderecoEnum.fromValor(e.getTipo())))
                    .count();
            if (principais == 0) {
                throw new BusinessException("É obrigatório informar ao menos um endereço com o tipo 'PRINCIPAL'.");
            }
        }

        validarTelefone(request.getTelefone(), "Telefone principal");

        if (request.getContatos() != null) {
            for (ClienteContatoDto contato : request.getContatos()) {
                validarTelefone(contato.getTelefone(), "Telefone do contato");
            }
        }
    }

    private void validarTelefone(String telefone, String rotuloCampo) {
        if (telefone == null || telefone.isBlank()) {
            return;
        }
        String digitos = telefone.replaceAll("\\D", "");
        if (!digitos.isEmpty() && digitos.length() < 10) {
            throw new BusinessException(rotuloCampo + " deve conter pelo menos 10 dígitos.");
        }
    }

    private Long obterEmpresaAtivaId() {
        Long empresaId = TenantContext.getTenantId();
        if (empresaId == null) {
            throw new BusinessException("Nenhuma empresa ativa identificada na sessão");
        }
        return empresaId;
    }

    @Transactional(readOnly = true)
    public ClienteDadosIniciaisResponse obterDadosIniciais() {
        List<OpcaoSelectDto> situacoes = Arrays.stream(SituacaoClienteEnum.values())
                .map(OpcaoSelectDto::de)
                .collect(Collectors.toList());

        List<OpcaoSelectDto> tiposPessoa = Arrays.stream(TipoPessoaEnum.values())
                .map(OpcaoSelectDto::de)
                .collect(Collectors.toList());

        List<OpcaoSelectDto> tiposEndereco = Arrays.stream(TipoEnderecoEnum.values())
                .map(OpcaoSelectDto::de)
                .collect(Collectors.toList());

        List<OpcaoSelectDto> tiposContato = Arrays.stream(TipoContatoEnum.values())
                .map(OpcaoSelectDto::de)
                .collect(Collectors.toList());

        return ClienteDadosIniciaisResponse.builder()
                .situacoes(situacoes)
                .tiposPessoa(tiposPessoa)
                .tiposEndereco(tiposEndereco)
                .tiposContato(tiposContato)
                .build();
    }
}
