import React from 'react';
import { Box } from '@mui/material';
import { DrawerLateral } from './DrawerLateral';
import { CardRetratil } from './CardRetratil';
import { CampoVisualizacao } from './CampoVisualizacao';
import { ClienteVinculadoVeiculo } from '../../types/veiculo';
import { TIPO_PESSOA_ENUM_DADOS, TipoPessoaEnum } from '../../enums/TipoPessoaEnum';

export interface DrawerClientesProps {
  open: boolean;
  onClose: () => void;
  titulo?: string;
  subtitulo?: string;
  clientes: ClienteVinculadoVeiculo[];
}

function obterDescricaoTipoPessoa(tipoPessoa?: string | null): string {
  if (!tipoPessoa) {
    return '-';
  }
  const definicao = TIPO_PESSOA_ENUM_DADOS[tipoPessoa as TipoPessoaEnum];
  if (definicao) {
    return `${definicao.descricao} (${definicao.codigo})`;
  }
  return tipoPessoa;
}

/**
 * Drawer lateral à direita especializado para exibir os clientes vinculados,
 * apresentando um card retrátil (minimizável) por cliente com seu nome no título
 * e PF/PJ exibido internamente pelo CampoVisualizacao.
 */
export const DrawerClientes: React.FC<DrawerClientesProps> = ({
  open,
  onClose,
  titulo = 'Clientes Vinculados',
  subtitulo,
  clientes,
}) => {
  return (
    <DrawerLateral
      open={open}
      onClose={onClose}
      titulo={titulo}
      subtitulo={subtitulo}
      anchor="right"
    >
      <Box>
        {clientes.map((cliente) => (
          <CardRetratil
            key={cliente.id}
            titulo={cliente.nomeRazaoSocial}
            abertoInicial
            sx={{ mb: 1.5, p: { xs: 1.5, sm: 2 } }}
          >
            <CampoVisualizacao
              label="Tipo de Pessoa"
              valor={obterDescricaoTipoPessoa(cliente.tipoPessoa)}
            />
          </CardRetratil>
        ))}
      </Box>
    </DrawerLateral>
  );
};

export default DrawerClientes;
