import React from 'react';
import {
  Box,
  Button,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LinkIcon from '@mui/icons-material/Link';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { CampoVeiculo } from '../../components/form';
import { VeiculoDetalhesPage } from '../veiculos/VeiculoDetalhesPage';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { ClienteVinculadoVeiculo, VeiculoItem } from '../../types/veiculo';
import { VeiculoBuscaItem } from '../../types/venda';

export interface AbaVeiculoAtendimentoProps {
  atendimentoChave: number;
  podeEscrever?: boolean;
  placaPendenteCadastro: string;
  clienteSelecionado: ClienteVinculadoVeiculo | null;
  veiculosDoCliente: VeiculoItem[];
  veiculoSelecionado: VeiculoBuscaItem | null;
  clienteEstaVinculadoAoVeiculo: boolean;
  vinculandoCliente: boolean;
  modoTab: 'selecionar' | 'novo';
  modoForm: 'visualizar' | 'editar';
  onChangeModoTab: (modo: 'selecionar' | 'novo') => void;
  onChangeModoForm: (modo: 'visualizar' | 'editar') => void;
  onSelecionarVeiculoPorId: (veiculoId: number) => void;
  onSelecionarVeiculoBusca: (veic: VeiculoBuscaItem | null) => void;
  onVincularClienteAoVeiculo: () => void;
  onVeiculoCadastrado: (veicBruto: any) => void;
  onVeiculoAtualizado: (veicBruto: any) => void;
  onAvancarParaVenda: () => void;
}

export const AbaVeiculoAtendimento: React.FC<AbaVeiculoAtendimentoProps> = ({
  atendimentoChave,
  podeEscrever = true,
  placaPendenteCadastro,
  clienteSelecionado,
  veiculosDoCliente,
  veiculoSelecionado,
  clienteEstaVinculadoAoVeiculo,
  vinculandoCliente,
  modoTab,
  modoForm,
  onChangeModoTab,
  onChangeModoForm,
  onSelecionarVeiculoPorId,
  onSelecionarVeiculoBusca,
  onVincularClienteAoVeiculo,
  onVeiculoCadastrado,
  onVeiculoAtualizado,
  onAvancarParaVenda,
}) => {
  return (
    <Box>
      <Render podeExibir={!clienteSelecionado}>
        <Box sx={{ mb: 2 }}>
          <Alerta severity={SeveridadeAlertaEnum.INFO}>
            Dica: selecione ou cadastre o cliente na Aba 1 antes de cadastrar um novo veículo para que o vínculo seja preenchido automaticamente.
          </Alerta>
        </Box>
      </Render>

      <Render podeExibir={Boolean(clienteSelecionado && veiculosDoCliente.length > 0)}>
        <Box
          sx={{
            mb: 2.5,
            p: 1.5,
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
            Veículos vinculados a {clienteSelecionado?.nomeRazaoSocial}:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {veiculosDoCliente.map((veic) => {
              const selecionado = Number(veiculoSelecionado?.id) === Number(veic.id);
              const labelVeic = [veic.placa, veic.marcaNome, veic.modeloNome].filter(Boolean).join(' — ');
              return (
                <Chip
                  key={veic.id}
                  icon={<DirectionsCarIcon fontSize="small" />}
                  label={labelVeic}
                  color={selecionado ? 'primary' : 'default'}
                  variant={selecionado ? 'filled' : 'outlined'}
                  clickable
                  onClick={() => onSelecionarVeiculoPorId(veic.id)}
                />
              );
            })}
          </Box>
        </Box>
      </Render>

      <Render
        podeExibir={Boolean(
          clienteSelecionado &&
            veiculoSelecionado &&
            modoTab === 'selecionar' &&
            !clienteEstaVinculadoAoVeiculo,
        )}
      >
        <Box sx={{ mb: 2 }}>
          <Alerta
            severity={SeveridadeAlertaEnum.WARNING}
            action={
              <Render podeExibir={podeEscrever}>
                <Button
                  size="small"
                  color="inherit"
                  variant="outlined"
                  startIcon={<LinkIcon />}
                  disabled={vinculandoCliente}
                  onClick={onVincularClienteAoVeiculo}
                >
                  {vinculandoCliente ? 'Vinculando...' : 'Vincular Cliente Agora'}
                </Button>
              </Render>
            }
          >
            O cliente <strong>{clienteSelecionado?.nomeRazaoSocial}</strong> ainda não está vinculado à placa{' '}
            <strong>{veiculoSelecionado?.placa}</strong>. Vincule-o antes de registrar a venda.
          </Alerta>
        </Box>
      </Render>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2.5,
        }}
      >
        <ToggleButtonGroup
          value={modoTab}
          exclusive
          size="small"
          color="primary"
          onChange={(_, val) => {
            if (val) {
              onChangeModoTab(val);
            }
          }}
        >
          <ToggleButton value="selecionar">
            <SearchIcon sx={{ mr: 0.75, fontSize: 18 }} /> Selecionar Veículo Existente
          </ToggleButton>
          {podeEscrever && (
            <ToggleButton value="novo">
              <AddCircleOutlineIcon sx={{ mr: 0.75, fontSize: 18 }} /> Cadastrar Novo Veículo
            </ToggleButton>
          )}
        </ToggleButtonGroup>

        <Render podeExibir={Boolean(veiculoSelecionado && modoTab === 'selecionar')}>
          <Button
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardIcon />}
            onClick={onAvancarParaVenda}
          >
            Avançar para Venda
          </Button>
        </Render>
      </Box>

      <Render podeExibir={modoTab === 'selecionar'}>
        <Box>
          <Box sx={{ mb: 3 }}>
            <CampoVeiculo
              size="medium"
              label="Buscar Veículo Existente (Placa, Marca ou Modelo)"
              valor={veiculoSelecionado?.id ? String(veiculoSelecionado.id) : ''}
              veiculoSelecionadoInicial={veiculoSelecionado}
              onSelecionarVeiculo={onSelecionarVeiculoBusca}
            />
          </Box>

          <Render podeExibir={Boolean(veiculoSelecionado?.id)}>
            <VeiculoDetalhesPage
              key={`veic-${atendimentoChave}-${veiculoSelecionado?.id}`}
              embutido={{
                modo: modoForm,
                veiculoId: veiculoSelecionado?.id,
                onAlterarModo: onChangeModoForm,
                onSalvo: onVeiculoAtualizado,
              }}
            />
          </Render>
        </Box>
      </Render>

      <Render podeExibir={modoTab === 'novo'}>
        <VeiculoDetalhesPage
          key={`veic-novo-${atendimentoChave}-${placaPendenteCadastro}`}
          embutido={{
            modo: 'novo',
            placaInicial: placaPendenteCadastro,
            clientesIniciais: clienteSelecionado ? [clienteSelecionado] : [],
            onCancelarNovo: () => onChangeModoTab('selecionar'),
            onSalvo: onVeiculoCadastrado,
          }}
        />
      </Render>
    </Box>
  );
};

export default AbaVeiculoAtendimento;
