import React from 'react';
import {
  Box,
  Checkbox,
  Chip,
  FormControlLabel,
  Paper,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { Render } from '../../components/common/Render';
import { CampoTexto } from '../../components/form';
import { UsuarioFormState } from '../../types/sistema';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';
import { REQUISITOS_SENHA_FORTE } from '../../utils/validacoes';

export interface FormDadosUsuarioProps {
  formData: UsuarioFormState;
  isNovo: boolean;
  isEdicao: boolean;
  isVisualizacao: boolean;
  emailConfirmado: boolean;
  alteracaoEmailPendente: boolean;
  emailPendente: string;
  erroSenhaForte: string | null;
  senhasDivergem: boolean;
  onChange: (updater: (prev: UsuarioFormState) => UsuarioFormState) => void;
}

export const FormDadosUsuario: React.FC<FormDadosUsuarioProps> = ({
  formData,
  isNovo,
  isEdicao,
  isVisualizacao,
  emailConfirmado,
  alteracaoEmailPendente,
  emailPendente,
  erroSenhaForte,
  senhasDivergem,
  onChange,
}) => {
  const helperSenha = erroSenhaForte || REQUISITOS_SENHA_FORTE;
  const helperConfirmarSenha = senhasDivergem
    ? 'A confirmação não confere com a senha informada.'
    : undefined;

  return (
    <Paper elevation={1} sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Dados do Usuário
        </Typography>
        <Render podeExibir={!isNovo}>
          <Chip
            size="small"
            label={emailConfirmado ? 'E-mail Confirmado' : 'Confirmação de E-mail Pendente'}
            color={emailConfirmado ? 'success' : 'warning'}
            sx={{ fontWeight: 600 }}
          />
        </Render>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoTexto
            required
            visualizando={isVisualizacao}
            label="Nome Completo"
            valor={formData.nome}
            maxLength={LIMITES_CAMPOS.NOME_USUARIO}
            onChange={(val) => onChange((prev) => ({ ...prev, nome: val }))}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoTexto
            required
            visualizando={isVisualizacao}
            disabled={isEdicao}
            label={
              !isNovo && alteracaoEmailPendente
                ? 'E-mail de Acesso (Aguardando Confirmação)'
                : 'E-mail de Acesso'
            }
            valor={!isNovo && alteracaoEmailPendente && emailPendente ? emailPendente : formData.email}
            formatador={mascaraEmail}
            maxLength={LIMITES_CAMPOS.EMAIL}
            helperText={
              isEdicao
                ? !isNovo && alteracaoEmailPendente
                  ? 'Troca pendente. O e-mail antigo permanecerá ativo até a confirmação.'
                  : 'Para trocar o e-mail, utilize o botão Alterar E-mail.'
                : undefined
            }
            onChange={(val) => onChange((prev) => ({ ...prev, email: val }))}
          />
        </Grid>

        <Render podeExibir={!isNovo && alteracaoEmailPendente}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              visualizando={isVisualizacao}
              disabled={isEdicao}
              label="E-mail Antigo"
              valor={formData.email}
              helperText={
                isEdicao
                  ? 'Aguardando confirmação enviada para este endereço. Será removido após confirmar.'
                  : undefined
              }
            />
          </Grid>
        </Render>

        <Render podeExibir={isNovo}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              required
              type="password"
              label="Senha Inicial"
              valor={formData.senha}
              maxLength={100}
              error={Boolean(erroSenhaForte)}
              helperText={helperSenha}
              helperTextErro={Boolean(erroSenhaForte)}
              onChange={(val) => onChange((prev) => ({ ...prev, senha: val }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CampoTexto
              required
              type="password"
              label="Confirmar Senha"
              valor={formData.confirmarSenha}
              maxLength={100}
              error={senhasDivergem}
              helperText={helperConfirmarSenha}
              helperTextErro={senhasDivergem}
              onChange={(val) => onChange((prev) => ({ ...prev, confirmarSenha: val }))}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.enviarEmailConfirmacao}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, enviarEmailConfirmacao: e.target.checked }))
                  }
                />
              }
              label="Enviar e-mail de confirmação de cadastro ao usuário (recomendado)"
            />
          </Grid>
        </Render>
      </Grid>
    </Paper>
  );
};

export default FormDadosUsuario;
