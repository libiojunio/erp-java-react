import React from 'react';
import { Box, Typography } from '@mui/material';
import { Render } from '../common/Render';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
}) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Render podeExibir={subtitle}>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Render>
      </Box>
      <Render podeExibir={actions}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {actions}
        </Box>
      </Render>
    </Box>
  );
};

export default PageHeader;
