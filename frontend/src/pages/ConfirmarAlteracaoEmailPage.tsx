import React from 'react';
import { ConfirmacaoTokenPage } from '../components/sistema/ConfirmacaoTokenPage';
import { confirmarAlteracaoEmailPorToken } from '../services/sistemaService';

export const ConfirmarAlteracaoEmailPage: React.FC = () => {
  return (
    <ConfirmacaoTokenPage
      mensagemCarregando="Validando confirmação de alteração de e-mail..."
      tituloSucesso="Alteração de E-mail Confirmada!"
      mensagemErroPadrao="Não foi possível confirmar a alteração de e-mail."
      onConfirmarToken={confirmarAlteracaoEmailPorToken}
      gerarMensagemSucesso={(resultado) => (
        <>
          Olá, <strong>{resultado.nome}</strong>! Seu novo endereço de e-mail (<strong>{resultado.email}</strong>) foi confirmado com sucesso e já está ativo para login.
        </>
      )}
    />
  );
};

export default ConfirmarAlteracaoEmailPage;
