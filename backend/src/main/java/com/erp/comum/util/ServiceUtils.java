package com.erp.comum.util;

import com.erp.comum.constants.MensagensComuns;
import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.comum.dto.OpcaoSelectDto;
import com.erp.comum.dto.PaginacaoFiltroForm;
import com.erp.comum.exception.BusinessException;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Utilitários compartilhados entre serviços para reduzir duplicação de validações e normalizações.
 */
public final class ServiceUtils {

  private ServiceUtils() {
  }

  public static void validarVersao(Long versaoRequest, Long versaoAtual) {
    if (versaoRequest != null && !versaoRequest.equals(versaoAtual)) {
      throw new BusinessException(MensagensComuns.ERRO_CONCORRENCIA);
    }
  }

  public static Pageable resolverPageable(PaginacaoFiltroForm filtro, Pageable pageable) {
    return filtro != null ? filtro.toPageable(pageable) : pageable;
  }

  public static int resolverLimiteBusca(Integer limite, int padrao, int maximo) {
    if (limite == null) {
      return padrao;
    }
    return Math.min(Math.max(limite, 1), maximo);
  }

  public static String normalizarTextoObrigatorio(String valor, String mensagemErro) {
    if (valor == null || valor.trim().isEmpty()) {
      throw new BusinessException(mensagemErro);
    }
    return valor.trim();
  }

  public static String normalizarTextoOpcional(String valor) {
    if (valor == null || valor.trim().isEmpty()) {
      return null;
    }
    return valor.trim();
  }

  public static String limparDigitos(String valor) {
    if (valor == null) {
      return null;
    }
    String limpo = valor.replaceAll("\\D", "");
    return limpo.isEmpty() ? null : limpo;
  }

  public static BigDecimal valorNaoNegativo(BigDecimal valor) {
    if (valor == null || valor.compareTo(BigDecimal.ZERO) < 0) {
      return BigDecimal.ZERO;
    }
    return valor;
  }

  public static SituacaoRegistroEnum resolverSituacaoRegistro(String valor, String mensagemErro) {
    SituacaoRegistroEnum situacao = SituacaoRegistroEnum.fromValor(valor);
    if (situacao == null) {
      throw new BusinessException(mensagemErro != null ? mensagemErro : MensagensComuns.ERRO_SITUACAO_PADRAO);
    }
    return situacao;
  }

  public static List<OpcaoSelectDto> listarOpcoesSituacaoRegistro() {
    return Arrays.stream(SituacaoRegistroEnum.values())
        .map(OpcaoSelectDto::de)
        .collect(Collectors.toList());
  }

  public static void validarTelefoneMinimoDigitos(String telefone, String rotuloCampo) {
    if (telefone == null || telefone.isBlank()) {
      return;
    }
    String digitos = telefone.replaceAll("\\D", "");
    if (!digitos.isEmpty() && digitos.length() < 10) {
      throw new BusinessException(rotuloCampo + " deve conter pelo menos 10 dígitos.");
    }
  }
}
