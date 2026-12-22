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
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Render } from '../../components/common/Render';
import { CampoCliente } from '../../components/form';
import { ClienteDetalhesPage } from '../clientes/ClienteDetalhesPage';
import { ClienteItem, TipoPessoa } from '../../types/cliente';
import { ClienteVinculadoVeiculo } from '../../types/veiculo';
import { SituacaoEnum } from '../../enums/SituacaoEnum';
import { formatarDocumento } from '../../utils/documentos';

function paraClienteItem(cli: ClienteVinculadoVeiculo): ClienteItem {
  return {
    id: cli.id,
    tipoPessoa: (cli.tipoPessoa === 'PJ' ? 'PJ' : 'PF') as TipoPessoa,
    documento: cli.documento || '',
    nomeRazaoSocial: cli.nomeRazaoSocial,
    situacao: cli.situacao || SituacaoEnum.ATIVO,
  };
}

export interface AbaClienteAtendimentoProps {
  atendimentoChave: number;
  podeEscrever?: boolean;
  placaVeiculo?: string;
  clientesDaPlaca: ClienteVinculadoVeiculo[];
  clienteSelecionado: ClienteVinculadoVeiculo | null;
  modoTab: 'selecionar' | 'novo';
  modoForm: 'visualizar' | 'editar';
  onChangeModoTab: (modo: 'selecionar' | 'novo') => void;
  onChangeModoForm: (modo: 'visualizar' | 'editar') => void;
  onSelecionarCliente: (cli: ClienteVinculadoVeiculo | null) => void;
  onClienteCadastrado: (cliBruto: any) => void;
  onClienteAtualizado: (cliBruto: any) => void;
  onAvancarParaVeiculo: () => void;
}

export const AbaClienteAtendimento: React.FC<AbaClienteAtendimentoProps> = ({
  atendimentoChave,
  podeEscrever = true,
  placaVeiculo,
  clientesDaPlaca,
  clienteSelecionado,
  modoTab,
  modoForm,
  onChangeModoTab,
  onChangeModoForm,
  onSelecionarCliente,
  onClienteCadastrado,
  onClienteAtualizado,
  onAvancarParaVeiculo,
}) => {
  return (
    <Box>
      <Render podeExibir={clientesDaPlaca.length > 1}>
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
            Clientes vinculados à placa {placaVeiculo}:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {clientesDaPlaca.map((cli) => {
              const selecionado = Number(clienteSelecionado?.id) === Number(cli.id);
              const doc = formatarDocumento(cli.documento || '', cli.tipoPessoa);
              return (
                <Chip
                  key={cli.id}
                  label={doc ? `${cli.nomeRazaoSocial} (${doc})` : cli.nomeRazaoSocial}
                  color={selecionado ? 'primary' : 'default'}
                  variant={selecionado ? 'filled' : 'outlined'}
                  clickable
                  onClick={() => {
                    onSelecionarCliente(cli);
                    onChangeModoTab('selecionar');
                    onChangeModoForm('visualizar');
                  }}
                />
              );
            })}
          </Box>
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
            <SearchIcon sx={{ mr: 0.75, fontSize: 18 }} /> Selecionar Cliente Existente
          </ToggleButton>
          {podeEscrever && (
            <ToggleButton value="novo">
              <PersonAddAlt1Icon sx={{ mr: 0.75, fontSize: 18 }} /> Cadastrar Novo Cliente
            </ToggleButton>
          )}
        </ToggleButtonGroup>

        <Render podeExibir={Boolean(clienteSelecionado && modoTab === 'selecionar')}>
          <Button
            variant="contained"
            color="primary"
            endIcon={<ArrowForwardIcon />}
            onClick={onAvancarParaVeiculo}
          >
            Avançar para Veículo
          </Button>
        </Render>
      </Box>

      <Render podeExibir={modoTab === 'selecionar'}>
        <Box>
          <Box sx={{ mb: 3 }}>
            <CampoCliente
              label="Buscar Cliente Existente (Nome, Fantasia ou CPF/CNPJ)"
              valor={clienteSelecionado?.id ? String(clienteSelecionado.id) : ''}
              clienteSelecionadoInicial={clienteSelecionado ? paraClienteItem(clienteSelecionado) : null}
              onSelecionarCliente={(cli) => {
                if (cli) {
                  onSelecionarCliente({
                    id: cli.id,
                    tipoPessoa: cli.tipoPessoa,
                    documento: cli.documento || null,
                    nomeRazaoSocial: cli.nomeRazaoSocial,
                    situacao: cli.situacao,
                  });
                  onChangeModoForm('visualizar');
                } else {
                  onSelecionarCliente(null);
                }
              }}
            />
          </Box>

          <Render podeExibir={Boolean(clienteSelecionado?.id)}>
            <ClienteDetalhesPage
              key={`cli-${atendimentoChave}-${clienteSelecionado?.id}`}
              embutido={{
                modo: modoForm,
                clienteId: clienteSelecionado?.id,
                onAlterarModo: onChangeModoForm,
                onSalvo: onClienteAtualizado,
              }}
            />
          </Render>
        </Box>
      </Render>

      <Render podeExibir={modoTab === 'novo'}>
        <ClienteDetalhesPage
          key={`cli-novo-${atendimentoChave}`}
          embutido={{
            modo: 'novo',
            onCancelarNovo: () => onChangeModoTab('selecionar'),
            onSalvo: onClienteCadastrado,
          }}
        />
      </Render>
    </Box>
  );
};

export default AbaClienteAtendimento;
