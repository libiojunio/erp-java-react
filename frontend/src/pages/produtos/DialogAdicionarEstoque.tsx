import React, { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoMonetario, CampoTexto, CampoTextoMultilinha } from '../../components/form';
import { CampoFornecedor } from '../../components/form/CampoFornecedor';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { obterMensagemErroApi } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface DialogAdicionarEstoqueProps {
  open: boolean;
  produtoId?: string;
  nomeProduto: string;
  unidadeNomeAtual: string;
  ultimoCusto: number;
  precoVendaAtual: string;
  onClose: () => void;
  onSuccess: (mensagem: string) => void;
}

export const DialogAdicionarEstoque: React.FC<DialogAdicionarEstoqueProps> = ({
  open,
  produtoId,
  nomeProduto,
  unidadeNomeAtual,
  ultimoCusto,
  precoVendaAtual,
  onClose,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [qtdEntrada, setQtdEntrada] = useState('');
  const [custoPagoEntrada, setCustoPagoEntrada] = useState('');
  const [novoPrecoVendaEntrada, setNovoPrecoVendaEntrada] = useState('');
  const [fornecedorEntradaId, setFornecedorEntradaId] = useState('');
  const [obsEntrada, setObsEntrada] = useState('');
  const [erroEntrada, setErroEntrada] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setQtdEntrada('');
      setCustoPagoEntrada(ultimoCusto > 0 ? String(ultimoCusto) : '');
      setNovoPrecoVendaEntrada(precoVendaAtual || '');
      setFornecedorEntradaId('');
      setObsEntrada('');
      setErroEntrada(null);
    }
  }, [open, ultimoCusto, precoVendaAtual]);

  const adicionarEstoqueMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, any> = {
        quantidade: Number(qtdEntrada),
        precoCustoUnitario: Number(custoPagoEntrada),
        fornecedorId: fornecedorEntradaId ? Number(fornecedorEntradaId) : null,
        observacao: obsEntrada.trim() || null,
      };
      if (novoPrecoVendaEntrada.trim() !== '') {
        payload.novoPrecoVenda = Number(novoPrecoVendaEntrada);
      }
      const res = await api.post(`/produtos/${produtoId}/estoque`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['produto', produtoId] });
      queryClient.invalidateQueries({ queryKey: ['/produtos'] });
      onSuccess(data.mensagem || 'Estoque adicionado com sucesso!');
    },
    onError: (err: any) => {
      setErroEntrada(obterMensagemErroApi(err, 'Erro ao registrar entrada de estoque.'));
    },
  });

  return (
    <Dialog
      open={open}
      onClose={() => !adicionarEstoqueMutation.isPending && onClose()}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Adicionar Quantidade ao Estoque — {nomeProduto}</DialogTitle>
      <DialogContent dividers>
        <Render podeExibir={erroEntrada}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setErroEntrada(null)}>
            {erroEntrada}
          </Alerta>
        </Render>

        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus
              required
              size="small"
              type="number"
              label={unidadeNomeAtual ? `Quantidade (${unidadeNomeAtual})` : 'Quantidade'}
              valor={qtdEntrada}
              slotProps={{ htmlInput: { min: 0.001, step: '1' } }}
              onChange={setQtdEntrada}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoMonetario
              required
              size="small"
              label="Preço Pago Unitário"
              valor={custoPagoEntrada}
              onChange={setCustoPagoEntrada}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CampoMonetario
              size="small"
              label="Atualizar Preço de Venda Sugerido (Opcional)"
              valor={novoPrecoVendaEntrada}
              onChange={setNovoPrecoVendaEntrada}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CampoFornecedor
              size="small"
              label="Fornecedor (Opcional)"
              valor={fornecedorEntradaId}
              onChange={setFornecedorEntradaId}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CampoTextoMultilinha
              size="small"
              label="Observação / Nota Fiscal"
              valor={obsEntrada}
              maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
              rows={2}
              onChange={setObsEntrada}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={adicionarEstoqueMutation.isPending}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="success"
          disabled={
            adicionarEstoqueMutation.isPending ||
            !qtdEntrada ||
            Number(qtdEntrada) <= 0 ||
            custoPagoEntrada === '' ||
            Number(custoPagoEntrada) < 0
          }
          onClick={() => {
            setErroEntrada(null);
            adicionarEstoqueMutation.mutate();
          }}
        >
          Confirmar Entrada
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogAdicionarEstoque;
