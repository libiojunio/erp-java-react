import React from 'react';
import Grid from '@mui/material/Grid2';
import { CardSecao } from '../../components/common/CardSecao';
import { CampoVisualizacao } from '../../components/common/CampoVisualizacao';
import { Render } from '../../components/common/Render';
import {
  CampoTexto,
  CampoTextoMultilinha,
  CampoMonetario,
  CampoSelect,
} from '../../components/form';
import { CampoFornecedor } from '../../components/form/CampoFornecedor';
import { ProdutoDadosIniciais, ProdutoForm } from '../../types/produto';
import { formatarQuantidade } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface FormDadosProdutoProps {
  formData: ProdutoForm;
  dadosIniciais?: ProdutoDadosIniciais;
  isVisualizacao: boolean;
  isNovo: boolean;
  salvando: boolean;
  estoqueAtual: number;
  unidadeNomeAtual: string;
  precisaCustoInicial: boolean;
  onChange: (updater: (prev: ProdutoForm) => ProdutoForm) => void;
}

export const FormDadosProduto: React.FC<FormDadosProdutoProps> = ({
  formData,
  dadosIniciais,
  isVisualizacao,
  isNovo,
  salvando,
  estoqueAtual,
  unidadeNomeAtual,
  precisaCustoInicial,
  onChange,
}) => {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 8 }}>
        <CampoTexto
          autoFocus={!isVisualizacao}
          required
          visualizando={isVisualizacao}
          label="Nome do Produto"
          valor={formData.nome}
          maxLength={LIMITES_CAMPOS.NOME_PRODUTO}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, nome: val }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <CampoTexto
          visualizando={isVisualizacao}
          label="Código / SKU"
          valor={isNovo ? '' : formData.codigo}
          placeholder="Gerado automaticamente"
          helperText={!isVisualizacao ? 'Gerado automaticamente ao salvar' : undefined}
          disabled
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <CampoSelect
          required
          visualizando={isVisualizacao}
          label="Tipo de Produto"
          valor={formData.tipoProdutoId}
          opcoes={dadosIniciais?.tiposProduto || []}
          disabled={salvando}
          exibirDescricaoNaVisualizacao
          rotaPesquisa="/tipos-produto"
          textoLinkPesquisa="Abrir tela de tipos de produto"
          tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de tipos de produto"
          onChange={(val) => onChange((prev) => ({ ...prev, tipoProdutoId: val }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <CampoSelect
          required
          visualizando={isVisualizacao}
          label="Marca do Produto"
          valor={formData.marcaProdutoId}
          opcoes={dadosIniciais?.marcasProduto || []}
          disabled={salvando}
          exibirDescricaoNaVisualizacao
          rotaPesquisa="/marcas-produto"
          textoLinkPesquisa="Abrir tela de marcas de produto"
          tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de marcas de produto"
          onChange={(val) => onChange((prev) => ({ ...prev, marcaProdutoId: val }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <CampoSelect
          required
          visualizando={isVisualizacao}
          label="Unidade de Medida"
          valor={formData.unidadeMedidaId}
          opcoes={dadosIniciais?.unidades || []}
          disabled={salvando}
          exibirDescricaoNaVisualizacao
          rotaPesquisa="/unidades-medida"
          textoLinkPesquisa="Abrir tela de unidades de medida"
          tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de unidades de medida"
          onChange={(val) => onChange((prev) => ({ ...prev, unidadeMedidaId: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoMonetario
          visualizando={isVisualizacao}
          label="Preço de Custo"
          valor={formData.ultimoCusto}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, ultimoCusto: val }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoMonetario
          required
          visualizando={isVisualizacao}
          label="Preço de Venda"
          valor={formData.precoVenda}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, precoVenda: val }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={isVisualizacao}
          type="number"
          label="Estoque Mínimo (Alerta)"
          valor={
            isVisualizacao
              ? `${formatarQuantidade(formData.estoqueMinimo)} ${unidadeNomeAtual}`.trim()
              : formData.estoqueMinimo
          }
          disabled={salvando}
          slotProps={{ htmlInput: { min: 0, step: '1' } }}
          onChange={(val) => onChange((prev) => ({ ...prev, estoqueMinimo: val }))}
        />
      </Grid>

      <Render podeExibir={!isNovo}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoVisualizacao
            label="Estoque Atual em Loja"
            valor={`${formatarQuantidade(estoqueAtual)} ${unidadeNomeAtual}`.trim()}
          />
        </Grid>
      </Render>

      <Grid size={{ xs: 12 }}>
        <CampoTextoMultilinha
          visualizando={isVisualizacao}
          label="Descrição / Especificações"
          valor={formData.descricao}
          maxLength={LIMITES_CAMPOS.DESCRICAO_PRODUTO}
          rows={3}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, descricao: val }))}
        />
      </Grid>

      <Render podeExibir={isNovo}>
        <Grid size={{ xs: 12 }}>
          <CardSecao compacto titulo="Estoque Inicial (Opcional)" sx={{ mt: 1 }} contentSx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoTexto
                  size="small"
                  type="number"
                  label="Quantidade Inicial"
                  valor={formData.quantidadeInicial}
                  slotProps={{ htmlInput: { min: 0, step: '1' } }}
                  onChange={(val) => onChange((prev) => ({ ...prev, quantidadeInicial: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoMonetario
                  size="small"
                  required={precisaCustoInicial}
                  label="Preço Pago Unitário"
                  valor={formData.precoCustoInicial}
                  onChange={(val) => onChange((prev) => ({ ...prev, precoCustoInicial: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoFornecedor
                  size="small"
                  label="Fornecedor (Opcional)"
                  valor={formData.fornecedorId}
                  onChange={(val) => onChange((prev) => ({ ...prev, fornecedorId: val }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CampoTexto
                  size="small"
                  label="Observação / Nota Fiscal"
                  valor={formData.observacaoInicial}
                  maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
                  onChange={(val) => onChange((prev) => ({ ...prev, observacaoInicial: val }))}
                />
              </Grid>
            </Grid>
          </CardSecao>
        </Grid>
      </Render>
    </Grid>
  );
};

export default FormDadosProduto;
