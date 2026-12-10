import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoTexto } from '../../components/form';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { ClienteVinculadoVeiculo } from '../../types/veiculo';
import { VeiculoBuscaItem } from '../../types/venda';
import { LIMITES_CAMPOS, mascaraPlaca } from '../../utils/mascaras';

export interface AvisoConsultaPlaca {
  severidade: SeveridadeAlertaEnum;
  texto: string;
}

export interface CardConsultaPlacaProps {
  placaBusca: string;
  consultandoPlaca: boolean;
  avisoConsulta: AvisoConsultaPlaca | null;
  sugestoesParciais: VeiculoBuscaItem[];
  clienteSelecionado: ClienteVinculadoVeiculo | null;
  veiculoSelecionado: VeiculoBuscaItem | null;
  descricaoVeiculoResumo: string;
  abaAtiva: number;
  onChangePlaca: (placa: string) => void;
  onVerificarPlaca: () => void;
  onLimparAtendimento: () => void;
  onFecharAviso: () => void;
  onSelecionarSugestao: (veiculo: VeiculoBuscaItem) => void;
  onIrParaAba: (aba: number) => void;
}

export const CardConsultaPlaca: React.FC<CardConsultaPlacaProps> = ({
  placaBusca,
  consultandoPlaca,
  avisoConsulta,
  sugestoesParciais,
  clienteSelecionado,
  veiculoSelecionado,
  descricaoVeiculoResumo,
  abaAtiva,
  onChangePlaca,
  onVerificarPlaca,
  onLimparAtendimento,
  onFecharAviso,
  onSelecionarSugestao,
  onIrParaAba,
}) => {
  return (
    <Card elevation={2} sx={{ mb: 3 }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
          Consulta Rápida por Placa
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 5, md: 4 }}>
            <CampoTexto
              autoFocus
              size="small"
              label="Digite a placa do veículo"
              placeholder="Ex: ABC1D23"
              valor={placaBusca}
              formatador={mascaraPlaca}
              maxLength={LIMITES_CAMPOS.PLACA}
              disabled={consultandoPlaca}
              onChange={(val) => onChangePlaca(mascaraPlaca(val))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onVerificarPlaca();
                }
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 'auto' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<SearchIcon />}
                disabled={consultandoPlaca || mascaraPlaca(placaBusca).length < 2}
                onClick={onVerificarPlaca}
              >
                {consultandoPlaca ? 'Verificando...' : 'Verificar Placa'}
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<RestartAltIcon />}
                onClick={onLimparAtendimento}
              >
                Novo Atendimento
              </Button>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 'auto' }} sx={{ ml: { md: 'auto' } }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              <Chip
                icon={clienteSelecionado ? <CheckCircleIcon /> : <PersonIcon />}
                label={
                  clienteSelecionado
                    ? `Cliente: ${clienteSelecionado.nomeRazaoSocial}`
                    : 'Cliente: Pendente'
                }
                color={clienteSelecionado ? 'success' : 'default'}
                variant={clienteSelecionado ? 'filled' : 'outlined'}
                size="small"
                sx={{ fontWeight: 600 }}
                onClick={() => onIrParaAba(0)}
              />
              <Chip
                icon={veiculoSelecionado ? <CheckCircleIcon /> : <DirectionsCarIcon />}
                label={
                  veiculoSelecionado
                    ? `Veículo: ${descricaoVeiculoResumo}`
                    : 'Veículo: Pendente'
                }
                color={veiculoSelecionado ? 'success' : 'default'}
                variant={veiculoSelecionado ? 'filled' : 'outlined'}
                size="small"
                sx={{ fontWeight: 600 }}
                onClick={() => onIrParaAba(1)}
              />
              <Render podeExibir={Boolean(clienteSelecionado && veiculoSelecionado && abaAtiva !== 2)}>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => onIrParaAba(2)}
                >
                  Ir para Venda
                </Button>
              </Render>
            </Box>
          </Grid>
        </Grid>

        <Render podeExibir={Boolean(avisoConsulta)}>
          <Box sx={{ mt: 2 }}>
            <Alerta
              severity={avisoConsulta?.severidade || SeveridadeAlertaEnum.INFO}
              onClose={onFecharAviso}
            >
              {avisoConsulta?.texto}
            </Alerta>
          </Box>
        </Render>

        <Render podeExibir={sugestoesParciais.length > 0}>
          <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Veículos encontrados:
            </Typography>
            {sugestoesParciais.map((v) => (
              <Chip
                key={v.id}
                label={`${v.placa}${v.modeloNome ? ` — ${v.modeloNome}` : ''}`}
                size="small"
                color="primary"
                variant="outlined"
                clickable
                onClick={() => onSelecionarSugestao(v)}
              />
            ))}
          </Box>
        </Render>
      </CardContent>
    </Card>
  );
};

export default CardConsultaPlaca;
