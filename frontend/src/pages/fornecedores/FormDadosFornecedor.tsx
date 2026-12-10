import React, { useRef } from 'react';
import {
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import { Render } from '../../components/common/Render';
import {
  CampoTexto,
  CampoTelefone,
  CampoTextoMultilinha,
} from '../../components/form';
import { FornecedorForm } from '../../types/fornecedor';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import {
  LABEL_CNPJ,
  LABEL_CPF,
  LABEL_EMAIL,
  LABEL_NOME_FANTASIA,
} from '../../constants/textos';
import { formatarCpf, formatarCnpj } from '../../utils/documentos';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';

export interface FormDadosFornecedorProps {
  formData: FornecedorForm;
  onChange: React.Dispatch<React.SetStateAction<FornecedorForm>>;
  visualizando: boolean;
  disabled?: boolean;
  documentoInvalido?: boolean;
}

export const FormDadosFornecedor: React.FC<FormDadosFornecedorProps> = ({
  formData,
  onChange,
  visualizando,
  disabled = false,
  documentoInvalido = false,
}) => {
  const nomeInputRef = useRef<HTMLInputElement | null>(null);

  const isPessoaFisica = formData.tipoPessoa === TipoPessoaEnum.PF;
  const isPessoaJuridica = formData.tipoPessoa === TipoPessoaEnum.PJ;

  const labelDocumento = isPessoaFisica ? LABEL_CPF : LABEL_CNPJ;
  const labelNomeRazaoSocial = isPessoaFisica ? 'Nome Completo' : 'Razão Social';
  const formatadorDocumento = isPessoaFisica ? formatarCpf : formatarCnpj;
  const limiteDocumento = isPessoaFisica ? LIMITES_CAMPOS.CPF : LIMITES_CAMPOS.CNPJ;
  const descricaoTipoPessoa = isPessoaFisica ? 'Pessoa Física (PF)' : 'Pessoa Jurídica (PJ)';
  const helperDocumento = documentoInvalido
    ? `${labelDocumento} inválido`
    : 'Apenas números ou formato padrão (opcional)';

  return (
    <Grid container spacing={2}>
      <Grid
        size={{ xs: 12 }}
        sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 1 }}
      >
        {visualizando ? (
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Tipo de Pessoa: {descricaoTipoPessoa}
          </Typography>
        ) : (
          <>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Tipo de Pessoa:
            </Typography>
            <ToggleButtonGroup
              value={formData.tipoPessoa}
              exclusive
              size="small"
              disabled={disabled}
              onChange={(_, val) => {
                if (val) {
                  onChange((prev) => ({
                    ...prev,
                    tipoPessoa: val,
                    documento: '',
                  }));
                  requestAnimationFrame(() => {
                    nomeInputRef.current?.focus();
                  });
                }
              }}
            >
              <ToggleButton value={TipoPessoaEnum.PF}>
                <PersonIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Física (PF)
              </ToggleButton>
              <ToggleButton value={TipoPessoaEnum.PJ}>
                <BusinessIcon sx={{ mr: 0.5, fontSize: 18 }} /> Pessoa Jurídica (PJ)
              </ToggleButton>
            </ToggleButtonGroup>
          </>
        )}
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoTexto
          visualizando={visualizando}
          autoFocus={!visualizando}
          required
          label={labelNomeRazaoSocial}
          valor={formData.nomeRazaoSocial}
          maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
          disabled={disabled}
          slotProps={{
            htmlInput: {
              ref: nomeInputRef,
            },
          }}
          onChange={(val) => onChange((prev) => ({ ...prev, nomeRazaoSocial: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={visualizando}
          label={labelDocumento}
          valor={formData.documento}
          formatador={formatadorDocumento}
          maxLength={limiteDocumento}
          error={documentoInvalido}
          disabled={disabled}
          helperText={helperDocumento}
          onChange={(val) => onChange((prev) => ({ ...prev, documento: val }))}
        />
      </Grid>

      <Render podeExibir={isPessoaJuridica}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoTexto
            visualizando={visualizando}
            label={LABEL_NOME_FANTASIA}
            valor={formData.nomeFantasia}
            maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
            disabled={disabled}
            onChange={(val) => onChange((prev) => ({ ...prev, nomeFantasia: val }))}
          />
        </Grid>
      </Render>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={visualizando}
          type="email"
          label={LABEL_EMAIL}
          valor={formData.email}
          formatador={mascaraEmail}
          maxLength={LIMITES_CAMPOS.EMAIL}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, email: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTelefone
          visualizando={visualizando}
          label="Telefone"
          valor={formData.telefone}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, telefone: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoTextoMultilinha
          visualizando={visualizando}
          label="Observações"
          valor={formData.observacoes}
          maxLength={500}
          rows={3}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, observacoes: val }))}
        />
      </Grid>
    </Grid>
  );
};

export default FormDadosFornecedor;
