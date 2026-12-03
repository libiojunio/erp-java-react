import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { CampoVisualizacao } from '../common/CampoVisualizacao';
import {
  FileUploadDropzone,
  ArquivoInfo,
  baixarArquivoAnexo,
  visualizarArquivoAnexo,
} from '../common/FileUploadDropzone';
import {
  LABEL_BAIXAR_ARQUIVO,
  LABEL_VISUALIZAR_ARQUIVO,
  MENSAGEM_SEM_ANEXO,
} from '../../constants/textos';

export interface CampoAnexoProps {
  visualizando?: boolean;
  labelVisualizacao: string;
  labelUpload: string;
  arquivoId?: number | null;
  arquivo?: ArquivoInfo | null;
  onArquivoAlterado: (arquivo: ArquivoInfo | null) => void;
  disabled?: boolean;
  tamanhoMaximoMb?: number;
  extensoesPermitidas?: readonly string[];
}

export const CampoAnexo: React.FC<CampoAnexoProps> = ({
  visualizando = false,
  labelVisualizacao,
  labelUpload,
  arquivoId,
  arquivo,
  onArquivoAlterado,
  disabled = false,
  tamanhoMaximoMb,
  extensoesPermitidas,
}) => {
  if (visualizando) {
    let preview: React.ReactNode = (
      <Typography variant="body2" color="text.secondary">
        {MENSAGEM_SEM_ANEXO}
      </Typography>
    );

    if (arquivo) {
      preview = (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
            {arquivo.nome} ({arquivo.extensao.toUpperCase()})
          </Typography>
          <Button
            size="small"
            variant="text"
            startIcon={<DownloadIcon fontSize="small" />}
            onClick={() => baixarArquivoAnexo(arquivo.id, arquivo.nome)}
          >
            {LABEL_BAIXAR_ARQUIVO}
          </Button>
          <Button
            size="small"
            variant="text"
            startIcon={<OpenInNewIcon fontSize="small" />}
            onClick={() => visualizarArquivoAnexo(arquivo.id)}
          >
            {LABEL_VISUALIZAR_ARQUIVO}
          </Button>
        </Box>
      );
    }

    return (
      <CampoVisualizacao label={labelVisualizacao}>
        {preview}
      </CampoVisualizacao>
    );
  }

  return (
    <FileUploadDropzone
      label={labelUpload}
      arquivoId={arquivoId}
      arquivoInicial={arquivo}
      onArquivoAlterado={onArquivoAlterado}
      disabled={disabled}
      tamanhoMaximoMb={tamanhoMaximoMb}
      extensoesPermitidas={extensoesPermitidas}
    />
  );
};

export default CampoAnexo;
