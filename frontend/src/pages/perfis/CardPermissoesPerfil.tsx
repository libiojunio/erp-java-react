import React, { useMemo } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { Alerta } from '../../components/common/Alerta';
import { Render } from '../../components/common/Render';
import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { PermissaoCatalogoItem } from '../../types/sistema';

export interface CardPermissoesPerfilProps {
  catalogo: PermissaoCatalogoItem[];
  permissoesSelecionadas: string[];
  isVisualizacao: boolean;
  ehPerfilAdmin: boolean;
  onChange: (novasPermissoes: string[]) => void;
}

interface TelaAgrupada {
  tela: string;
  leitura?: PermissaoCatalogoItem;
  escrita?: PermissaoCatalogoItem;
}

interface ModuloAgrupado {
  modulo: string;
  telas: TelaAgrupada[];
}

export const CardPermissoesPerfil: React.FC<CardPermissoesPerfilProps> = ({
  catalogo,
  permissoesSelecionadas,
  isVisualizacao,
  ehPerfilAdmin,
  onChange,
}) => {
  const modulosAgrupados = useMemo<ModuloAgrupado[]>(() => {
    const mapaModulos = new Map<string, Map<string, TelaAgrupada>>();

    for (const item of catalogo) {
      if (!mapaModulos.has(item.modulo)) {
        mapaModulos.set(item.modulo, new Map());
      }
      const mapaTelas = mapaModulos.get(item.modulo)!;
      if (!mapaTelas.has(item.tela)) {
        mapaTelas.set(item.tela, { tela: item.tela });
      }
      const grupoTela = mapaTelas.get(item.tela)!;
      if (item.tipo === 'LEITURA') {
        grupoTela.leitura = item;
      } else {
        grupoTela.escrita = item;
      }
    }

    return Array.from(mapaModulos.entries()).map(([modulo, mapaTelas]) => ({
      modulo,
      telas: Array.from(mapaTelas.values()),
    }));
  }, [catalogo]);

  const conjuntoSelecionado = useMemo(() => new Set(permissoesSelecionadas), [permissoesSelecionadas]);
  const somenteLeituraUi = isVisualizacao || ehPerfilAdmin;

  const alternarPermissao = (item: PermissaoCatalogoItem, marcado: boolean, telaGrupo: TelaAgrupada) => {
    if (somenteLeituraUi) {
      return;
    }

    const proximo = new Set(conjuntoSelecionado);
    if (item.tipo === 'ESCRITA') {
      if (marcado) {
        proximo.add(item.codigo);
        if (item.permissaoLeituraRelacionada) {
          proximo.add(item.permissaoLeituraRelacionada);
        }
      } else {
        proximo.delete(item.codigo);
      }
    } else if (marcado) {
      proximo.add(item.codigo);
    } else {
      proximo.delete(item.codigo);
      if (telaGrupo.escrita) {
        proximo.delete(telaGrupo.escrita.codigo);
      }
    }

    onChange(Array.from(proximo).sort());
  };

  const selecionarTodas = (tipoAlvo: 'TODOS' | 'LEITURA' | 'LIMPAR') => {
    if (somenteLeituraUi) {
      return;
    }
    if (tipoAlvo === 'LIMPAR') {
      onChange([]);
      return;
    }
    if (tipoAlvo === 'LEITURA') {
      onChange(
        catalogo
          .filter((item) => item.tipo === 'LEITURA')
          .map((item) => item.codigo)
          .sort(),
      );
      return;
    }
    onChange(catalogo.map((item) => item.codigo).sort());
  };

  return (
    <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 }, mt: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Permissões por Tela
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Permissões de leitura liberam o menu, pesquisa e visualização. Permissões de escrita incluem a leitura e liberam os comandos de alteração.
          </Typography>
        </Box>

        <Render podeExibir={!somenteLeituraUi && catalogo.length > 0}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button size="small" variant="outlined" onClick={() => selecionarTodas('LEITURA')}>
              Somente Leitura em Todas
            </Button>
            <Button size="small" variant="outlined" onClick={() => selecionarTodas('TODOS')}>
              Marcar Todas
            </Button>
            <Button size="small" variant="outlined" color="inherit" onClick={() => selecionarTodas('LIMPAR')}>
              Limpar
            </Button>
          </Stack>
        </Render>
      </Box>

      <Render podeExibir={ehPerfilAdmin}>
        <Alerta severity={SeveridadeAlertaEnum.INFO} sx={{ mb: 2 }}>
          O perfil administrativo padrão (<strong>ROLE_ADMIN</strong>) possui automaticamente todas as permissões de leitura e escrita do sistema e não pode ter permissões removidas.
        </Alerta>
      </Render>

      <Grid container spacing={2}>
        {modulosAgrupados.map((grupoModulo) => (
          <Grid key={grupoModulo.modulo} size={{ xs: 12, md: 6 }}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {grupoModulo.modulo}
                </Typography>
                <Chip
                  size="small"
                  label={`${grupoModulo.telas.length} tela(s)`}
                  variant="outlined"
                />
              </Box>

              <Stack spacing={1.25}>
                {grupoModulo.telas.map((telaGrupo) => {
                  const possuiLeitura = Boolean(
                    telaGrupo.leitura && (ehPerfilAdmin || conjuntoSelecionado.has(telaGrupo.leitura.codigo)),
                  );
                  const possuiEscrita = Boolean(
                    telaGrupo.escrita && (ehPerfilAdmin || conjuntoSelecionado.has(telaGrupo.escrita.codigo)),
                  );

                  return (
                    <Box
                      key={telaGrupo.tela}
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: 'action.hover',
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 160 }}>
                        {telaGrupo.tela}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Render podeExibir={Boolean(telaGrupo.leitura)}>
                          <FormControlLabel
                            sx={{ m: 0 }}
                            control={
                              <Checkbox
                                size="small"
                                checked={possuiLeitura}
                                disabled={somenteLeituraUi}
                                onChange={(e) =>
                                  alternarPermissao(telaGrupo.leitura!, e.target.checked, telaGrupo)
                                }
                              />
                            }
                            label={<Typography variant="body2">Leitura</Typography>}
                          />
                        </Render>

                        <Render podeExibir={Boolean(telaGrupo.escrita)}>
                          <FormControlLabel
                            sx={{ m: 0 }}
                            control={
                              <Checkbox
                                size="small"
                                color="secondary"
                                checked={possuiEscrita}
                                disabled={somenteLeituraUi}
                                onChange={(e) =>
                                  alternarPermissao(telaGrupo.escrita!, e.target.checked, telaGrupo)
                                }
                              />
                            }
                            label={<Typography variant="body2">Escrita</Typography>}
                          />
                        </Render>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};
