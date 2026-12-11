import React from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogContent,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import InstagramIcon from '@mui/icons-material/Instagram';
import { CORES_SITE, DADOS_CONTATO_DELTA } from './siteData';

export interface DadosLightboxImagem {
  imagem: string;
  titulo: string;
  descricao: string;
  fundoCarta?: string;
  filtroCss?: string;
}

export interface LightboxImagemSiteProps {
  dados: DadosLightboxImagem | null;
  onFechar: () => void;
}

export const LightboxImagemSite: React.FC<LightboxImagemSiteProps> = ({ dados, onFechar }) => {
  return (
    <Dialog
      open={Boolean(dados)}
      onClose={onFechar}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          overflow: 'hidden',
          bgcolor: CORES_SITE.AZUL_DELTA_ESCURO,
          color: '#ffffff',
          border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
        },
      }}
    >
      {dados && (
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <IconButton
            aria-label="Fechar visualização"
            onClick={onFechar}
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              zIndex: 2,
              bgcolor: 'rgba(20, 23, 56, 0.82)',
              color: '#ffffff',
              border: `1px solid ${CORES_SITE.BORDA_BRANCA_SUAVE}`,
              '&:hover': { bgcolor: 'rgba(20, 23, 56, 0.96)' },
            }}
          >
            <CloseIcon />
          </IconButton>

          <Box
            sx={{
              bgcolor: dados.fundoCarta || '#0F1328',
              display: 'flex',
              justifyContent: 'center',
              maxHeight: '72vh',
            }}
          >
            <Box
              component="img"
              src={dados.imagem}
              alt={dados.titulo}
              sx={{
                width: '100%',
                maxHeight: '72vh',
                objectFit: 'contain',
                filter: dados.filtroCss || 'none',
              }}
            />
          </Box>

          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#ffffff', mb: 0.75 }}>
              {dados.titulo}
            </Typography>
            <Typography variant="body2" sx={{ color: CORES_SITE.TEXTO_CLARO_SUAVE, mb: 2.5 }}>
              {dados.descricao}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<WhatsAppIcon />}
                sx={{
                  bgcolor: CORES_SITE.VERDE_WHATSAPP,
                  color: '#072411',
                  fontWeight: 800,
                  '&:hover': { bgcolor: '#1ebe5b' },
                }}
              >
                Orçamento no WhatsApp
              </Button>
              <Button
                component="a"
                href={DADOS_CONTATO_DELTA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                startIcon={<InstagramIcon />}
                sx={{
                  borderColor: CORES_SITE.BORDA_BRANCA_FORTE,
                  color: '#ffffff',
                  fontWeight: 700,
                  '&:hover': {
                    borderColor: '#ffffff',
                    bgcolor: 'rgba(255,255,255,0.12)',
                  },
                }}
              >
                Ver no Instagram
              </Button>
            </Box>
          </Box>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default LightboxImagemSite;
