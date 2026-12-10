import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Chip,
  Typography,
  Button,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { CampoCliente } from '../../components/form/CampoCliente';
import { BotaoTooltip } from '../../components/common/BotaoTooltip';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { ClienteVinculadoVeiculo } from '../../types/veiculo';
import { ClienteItem } from '../../types/cliente';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { formatarDocumento } from '../../utils/documentos';

export interface CardClientesVinculadosProps {
  visualizando?: boolean;
  obrigatorio?: boolean;
  clientes: ClienteVinculadoVeiculo[];
  onAdicionarCliente: (cliente: ClienteVinculadoVeiculo) => void;
  onRemoverCliente: (clienteId: number) => void;
  disabled?: boolean;
}

/**
 * Card independente para gerenciar os clientes vinculados a um veículo (ou placa),
 * utilizando CampoCliente com pesquisa e bloqueando clientes duplicados.
 */
export const CardClientesVinculados: React.FC<CardClientesVinculadosProps> = ({
  visualizando = false,
  obrigatorio = false,
  clientes,
  onAdicionarCliente,
  onRemoverCliente,
  disabled = false,
}) => {
  const [clienteSelecionadoId, setClienteSelecionadoId] = useState<string>('');
  const [clienteObjeto, setClienteObjeto] = useState<ClienteItem | null>(null);
  const [erroVinculo, setErroVinculo] = useState<string | null>(null);

  const idsVinculados = clientes.map((c) => c.id);

  const handleVincular = () => {
    if (!clienteObjeto) {
      return;
    }

    const jaExiste = clientes.some((c) => c.id === clienteObjeto.id);
    if (jaExiste) {
      setErroVinculo('Este cliente já está vinculado para esta placa.');
      return;
    }

    onAdicionarCliente({
      id: clienteObjeto.id,
      tipoPessoa: clienteObjeto.tipoPessoa,
      documento: clienteObjeto.documento || null,
      nomeRazaoSocial: clienteObjeto.nomeRazaoSocial,
      situacao: clienteObjeto.situacao,
    });

    setClienteSelecionadoId('');
    setClienteObjeto(null);
    setErroVinculo(null);
  };

  let severidadeSemCliente = SeveridadeAlertaEnum.INFO;
  let textoSemCliente = 'Nenhum cliente vinculado. Selecione um cliente acima para vincular ao veículo.';
  if (obrigatorio && !visualizando) {
    severidadeSemCliente = SeveridadeAlertaEnum.ERROR;
    textoSemCliente = 'É obrigatório vincular pelo menos um cliente ao veículo.';
  }

  let conteudoLista: React.ReactNode = (
    <Alerta severity={severidadeSemCliente}>
      {textoSemCliente}
    </Alerta>
  );

  if (clientes.length > 0) {
    conteudoLista = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {clientes.map((cli) => {
          let corTipo: 'primary' | 'secondary' = 'secondary';
          if (cli.tipoPessoa === TipoPessoaEnum.PJ) {
            corTipo = 'primary';
          }

          let prefixoDoc = 'CPF';
          if (cli.tipoPessoa === TipoPessoaEnum.PJ) {
            prefixoDoc = 'CNPJ';
          }

          const docFormatado = formatarDocumento(cli.documento || '', cli.tipoPessoa);
          let subtitulo = `${prefixoDoc}: Não informado`;
          if (docFormatado) {
            subtitulo = `${prefixoDoc}: ${docFormatado}`;
          }

          let botaoRemover: React.ReactNode = null;
          if (!visualizando) {
            botaoRemover = (
              <BotaoTooltip
                titulo="Remover vínculo do cliente"
                icone={<DeleteOutlineIcon fontSize="small" />}
                size="small"
                color="error"
                disabled={disabled}
                onClick={() => {
                  setErroVinculo(null);
                  onRemoverCliente(cli.id);
                }}
              />
            );
          }

          return (
            <Box
              key={cli.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                p: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                <Chip
                  label={cli.tipoPessoa}
                  size="small"
                  color={corTipo}
                  variant="outlined"
                  sx={{ fontWeight: 700, flexShrink: 0 }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
                    {cli.nomeRazaoSocial}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {subtitulo}
                  </Typography>
                </Box>
              </Box>
              {botaoRemover}
            </Box>
          );
        })}
      </Box>
    );
  }

  return (
    <Card elevation={1}>
      <CardHeader
        avatar={<PeopleIcon color="primary" />}
        title={`Clientes Vinculados (${clientes.length})`}
        slotProps={{ title: { variant: 'h6', fontWeight: 600, fontSize: '1.05rem' } }}
        sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
          borderBottom: 1,
          borderColor: 'divider',
          py: 1.5,
        }}
      />
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Render podeExibir={!visualizando}>
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 1.5,
                alignItems: { xs: 'stretch', sm: 'flex-start' },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <CampoCliente
                  size="small"
                  valor={clienteSelecionadoId}
                  clienteSelecionadoInicial={clienteObjeto}
                  clientesDesabilitadosIds={idsVinculados}
                  disabled={disabled}
                  onChange={(val) => {
                    setErroVinculo(null);
                    setClienteSelecionadoId(val);
                  }}
                  onSelecionarCliente={(cli) => {
                    setClienteObjeto(cli);
                  }}
                />
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                disabled={disabled || !clienteObjeto}
                onClick={handleVincular}
                sx={{ height: 40, flexShrink: 0 }}
              >
                Vincular
              </Button>
            </Box>

            <Render podeExibir={erroVinculo}>
              <Box sx={{ mt: 1.5 }}>
                <Alerta severity={SeveridadeAlertaEnum.WARNING} onClose={() => setErroVinculo(null)}>
                  {erroVinculo}
                </Alerta>
              </Box>
            </Render>
          </Box>
        </Render>

        {conteudoLista}
      </CardContent>
    </Card>
  );
};

export default CardClientesVinculados;
