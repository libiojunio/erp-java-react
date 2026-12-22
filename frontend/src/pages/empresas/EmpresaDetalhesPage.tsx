import React, { useState, useEffect, useMemo } from 'react';
import { Box, Paper } from '@mui/material';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { ArquivoInfo } from '../../components/common/FileUploadDropzone';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { DialogoSituacao } from '../../components/common/DialogoSituacao';
import { CarregandoCentralizado } from '../../components/common/CarregandoCentralizado';
import { NotificacaoSnackbar } from '../../components/common/NotificacaoSnackbar';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { DetalhesHeader } from '../../components/layout/DetalhesHeader';
import { FormDadosEmpresa } from './FormDadosEmpresa';
import { useSnackbar } from '../../hooks/useSnackbar';
import { EmpresaForm } from '../../types/empresa';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { usePermissao } from '../../hooks/usePermissao';
import { formatarCep, formatarCnpj, limparDigitos, validarCnpj } from '../../utils/documentos';
import { limparCnpjAlfanumerico } from '../../utils/mascaras';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';

const formVazio: EmpresaForm = {
  razaoSocial: '',
  nomeFantasia: '',
  cnpj: '',
  inscricaoEstadual: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  arquivoId: null as number | null,
  arquivo: null as ArquivoInfo | null,
};

export const EmpresaDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { podeEscrever } = usePermissao(PermissaoEnum.EMPRESAS_LEITURA, PermissaoEnum.EMPRESAS_ESCRITA);

  const isNovo = location.pathname.includes('/empresas/novo');
  const isEdicao = location.pathname.includes('/empresas/editar/');
  const isVisualizacao = !isNovo && !isEdicao;

  const [carregando, setCarregando] = useState(false);
  const [situacaoEmpresa, setSituacaoEmpresa] = useState<string>(SituacaoEnum.ATIVO);
  const [formData, setFormData] = useState<EmpresaForm>(formVazio);
  const [initialFormData, setInitialFormData] = useState<EmpresaForm | null>(null);
  const [formErro, setFormErro] = useState<string | null>(null);
  const [confirmInativarOpen, setConfirmInativarOpen] = useState(false);
  const { snackbar, mostrarSnackbar, fecharSnackbar } = useSnackbar();

  const {
    data: empresaCarregada,
    isLoading: carregandoQuery,
    error: erroQuery,
    refetch: refetchEmpresa,
  } = useQuery({
    queryKey: ['empresa', id],
    queryFn: async () => {
      if (!id || isNovo) {
        return null;
      }
      const res = await api.get(`/empresas/${id}`);
      return res.data?.dados;
    },
    enabled: Boolean(id && !isNovo),
    staleTime: 0,
  });

  useEffect(() => {
    if (id && !isNovo) {
      refetchEmpresa();
    }
  }, [location.pathname, id, isNovo, refetchEmpresa]);

  useEffect(() => {
    if (isNovo) {
      setFormData(formVazio);
      setInitialFormData(clonarObjeto(formVazio));
      setSituacaoEmpresa(SituacaoEnum.ATIVO);
      setFormErro(null);
      return;
    }

    if (empresaCarregada) {
      setSituacaoEmpresa(empresaCarregada.situacao || SituacaoEnum.ATIVO);
      const loaded: EmpresaForm = {
        razaoSocial: empresaCarregada.razaoSocial || '',
        nomeFantasia: empresaCarregada.nomeFantasia || '',
        cnpj: formatarCnpj(empresaCarregada.cnpj || ''),
        inscricaoEstadual: empresaCarregada.inscricaoEstadual || '',
        cep: formatarCep(empresaCarregada.cep || ''),
        logradouro: empresaCarregada.logradouro || '',
        numero: empresaCarregada.numero || '',
        complemento: empresaCarregada.complemento || '',
        bairro: empresaCarregada.bairro || '',
        cidade: empresaCarregada.cidade || '',
        uf: empresaCarregada.uf || '',
        versao: empresaCarregada.versao,
        arquivoId: empresaCarregada.arquivoId || null,
        arquivo: empresaCarregada.arquivo || null,
      };
      setFormData(loaded);
      setInitialFormData(clonarObjeto(loaded));
      setFormErro(null);
    }
  }, [empresaCarregada, isNovo]);

  useEffect(() => {
    setCarregando(carregandoQuery);
  }, [carregandoQuery]);

  useEffect(() => {
    if (erroQuery) {
      setFormErro(obterMensagemErroApi(erroQuery, 'Erro ao carregar os dados da empresa.'));
    }
  }, [erroQuery]);

  const isModified = useMemo(() => {
    if (!initialFormData) {
      return false;
    }
    return JSON.stringify(formData) !== JSON.stringify(initialFormData);
  }, [formData, initialFormData]);

  const cnpjInvalido = useMemo(() => {
    const cnpjLimpo = limparCnpjAlfanumerico(formData.cnpj);
    if (!cnpjLimpo) {
      return false;
    }
    return cnpjLimpo.length === 14 && !validarCnpj(cnpjLimpo);
  }, [formData.cnpj]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...formData,
        cnpj: limparCnpjAlfanumerico(formData.cnpj) || null,
        cep: limparDigitos(formData.cep),
      };

      if (!isNovo && id) {
        const res = await api.put(`/empresas/${id}`, payload);
        return res.data;
      }
      const res = await api.post('/empresas', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['/empresas'] });
      const empresaSalvaId = data.dados?.id || id;
      const mensagemPadrao = isNovo
        ? 'Empresa cadastrada com sucesso!'
        : 'Empresa atualizada com sucesso!';

      mostrarSnackbar(data.mensagem || mensagemPadrao, SeveridadeAlertaEnum.SUCCESS);
      navigate(`/empresas/visualizar/${empresaSalvaId}`, { replace: true });
    },
    onError: (err: any) => {
      setFormErro(obterMensagemErroApi(err, 'Erro ao salvar a empresa. Verifique os dados informados.'));
    },
  });

  const situacaoMutation = useMutation({
    mutationFn: async ({ novoStatus }: { novoStatus: SituacaoEnum }) => {
      const res = await api.patch(`/empresas/${id}/situacao`, { situacao: novoStatus });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['/empresas'] });
      setConfirmInativarOpen(false);

      const novoStatus = situacaoEmpresa === SituacaoEnum.ATIVO
        ? SituacaoEnum.INATIVO
        : SituacaoEnum.ATIVO;
      setSituacaoEmpresa(novoStatus);

      mostrarSnackbar(data.mensagem || 'Situação da empresa alterada com sucesso!', SeveridadeAlertaEnum.SUCCESS);
    },
    onError: (err: any) => {
      mostrarSnackbar(
        obterMensagemErroApi(err, 'Erro ao alterar situação da empresa.'),
        SeveridadeAlertaEnum.ERROR,
      );
    },
  });

  if (carregando) {
    return <CarregandoCentralizado />;
  }

  let tituloPagina = 'Cadastrar Nova Empresa';
  let subtituloPagina = 'Preencha os dados abaixo para cadastrar uma nova unidade empresarial';
  if (isVisualizacao) {
    const nomeExibicao = formData.nomeFantasia || formData.razaoSocial || `Empresa #${id}`;
    tituloPagina = `Visualizando: ${nomeExibicao}`;
    subtituloPagina = 'Ficha cadastral da empresa';
  } else if (isEdicao) {
    const nomeExibicao = formData.nomeFantasia || formData.razaoSocial || `Empresa #${id}`;
    tituloPagina = `Alterando: ${nomeExibicao}`;
    subtituloPagina = 'Atualização dos dados da empresa filial/matriz';
  }

  const helperCnpj = cnpjInvalido ? 'CNPJ inválido' : undefined;
  const cnpjLimpo = limparCnpjAlfanumerico(formData.cnpj);
  const cnpjPreenchidoInvalido = cnpjLimpo.length > 0 && (cnpjLimpo.length !== 14 || !validarCnpj(cnpjLimpo));

  let desabilitarSalvar = salvarMutation.isPending || !formData.razaoSocial.trim() || cnpjPreenchidoInvalido;
  if (isEdicao && !isModified) {
    desabilitarSalvar = true;
  }

  const handleCancelar = () => {
    if (isEdicao) {
      if (initialFormData) {
        setFormData(clonarObjeto(initialFormData));
      }
      navigate(`/empresas/visualizar/${id}`, { replace: true });
      return;
    }
    navigate('/empresas');
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={isVisualizacao}
      isEdicao={isEdicao}
      isNovo={isNovo}
      situacao={situacaoEmpresa}
      textoInativar="Inativar empresa"
      textoReativar="Reativar empresa"
      textoSalvar="Salvar Empresa"
      corBotaoInativar="error"
      salvando={salvarMutation.isPending}
      desabilitarSalvar={desabilitarSalvar}
      onAbrirDialogoSituacao={() => setConfirmInativarOpen(true)}
      toIrParaEdicao={`/empresas/editar/${id}`}
      onIrParaEdicao={() => navigate(`/empresas/editar/${id}`, { replace: true })}
      onCancelar={handleCancelar}
      onSalvar={() => salvarMutation.mutate()}
    />
  );

  return (
    <Box>
      <DetalhesHeader
        titulo={tituloPagina}
        subtitulo={subtituloPagina}
        situacao={situacaoEmpresa}
        exibirSituacao={!isNovo}
        corInativo="error"
        voltarPara="/empresas"
        onVoltar={() => navigate(-1)}
        acoes={botoesAcao}
      />

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }} elevation={1}>
        <Render podeExibir={formErro}>
          <Alerta
            severity={SeveridadeAlertaEnum.ERROR}
            onClose={() => setFormErro(null)}
          >
            {formErro}
          </Alerta>
        </Render>

        <FormDadosEmpresa
          formData={formData}
          onChange={setFormData}
          visualizando={isVisualizacao}
          disabled={salvarMutation.isPending}
          cnpjInvalido={cnpjInvalido}
          helperCnpj={helperCnpj}
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1.5, mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          {botoesAcao}
        </Box>
      </Paper>

      <DialogoSituacao
        open={confirmInativarOpen}
        entidade="Empresa"
        artigo="a"
        nomeRegistro={formData.razaoSocial}
        situacaoAtual={situacaoEmpresa}
        carregando={situacaoMutation.isPending}
        descricaoExtraInativar={
          <>
            <br />
            <br />
            A empresa não poderá ser selecionada para novas operações, mas todos os registros e histórico serão preservados no banco de dados (exclusão lógica).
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

export default EmpresaDetalhesPage;
