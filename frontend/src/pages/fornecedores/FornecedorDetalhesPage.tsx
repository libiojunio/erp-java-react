import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper } from '@mui/material';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { DialogoSituacao } from '../../components/common/DialogoSituacao';
import { CarregandoCentralizado } from '../../components/common/CarregandoCentralizado';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { FormDadosFornecedor } from './FormDadosFornecedor';
import { useSnackbar } from '../../hooks/useSnackbar';
import { FornecedorForm } from '../../types/fornecedor';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import {
  formatarCpf,
  formatarCnpj,
  formatarTelefone,
  validarCpf,
  validarCnpj,
  limparDigitos,
} from '../../utils/documentos';
import {
  limparCnpjAlfanumerico,
  telefoneValido,
} from '../../utils/mascaras';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';

const formVazio: FornecedorForm = {
  tipoPessoa: TipoPessoaEnum.PJ,
  documento: '',
  nomeRazaoSocial: '',
  nomeFantasia: '',
  email: '',
  telefone: '',
  observacoes: '',
};

export const FornecedorDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { podeEscrever } = usePermissao(PermissaoEnum.FORNECEDORES_LEITURA, PermissaoEnum.FORNECEDORES_ESCRITA);

  const isNovo = location.pathname.includes('/fornecedores/novo');
  const isEdicao = location.pathname.includes('/fornecedores/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoFornecedor, setSituacaoFornecedor] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<FornecedorForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<FornecedorForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const {
    data: fornecedorCarregado,
    isLoading: carregandoQuery,
    error: erroQuery,
    refetch: refetchFornecedor,
  } = useQuery({
    queryKey: ['fornecedor', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/fornecedores/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchFornecedor();
    }
  }, [location.pathname, id, isNovo, refetchFornecedor]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados do fornecedor.'));
    }
  }, [erroQuery]);

  useEffect(() => {
    if (isNovo) {
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoFornecedor(SituacaoEnum.ATIVO);
      setFormErro(null);
      return;
    }

    if (fornecedorCarregado) {
      setSituacaoFornecedor(fornecedorCarregado.situacao || SituacaoEnum.ATIVO);

      let tipo = TipoPessoaEnum.PJ;
      let docFormatado = formatarCnpj(fornecedorCarregado.documento || '');
      if (fornecedorCarregado.tipoPessoa === TipoPessoaEnum.PF) {
        tipo = TipoPessoaEnum.PF;
        docFormatado = formatarCpf(fornecedorCarregado.documento || '');
      }

      const loadedForm: FornecedorForm = {
        tipoPessoa: tipo,
        documento: docFormatado,
        nomeRazaoSocial: fornecedorCarregado.nomeRazaoSocial || '',
        nomeFantasia: fornecedorCarregado.nomeFantasia || '',
        email: fornecedorCarregado.email || '',
        telefone: formatarTelefone(fornecedorCarregado.telefone || ''),
        observacoes: fornecedorCarregado.observacoes || '',
        versao: fornecedorCarregado.versao,
      };

      setFormData(loadedForm);
      setInitialFormData(clonarObjeto(loadedForm));
      setFormErro(null);
    }
  }, [fornecedorCarregado, isNovo]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const documentoInvalido = useMemo(() => {
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      const docLimpo = limparDigitos(formData.documento);
      if (!docLimpo) {
        return false;
      }
      return docLimpo.length === 11 && !validarCpf(docLimpo);
    }
    const cnpjLimpo = limparCnpjAlfanumerico(formData.documento);
    if (!cnpjLimpo) {
      return false;
    }
    return cnpjLimpo.length === 14 && !validarCnpj(cnpjLimpo);
  }, [formData.documento, formData.tipoPessoa]);

  const formularioValido = useMemo(() => {
    if (!formData.nomeRazaoSocial.trim()) {
      return false;
    }
    if (formData.tipoPessoa === TipoPessoaEnum.PF) {
      const docLimpo = limparDigitos(formData.documento);
      if (docLimpo.length > 0 && (docLimpo.length !== 11 || !validarCpf(docLimpo))) {
        return false;
      }
    } else {
      const cnpjLimpo = limparCnpjAlfanumerico(formData.documento);
      if (cnpjLimpo.length > 0 && (cnpjLimpo.length !== 14 || !validarCnpj(cnpjLimpo))) {
        return false;
      }
    }

    if (!telefoneValido(formData.telefone)) {
      return false;
    }

    return true;
  }, [formData]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      let documentoLimpo = limparCnpjAlfanumerico(formData.documento);
      if (formData.tipoPessoa === TipoPessoaEnum.PF) {
        documentoLimpo = limparDigitos(formData.documento);
      }

      const payload = {
        tipoPessoa: formData.tipoPessoa,
        documento: documentoLimpo || null,
        nomeRazaoSocial: formData.nomeRazaoSocial.trim(),
        nomeFantasia: formData.nomeFantasia.trim() || null,
        email: formData.email.trim() || null,
        telefone: limparDigitos(formData.telefone) || null,
        observacoes: formData.observacoes.trim() || null,
        versao: formData.versao,
      };

      if (!isNovo && id) {
        const res = await api.put(`/fornecedores/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/fornecedores', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
      queryClient.invalidateQueries({ queryKey: ['/fornecedores'] });
      const fornecedorSalvoId = data.dados?.id || id;
      const mensagemPadrao = isNovo
        ? 'Fornecedor cadastrado com sucesso!'
        : 'Fornecedor atualizado com sucesso!';

      mostrarSnackbar(data.mensagem || mensagemPadrao, SeveridadeAlertaEnum.SUCCESS);
      navigate(`/fornecedores/visualizar/${fornecedorSalvoId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar o fornecedor. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: SituacaoEnum }) => {
      const res = await api.patch(`/fornecedores/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
      queryClient.invalidateQueries({ queryKey: ['/fornecedores'] });
      setConfirmInativarOpen(false);

      const novoStatus = situacaoFornecedor === SituacaoEnum.ATIVO
        ? SituacaoEnum.INATIVO
        : SituacaoEnum.ATIVO;
      setSituacaoFornecedor(novoStatus);

      mostrarSnackbar(data.mensagem || 'Situação do fornecedor alterada com sucesso!', SeveridadeAlertaEnum.SUCCESS);
    },
    onError: (err: any) => {
      mostrarSnackbar(
        obterMensagemErroApi(err, 'Erro ao alterar situação do fornecedor.'),
        SeveridadeAlertaEnum.ERROR,
      );
    },
  });

  if (carregando) {
    return <CarregandoCentralizado />;
  }

  let tituloPagina = 'Novo Cadastro de Fornecedor';
  let subtituloPagina = 'Preencha os campos para cadastrar um novo fornecedor';
  if (isVisualizacao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Fornecedor #${id}`;
    tituloPagina = `Visualizando: ${nomeExibicao}`;
    subtituloPagina = 'Ficha cadastral completa do fornecedor';
  } else if (isEdicao) {
    const nomeExibicao = formData.nomeFantasia || formData.nomeRazaoSocial || `Fornecedor #${id}`;
    tituloPagina = `Alterando: ${nomeExibicao}`;
    subtituloPagina = 'Atualização dos dados cadastrais do fornecedor';
  }

  let desabilitarSalvar = salvarMutation.isPending || !formularioValido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/fornecedores/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/fornecedores');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoFornecedor}
      textoInativar="Inativar fornecedor"
      textoReativar="Reativar fornecedor"
      textoSalvar="Salvar Fornecedor"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/fornecedores/editar/${id}`}
      onIrParaEdicao={() => navigate(`/fornecedores/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoFornecedor}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/fornecedores"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ mb: 3 }} elevation={1}>
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Render podeExibir={formErro}>
            <Alerta
              severity={SeveridadeAlertaEnum.ERROR}
              onClose={() => setFormErro(null)}
            >
              {formErro}
            </Alerta>
          </Render>

          <FormDadosFornecedor
            formData={formData}
            onChange={setFormData}
            visualizando={isVisualizacao}
            disabled={salvarMutation.isPending}
            documentoInvalido={documentoInvalido}
          />
        </Box>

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
      </Paper>

      <DialogoSituacao
        open={confirmInativarOpen}
        entidade="Fornecedor"
        nomeRegistro={formData.nomeRazaoSocial}
        situacaoAtual={situacaoFornecedor}
        carregando={situacaoMutation.isPending}
        descricaoExtraInativar={
          <>
            <br />
            <br />
            Ele não poderá ser selecionado em novas entradas de estoque, mas todo o histórico será preservado.
          </>
        }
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

export default FornecedorDetalhesPage;
