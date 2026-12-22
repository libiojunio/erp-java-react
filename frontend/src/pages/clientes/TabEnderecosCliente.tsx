import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alerta } from '../../components/common/Alerta';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { Render } from '../../components/common/Render';
import { CamposEndereco } from '../../components/form';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { TipoEnderecoEnum } from '../../enums/TipoEnderecoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import {
  listarEnderecosCliente,
  salvarEnderecosCliente,
} from '../../services/clienteService';
import { EnderecoForm, OpcaoSelect } from '../../types/cliente';
import { formatarCep, limparDigitos } from '../../utils/documentos';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';

interface TabEnderecosClienteProps {
  clienteId: number | string;
  tiposEndereco: OpcaoSelect[];
  podeEscrever?: boolean;
  onNotificar?: (message: string, severity: SeveridadeAlertaEnum) => void;
  onTotalChange?: (total: number) => void;
  onEditandoChange?: (editando: boolean) => void;
}

function normalizarListaEnderecos(lista: EnderecoForm[]): EnderecoForm[] {
  return lista.map((end) => ({
    id: end.id,
    tipo: end.tipo || TipoEnderecoEnum.PRINCIPAL,
    cep: formatarCep(end.cep || ''),
    logradouro: end.logradouro || '',
    numero: end.numero || '',
    complemento: end.complemento || '',
    bairro: end.bairro || '',
    cidade: end.cidade || '',
    uf: end.uf || '',
  }));
}

export const TabEnderecosCliente: React.FC<TabEnderecosClienteProps> = ({
  clienteId,
  tiposEndereco,
  podeEscrever = true,
  onNotificar,
  onTotalChange,
  onEditandoChange,
}) => {
  const queryClient = useQueryClient();
  const [editando, setEditando] = useState(false);
  const [enderecosEdit, setEnderecosEdit] = useState<EnderecoForm[]>([]);
  const [enderecosIniciais, setEnderecosIniciais] = useState<EnderecoForm[]>([]);
  const [erroTab, setErroTab] = useState<string | null>(null);

  const { data: enderecosCarregados = [], isLoading } = useQuery<EnderecoForm[]>({
    queryKey: ['cliente-enderecos', String(clienteId)],
    queryFn: () => listarEnderecosCliente(clienteId),
    enabled: Boolean(clienteId),
    staleTime: 0,
  });

  const enderecosVisualizacao = useMemo(
    () => normalizarListaEnderecos(enderecosCarregados),
    [enderecosCarregados],
  );

  useEffect(() => {
    if (!editando) {
      setEnderecosEdit(clonarObjeto(enderecosVisualizacao));
      setEnderecosIniciais(clonarObjeto(enderecosVisualizacao));
    }
  }, [enderecosVisualizacao, editando]);

  useEffect(() => {
    onTotalChange?.(enderecosVisualizacao.length);
  }, [enderecosVisualizacao.length, onTotalChange]);

  useEffect(() => {
    onEditandoChange?.(editando);
  }, [editando, onEditandoChange]);

  useEffect(() => {
    return () => {
      onEditandoChange?.(false);
    };
  }, [onEditandoChange]);

  const listaExibida = editando ? enderecosEdit : enderecosVisualizacao;

  const isModified = useMemo(() => {
    return JSON.stringify(enderecosEdit) !== JSON.stringify(enderecosIniciais);
  }, [enderecosEdit, enderecosIniciais]);

  const faltaPrincipal = useMemo(() => {
    return (
      editando &&
      enderecosEdit.length > 0 &&
      !enderecosEdit.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL)
    );
  }, [editando, enderecosEdit]);

  const formularioValido = useMemo(() => {
    if (enderecosEdit.length === 0) {
      return true;
    }
    if (!enderecosEdit.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL)) {
      return false;
    }
    return enderecosEdit.every((end) => {
      const cepLimpo = limparDigitos(end.cep || '');
      return (
        Boolean(end.tipo) &&
        cepLimpo.length === 8 &&
        Boolean(end.logradouro?.trim()) &&
        Boolean(end.bairro?.trim()) &&
        Boolean(end.cidade?.trim()) &&
        Boolean(end.uf?.trim())
      );
    });
  }, [enderecosEdit]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = enderecosEdit.map((end) => ({
        ...end,
        cep: limparDigitos(end.cep || ''),
        logradouro: (end.logradouro || '').trim(),
        numero: (end.numero || '').trim(),
        complemento: (end.complemento || '').trim(),
        bairro: (end.bairro || '').trim(),
        cidade: (end.cidade || '').trim(),
      }));
      return salvarEnderecosCliente(clienteId, payload);
    },
    onSuccess: (salvos) => {
      const normalizados = normalizarListaEnderecos(salvos);
      setEnderecosEdit(clonarObjeto(normalizados));
      setEnderecosIniciais(clonarObjeto(normalizados));
      setEditando(false);
      setErroTab(null);
      queryClient.invalidateQueries({ queryKey: ['cliente-enderecos', String(clienteId)] });
      queryClient.invalidateQueries({ queryKey: ['cliente', String(clienteId)] });
      onNotificar?.('Endereços salvos com sucesso!', SeveridadeAlertaEnum.SUCCESS);
    },
    onError: (err: any) => {
      setErroTab(obterMensagemErroApi(err, 'Erro ao salvar os endereços. Verifique os campos informados.'));
    },
  });

  const handleIniciarEdicao = () => {
    const base = clonarObjeto(enderecosVisualizacao);
    setEnderecosIniciais(clonarObjeto(base));
    if (base.length === 0) {
      setEnderecosEdit([
        {
          tipo: TipoEnderecoEnum.PRINCIPAL,
          cep: '',
          logradouro: '',
          numero: '',
          complemento: '',
          bairro: '',
          cidade: '',
          uf: '',
        },
      ]);
    } else {
      setEnderecosEdit(base);
    }
    setErroTab(null);
    setEditando(true);
  };

  const handleCancelar = () => {
    setEnderecosEdit(clonarObjeto(enderecosIniciais));
    setErroTab(null);
    setEditando(false);
  };

  const handleAdicionarEndereco = () => {
    const jaTemPrincipal = enderecosEdit.some((e) => e.tipo === TipoEnderecoEnum.PRINCIPAL);
    setEnderecosEdit((prev) => [
      ...prev,
      {
        tipo: jaTemPrincipal ? TipoEnderecoEnum.COBRANCA : TipoEnderecoEnum.PRINCIPAL,
        cep: '',
        logradouro: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        uf: '',
      },
    ]);
  };

  const handleSubstituirEndereco = (index: number, enderecoAtualizado: EnderecoForm) => {
    setEnderecosEdit((prev) => {
      const novos = [...prev];
      novos[index] = enderecoAtualizado;
      return novos;
    });
  };

  const handleRemoverEndereco = (index: number) => {
    setEnderecosEdit((prev) => prev.filter((_, i) => i !== index));
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      podeEscrever={podeEscrever}
      isVisualizacao={!editando}
      isEdicao={editando}
      isNovo={false}
      situacao={SituacaoEnum.ATIVO}
      textoInativar=""
      textoReativar=""
      textoSalvar="Salvar Endereços"
      exibirBotaoSituacao={false}
      salvando={salvarMutation.isPending}
      desabilitarSalvar={salvarMutation.isPending || !formularioValido || !isModified}
      onAbrirDialogoSituacao={() => {}}
      onIrParaEdicao={handleIniciarEdicao}
      onCancelar={handleCancelar}
      onSalvar={() => {
        setErroTab(null);
        salvarMutation.mutate();
      }}
    />
  );

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: 2,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Endereços Cadastrados
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Render podeExibir={editando}>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              size="small"
              disabled={salvarMutation.isPending}
              onClick={handleAdicionarEndereco}
            >
              Adicionar Endereço
            </Button>
          </Render>
          <Render podeExibir={!editando}>
            {botoesAcao}
          </Render>
        </Box>
      </Box>

      <Render podeExibir={erroTab}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} onClose={() => setErroTab(null)} sx={{ mb: 2 }}>
          {erroTab}
        </Alerta>
      </Render>

      <Render podeExibir={faltaPrincipal}>
        <Alerta severity={SeveridadeAlertaEnum.ERROR} sx={{ mb: 2 }}>
          Atenção: É obrigatório que pelo menos um dos endereços seja definido como{' '}
          <strong>{TipoEnderecoEnum.PRINCIPAL}</strong>.
        </Alerta>
      </Render>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : listaExibida.length === 0 ? (
        <Alerta severity={SeveridadeAlertaEnum.INFO}>
          Nenhum endereço cadastrado para este cliente. Clique em &quot;Alterar&quot; acima para adicionar um endereço.
        </Alerta>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {listaExibida.map((end, idx) => (
            <Card key={end.id || `novo-end-${idx}`} variant="outlined">
              <CardHeader
                title={`Endereço ${idx + 1}`}
                slotProps={{ title: { variant: 'subtitle2', fontWeight: 700 } }}
                action={
                  editando ? (
                    <BotaoTooltip
                      titulo="Remover endereço"
                      icone={<DeleteOutlineIcon fontSize="small" />}
                      size="small"
                      color="error"
                      onClick={() => handleRemoverEndereco(idx)}
                    />
                  ) : undefined
                }
                sx={{
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50',
                  py: 1,
                }}
              />
              <CardContent sx={{ pt: 2 }}>
                <CamposEndereco
                  visualizando={!editando}
                  endereco={end}
                  exibirTipo
                  obrigatorio
                  size="small"
                  tiposEndereco={tiposEndereco}
                  disabled={salvarMutation.isPending}
                  onChange={(enderecoAtualizado) => handleSubstituirEndereco(idx, enderecoAtualizado)}
                />
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Render podeExibir={editando}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: 1.5,
            mt: 3,
            pt: 2,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          {botoesAcao}
        </Box>
      </Render>
    </Box>
  );
};

export default TabEnderecosCliente;
