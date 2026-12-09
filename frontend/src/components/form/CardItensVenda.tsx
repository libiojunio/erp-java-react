import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Chip,
  Typography,
  Button,
  Divider,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import BuildIcon from '@mui/icons-material/Build';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { CampoPeca } from './CampoPeca';
import { CampoTexto } from './CampoTexto';
import { BotaoTooltip } from '../common/BotaoTooltip';
import { Alerta } from '../common/Alerta';
import { Render } from '../common/Render';
import { PecaItem } from '../../types/peca';
import { VendaItemDto } from '../../types/venda';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { formatarMoeda, formatarQuantidade } from '../../utils/formatadores';

export interface CardItensVendaProps {
  visualizando?: boolean;
  itens: VendaItemDto[];
  valorDesconto: string;
  onChangeItens: (novosItens: VendaItemDto[]) => void;
  onChangeDesconto: (novoDesconto: string) => void;
  disabled?: boolean;
}

/**
 * Card independente para gerenciamento dos produtos/peças de uma venda,
 * com busca remota de peças, adição, edição inline de quantidade/valor, exclusão e totais.
 */
export const CardItensVenda: React.FC<CardItensVendaProps> = ({
  visualizando = false,
  itens,
  valorDesconto,
  onChangeItens,
  onChangeDesconto,
  disabled = false,
}) => {
  const [pecaId, setPecaId] = useState<string>('');
  const [pecaObjeto, setPecaObjeto] = useState<PecaItem | null>(null);
  const [quantidade, setQuantidade] = useState<string>('1');
  const [valorUnitario, setValorUnitario] = useState<string>('');
  const [erroItem, setErroItem] = useState<string | null>(null);

  const [indiceEditando, setIndiceEditando] = useState<number | null>(null);
  const [editQtd, setEditQtd] = useState<string>('');
  const [editValorUnitario, setEditValorUnitario] = useState<string>('');

  const handleSelecionarPeca = (peca: PecaItem | null) => {
    setErroItem(null);
    setPecaObjeto(peca);
    if (peca) {
      setValorUnitario(Number(peca.precoVenda || 0).toFixed(2));
    } else {
      setValorUnitario('');
    }
  };

  const calcularDisponivelParaPeca = (pecaRefId: number, estoqueTotal?: number, ignorarIndex?: number): number => {
    const estoque = Number(estoqueTotal ?? 0);
    const jaNaVenda = itens.reduce((acc, item, idx) => {
      if (item.pecaId === pecaRefId && idx !== ignorarIndex) {
        return acc + Number(item.quantidade || 0);
      }
      return acc;
    }, 0);
    return Math.max(0, estoque - jaNaVenda);
  };

  const handleAdicionar = () => {
    if (!pecaObjeto) {
      return;
    }

    const qtdNum = Number(quantidade);
    const valNum = Number(valorUnitario);

    if (!qtdNum || qtdNum <= 0) {
      setErroItem('Informe uma quantidade maior que zero.');
      return;
    }
    if (Number.isNaN(valNum) || valNum < 0) {
      setErroItem('Informe um valor unitário válido.');
      return;
    }

    const disponivel = calcularDisponivelParaPeca(pecaObjeto.id, pecaObjeto.estoqueAtual);
    if (qtdNum > disponivel) {
      setErroItem(
        `Estoque insuficiente para "${pecaObjeto.nome}". Disponível restante: ${formatarQuantidade(disponivel)} ${pecaObjeto.unidadeMedidaNome || ''}.`,
      );
      return;
    }

    const precoArredondado = Number(valNum.toFixed(2));
    const idxExistente = itens.findIndex(
      (i) => i.pecaId === pecaObjeto.id && Number(i.valorUnitario) === precoArredondado,
    );

    const novosItens = [...itens];
    if (idxExistente >= 0) {
      const novaQtd = Number(novosItens[idxExistente].quantidade) + qtdNum;
      novosItens[idxExistente] = {
        ...novosItens[idxExistente],
        quantidade: novaQtd,
        valorSubtotal: Number((novaQtd * precoArredondado).toFixed(2)),
      };
    } else {
      novosItens.push({
        pecaId: pecaObjeto.id,
        pecaCodigo: pecaObjeto.codigo,
        pecaNome: pecaObjeto.nome,
        tipoPecaNome: pecaObjeto.tipoPecaNome,
        unidadeMedidaNome: pecaObjeto.unidadeMedidaNome,
        estoqueAtual: pecaObjeto.estoqueAtual,
        quantidade: qtdNum,
        valorUnitario: precoArredondado,
        custoUnitario: Number(pecaObjeto.ultimoCusto || 0),
        valorSubtotal: Number((qtdNum * precoArredondado).toFixed(2)),
      });
    }

    onChangeItens(novosItens);
    setPecaId('');
    setPecaObjeto(null);
    setQuantidade('1');
    setValorUnitario('');
    setErroItem(null);
  };

  const handleIniciarEdicao = (index: number) => {
    const item = itens[index];
    setIndiceEditando(index);
    setEditQtd(String(item.quantidade));
    setEditValorUnitario(Number(item.valorUnitario).toFixed(2));
    setErroItem(null);
  };

  const handleSalvarEdicao = (index: number) => {
    const item = itens[index];
    const qtdNum = Number(editQtd);
    const valNum = Number(editValorUnitario);

    if (!qtdNum || qtdNum <= 0) {
      setErroItem('Informe uma quantidade maior que zero.');
      return;
    }
    if (Number.isNaN(valNum) || valNum < 0) {
      setErroItem('Informe um valor unitário válido.');
      return;
    }

    if (item.estoqueAtual !== undefined) {
      const disponivel = calcularDisponivelParaPeca(item.pecaId, item.estoqueAtual, index);
      if (qtdNum > disponivel) {
        setErroItem(
          `Estoque insuficiente para "${item.pecaNome}". Máximo disponível: ${formatarQuantidade(disponivel)} ${item.unidadeMedidaNome || ''}.`,
        );
        return;
      }
    }

    const precoArredondado = Number(valNum.toFixed(2));
    const novosItens = [...itens];
    novosItens[index] = {
      ...item,
      quantidade: qtdNum,
      valorUnitario: precoArredondado,
      valorSubtotal: Number((qtdNum * precoArredondado).toFixed(2)),
    };

    onChangeItens(novosItens);
    setIndiceEditando(null);
    setErroItem(null);
  };

  const handleRemoverItem = (index: number) => {
    const novosItens = itens.filter((_, idx) => idx !== index);
    onChangeItens(novosItens);
    if (indiceEditando === index) {
      setIndiceEditando(null);
    }
    setErroItem(null);
  };

  const subtotalGeral = itens.reduce((acc, item) => acc + Number(item.valorSubtotal || 0), 0);
  const descontoNumerico = Math.max(0, Number(valorDesconto || 0));
  const descontoEfetivo = Number.isNaN(descontoNumerico) ? 0 : Math.min(subtotalGeral, descontoNumerico);
  const totalGeral = Math.max(0, subtotalGeral - descontoEfetivo);
  const totalUnidades = itens.reduce((acc, item) => acc + Number(item.quantidade || 0), 0);

  let severidadeSemItens = SeveridadeAlertaEnum.INFO;
  let textoSemItens = 'Nenhuma peça vinculada à venda.';
  if (!visualizando) {
    severidadeSemItens = SeveridadeAlertaEnum.ERROR;
    textoSemItens = 'É obrigatório adicionar pelo menos uma peça à venda.';
  }

  let conteudoLista: React.ReactNode = (
    <Alerta severity={severidadeSemItens}>
      {textoSemItens}
    </Alerta>
  );

  if (itens.length > 0) {
    conteudoLista = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {itens.map((item, idx) => {
          const emEdicao = !visualizando && indiceEditando === idx;

          if (emEdicao) {
            return (
              <Box
                key={`${item.pecaId}-${idx}`}
                sx={{
                  p: 1.5,
                  border: '2px solid',
                  borderColor: 'primary.main',
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                }}
              >
                <Grid container spacing={1.5} alignItems="center">
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {item.pecaNome}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.pecaCodigo ? `Código: ${item.pecaCodigo} · ` : ''}
                      {item.tipoPecaNome || 'Peça'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2.5 }}>
                    <CampoTexto
                      size="small"
                      type="number"
                      label={`Qtd (${item.unidadeMedidaNome || 'Un.'})`}
                      valor={editQtd}
                      slotProps={{ htmlInput: { min: 0.001, step: '1' } }}
                      onChange={setEditQtd}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 2.5 }}>
                    <CampoTexto
                      size="small"
                      type="number"
                      label="Valor Unit. (R$)"
                      valor={editValorUnitario}
                      slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                      onChange={setEditValorUnitario}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                    <BotaoTooltip
                      titulo="Confirmar edição"
                      icone={<CheckIcon fontSize="small" />}
                      color="success"
                      size="small"
                      onClick={() => handleSalvarEdicao(idx)}
                    />
                    <BotaoTooltip
                      titulo="Cancelar edição"
                      icone={<CloseIcon fontSize="small" />}
                      color="inherit"
                      size="small"
                      onClick={() => setIndiceEditando(null)}
                    />
                  </Grid>
                </Grid>
              </Box>
            );
          }

          return (
            <Box
              key={`${item.pecaId}-${idx}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2,
                p: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
                <Render podeExibir={item.tipoPecaNome}>
                  <Chip
                    label={item.tipoPecaNome}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 700, flexShrink: 0 }}
                  />
                </Render>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
                    {item.pecaCodigo ? `[${item.pecaCodigo}] ` : ''}{item.pecaNome}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {formatarQuantidade(item.quantidade)} {item.unidadeMedidaNome || 'un.'} × {formatarMoeda(item.valorUnitario)}
                    {item.estoqueAtual !== undefined && !visualizando
                      ? ` · Estoque: ${formatarQuantidade(item.estoqueAtual)} ${item.unidadeMedidaNome || 'un.'}`
                      : ''}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Subtotal
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {formatarMoeda(item.valorSubtotal)}
                  </Typography>
                </Box>

                <Render podeExibir={!visualizando}>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <BotaoTooltip
                      titulo="Editar quantidade ou valor"
                      icone={<EditIcon fontSize="small" />}
                      size="small"
                      color="primary"
                      disabled={disabled}
                      onClick={() => handleIniciarEdicao(idx)}
                    />
                    <BotaoTooltip
                      titulo="Excluir peça da venda"
                      icone={<DeleteOutlineIcon fontSize="small" />}
                      size="small"
                      color="error"
                      disabled={disabled}
                      onClick={() => handleRemoverItem(idx)}
                    />
                  </Box>
                </Render>
              </Box>
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <Card elevation={1}>
      <CardHeader
        avatar={<BuildIcon color="primary" />}
        title={`Peças / Produtos da Venda (${itens.length})`}
        slotProps={{ title: { variant: 'h6', fontWeight: 600, fontSize: '1.05rem' } }}
        sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
          borderBottom: 1,
          borderColor: 'divider',
          py: 1.5,
        }}
      />
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Render podeExibir={!visualizando}>
          <Box sx={{ mb: 2.5 }}>
            <Grid container spacing={1.5} alignItems="flex-start">
              <Grid size={{ xs: 12, sm: 5 }}>
                <CampoPeca
                  size="small"
                  valor={pecaId}
                  pecaSelecionadaInicial={pecaObjeto}
                  disabled={disabled}
                  onChange={setPecaId}
                  onSelecionarPeca={handleSelecionarPeca}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2.5 }}>
                <CampoTexto
                  size="small"
                  type="number"
                  label={pecaObjeto ? `Qtd (${pecaObjeto.unidadeMedidaNome || 'Un.'})` : 'Quantidade'}
                  valor={quantidade}
                  disabled={disabled}
                  slotProps={{ htmlInput: { min: 0.001, step: '1' } }}
                  onChange={setQuantidade}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2.5 }}>
                <CampoTexto
                  size="small"
                  type="number"
                  label="Valor Unit. (R$)"
                  valor={valorUnitario}
                  disabled={disabled}
                  slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                  onChange={setValorUnitario}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  disabled={disabled || !pecaObjeto}
                  onClick={handleAdicionar}
                  sx={{ height: 40 }}
                >
                  Adicionar
                </Button>
              </Grid>
            </Grid>

            <Render podeExibir={pecaObjeto}>
              {() => {
                const disp = calcularDisponivelParaPeca(pecaObjeto!.id, pecaObjeto!.estoqueAtual);
                const subPreview = Math.max(0, Number(quantidade || 0)) * Math.max(0, Number(valorUnitario || 0));
                return (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    <Typography variant="caption" color={disp <= 0 ? 'error.main' : 'text.secondary'}>
                      Disponível para adicionar: <strong>{formatarQuantidade(disp)} {pecaObjeto!.unidadeMedidaNome || ''}</strong>
                      {' · '}Últ. custo pago: <strong>{formatarMoeda(pecaObjeto!.ultimoCusto)}</strong>
                    </Typography>
                    <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                      Subtotal do item: {formatarMoeda(subPreview)}
                    </Typography>
                  </Box>
                );
              }}
            </Render>

            <Render podeExibir={erroItem}>
              <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mt: 1.5, mb: 0 }} onClose={() => setErroItem(null)}>
                {erroItem}
              </Alerta>
            </Render>
          </Box>
        </Render>

        {conteudoLista}

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Itens / Quantidade Total
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {itens.length} item(ns) · {formatarQuantidade(totalUnidades)} un.
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Subtotal das Peças
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {formatarMoeda(subtotalGeral)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 2.5, flexWrap: 'wrap' }}>
            <Box sx={{ width: { xs: '100%', sm: 160 } }}>
              <CampoTexto
                visualizando={visualizando}
                size="small"
                type="number"
                label="Desconto (R$)"
                valor={visualizando ? formatarMoeda(descontoEfetivo) : valorDesconto}
                disabled={disabled}
                slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                onChange={onChangeDesconto}
              />
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" color="text.secondary" display="block">
                Total da Venda
              </Typography>
              <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800 }}>
                {formatarMoeda(totalGeral)}
              </Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CardItensVenda;
