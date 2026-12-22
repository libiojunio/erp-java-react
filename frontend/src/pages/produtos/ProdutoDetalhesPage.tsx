import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Button,
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import HistoryIcon from '@mui/icons-material/History';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CarregandoCentralizado } from '../../components/common/CarregandoCentralizado';
import { DialogoSituacao } from '../../components/common/DialogoSituacao';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { FormDadosProduto } from './FormDadosProduto';
import { TabHistoricoMovimentacoesProduto } from './TabHistoricoMovimentacoesProduto';
import { DialogAdicionarEstoque } from './DialogAdicionarEstoque';
import { DialogSubtrairEstoque } from './DialogSubtrairEstoque';
import { useSnackbar } from '../../hooks/useSnackbar';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import { ProdutoDadosIniciais, ProdutoForm } from '../../types/produto';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';

const formVazio: ProdutoForm = {
  tipoProdutoId: '',
  marcaProdutoId: '',
  unidadeMedidaId: '',
  codigo: '',
  nome: '',
  descricao: '',
  estoqueMinimo: '0',
  ultimoCusto: '',
  precoVenda: '',
  quantidadeInicial: '0',
  precoCustoInicial: '',
  fornecedorId: '',
  observacaoInicial: '',
};

export const ProdutoDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { podeEscrever } = usePermissao(PermissaoEnum.PRODUTOS_LEITURA, PermissaoEnum.PRODUTOS_ESCRITA);
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const isNovo = location.pathname.includes('/produtos/novo');
  const isEdicao = location.pathname.includes('/produtos/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [abaAtiva, setAbaAtiva] = useState(0);
  const [situacaoAtual, setSituacaoAtual] = useState<string>(SituacaoEnum.ATIVO);
  const [estoqueAtual, setEstoqueAtual] = useState<number>(0);
  const [ultimoCusto, setUltimoCusto] = useState<number>(0);
  const [unidadeNomeAtual, setUnidadeNomeAtual] = useState<string>('');
  const [formData, setFormData] = useState<ProdutoForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<ProdutoForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const [modalEstoqueOpen, setModalEstoqueOpen] = useState(false);
  const [modalSubtrairOpen, setModalSubtrairOpen] = useState(false);
  const [recarregarMovChave, setRecarregarMovChave] = useState(0);

  const { data: dadosIniciais } = useQuery<ProdutoDadosIniciais>({
    queryKey: ['produtos-dados-iniciais'],
    queryFn: async () => {
      const res = await api.get('/produtos/dadosIniciais');
      return res.data?.dados;
    },
  });

  const {
    data: produtoCarregado,
    isLoading: carregandoQuery,
    error: erroQuery,
    refetch: refetchProduto,
  } = useQuery({
    queryKey: ['produto', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/produtos/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (isNovo) {
      setAbaAtiva(0);
      setFormData(clonarObjeto(formVazio));
      setInitialFormData(null);
      setSituacaoAtual(SituacaoEnum.ATIVO);
      setEstoqueAtual(0);
      setUltimoCusto(0);
      setUnidadeNomeAtual('');
      setFormErro(null);
      return;
    }

    if (produtoCarregado) {
      const carregado: ProdutoForm = {
        tipoProdutoId: produtoCarregado.tipoProdutoId ? String(produtoCarregado.tipoProdutoId) : '',
        marcaProdutoId: produtoCarregado.marcaProdutoId ? String(produtoCarregado.marcaProdutoId) : '',
        unidadeMedidaId: produtoCarregado.unidadeMedidaId ? String(produtoCarregado.unidadeMedidaId) : '',
        codigo: produtoCarregado.codigo || '',
        nome: produtoCarregado.nome || '',
        descricao: produtoCarregado.descricao || '',
        estoqueMinimo:
          produtoCarregado.estoqueMinimo !== undefined && produtoCarregado.estoqueMinimo !== null
            ? String(produtoCarregado.estoqueMinimo)
            : '0',
        ultimoCusto:
          produtoCarregado.ultimoCusto !== undefined && produtoCarregado.ultimoCusto !== null
            ? String(produtoCarregado.ultimoCusto)
            : '0',
        precoVenda:
          produtoCarregado.precoVenda !== undefined && produtoCarregado.precoVenda !== null
            ? String(produtoCarregado.precoVenda)
            : '0',
        quantidadeInicial: '0',
        precoCustoInicial: '',
        fornecedorId: '',
        observacaoInicial: '',
        versao: produtoCarregado.versao,
      };
      setFormData(carregado);
      setInitialFormData(clonarObjeto(carregado));
      setSituacaoAtual(produtoCarregado.situacao || SituacaoEnum.ATIVO);
      setEstoqueAtual(Number(produtoCarregado.estoqueAtual || 0));
      setUltimoCusto(Number(produtoCarregado.ultimoCusto || 0));
      setUnidadeNomeAtual(produtoCarregado.unidadeMedidaNome || '');
      setFormErro(null);
    }
  }, [isNovo, produtoCarregado]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do produto.'));
    }
  }, [erroQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const qtdInicialNum = Number(formData.quantidadeInicial || 0);
  const precisaCustoInicial = isNovo && qtdInicialNum > 0;
  const precoVendaNum = Number(formData.precoVenda);
  const ultimoCustoNum = Number(formData.ultimoCusto || 0);

  const formularioValido = Boolean(
    formData.nome.trim() &&
      formData.tipoProdutoId &&
      formData.marcaProdutoId &&
      formData.unidadeMedidaId &&
      formData.precoVenda !== '' &&
      !Number.isNaN(precoVendaNum) &&
      precoVendaNum >= 0 &&
      !Number.isNaN(ultimoCustoNum) &&
      ultimoCustoNum >= 0 &&
      (!precisaCustoInicial || (formData.precoCustoInicial !== '' && Number(formData.precoCustoInicial) >= 0)),
  );

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, any> = {
        tipoProdutoId: Number(formData.tipoProdutoId),
        marcaProdutoId: Number(formData.marcaProdutoId),
        unidadeMedidaId: Number(formData.unidadeMedidaId),
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim() || null,
        estoqueMinimo: Number(formData.estoqueMinimo || 0),
        ultimoCusto: formData.ultimoCusto !== '' ? Number(formData.ultimoCusto) : 0,
        precoVenda: Number(formData.precoVenda || 0),
        versao: formData.versao,
      };

      if (isNovo && qtdInicialNum > 0) {
        payload.quantidadeInicial = qtdInicialNum;
        payload.precoCustoInicial = Number(formData.precoCustoInicial || 0);
        payload.fornecedorId = formData.fornecedorId ? Number(formData.fornecedorId) : null;
        payload.observacaoInicial = formData.observacaoInicial.trim() || null;
      }

      if (!isNovo && id) {
        const res = await api.put(`/produtos/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/produtos', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['/produtos'] });
      queryClient.invalidateQueries({ queryKey: ['produto', id] });
      const salvoId = data.dados?.id || id;
      mostrarSnackbar(data.mensagem || (isNovo ? 'Produto cadastrado com sucesso!' : 'Produto atualizado com sucesso!'));
      navigate(`/produtos/visualizar/${salvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o produto.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: string }) => {
      const res = await api.patch(`/produtos/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['produto', id] });
      queryClient.invalidateQueries({ queryKey: ['/produtos'] });
      setConfirmInativarOpen(false);
      setSituacaoAtual((prev) => (prev === SituacaoEnum.ATIVO ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO));
      mostrarSnackbar(data.mensagem || 'Situação alterada com sucesso!');
      if (id && !isVisualizacao) {
        navigate(`/produtos/visualizar/${id}`, { replace: true });
      }
    },
    onError: (err: any) => {
      mostrarSnackbar(obterMensagemErroApi(err, 'Erro ao alterar situação do produto.'), SeveridadeAlertaEnum.ERROR);
    },
  });

  const handleMovimentacaoConcluida = (mensagem: string) => {
    setModalEstoqueOpen(false);
    setModalSubtrairOpen(false);
    setRecarregarMovChave((prev) => prev + 1);
    refetchProduto();
    mostrarSnackbar(mensagem);
    if (id && !isVisualizacao) {
      navigate(`/produtos/visualizar/${id}`, { replace: true });
    }
  };

  if (carregandoQuery) {
    return <CarregandoCentralizado />;
  }

  let tituloPagina = 'Novo Cadastro de Produto';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo produto';
  if (isVisualizacao) {
    tituloPagina = `Visualizando: ${formData.nome || `Produto #${id}`}`;
    subtituloPagina = 'Ficha técnica, estoque atual e histórico de custos';
  } else if (isEdicao) {
    tituloPagina = `Alterando: ${formData.nome || `Produto #${id}`}`;
    subtituloPagina = 'Atualização dos dados do produto';
  }

  const desabilitarSalvar = salvarMutation.isPending || !formularioValido || (isEdicao && !isModified);

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/produtos/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/produtos');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoAtual}
      textoInativar="Inativar produto"
      textoReativar="Reativar produto"
      textoSalvar="Salvar Produto"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/produtos/editar/${id}`}
      onIrParaEdicao={() => navigate(`/produtos/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoAtual}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/produtos"
        onVoltar={() => navigate(-1)}
        acoes={
          <>
            <Render podeExibir={!isNovo && podeEscrever}>
              <Button
                variant="contained"
                color="error"
                startIcon={<RemoveShoppingCartIcon />}
                disabled={estoqueAtual <= 0}
                onClick={() => setModalSubtrairOpen(true)}
              >
                Subtrair Estoque
              </Button>
              <Button
                variant="contained"
                color="success"
                startIcon={<AddShoppingCartIcon />}
                onClick={() => setModalEstoqueOpen(true)}
              >
                Adicionar Estoque
              </Button>
            </Render>
            {botoesAcao}
          </>
        }
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 1, sm: 3 }, pt: 1 }}>
          <Tabs
            value={abaAtiva}
            onChange={(_, val) => {
              if ((isNovo || isEdicao) && val !== abaAtiva) {
                return;
              }
              setAbaAtiva(val);
            }}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab icon={<BuildIcon />} iconPosition="start" label="Dados do Produto" />
            <Tab
              icon={<HistoryIcon />}
              iconPosition="start"
              label="Histórico de Estoque e Preços"
              disabled={isNovo || isEdicao}
            />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setFormErro(null)}>
              {formErro}
            </Alerta>
          </Render>

          <Render podeExibir={abaAtiva === 0}>
            <FormDadosProduto
              formData={formData}
              dadosIniciais={dadosIniciais}
              isVisualizacao={isVisualizacao}
              isNovo={isNovo}
              salvando={salvarMutation.isPending}
              estoqueAtual={estoqueAtual}
              unidadeNomeAtual={unidadeNomeAtual}
              precisaCustoInicial={precisaCustoInicial}
              onChange={setFormData}
            />
          </Render>

          <Render podeExibir={abaAtiva === 1 && !isNovo && Boolean(id)}>
            <TabHistoricoMovimentacoesProduto
              produtoId={id!}
              estoqueAtual={estoqueAtual}
              ultimoCusto={ultimoCusto}
              unidadeNomeAtual={unidadeNomeAtual}
              recarregarChave={recarregarMovChave}
              podeEscrever={podeEscrever}
              onAbrirAdicionarEstoque={() => setModalEstoqueOpen(true)}
              onAbrirSubtrairEstoque={() => setModalSubtrairOpen(true)}
            />
          </Render>
        </Box>

        <Render podeExibir={abaAtiva === 0}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              gap: 1.5,
              p: { xs: 2, sm: 2.5 },
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            {botoesAcao}
          </Box>
        </Render>
      </Paper>

      <DialogAdicionarEstoque
        open={modalEstoqueOpen}
        produtoId={id}
        nomeProduto={formData.nome}
        unidadeNomeAtual={unidadeNomeAtual}
        ultimoCusto={ultimoCusto}
        precoVendaAtual={formData.precoVenda}
        onClose={() => setModalEstoqueOpen(false)}
        onSuccess={handleMovimentacaoConcluida}
      />

      <DialogSubtrairEstoque
        open={modalSubtrairOpen}
        produtoId={id}
        unidadeNomeAtual={unidadeNomeAtual}
        estoqueAtual={estoqueAtual}
        motivosIniciais={dadosIniciais?.motivosBaixa || []}
        onClose={() => setModalSubtrairOpen(false)}
        onSuccess={handleMovimentacaoConcluida}
      />

      <DialogoSituacao
        open={confirmInativarOpen}
        entidade="Produto"
        artigo="o"
        nomeRegistro={formData.nome}
        situacaoAtual={situacaoAtual}
        carregando={situacaoMutation.isPending}
        onCancelar={() => setConfirmInativarOpen(false)}
        onConfirmar={(novoStatus) => situacaoMutation.mutate({ novoStatus })}
      />

      <NotificacaoSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={fecharSnackbar}
      />
    </Box>
  );
};

export default ProdutoDetalhesPage;
