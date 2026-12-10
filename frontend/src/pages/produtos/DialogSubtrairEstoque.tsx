import React, { useEffect, useMemo, useState } from 'react';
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
import { buscarMotivosBaixaPorTermo } from '../../services/produtoService';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoSelect, CampoTexto, CampoTextoMultilinha } from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { TipoProdutoItem } from '../../types/produto';
import { formatarQuantidade, obterMensagemErroApi } from '../../utils/formatadores';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface DialogSubtrairEstoqueProps {
  open: boolean;
  produtoId?: string;
  unidadeNomeAtual: string;
  estoqueAtual: number;
  motivosIniciais: { id?: number; codigo: string; valor: string; descricao: string }[];
  onClose: () => void;
  onSuccess: (mensagem: string) => void;
}

export const DialogSubtrairEstoque: React.FC<DialogSubtrairEstoqueProps> = ({
  open,
  produtoId,
  unidadeNomeAtual,
  estoqueAtual,
  motivosIniciais,
  onClose,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [qtdSaida, setQtdSaida] = useState('');
  const [motivoBaixaId, setMotivoBaixaId] = useState('');
  const [obsSaida, setObsSaida] = useState('');
  const [erroSaida, setErroSaida] = useState<string | null>(null);
  const [termoBuscaMotivo, setTermoBuscaMotivo] = useState('');
  const [motivosBuscados, setMotivosBuscados] = useState<TipoProdutoItem[]>([]);
  const [carregandoMotivos, setCarregandoMotivos] = useState(false);

  useEffect(() => {
    if (open) {
      setQtdSaida('');
      setMotivoBaixaId('');
      setObsSaida('');
      setTermoBuscaMotivo('');
      setErroSaida(null);
    }
  }, [open]);

  useEffect(() => {
    const termo = termoBuscaMotivo.trim();
    if (!termo) {
      setMotivosBuscados([]);
      setCarregandoMotivos(false);
      return;
    }

    let ativo = true;
    setCarregandoMotivos(true);
    const timer = window.setTimeout(async () => {
      try {
        const lista = await buscarMotivosBaixaPorTermo(termo, 50);
        if (ativo) {
          setMotivosBuscados(lista);
        }
      } catch {
        if (ativo) {
          setMotivosBuscados([]);
        }
      } finally {
        if (ativo) {
          setCarregandoMotivos(false);
        }
      }
    }, 250);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
    };
  }, [termoBuscaMotivo]);

  const opcoesMotivoBaixa = useMemo(() => {
    if (termoBuscaMotivo.trim()) {
      const lista = motivosBuscados.map((m) => ({
        valor: String(m.id),
        descricao: m.nome,
      }));
      if (motivoBaixaId && !lista.some((item) => item.valor === String(motivoBaixaId))) {
        const selecionado = motivosIniciais.find((item) => item.valor === String(motivoBaixaId));
        if (selecionado) {
          lista.unshift({ valor: selecionado.valor, descricao: selecionado.descricao });
        }
      }
      return lista;
    }
    return motivosIniciais;
  }, [motivosIniciais, motivosBuscados, termoBuscaMotivo, motivoBaixaId]);

  const subtrairEstoqueMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        quantidade: Number(qtdSaida),
        motivoBaixaId: Number(motivoBaixaId),
        observacao: obsSaida.trim() || null,
      };
      const res = await api.post(`/produtos/${produtoId}/estoque/subtrair`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['produto', produtoId] });
      queryClient.invalidateQueries({ queryKey: ['/produtos'] });
      onSuccess(data.mensagem || 'Baixa de estoque registrada com sucesso!');
    },
    onError: (err: any) => {
      setErroSaida(obterMensagemErroApi(err, 'Erro ao registrar baixa de estoque.'));
    },
  });

  return (
    <Dialog
      open={open}
      onClose={() => !subtrairEstoqueMutation.isPending && onClose()}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Subtrair Estoque (Baixa Manual)</DialogTitle>
      <DialogContent dividers>
        <Render podeExibir={erroSaida}>
          <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setErroSaida(null)}>
            {erroSaida}
          </Alerta>
        </Render>

        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              autoFocus
              required
              size="small"
              type="number"
              label={unidadeNomeAtual ? `Quantidade a Subtrair (${unidadeNomeAtual})` : 'Quantidade a Subtrair'}
              valor={qtdSaida}
              slotProps={{ htmlInput: { min: 0.001, max: estoqueAtual, step: '1' } }}
              helperText={`Disponível em estoque: ${formatarQuantidade(estoqueAtual)}`}
              onChange={setQtdSaida}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoSelect
              required
              size="small"
              label="Motivo da Baixa"
              valor={motivoBaixaId}
              opcoes={opcoesMotivoBaixa}
              onChange={setMotivoBaixaId}
              sempreExibirBusca
              filtrarLocalmente={false}
              placeholderBusca="Buscar motivo de baixa..."
              onTermoBuscaChange={setTermoBuscaMotivo}
              carregando={carregandoMotivos}
              textoCarregando="Buscando motivos..."
              rotaPesquisa="/motivos-baixa-estoque"
              textoLinkPesquisa="Abrir motivos de baixa"
              tooltipLinkPesquisa="Abrir tela de cadastro de motivos de baixa"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CampoTextoMultilinha
              size="small"
              label="Observação (Opcional)"
              valor={obsSaida}
              maxLength={LIMITES_CAMPOS.OBSERVACAO_ESTOQUE}
              rows={2}
              onChange={setObsSaida}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={subtrairEstoqueMutation.isPending}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={
            subtrairEstoqueMutation.isPending ||
            !qtdSaida ||
            Number(qtdSaida) <= 0 ||
            Number(qtdSaida) > estoqueAtual ||
            !motivoBaixaId
          }
          onClick={() => {
            setErroSaida(null);
            subtrairEstoqueMutation.mutate();
          }}
        >
          Confirmar Baixa
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogSubtrairEstoque;
