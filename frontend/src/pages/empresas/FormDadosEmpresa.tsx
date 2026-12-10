import React from 'react';
import Grid from '@mui/material/Grid2';
import {
  CampoTexto,
  CampoAnexo,
  CamposEndereco,
} from '../../components/form';
import { EmpresaForm } from '../../types/empresa';
import { LABEL_CNPJ, LABEL_NOME_FANTASIA } from '../../constants/textos';
import { formatarCnpj } from '../../utils/documentos';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export interface FormDadosEmpresaProps {
  formData: EmpresaForm;
  onChange: React.Dispatch<React.SetStateAction<EmpresaForm>>;
  visualizando: boolean;
  disabled?: boolean;
  cnpjInvalido?: boolean;
  helperCnpj?: string;
}

export const FormDadosEmpresa: React.FC<FormDadosEmpresaProps> = ({
  formData,
  onChange,
  visualizando,
  disabled = false,
  cnpjInvalido = false,
  helperCnpj,
}) => {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={visualizando}
          label={LABEL_CNPJ}
          placeholder="00.000.000/0000-00"
          valor={formData.cnpj}
          formatador={formatarCnpj}
          maxLength={LIMITES_CAMPOS.CNPJ}
          error={cnpjInvalido}
          helperText={helperCnpj}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, cnpj: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <CampoTexto
          visualizando={visualizando}
          label="Inscrição Estadual"
          valor={formData.inscricaoEstadual}
          maxLength={LIMITES_CAMPOS.INSCRICAO_ESTADUAL}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, inscricaoEstadual: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoTexto
          visualizando={visualizando}
          required
          label="Razão Social"
          valor={formData.razaoSocial}
          maxLength={LIMITES_CAMPOS.RAZAO_SOCIAL}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, razaoSocial: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoTexto
          visualizando={visualizando}
          label={LABEL_NOME_FANTASIA}
          valor={formData.nomeFantasia}
          maxLength={LIMITES_CAMPOS.NOME_FANTASIA}
          disabled={disabled}
          onChange={(val) => onChange((prev) => ({ ...prev, nomeFantasia: val }))}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CamposEndereco
          visualizando={visualizando}
          endereco={formData}
          disabled={disabled}
          onChange={(enderecoAtualizado) => onChange(enderecoAtualizado)}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <CampoAnexo
          visualizando={visualizando}
          labelVisualizacao="Documento / Anexo da Empresa"
          labelUpload="Documento / Anexo da Empresa"
          arquivoId={formData.arquivoId}
          arquivo={formData.arquivo}
          disabled={disabled}
          onArquivoAlterado={(arq) => {
            if (arq) {
              onChange((prev) => ({ ...prev, arquivoId: arq.id, arquivo: arq }));
            } else {
              onChange((prev) => ({ ...prev, arquivoId: null, arquivo: null }));
            }
          }}
        />
      </Grid>
    </Grid>
  );
};

export default FormDadosEmpresa;
