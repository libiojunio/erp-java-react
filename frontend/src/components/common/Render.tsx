import React from 'react';

export interface RenderProps {
  podeExibir?: unknown;
  children: React.ReactNode | (() => React.ReactNode);
}

export const Render: React.FC<RenderProps> = ({ podeExibir, children }) => {
  if (!podeExibir) {
    return null;
  }

  if (typeof children === 'function') {
    return <>{children()}</>;
  }

  return <>{children}</>;
};

export default Render;
