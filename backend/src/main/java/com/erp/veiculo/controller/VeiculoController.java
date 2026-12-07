package com.erp.veiculo.controller;

import com.erp.comum.dto.ApiResponse;
import com.erp.veiculo.domain.enums.SituacaoVeiculoEnum;
import com.erp.veiculo.dto.AlterarSituacaoVeiculoRequest;
import com.erp.veiculo.dto.VeiculoDadosIniciaisResponse;
import com.erp.veiculo.dto.VeiculoFiltroForm;
import com.erp.veiculo.dto.VeiculoListagemResponse;
import com.erp.veiculo.dto.VeiculoRequest;
import com.erp.veiculo.dto.VeiculoResponse;
import com.erp.veiculo.service.VeiculoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/veiculos")
@RequiredArgsConstructor
@Tag(name = "Veículos", description = "Endpoints para gerenciamento do cadastro de veículos")
public class VeiculoController {

    private final VeiculoService veiculoService;

    @GetMapping
    @Operation(summary = "Lista veículos da empresa ativa com filtros de pesquisa e paginação")
    public ResponseEntity<ApiResponse<Page<VeiculoListagemResponse>>> listarVeiculos(
            @ParameterObject VeiculoFiltroForm filtroForm,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {

        Page<VeiculoListagemResponse> pagina = veiculoService.listarPaginado(filtroForm, pageable);
        return ResponseEntity.ok(ApiResponse.sucesso(pagina));
    }

    @GetMapping("/dadosIniciais")
    @Operation(summary = "Obtém dados iniciais e opções de selects da tela de veículos")
    public ResponseEntity<ApiResponse<VeiculoDadosIniciaisResponse>> obterDadosIniciais() {
        VeiculoDadosIniciaisResponse dados = veiculoService.obterDadosIniciais();
        return ResponseEntity.ok(ApiResponse.sucesso(dados));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca os detalhes completos de um veículo da empresa ativa")
    public ResponseEntity<ApiResponse<VeiculoResponse>> buscarPorId(@PathVariable Long id) {
        VeiculoResponse veiculo = veiculoService.buscarPorId(id);
        return ResponseEntity.ok(ApiResponse.sucesso(veiculo));
    }

    @PostMapping
    @Operation(summary = "Cadastra um novo veículo para a empresa ativa")
    public ResponseEntity<ApiResponse<VeiculoResponse>> criar(@Valid @RequestBody VeiculoRequest request) {
        VeiculoResponse criado = veiculoService.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.sucesso("Veículo cadastrado com sucesso!", criado));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza os dados de um veículo existente")
    public ResponseEntity<ApiResponse<VeiculoResponse>> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody VeiculoRequest request) {
        VeiculoResponse atualizado = veiculoService.atualizar(id, request);
        return ResponseEntity.ok(ApiResponse.sucesso("Veículo atualizado com sucesso!", atualizado));
    }

    @PatchMapping("/{id}/situacao")
    @Operation(summary = "Inativa ou reativa um veículo (exclusão lógica)")
    public ResponseEntity<ApiResponse<VeiculoResponse>> alterarSituacao(
            @PathVariable Long id,
            @Valid @RequestBody AlterarSituacaoVeiculoRequest request) {
        VeiculoResponse atualizado = veiculoService.alterarSituacao(id, request.getSituacao());
        String msg;
        if (SituacaoVeiculoEnum.ATIVO.equals(SituacaoVeiculoEnum.fromValor(request.getSituacao()))) {
            msg = "Veículo reativado com sucesso!";
        } else {
            msg = "Veículo inativado com sucesso!";
        }
        return ResponseEntity.ok(ApiResponse.sucesso(msg, atualizado));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Exclui permanentemente um veículo")
    public ResponseEntity<ApiResponse<Void>> deletar(@PathVariable Long id) {
        veiculoService.deletar(id);
        return ResponseEntity.ok(ApiResponse.sucesso("Veículo excluído com sucesso!", null));
    }
}
