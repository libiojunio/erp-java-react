package com.erp.seguranca.dto;

import com.erp.comum.domain.enums.SituacaoRegistroEnum;
import com.erp.seguranca.domain.Perfil;
import com.erp.seguranca.domain.Usuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResumoDto {

  private Long id;
  private String nome;
  private String email;
  private List<String> perfis;
  private List<String> permissoes;

  public static UsuarioResumoDto fromEntity(Usuario usuario) {
    if (usuario == null) {
      return null;
    }
    List<String> perfisNomes = usuario.getPerfis() == null
        ? Collections.emptyList()
        : usuario.getPerfis().stream()
            .filter(p -> p.getSituacao() == null || SituacaoRegistroEnum.ATIVO.equals(p.getSituacao()))
            .map(Perfil::getNome)
            .sorted()
            .collect(Collectors.toList());

    List<String> permissoes = usuario.obterPermissoesEfetivas().stream()
        .sorted()
        .collect(Collectors.toList());

    return UsuarioResumoDto.builder()
        .id(usuario.getId())
        .nome(usuario.getNome())
        .email(usuario.getEmail())
        .perfis(perfisNomes)
        .permissoes(permissoes)
        .build();
  }
}
