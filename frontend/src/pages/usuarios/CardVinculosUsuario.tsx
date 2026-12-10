import React from 'react';
import { Paper, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { CampoVisualizacao } from '../../components/common/CampoVisualizacao';
import { CampoSelect, CampoSelectMultiplo, OpcaoCampoSelect } from '../../components/form';
import { UsuarioFormState } from '../../types/sistema';

export interface CardVinculosUsuarioProps {
  formData: UsuarioFormState;
  isVisualizacao: boolean;
  opcoesPerfis: OpcaoCampoSelect[];
  opcoesTodasEmpresas: OpcaoCampoSelect[];
  opcoesEmpresasSelecionadas: OpcaoCampoSelect[];
  onChange: (updater: (prev: UsuarioFormState) => UsuarioFormState) => void;
}

export const CardVinculosUsuario: React.FC<CardVinculosUsuarioProps> = ({
  formData,
  isVisualizacao,
  opcoesPerfis,
  opcoesTodasEmpresas,
  opcoesEmpresasSelecionadas,
  onChange,
}) => {
  return (
    <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: 'primary.main' }}>
        Perfis de Acesso e Empresas Vinculadas
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoSelectMultiplo
            required
            visualizando={isVisualizacao}
            label="Perfis de Acesso"
            valor={formData.perfisIds}
            opcoes={opcoesPerfis}
            rotaPesquisa="/sistema/perfis"
            textoLinkPesquisa="Abrir tela de perfis"
            tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de perfis"
            onChange={(vals) => onChange((prev) => ({ ...prev, perfisIds: vals }))}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoSelectMultiplo
            required
            visualizando={isVisualizacao}
            label="Empresas Vinculadas"
            valor={formData.empresasIds}
            opcoes={opcoesTodasEmpresas}
            rotaPesquisa="/empresas"
            textoLinkPesquisa="Abrir tela de empresas"
            tooltipLinkPesquisa="Abrir tela de cadastro e pesquisa de empresas"
            onChange={(vals) => {
              onChange((prev) => {
                let empresaPadraoAtual = prev.empresaPadraoId;
                if (!vals.includes(empresaPadraoAtual)) {
                  empresaPadraoAtual = vals.length > 0 ? vals[0] : '';
                }
                return {
                  ...prev,
                  empresasIds: vals,
                  empresaPadraoId: empresaPadraoAtual,
                };
              });
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          {isVisualizacao ? (
            <CampoVisualizacao
              label="Empresa Padrão"
              valor={
                opcoesEmpresasSelecionadas.find(
                  (opt) => String(opt.valor) === formData.empresaPadraoId,
                )?.descricao || '-'
              }
            />
          ) : (
            <CampoSelect
              label="Empresa Padrão"
              valor={formData.empresaPadraoId}
              opcoes={opcoesEmpresasSelecionadas}
              disabled={opcoesEmpresasSelecionadas.length === 0}
              helperText={
                opcoesEmpresasSelecionadas.length === 0
                  ? 'Selecione ao menos uma empresa vinculada acima.'
                  : undefined
              }
              helperTextErro={opcoesEmpresasSelecionadas.length === 0}
              onChange={(val) => onChange((prev) => ({ ...prev, empresaPadraoId: val }))}
            />
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};

export default CardVinculosUsuario;
