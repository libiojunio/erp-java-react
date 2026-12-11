import React, { useEffect, useRef, useState } from 'react';
import { Box, SxProps, Theme } from '@mui/material';

export interface BlocoRevelarScrollProps {
  children: React.ReactNode;
  atrasoMs?: number;
  sx?: SxProps<Theme>;
}

export const BlocoRevelarScroll: React.FC<BlocoRevelarScrollProps> = ({
  children,
  atrasoMs = 0,
  sx,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisivel(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisivel(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(elemento);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visivel ? 1 : 0,
        transform: visivel ? 'translateY(0)' : 'translateY(26px)',
        transition: `opacity 650ms cubic-bezier(0.22, 1, 0.36, 1) ${atrasoMs}ms, transform 650ms cubic-bezier(0.22, 1, 0.36, 1) ${atrasoMs}ms`,
        willChange: 'opacity, transform',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default BlocoRevelarScroll;
