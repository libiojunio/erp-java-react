import React from 'react';
import { Button, CircularProgress, ButtonProps } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditIcon from '@mui/icons-material/Edit';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { LABEL_ALTERAR, LABEL_CANCELAR } from '../../constants/textos';

export interface BotoesFormularioDetalhesProps {
  podeEscrever?: boolean;
  isVisualizacao: boolean;
  isEdicao: boolean;
  isNovo: boolean;
  situacao: string;
  textoInativar: string;
  textoReativar: string;
  textoSalvar: string;
  corBotaoInativar?: ButtonProps['color'];
  exibirBotaoSituacao?: boolean;
  salvando: boolean;
  desabilitarSalvar: boolean;
  onAbrirDialogoSituacao: () => void;
  toIrParaEdicao?: string;
  onIrParaEdicao: () => void;
  onCancelar: () => void;
  onSalvar: () => void;
}

export const BotoesFormularioDetalhes: React.FC<BotoesFormularioDetalhesProps> = ({
  podeEscrever = true,
  isVisualizacao,
  isEdicao,
  isNovo,
  situacao,
  textoInativar,
  textoReativar,
  textoSalvar,
  corBotaoInativar = 'error',
  exibirBotaoSituacao = true,
  salvando,
  desabilitarSalvar,
  onAbrirDialogoSituacao,
  toIrParaEdicao,
  onIrParaEdicao,
  onCancelar,
  onSalvar,
}) => {
  if (!podeEscrever) {
    return null;
  }

  if (isVisualizacao) {
    let corBotaoSituacao: ButtonProps['color'] = 'success';
    let iconeSituacao: React.ReactNode = <CheckCircleOutlineIcon />;
    let labelSituacao = textoReativar;

    if (situacao === SituacaoEnum.ATIVO) {
      corBotaoSituacao = corBotaoInativar;
      iconeSituacao = <BlockIcon />;
      labelSituacao = textoInativar;
    }

    let botaoAlterar: React.ReactNode = (
      <Button
        variant="contained"
        color="primary"
        startIcon={<EditIcon />}
        onClick={onIrParaEdicao}
      >
        {LABEL_ALTERAR}
      </Button>
    );

    if (toIrParaEdicao) {
      botaoAlterar = (
        <Button
          component={RouterLink}
          to={toIrParaEdicao}
          replace
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
        >
          {LABEL_ALTERAR}
        </Button>
      );
    }

    let botaoSituacao: React.ReactNode = null;
    if (exibirBotaoSituacao) {
      botaoSituacao = (
        <Button
          variant="contained"
          color={corBotaoSituacao}
          startIcon={iconeSituacao}
          onClick={onAbrirDialogoSituacao}
        >
          {labelSituacao}
        </Button>
      );
    }

    return (
      <>
        {botaoSituacao}
        {botaoAlterar}
      </>
    );
  }

  if (isEdicao || isNovo) {
    let conteudoBotaoSalvar: React.ReactNode = textoSalvar;
    if (salvando) {
      conteudoBotaoSalvar = <CircularProgress size={24} color="inherit" />;
    }

    return (
      <>
        <Button
          variant="outlined"
          onClick={onCancelar}
          disabled={salvando}
        >
          {LABEL_CANCELAR}
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={onSalvar}
          disabled={desabilitarSalvar}
        >
          {conteudoBotaoSalvar}
        </Button>
      </>
    );
  }

  return null;
};

export default BotoesFormularioDetalhes;
