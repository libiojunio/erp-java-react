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
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alerta } from '../../components/common/Alerta';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { Render } from '../../components/common/Render';
import { CampoTelefone, CampoTexto } from '../../components/form';
import { LABEL_EMAIL } from '../../constants/textos';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import {
  listarContatosCliente,
  salvarContatosCliente,
} from '../../services/clienteService';
import { ContatoForm } from '../../types/cliente';
import { formatarTelefone, limparDigitos } from '../../utils/documentos';
import { clonarObjeto, obterMensagemErroApi } from '../../utils/formatadores';
import { LIMITES_CAMPOS, mascaraEmail, telefoneValido } from '../../utils/mascaras';

interface DadosGeraisContato {
  nome?: string;
  email?: string;
  telefone?: string;
}

interface TabContatosClienteProps {
  clienteId: number | string;
  dadosGeraisContato?: DadosGeraisContato;
  onNotificar?: (message: string, severity: SeveridadeAlertaEnum) => void;
  onTotalChange?: (total: number) => void;
  onEditandoChange?: (editando: boolean) => void;
}

function normalizarListaContatos(lista: ContatoForm[]): ContatoForm[] {
  return lista.map((cto) => ({
    id: cto.id,
    nome: cto.nome || '',
    cargo: cto.cargo || '',
    email: cto.email || '',
    telefone: formatarTelefone(cto.telefone || ''),
  }));
}

export const TabContatosCliente: React.FC<TabContatosClienteProps> = ({
  clienteId,
  dadosGeraisContato,
  onNotificar,
  onTotalChange,
  onEditandoChange,
}) => {
  const queryClient = useQueryClient();
  const [editando, setEditando] = useState(false);
  const [contatosEdit, setContatosEdit] = useState<ContatoForm[]>([]);
  const [contatosIniciais, setContatosIniciais] = useState<ContatoForm[]>([]);
  const [erroTab, setErroTab] = useState<string | null>(null);

  const { data: contatosCarregados = [], isLoading } = useQuery<ContatoForm[]>({
    queryKey: ['cliente-contatos', String(clienteId)],
    queryFn: () => listarContatosCliente(clienteId),
    enabled: Boolean(clienteId),
    staleTime: 0,
  });

  const contatosVisualizacao = useMemo(
    () => normalizarListaContatos(contatosCarregados),
    [contatosCarregados],
  );

  useEffect(() => {
    if (!editando) {
      setContatosEdit(clonarObjeto(contatosVisualizacao));
      setContatosIniciais(clonarObjeto(contatosVisualizacao));
    }
  }, [contatosVisualizacao, editando]);

  useEffect(() => {
    onTotalChange?.(contatosVisualizacao.length);
  }, [contatosVisualizacao.length, onTotalChange]);

  useEffect(() => {
    onEditandoChange?.(editando);
  }, [editando, onEditandoChange]);

  useEffect(() => {
    return () => {
      onEditandoChange?.(false);
    };
  }, [onEditandoChange]);

  const listaExibida = editando ? contatosEdit : contatosVisualizacao;

  const isModified = useMemo(() => {
    return JSON.stringify(contatosEdit) !== JSON.stringify(contatosIniciais);
  }, [contatosEdit, contatosIniciais]);

  const formularioValido = useMemo(() => {
    return contatosEdit.every(
      (cto) => Boolean(cto.nome?.trim()) && telefoneValido(cto.telefone || ''),
    );
  }, [contatosEdit]);

  const salvarMutation = useMutation({
    mutationFn: async () => {
      const payload = contatosEdit.map((cto) => ({
        ...cto,
        nome: (cto.nome || '').trim(),
        cargo: (cto.cargo || '').trim(),
        email: (cto.email || '').trim(),
        telefone: limparDigitos(cto.telefone || ''),
      }));
      return salvarContatosCliente(clienteId, payload);
    },
    onSuccess: (salvos) => {
      const normalizados = normalizarListaContatos(salvos);
      setContatosEdit(clonarObjeto(normalizados));
      setContatosIniciais(clonarObjeto(normalizados));
      setEditando(false);
      setErroTab(null);
      queryClient.invalidateQueries({ queryKey: ['cliente-contatos', String(clienteId)] });
      queryClient.invalidateQueries({ queryKey: ['cliente', String(clienteId)] });
      onNotificar?.('Contatos salvos com sucesso!', SeveridadeAlertaEnum.SUCCESS);
    },
    onError: (err: any) => {
      setErroTab(obterMensagemErroApi(err, 'Erro ao salvar os contatos. Verifique os dados informados.'));
    },
  });

  const criarContatoInicial = (): ContatoForm => ({
    nome: (dadosGeraisContato?.nome || '').trim().slice(0, LIMITES_CAMPOS.NOME_CONTATO),
    cargo: '',
    email: mascaraEmail(dadosGeraisContato?.email || ''),
    telefone: formatarTelefone(dadosGeraisContato?.telefone || ''),
  });

  const handleIniciarEdicao = () => {
    const base = clonarObjeto(contatosVisualizacao);
    setContatosIniciais(clonarObjeto(base));
    if (base.length === 0) {
      setContatosEdit([criarContatoInicial()]);
    } else {
      setContatosEdit(base);
    }
    setErroTab(null);
    setEditando(true);
  };

  const handleCancelar = () => {
    setContatosEdit(clonarObjeto(contatosIniciais));
    setErroTab(null);
    setEditando(false);
  };

  const handleAdicionarContato = () => {
    setContatosEdit((prev) => [...prev, criarContatoInicial()]);
  };

  const handleAtualizarContato = (index: number, campo: keyof ContatoForm, valor: string) => {
    setContatosEdit((prev) => {
      const novos = [...prev];
      novos[index] = { ...novos[index], [campo]: valor };
      return novos;
    });
  };

  const handleRemoverContato = (index: number) => {
    setContatosEdit((prev) => prev.filter((_, i) => i !== index));
  };

  const botoesAcao = (
    <BotoesFormularioDetalhes
      isVisualizacao={!editando}
      isEdicao={editando}
      isNovo={false}
      situacao={SituacaoEnum.ATIVO}
      textoInativar=""
      textoReativar=""
      textoSalvar="Salvar Contatos"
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
          Contatos Adicionais
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Render podeExibir={editando}>
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              size="small"
              disabled={salvarMutation.isPending}
              onClick={handleAdicionarContato}
            >
              Adicionar Contato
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

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : listaExibida.length === 0 ? (
        <Alerta severity={SeveridadeAlertaEnum.INFO}>
          Nenhum contato específico cadastrado. Clique em &quot;Alterar&quot; acima para adicionar contatos comerciais, financeiros ou de suporte.
        </Alerta>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {listaExibida.map((cto, idx) => (
            <Card key={cto.id || `novo-cto-${idx}`} variant="outlined">
              <CardHeader
                title={`Contato ${idx + 1}`}
                slotProps={{ title: { variant: 'subtitle2', fontWeight: 700 } }}
                action={
                  editando ? (
                    <BotaoTooltip
                      titulo="Remover contato"
                      icone={<DeleteOutlineIcon fontSize="small" />}
                      size="small"
                      color="error"
                      onClick={() => handleRemoverContato(idx)}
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
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={!editando}
                      required
                      size="small"
                      label="Nome do Contato"
                      valor={cto.nome}
                      maxLength={LIMITES_CAMPOS.NOME_CONTATO}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'nome', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={!editando}
                      size="small"
                      label="Cargo / Função"
                      valor={cto.cargo}
                      maxLength={LIMITES_CAMPOS.CARGO}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'cargo', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTexto
                      visualizando={!editando}
                      size="small"
                      type="email"
                      label={LABEL_EMAIL}
                      valor={cto.email}
                      formatador={mascaraEmail}
                      maxLength={LIMITES_CAMPOS.EMAIL}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'email', val)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <CampoTelefone
                      visualizando={!editando}
                      size="small"
                      valor={cto.telefone}
                      disabled={salvarMutation.isPending}
                      onChange={(val) => handleAtualizarContato(idx, 'telefone', val)}
                    />
                  </Grid>
                </Grid>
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

export default TabContatosCliente;
