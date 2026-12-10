import React, { useRef } from 'react';
import {
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import { CampoVisualizacao } from '../../components/common/CampoVisualizacao';
import { Render } from '../../components/common/Render';
import {
  CampoAnexo,
  CampoData,
  CampoTelefone,
  CampoTexto,
} from '../../components/form';
import {
  LABEL_CNPJ,
  LABEL_CPF,
  LABEL_NOME_FANTASIA,
} from '../../constants/textos';
import { TipoPessoaEnum } from '../../enums/TipoPessoaEnum';
import { ClienteForm } from '../../types/cliente';
import { formatarCnpj, formatarCpf } from '../../utils/documentos';
import { LIMITES_CAMPOS, mascaraEmail } from '../../utils/mascaras';

export interface FormDadosClienteProps {
  formData: ClienteForm;
  isVisualizacao: boolean;
  salvando: boolean;
  documentoInvalido: boolean;
  onChange: (updater: (prev: ClienteForm) => ClienteForm) => void;
  onDataNascimentoErroChange: (temErro: boolean) => void;
}

export const FormDadosCliente: React.FC<FormDadosClienteProps> = ({
  formData,
  isVisualizacao,
  salvando,
  documentoInvalido,
  onChange,
  onDataNascimentoErroChange,
}) => {
  const nomeInputRef = useRef<HTMLInputElement | null>(null);

  const isPessoaFisica = formData.tipoPessoa === TipoPessoaEnum.PF;
  const isPessoaJuridica = formData.tipoPessoa === TipoPessoaEnum.PJ;

  const descricaoTipoPessoa = isPessoaFisica ? 'Pessoa Física (PF)' : 'Pessoa Jurídica (PJ)';
  const labelDocumento = isPessoaFisica ? LABEL_CPF : LABEL_CNPJ;
  const labelNomeRazaoSocial = isPessoaFisica ? 'Nome Completo' : 'Razão Social';
  const formatadorDocumento = isPessoaFisica ? formatarCpf : formatarCnpj;
  const limiteDocumento = isPessoaFisica ? LIMITES_CAMPOS.CPF : LIMITES_CAMPOS.CNPJ;
  const helperDocumento = documentoInvalido
    ? `${labelDocumento} inválido`
    : 'Apenas números ou formato padrão';

  return (
    <Grid container spacing={2}>
      <Grid
        size={{ xs: 12 }}
        sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 1 }}
      >
        {isVisualizacao ? (
          <CampoVisualizacao label="Tipo de Pessoa" valor={descricaoTipoPessoa} />
        ) : (
          <>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Tipo de Pessoa:
            </Typography>
            <ToggleButtonGroup
              value={formData.tipoPessoa}
              exclusive
              size="small"
              disabled={salvando}
              onChange={(_, val) => {
                if (val) {
                  onDataNascimentoErroChange(false);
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
          visualizando={isVisualizacao}
          autoFocus={!isVisualizacao}
          required
          label={labelNomeRazaoSocial}
          valor={formData.nomeRazaoSocial}
          maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
          disabled={salvando}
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
          visualizando={isVisualizacao}
          label={labelDocumento}
          valor={formData.documento}
          formatador={formatadorDocumento}
          maxLength={limiteDocumento}
          error={documentoInvalido}
          disabled={salvando}
          helperText={helperDocumento}
          onChange={(val) => onChange((prev) => ({ ...prev, documento: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        {isPessoaFisica ? (
          <CampoData
            visualizando={isVisualizacao}
            label="Data de Nascimento"
            valor={formData.dataNascimento}
            disabled={salvando}
            onErroChange={onDataNascimentoErroChange}
            onChange={(val) => onChange((prev) => ({ ...prev, dataNascimento: val }))}
          />
        ) : (
          <CampoTexto
            visualizando={isVisualizacao}
            label="Inscrição Estadual (IE)"
            valor={formData.inscricaoEstadual}
            maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
            disabled={salvando}
            onChange={(val) => onChange((prev) => ({ ...prev, inscricaoEstadual: val }))}
          />
        )}
      </Grid>

      <Render podeExibir={isPessoaJuridica}>
        <Grid size={{ xs: 12 }}>
          <CampoTexto
            visualizando={isVisualizacao}
            label={LABEL_NOME_FANTASIA}
            valor={formData.nomeFantasia}
            maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
            disabled={salvando}
            onChange={(val) => onChange((prev) => ({ ...prev, nomeFantasia: val }))}
          />
        </Grid>
      </Render>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={isVisualizacao}
          type="email"
          label="E-mail Principal"
          valor={formData.email}
          formatador={mascaraEmail}
          maxLength={LIMITES_CAMPOS.EMAIL}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, email: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTelefone
          visualizando={isVisualizacao}
          valor={formData.telefone}
          disabled={salvando}
          onChange={(val) => onChange((prev) => ({ ...prev, telefone: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoAnexo
          visualizando={isVisualizacao}
          labelVisualizacao="Documento / Anexo do Cliente"
          labelUpload="Documento / Anexo do Cliente"
          arquivoId={formData.arquivoId}
          arquivo={formData.arquivo}
          disabled={salvando}
          onArquivoAlterado={(arq) => {
            onChange((prev) => ({
              ...prev,
              arquivoId: arq ? arq.id : null,
              arquivo: arq || null,
            }));
          }}
        />
      </Grid>
    </Grid>
  );
};

export default FormDadosCliente;
