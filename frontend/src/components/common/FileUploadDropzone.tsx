import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Button,
  Chip,
} from '@mui/material';
import { Accept, FileRejection, useDropzone } from 'react-dropzone';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import TableChartIcon from '@mui/icons-material/TableChart';
import FolderZipIcon from '@mui/icons-material/FolderZip';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { api } from '../../services/api';
import { ArquivoInfo } from '../../types/arquivo';
import { BotaoTooltip } from './BotaoTooltip';
import { Render } from './Render';
import { obterMensagemErroApi } from '../../utils/formatadores';
import {
  EXTENSOES_PERIGOSAS,
  EXTENSOES_PERMITIDAS_PADRAO,
  MAPA_MIME_POR_EXTENSAO,
  TAMANHO_MAXIMO_ARQUIVO_BACKEND_MB,
  TAMANHO_MAXIMO_ARQUIVO_PADRAO_MB,
} from '../../constants/arquivos';
import { LABEL_BAIXAR_ARQUIVO, LABEL_VISUALIZAR_ARQUIVO } from '../../constants/textos';

export type { ArquivoInfo };

export function baixarArquivoAnexo(arquivoId: number, nomeArquivo?: string): void {
  const link = document.createElement('a');
  link.href = `/api/arquivos/${arquivoId}/conteudo?download=true`;
  link.download = nomeArquivo || '';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function visualizarArquivoAnexo(arquivoId: number): void {
  window.open(`/api/arquivos/${arquivoId}/conteudo?download=false`, '_blank', 'noopener,noreferrer');
}

interface FileUploadDropzoneProps {
  label?: string;
  arquivoId?: number | null;
  arquivoInicial?: ArquivoInfo | null;
  onArquivoAlterado: (arquivo: ArquivoInfo | null) => void;
  disabled?: boolean;
  tamanhoMaximoMb?: number;
  extensoesPermitidas?: readonly string[];
}

function formatarTamanhoBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) {
    return '0 B';
  }
  const k = 1024;
  const tamanhos = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const valor = (bytes / Math.pow(k, i)).toFixed(1);
  return valor + ' ' + tamanhos[i];
}

function extrairExtensaoArquivo(nomeArquivo?: string): string {
  if (!nomeArquivo) {
    return '';
  }
  const ultimoPonto = nomeArquivo.lastIndexOf('.');
  if (ultimoPonto >= 0 && ultimoPonto < nomeArquivo.length - 1) {
    return nomeArquivo.substring(ultimoPonto + 1).toLowerCase().trim();
  }
  return '';
}

export const FileUploadDropzone: React.FC<FileUploadDropzoneProps> = ({
  label = 'Anexo de Arquivo',
  arquivoId,
  arquivoInicial,
  onArquivoAlterado,
  disabled = false,
  tamanhoMaximoMb = TAMANHO_MAXIMO_ARQUIVO_PADRAO_MB,
  extensoesPermitidas = EXTENSOES_PERMITIDAS_PADRAO,
}) => {
  const [arquivo, setArquivo] = useState<ArquivoInfo | null>(arquivoInicial || null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erroUpload, setErroUpload] = useState<string | null>(null);

  let tamanhoEfetivoMb = TAMANHO_MAXIMO_ARQUIVO_PADRAO_MB;
  if (tamanhoMaximoMb > 0) {
    tamanhoEfetivoMb = Math.min(tamanhoMaximoMb, TAMANHO_MAXIMO_ARQUIVO_BACKEND_MB);
  }
  const tamanhoMaximoBytes = tamanhoEfetivoMb * 1024 * 1024;

  // Filtra extensões recebidas removendo obrigatoriamente qualquer extensão perigosa (ex: exe, bat, sh...)
  const extensoesSeguras = useMemo(() => {
    const listaNormalizada: string[] = [];
    for (const item of extensoesPermitidas) {
      const extLimpa = item.trim().toLowerCase().replace(/^\./, '');
      if (extLimpa && !EXTENSOES_PERIGOSAS.includes(extLimpa) && !listaNormalizada.includes(extLimpa)) {
        listaNormalizada.push(extLimpa);
      }
    }
    return listaNormalizada;
  }, [extensoesPermitidas]);

  const acceptConfig = useMemo<Accept>(() => {
    const mapa: Record<string, string[]> = {};
    for (const ext of extensoesSeguras) {
      const mimesConfig = MAPA_MIME_POR_EXTENSAO[ext] || 'application/octet-stream';
      let listaMimes: string[] = [];
      if (Array.isArray(mimesConfig)) {
        listaMimes = mimesConfig;
      } else {
        listaMimes = [mimesConfig];
      }
      for (const mime of listaMimes) {
        if (!mapa[mime]) {
          mapa[mime] = [];
        }
        if (!mapa[mime].includes(`.${ext}`)) {
          mapa[mime].push(`.${ext}`);
        }
      }
    }
    return mapa;
  }, [extensoesSeguras]);

  const textoExtensoesAceitas = useMemo(() => {
    return extensoesSeguras.map((e) => e.toUpperCase()).join(', ');
  }, [extensoesSeguras]);

  useEffect(() => {
    if (arquivoInicial) {
      setArquivo(arquivoInicial);
      if (arquivoInicial.tipo.startsWith('image/')) {
        setPreviewUrl(`/api/arquivos/${arquivoInicial.id}/conteudo?download=false`);
      } else {
        setPreviewUrl(null);
      }
    } else if (arquivoId) {
      api.get(`/arquivos/${arquivoId}`)
        .then((res) => {
          if (res.data?.dados) {
            const dados: ArquivoInfo = res.data.dados;
            setArquivo(dados);
            if (dados.tipo && dados.tipo.startsWith('image/')) {
              setPreviewUrl(`/api/arquivos/${dados.id}/conteudo?download=false`);
            } else {
              setPreviewUrl(null);
            }
          }
        })
        .catch(() => {
          setArquivo(null);
          setPreviewUrl(null);
        });
    } else {
      setArquivo(null);
      setPreviewUrl(null);
    }
  }, [arquivoId, arquivoInicial]);

  const onDrop = async (acceptedFiles: File[]) => {
    if (!acceptedFiles || acceptedFiles.length === 0) {
      return;
    }

    const file = acceptedFiles[0];
    const extensao = extrairExtensaoArquivo(file.name);

    if (!extensao || EXTENSOES_PERIGOSAS.includes(extensao)) {
      setErroUpload(`Extensão de arquivo não permitida por motivos de segurança (.${extensao || 'desconhecida'}).`);
      return;
    }

    if (!extensoesSeguras.includes(extensao)) {
      setErroUpload(`Extensão .${extensao} não permitida. Permitidas: ${textoExtensoesAceitas}.`);
      return;
    }

    if (file.size > tamanhoMaximoBytes) {
      setErroUpload(`O arquivo excede o tamanho máximo permitido de ${tamanhoEfetivoMb}MB.`);
      return;
    }

    setCarregando(true);
    setErroUpload(null);

    if (file.type.startsWith('image/')) {
      const tempUrl = URL.createObjectURL(file);
      setPreviewUrl(tempUrl);
    } else {
      setPreviewUrl(null);
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/arquivos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const dados: ArquivoInfo = response.data?.dados;
      setArquivo(dados);
      onArquivoAlterado(dados);
    } catch (err: any) {
      setErroUpload(obterMensagemErroApi(err, 'Erro ao enviar o arquivo. Tente novamente.'));
      setArquivo(null);
      setPreviewUrl(null);
      onArquivoAlterado(null);
    } finally {
      setCarregando(false);
    }
  };

  const onDropRejected = (fileRejections: FileRejection[]) => {
    if (!fileRejections || fileRejections.length === 0) {
      return;
    }

    const rejeicao = fileRejections[0];
    const extensao = extrairExtensaoArquivo(rejeicao.file?.name);
    const primeiroErro = rejeicao.errors?.[0];

    if (extensao && EXTENSOES_PERIGOSAS.includes(extensao)) {
      setErroUpload(`Extensão de arquivo não permitida por motivos de segurança (.${extensao}).`);
      return;
    }

    if (primeiroErro?.code === 'file-too-large') {
      setErroUpload(`O arquivo excede o tamanho máximo permitido de ${tamanhoEfetivoMb}MB.`);
      return;
    }

    if (primeiroErro?.code === 'file-invalid-type') {
      setErroUpload(`Tipo de arquivo não permitido. Formatos aceitos: ${textoExtensoesAceitas}.`);
      return;
    }

    setErroUpload('Não foi possível selecionar o arquivo. Verifique o formato e tamanho.');
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    multiple: false,
    maxFiles: 1,
    maxSize: tamanhoMaximoBytes,
    disabled: disabled || carregando,
    accept: acceptConfig,
  });

  const handleRemover = (e: React.MouseEvent) => {
    e.stopPropagation();
    setArquivo(null);
    setPreviewUrl(null);
    setErroUpload(null);
    onArquivoAlterado(null);
  };

  const handleBaixarConteudo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (arquivo?.id) {
      baixarArquivoAnexo(arquivo.id, arquivo.nome);
    }
  };

  const handleVisualizarConteudo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (arquivo?.id) {
      visualizarArquivoAnexo(arquivo.id);
    }
  };

  const renderIconeArquivo = () => {
    let ext = '';
    if (arquivo?.extensao) {
      ext = arquivo.extensao.toLowerCase();
    }
    if (ext === 'pdf') {
      return <PictureAsPdfIcon sx={{ fontSize: 44, color: '#d32f2f' }} />;
    }
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv' || ext === 'ods') {
      return <TableChartIcon sx={{ fontSize: 44, color: '#2e7d32' }} />;
    }
    if (ext === 'zip' || ext === 'rar' || ext === '7z') {
      return <FolderZipIcon sx={{ fontSize: 44, color: '#ed6c02' }} />;
    }
    if (ext === 'txt' || ext === 'doc' || ext === 'docx') {
      return <DescriptionIcon sx={{ fontSize: 44, color: 'primary.main' }} />;
    }
    return <InsertDriveFileIcon sx={{ fontSize: 44, color: 'text.secondary' }} />;
  };

  let conteudoPrincipal: React.ReactNode = null;

  if (arquivo) {
    let previewElemento: React.ReactNode = (
      <Box
        sx={{
          width: 64,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.paper',
          borderRadius: 1.5,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        {renderIconeArquivo()}
      </Box>
    );

    if (previewUrl) {
      previewElemento = (
        <Box
          component="img"
          src={previewUrl}
          alt={arquivo.nome}
          sx={{
            width: { xs: 48, sm: 64 },
            height: { xs: 48, sm: 64 },
            objectFit: 'cover',
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            flexShrink: 0,
          }}
        />
      );
    }

    conteudoPrincipal = (
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.5, sm: 2 },
          display: 'flex',
          alignItems: 'center',
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          gap: { xs: 1.5, sm: 2 },
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50'),
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        {previewElemento}

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
            {arquivo.nome}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Chip
              label={arquivo.extensao.toUpperCase()}
              size="small"
              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
            />
            <Typography variant="caption" color="text.secondary">
              {formatarTamanhoBytes(arquivo.tamanho)}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Render podeExibir={arquivo.id}>
            <>
              <BotaoTooltip
                titulo={LABEL_BAIXAR_ARQUIVO}
                icone={<DownloadIcon fontSize="small" />}
                size="small"
                color="primary"
                onClick={handleBaixarConteudo}
              />
              <BotaoTooltip
                titulo={LABEL_VISUALIZAR_ARQUIVO}
                icone={<OpenInNewIcon fontSize="small" />}
                size="small"
                color="primary"
                onClick={handleVisualizarConteudo}
              />
            </>
          </Render>
          <Render podeExibir={!disabled}>
            <BotaoTooltip
              titulo="Remover anexo"
              icone={<DeleteOutlineIcon fontSize="small" />}
              size="small"
              color="error"
              onClick={handleRemover}
            />
          </Render>
        </Box>
      </Paper>
    );
  } else {
    let corBorda = 'divider';
    let corFundo = 'background.paper';
    let textoDrop = 'Arraste o arquivo ou clique para selecionar';
    if (isDragActive) {
      corBorda = 'primary.main';
      corFundo = 'action.hover';
      textoDrop = 'Solte o arquivo aqui...';
    }

    let cursorDrop = 'pointer';
    let corBordaHover = 'primary.main';
    let corFundoHover = 'action.hover';
    if (disabled) {
      cursorDrop = 'default';
      corBordaHover = 'divider';
      corFundoHover = 'background.paper';
    }

    let mioloDropzone: React.ReactNode = (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CloudUploadIcon sx={{ fontSize: 36, color: 'primary.main', mb: 0.5 }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {textoDrop}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
          Suporta {textoExtensoesAceitas} (máximo {tamanhoEfetivoMb}MB)
        </Typography>
        <Button size="small" variant="outlined" sx={{ mt: 1.5, pointerEvents: 'none' }}>
          Selecionar do Computador
        </Button>
      </Box>
    );

    if (carregando) {
      mioloDropzone = (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
          <CircularProgress size={32} />
          <Typography variant="caption" sx={{ mt: 1, color: 'text.secondary' }}>
            Enviando arquivo para o servidor...
          </Typography>
        </Box>
      );
    }

    conteudoPrincipal = (
      <Box
        {...getRootProps()}
        sx={{
          border: '2px dashed',
          borderColor: corBorda,
          bgcolor: corFundo,
          borderRadius: 2,
          p: { xs: 1.5, sm: 2.5 },
          textAlign: 'center',
          cursor: cursorDrop,
          transition: 'border-color 0.2s, background-color 0.2s',
          '&:hover': {
            borderColor: corBordaHover,
            bgcolor: corFundoHover,
          },
        }}
      >
        <input {...getInputProps()} />
        {mioloDropzone}
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', my: 1 }}>
      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
        {label}
      </Typography>

      {conteudoPrincipal}

      <Render podeExibir={erroUpload}>
        <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
          {erroUpload}
        </Typography>
      </Render>
    </Box>
  );
};
