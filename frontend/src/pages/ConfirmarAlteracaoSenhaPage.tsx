import React from 'react';
import { ConfirmacaoTokenPage } from '../components/sistema/ConfirmacaoTokenPage';
import { confirmarAlteracaoSenhaPorToken } from '../services/sistemaService';

export const ConfirmarAlteracaoSenhaPage: React.FC = () => {
  return (
    <ConfirmacaoTokenPage
      mensagemCarregando="Validando confirmação de alteração de senha..."
      tituloSucesso="Alteração de Senha Confirmada!"
      mensagemErroPadrao="Não foi possível confirmar a alteração de senha."
      onConfirmarToken={confirmarAlteracaoSenhaPorToken}
      gerarMensagemSucesso={(resultado) => (
        <>
          Olá, <strong>{resultado.nome}</strong>! A alteração da senha para o acesso ({resultado.email}) foi confirmada e já está ativa para login.
        </>
      )}
    />
  );
};

export default ConfirmarAlteracaoSenhaPage;
