import React from 'react';
import { Paper, Box, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { BotaoTooltip } from '../common/BotaoTooltip';
import { SituacaoChip } from '../common/SituacaoChip';
import { Render } from '../common/Render';
import { LABEL_VOLTAR } from '../../constants/textos';

export interface DetalhesHeaderProps {
  titulo: string;
  subtitulo: string;
  situacao?: string;
  exibirSituacao?: boolean;
  corInativo?: 'default' | 'error' | 'warning';
  voltarPara?: string;
  onVoltar: () => void;
  acoes?: React.ReactNode;
}

export const DetalhesHeader: React.FC<DetalhesHeaderProps> = ({
  titulo,
  subtitulo,
  situacao,
  exibirSituacao = false,
  corInativo = 'error',
  voltarPara,
  onVoltar,
  acoes,
}) => {
  const handleVoltarClick = (e: React.MouseEvent<HTMLElement>) => {
    if (voltarPara && window.history.length <= 1) {
      return;
    }
    if (voltarPara) {
      e.preventDefault();
    }
    onVoltar();
  };

  return (
    <Paper sx={{ p: 2.5, mb: 3 }} elevation={1}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <BotaoTooltip
            titulo={LABEL_VOLTAR}
            icone={<ArrowBackIcon />}
            to={voltarPara}
            onClick={handleVoltarClick}
            color="primary"
          />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {titulo}
              </Typography>
              <Render podeExibir={exibirSituacao && situacao}>
                {() => (
                  <SituacaoChip
                    situacao={situacao!}
                    corInativo={corInativo}
                    fontWeight={700}
                  />
                )}
              </Render>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {subtitulo}
            </Typography>
          </Box>
        </Box>

        <Render podeExibir={acoes}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {acoes}
          </Box>
        </Render>
      </Box>
    </Paper>
  );
};

export default DetalhesHeader;
