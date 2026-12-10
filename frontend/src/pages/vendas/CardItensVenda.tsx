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
import { CampoProduto } from '../../components/form/CampoProduto';
import { CampoTexto } from '../../components/form/CampoTexto';
import { CampoMonetario } from '../../components/form/CampoMonetario';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { ProdutoItem } from '../../types/produto';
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
 * Card independente para gerenciamento dos produtos/produtos de uma venda,
 * com busca remota de produtos, adição, edição inline de quantidade/valor, exclusão e totais.
 */
export const CardItensVenda: React.FC<CardItensVendaProps> = ({
  visualizando = false,
  itens,
  valorDesconto,
  onChangeItens,
  onChangeDesconto,
  disabled = false,
}) => {
  const [produtoId, setProdutoId] = useState<string>('');
  const [produtoObjeto, setProdutoObjeto] = useState<ProdutoItem | null>(null);
  const [quantidade, setQuantidade] = useState<string>('1');
  const [valorUnitario, setValorUnitario] = useState<string>('');
  const [erroItem, setErroItem] = useState<string | null>(null);

  const [indiceEditando, setIndiceEditando] = useState<number | null>(null);
  const [editQtd, setEditQtd] = useState<string>('');
  const [editValorUnitario, setEditValorUnitario] = useState<string>('');

  const handleSelecionarProduto = (produto: ProdutoItem | null) => {
    setErroItem(null);
    setProdutoObjeto(produto);
    if (produto) {
      setValorUnitario(Number(produto.precoVenda || 0).toFixed(2));
    } else {
      setValorUnitario('');
    }
  };

  const calcularDisponivelParaProduto = (produtoRefId: number, estoqueTotal?: number, ignorarIndex?: number): number => {
    const estoque = Number(estoqueTotal ?? 0);
    const jaNaVenda = itens.reduce((acc, item, idx) => {
      if (item.produtoId === produtoRefId && idx !== ignorarIndex) {
        return acc + Number(item.quantidade || 0);
      }
      return acc;
    }, 0);
    return Math.max(0, estoque - jaNaVenda);
  };

  const handleAdicionar = () => {
    if (!produtoObjeto) {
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

    const disponivel = calcularDisponivelParaProduto(produtoObjeto.id, produtoObjeto.estoqueAtual);
    if (qtdNum > disponivel) {
      setErroItem(
        `Estoque insuficiente para "${produtoObjeto.nome}". Disponível restante: ${formatarQuantidade(disponivel)} ${produtoObjeto.unidadeMedidaNome || ''}.`,
      );
      return;
    }

    const precoArredondado = Number(valNum.toFixed(2));
    const idxExistente = itens.findIndex(
      (i) => i.produtoId === produtoObjeto.id && Number(i.valorUnitario) === precoArredondado,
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
        produtoId: produtoObjeto.id,
        produtoCodigo: produtoObjeto.codigo,
        produtoNome: produtoObjeto.nome,
        tipoProdutoNome: produtoObjeto.tipoProdutoNome,
        unidadeMedidaNome: produtoObjeto.unidadeMedidaNome,
        estoqueAtual: produtoObjeto.estoqueAtual,
        quantidade: qtdNum,
        valorUnitario: precoArredondado,
        valorSubtotal: Number((qtdNum * precoArredondado).toFixed(2)),
      });
    }

    onChangeItens(novosItens);
    setProdutoId('');
    setProdutoObjeto(null);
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
      const disponivel = calcularDisponivelParaProduto(item.produtoId, item.estoqueAtual, index);
      if (qtdNum > disponivel) {
        setErroItem(
          `Estoque insuficiente para "${item.produtoNome}". Máximo disponível: ${formatarQuantidade(disponivel)} ${item.unidadeMedidaNome || ''}.`,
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
  let textoSemItens = 'Nenhum produto vinculado à venda.';
  if (!visualizando) {
    severidadeSemItens = SeveridadeAlertaEnum.ERROR;
    textoSemItens = 'É obrigatório adicionar pelo menos um produto à venda.';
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
                key={`${item.produtoId}-${idx}`}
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
                      {item.produtoNome}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.produtoCodigo ? `Código: ${item.produtoCodigo} · ` : ''}
                      {item.tipoProdutoNome || 'Produto'}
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
                    <CampoMonetario
                      size="small"
                      label="Valor Unit."
                      valor={editValorUnitario}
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
              key={`${item.produtoId}-${idx}`}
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
                <Render podeExibir={item.tipoProdutoNome}>
                  <Chip
                    label={item.tipoProdutoNome}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 700, flexShrink: 0 }}
                  />
                </Render>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
                    {item.produtoCodigo ? `[${item.produtoCodigo}] ` : ''}{item.produtoNome}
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
                      titulo="Excluir produto da venda"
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
        title={`Produtos da Venda (${itens.length})`}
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
                <CampoProduto
                  size="small"
                  valor={produtoId}
                  produtoSelecionadoInicial={produtoObjeto}
                  disabled={disabled}
                  onChange={setProdutoId}
                  onSelecionarProduto={handleSelecionarProduto}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2.5 }}>
                <CampoTexto
                  size="small"
                  type="number"
                  label={produtoObjeto ? `Qtd (${produtoObjeto.unidadeMedidaNome || 'Un.'})` : 'Quantidade'}
                  valor={quantidade}
                  disabled={disabled}
                  slotProps={{ htmlInput: { min: 0.001, step: '1' } }}
                  onChange={setQuantidade}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2.5 }}>
                <CampoMonetario
                  size="small"
                  label="Valor Unit."
                  valor={valorUnitario}
                  disabled={disabled}
                  onChange={setValorUnitario}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  disabled={disabled || !produtoObjeto}
                  onClick={handleAdicionar}
                  sx={{ height: 40 }}
                >
                  Adicionar
                </Button>
              </Grid>
            </Grid>

            <Render podeExibir={produtoObjeto}>
              {() => {
                const disp = calcularDisponivelParaProduto(produtoObjeto!.id, produtoObjeto!.estoqueAtual);
                const subPreview = Math.max(0, Number(quantidade || 0)) * Math.max(0, Number(valorUnitario || 0));
                return (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    <Typography variant="caption" color={disp <= 0 ? 'error.main' : 'text.secondary'}>
                      Disponível para adicionar: <strong>{formatarQuantidade(disp)} {produtoObjeto!.unidadeMedidaNome || ''}</strong>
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
                Subtotal dos Produtos
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {formatarMoeda(subtotalGeral)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 2.5, flexWrap: 'wrap' }}>
            <Box sx={{ width: { xs: '100%', sm: 170 } }}>
              <CampoMonetario
                visualizando={visualizando}
                size="small"
                label="Desconto"
                valor={visualizando ? descontoEfetivo : valorDesconto}
                disabled={disabled}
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
