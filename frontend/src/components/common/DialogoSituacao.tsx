import React from 'react';
import { Typography } from '@mui/material';
import { DialogoConfirmacao } from './DialogoConfirmacao';
import { SituacaoEnum } from '../../enums/SituacaoEnum';

export interface DialogoSituacaoProps {
  open: boolean;
  entidade: string;
  artigo?: 'o' | 'a';
  nomeRegistro: string;
  situacaoAtual: string;
  descricaoExtraInativar?: React.ReactNode;
  carregando?: boolean;
  onCancelar: () => void;
  onConfirmar: (novoStatus: SituacaoEnum) => void;
}

export const DialogoSituacao: React.FC<DialogoSituacaoProps> = ({
  open,
  entidade,
  artigo = 'o',
  nomeRegistro,
  situacaoAtual,
  descricaoExtraInativar,
  carregando = false,
  onCancelar,
  onConfirmar,
}) => {
  const estaAtivo = situacaoAtual === SituacaoEnum.ATIVO;
  const novoStatus = estaAtivo ? SituacaoEnum.INATIVO : SituacaoEnum.ATIVO;
  const titulo = `${estaAtivo ? 'Inativar' : 'Reativar'} ${entidade}`;
  const textoConfirmar = estaAtivo ? 'Confirmar Inativação' : 'Confirmar Reativação';
  const corConfirmar: 'error' | 'success' = estaAtivo ? 'error' : 'success';

  return (
    <DialogoConfirmacao
      open={open}
      titulo={titulo}
      conteudo={
        <Typography variant="body1">
          Deseja {estaAtivo ? 'inativar' : 'reativar'} {artigo} {entidade.toLowerCase()}{' '}
          <strong>{nomeRegistro}</strong>?
          {estaAtivo && descricaoExtraInativar}
        </Typography>
      }
      textoConfirmar={textoConfirmar}
      corConfirmar={corConfirmar}
      carregando={carregando}
      onCancelar={onCancelar}
      onConfirmar={() => onConfirmar(novoStatus)}
    />
  );
};

export default DialogoSituacao;
