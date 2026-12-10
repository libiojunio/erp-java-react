package com.erp.cliente.validation;

import com.erp.cliente.domain.enums.TipoEnderecoEnum;
import com.erp.cliente.domain.enums.TipoPessoaEnum;
import com.erp.cliente.dto.ClienteContatoDto;
import com.erp.cliente.dto.ClienteRequest;
import com.erp.cliente.repository.ClienteRepository;
import com.erp.comum.exception.BusinessException;
import com.erp.comum.util.ServiceUtils;
import com.erp.comum.validation.CnpjValidator;
import com.erp.comum.validation.CpfValidator;

import java.time.LocalDate;

/**
 * Regras de normalização e validação cadastral de clientes (PF/PJ, documentos, endereços e contatos).
 */
public final class ClienteValidador {

  private ClienteValidador() {
  }

  public static String normalizarDocumento(String documento, TipoPessoaEnum tipoPessoa) {
    if (documento == null) {
      return "";
    }
    if (TipoPessoaEnum.PJ.equals(tipoPessoa)) {
      return CnpjValidator.normalizar(documento);
    }
    return documento.replaceAll("\\D", "");
  }

  public static void validarDadosCliente(
      ClienteRequest request,
      Long clienteId,
      Long empresaId,
      ClienteRepository clienteRepository) {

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

    if (!docLimpo.isEmpty()) {
      boolean duplicado = clienteId == null
          ? clienteRepository.existsByEmpresaIdAndDocumento(empresaId, docLimpo)
          : clienteRepository.existsByEmpresaIdAndDocumentoAndIdNot(empresaId, docLimpo, clienteId);

      if (duplicado) {
        String prefixo = clienteId == null ? "Já existe um cliente" : "Já existe outro cliente";
        throw new BusinessException(
            prefixo + " cadastrado com este documento (" + request.getDocumento() + ") nesta empresa."
        );
      }
    }

    if (request.getEnderecos() != null && !request.getEnderecos().isEmpty()) {
      long principais = request.getEnderecos().stream()
          .filter(e -> TipoEnderecoEnum.PRINCIPAL.equals(TipoEnderecoEnum.fromValor(e.getTipo())))
          .count();
      if (principais == 0) {
        throw new BusinessException("É obrigatório informar ao menos um endereço com o tipo 'PRINCIPAL'.");
      }
    }

    ServiceUtils.validarTelefoneMinimoDigitos(request.getTelefone(), "Telefone principal");

    if (request.getContatos() != null) {
      for (ClienteContatoDto contato : request.getContatos()) {
        ServiceUtils.validarTelefoneMinimoDigitos(contato.getTelefone(), "Telefone do contato");
      }
    }
  }
}
