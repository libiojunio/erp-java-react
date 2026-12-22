import React from 'react';
import { Button } from '@mui/material';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Render } from '../../components/common/Render';
import { BotoesFormularioDetalhes } from '../../components/common/BotoesFormularioDetalhes';
import { SituacaoUsuarioEnum } from '../../enums/SituacaoUsuarioEnum';

export interface AcoesDetalhesUsuarioProps {
  podeEscrever?: boolean;
  id?: string;
  isNovo: boolean;
  isEdicao: boolean;
  isVisualizacao: boolean;
  situacaoAtual: string;
  emailConfirmado: boolean;
  alteracaoSenhaPendente: boolean;
  alteracaoEmailPendente: boolean;
  ehProprioUsuario: boolean;
  salvando: boolean;
  desabilitarSalvar: boolean;
  reenviandoConfirmacao: boolean;
  reenviandoSenha: boolean;
  reenviandoEmail: boolean;
  cancelandoSolicitacao: boolean;
  desbloqueando: boolean;
  onReenviarConfirmacao: () => void;
  onReenviarSenha: () => void;
  onCancelarSenha: () => void;
  onReenviarEmail: () => void;
  onCancelarEmail: () => void;
  onAbrirAlterarEmail: () => void;
  onAbrirAlterarSenha: () => void;
  onAbrirDesbloquear: () => void;
  onAbrirExcluir: () => void;
  onAbrirSituacao: () => void;
  onIrParaEdicao: () => void;
  onCancelar: () => void;
  onSalvar: () => void;
}

export const AcoesDetalhesUsuario: React.FC<AcoesDetalhesUsuarioProps> = ({
  podeEscrever = true,
  id,
  isNovo,
  isEdicao,
  isVisualizacao,
  situacaoAtual,
  emailConfirmado,
  alteracaoSenhaPendente,
  alteracaoEmailPendente,
  ehProprioUsuario,
  salvando,
  desabilitarSalvar,
  reenviandoConfirmacao,
  reenviandoSenha,
  reenviandoEmail,
  cancelandoSolicitacao,
  desbloqueando,
  onReenviarConfirmacao,
  onReenviarSenha,
  onCancelarSenha,
  onReenviarEmail,
  onCancelarEmail,
  onAbrirAlterarEmail,
  onAbrirAlterarSenha,
  onAbrirDesbloquear,
  onAbrirExcluir,
  onAbrirSituacao,
  onIrParaEdicao,
  onCancelar,
  onSalvar,
}) => {
  if (!podeEscrever) {
    return null;
  }

  return (
    <>
      <Render podeExibir={!isNovo && !emailConfirmado}>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<MarkEmailReadOutlinedIcon />}
          disabled={reenviandoConfirmacao}
          onClick={onReenviarConfirmacao}
        >
          Reenviar Confirmação
        </Button>
      </Render>
      <Render podeExibir={!isNovo && alteracaoSenhaPendente}>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<ForwardToInboxOutlinedIcon />}
          disabled={reenviandoSenha}
          onClick={onReenviarSenha}
        >
          Reenviar Troca de Senha
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<CancelOutlinedIcon />}
          disabled={cancelandoSolicitacao}
          onClick={onCancelarSenha}
        >
          Cancelar Troca de Senha
        </Button>
      </Render>
      <Render podeExibir={!isNovo && alteracaoEmailPendente}>
        <Button
          variant="outlined"
          color="warning"
          startIcon={<ForwardToInboxOutlinedIcon />}
          disabled={reenviandoEmail}
          onClick={onReenviarEmail}
        >
          Reenviar Troca de E-mail
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<CancelOutlinedIcon />}
          disabled={cancelandoSolicitacao}
          onClick={onCancelarEmail}
        >
          Cancelar Troca de E-mail
        </Button>
      </Render>
      <Render podeExibir={!isNovo}>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<EmailOutlinedIcon />}
          onClick={onAbrirAlterarEmail}
        >
          Alterar E-mail
        </Button>
      </Render>
      <Render podeExibir={!isNovo}>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<KeyOutlinedIcon />}
          onClick={onAbrirAlterarSenha}
        >
          Alterar Senha
        </Button>
      </Render>
      <Render podeExibir={!isNovo && situacaoAtual === SituacaoUsuarioEnum.BLOQUEADO}>
        <Button
          variant="contained"
          color="success"
          startIcon={<LockOpenOutlinedIcon />}
          disabled={desbloqueando}
          onClick={onAbrirDesbloquear}
        >
          Desbloquear Acesso
        </Button>
      </Render>
      <Render podeExibir={isVisualizacao && !ehProprioUsuario}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteOutlineIcon />}
          onClick={onAbrirExcluir}
        >
          Excluir
        </Button>
      </Render>
      <BotoesFormularioDetalhes
        isVisualizacao={isVisualizacao}
        isEdicao={isEdicao}
        isNovo={isNovo}
        situacao={situacaoAtual}
        textoInativar="Inativar"
        textoReativar="Reativar"
        textoSalvar="Salvar Usuário"
        exibirBotaoSituacao={situacaoAtual !== SituacaoUsuarioEnum.BLOQUEADO}
        salvando={salvando}
        desabilitarSalvar={desabilitarSalvar}
        onAbrirDialogoSituacao={onAbrirSituacao}
        toIrParaEdicao={`/sistema/usuarios/editar/${id}`}
        onIrParaEdicao={onIrParaEdicao}
        onCancelar={onCancelar}
        onSalvar={onSalvar}
      />
    </>
  );
};

export default AcoesDetalhesUsuario;
