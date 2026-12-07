package com.erp.cliente.dto;

import com.erp.comum.dto.PaginacaoFiltroForm;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Schema(description = "Formulário com filtros de pesquisa (combinados em AND) e paginação para listagem de clientes")
public class ClienteFiltroForm extends PaginacaoFiltroForm {

    @Schema(description = "Termo genérico de busca por Razão Social, Nome Fantasia ou CPF/CNPJ")
    private String termo;

    @Schema(description = "ID exato do cliente")
    private Long id;

    @Schema(description = "Lista de tipos de pessoa selecionados (PF, PJ)")
    private List<String> tiposPessoa;

    @Schema(description = "CPF ou CNPJ (total ou parcial)")
    private String documento;

    @Schema(description = "Nome completo ou Razão Social")
    private String nomeRazaoSocial;

    @Schema(description = "Nome (pesquisa em Nome / Razão Social e Nome Fantasia)")
    private String nome;

    @Schema(description = "Nome Fantasia")
    private String nomeFantasia;

    @Schema(description = "Inscrição Estadual")
    private String inscricaoEstadual;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    @Schema(description = "Data de nascimento (YYYY-MM-DD)")
    private LocalDate dataNascimento;

    @Schema(description = "E-mail")
    private String email;

    @Schema(description = "Telefone")
    private String telefone;

    @Schema(description = "Situação cadastral única do cliente (ATIVO, INATIVO)", example = "ATIVO")
    private String situacao;

    @Schema(description = "Lista de situações cadastrais selecionadas (ATIVO, INATIVO)")
    private List<String> situacoes;

    @Schema(description = "Cidade do endereço do cliente")
    private String cidade;

    @Schema(description = "Lista de cidades do endereço do cliente")
    private List<String> cidades;

    @Schema(description = "Lista de UFs do endereço do cliente")
    private List<String> ufs;

    public Pageable toPageable(Pageable fallback) {
        if (getPage() != null || getSize() != null || getSortProperty() != null || getSortDirection() != null) {
            int defaultPage = 0;
            if (fallback != null) {
                defaultPage = fallback.getPageNumber();
            }

            int defaultSize = 10;
            if (fallback != null) {
                defaultSize = fallback.getPageSize();
            }

            return toPageable(defaultPage, defaultSize, "id", "DESC");
        }

        if (fallback != null) {
            return fallback;
        }

        return toPageable(0, 10, "id", "DESC");
    }
}
