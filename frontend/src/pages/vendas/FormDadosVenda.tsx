import React from 'react';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import Grid from '@mui/material/Grid2';
import { CardSecao } from '../../components/common/CardSecao';
import { Render } from '../../components/common/Render';
import {
  CampoData,
  CampoSelect,
  CampoTextoMultilinha,
  CampoVeiculo,
  OpcaoCampoSelect,
} from '../../components/form';
import { VeiculoBuscaItem, VendaDadosIniciais, VendaForm } from '../../types/venda';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface FormDadosVendaProps {
  formData: VendaForm;
  dadosIniciais?: VendaDadosIniciais;
  veiculoSelecionado: VeiculoBuscaItem | null;
  opcoesClientes: OpcaoCampoSelect[];
  opcoesParcelas: OpcaoCampoSelect[];
  permiteParcelamento: boolean;
  somenteLeitura: boolean;
  carregandoOperacao: boolean;
  helperCliente?: React.ReactNode;
  helperClienteErro?: boolean;
  onSelecionarVeiculo: (veiculo: VeiculoBuscaItem | null) => void;
  onDataVendaErroChange: (temErro: boolean) => void;
  onChange: (updater: (prev: VendaForm) => VendaForm) => void;
}

export const FormDadosVenda: React.FC<FormDadosVendaProps> = ({
  formData,
  dadosIniciais,
  veiculoSelecionado,
  opcoesClientes,
  opcoesParcelas,
  permiteParcelamento,
  somenteLeitura,
  carregandoOperacao,
  helperCliente,
  helperClienteErro = false,
  onSelecionarVeiculo,
  onDataVendaErroChange,
  onChange,
}) => {
  return (
    <CardSecao
      titulo="Dados da Venda"
      icone={<ReceiptLongIcon color="primary" />}
      variant="elevation"
      elevation={1}
      sx={{ mb: 3 }}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoVeiculo
            required
            visualizando={somenteLeitura}
            label="Placa / Veículo"
            valor={formData.veiculoId}
            veiculoSelecionadoInicial={veiculoSelecionado}
            disabled={carregandoOperacao}
            onSelecionarVeiculo={onSelecionarVeiculo}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoSelect
            required
            visualizando={somenteLeitura}
            label="Cliente Vinculado à Placa"
            valor={formData.clienteId}
            opcoes={opcoesClientes}
            disabled={carregandoOperacao || !formData.veiculoId}
            helperText={helperCliente}
            helperTextErro={helperClienteErro}
            exibirDescricaoNaVisualizacao
            rotaPesquisa="/clientes"
            textoLinkPesquisa="Abrir tela de clientes"
            tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de clientes"
            onChange={(val) => onChange((prev) => ({ ...prev, clienteId: val }))}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoData
            required
            habilitarHora
            visualizando={somenteLeitura}
            size="small"
            label="Data da Venda"
            valor={formData.dataVenda}
            disabled={carregandoOperacao}
            onErroChange={onDataVendaErroChange}
            onChange={(val) => onChange((prev) => ({ ...prev, dataVenda: val }))}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: permiteParcelamento ? 3 : 6 }}>
          <CampoSelect
            required
            visualizando={somenteLeitura}
            label="Forma de Pagamento"
            valor={formData.formaPagamentoId}
            opcoes={dadosIniciais?.formasPagamento || []}
            disabled={carregandoOperacao}
            exibirDescricaoNaVisualizacao
            rotaPesquisa="/formas-pagamento"
            textoLinkPesquisa="Abrir tela de formas de pagamento"
            tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de formas de pagamento"
            onChange={(val) => {
              const detalhe = dadosIniciais?.formasPagamentoDetalhes?.find(
                (f) => String(f.id) === String(val),
              );
              const maxNova = detalhe?.permiteParcelamento
                ? Math.min(24, detalhe.maximoParcelas || 24)
                : 1;
              onChange((prev) => ({
                ...prev,
                formaPagamentoId: val,
                quantidadeParcelas: !detalhe?.permiteParcelamento
                  ? '1'
                  : String(Math.min(Number(prev.quantidadeParcelas || 1), maxNova)),
              }));
            }}
          />
        </Grid>

        <Render podeExibir={permiteParcelamento}>
          <Grid size={{ xs: 12, sm: 3 }}>
            <CampoSelect
              required
              visualizando={somenteLeitura}
              label="Quantidade de Parcelas"
              valor={formData.quantidadeParcelas}
              opcoes={opcoesParcelas}
              disabled={carregandoOperacao}
              exibirDescricaoNaVisualizacao
              limpavel={false}
              onChange={(val) => onChange((prev) => ({ ...prev, quantidadeParcelas: val }))}
            />
          </Grid>
        </Render>

        <Grid size={{ xs: 12 }}>
          <CampoTextoMultilinha
            visualizando={somenteLeitura}
            label="Observações"
            valor={formData.observacoes}
            maxLength={LIMITES_CAMPOS.OBSERVACOES_VENDA}
            rows={3}
            placeholder="Digite observações da venda (suporta quebra de linha)..."
            disabled={carregandoOperacao}
            onChange={(val) => onChange((prev) => ({ ...prev, observacoes: val }))}
          />
        </Grid>
      </Grid>
    </CardSecao>
  );
};

export default FormDadosVenda;
