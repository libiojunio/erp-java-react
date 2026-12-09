package com.erp.seguranca.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConfirmacaoCadastroResponse {

  private String nome;
  private String email;
  private LocalDateTime confirmadoEm;
}
