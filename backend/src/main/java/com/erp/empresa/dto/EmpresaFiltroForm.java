package com.erp.empresa.dto;

import com.erp.comum.dto.PaginacaoFiltroForm;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Schema(description = "Formulário com filtros de pesquisa (combinados em AND) e paginação para listagem de empresas")
public class EmpresaFiltroForm extends PaginacaoFiltroForm {

    @Schema(description = "Termo genérico de busca por Razão Social, Nome Fantasia ou CNPJ")
    private String filtro;

    @Schema(description = "ID exato da empresa")
    private Long id;

    @Schema(description = "CNPJ (total ou parcial)")
    private String cnpj;

    @Schema(description = "Razão Social")
    private String razaoSocial;

    @Schema(description = "Nome Fantasia")
    private String nomeFantasia;

    @Schema(description = "Inscrição Estadual")
    private String inscricaoEstadual;

    @Schema(description = "CEP")
    private String cep;

    @Schema(description = "Logradouro")
    private String logradouro;

    @Schema(description = "Número")
    private String numero;

    @Schema(description = "Complemento")
    private String complemento;

    @Schema(description = "Bairro")
    private String bairro;

    @Schema(description = "Cidade")
    private String cidade;

    @Schema(description = "Lista de cidades selecionadas")
    private List<String> cidades;

    @Schema(description = "Lista de UFs selecionadas")
    private List<String> ufs;

    @Schema(description = "Situação única da empresa (ATIVO, INATIVO)", example = "ATIVO")
    private String situacao;

    @Schema(description = "Lista de situações selecionadas (ATIVO, INATIVO)")
    private List<String> situacoes;

    public Pageable toPageable() {
        return toPageable(0, 10, "id", "DESC");
    }
}
