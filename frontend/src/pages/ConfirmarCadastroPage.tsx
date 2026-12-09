import React from 'react';
import { ConfirmacaoTokenPage } from '../components/sistema/ConfirmacaoTokenPage';
import { confirmarCadastroPorToken } from '../services/sistemaService';

export const ConfirmarCadastroPage: React.FC = () => {
  return (
    <ConfirmacaoTokenPage
      mensagemCarregando="Validando sua confirmação de cadastro..."
      tituloSucesso="Cadastro Confirmado!"
      mensagemErroPadrao="Não foi possível confirmar o cadastro."
      onConfirmarToken={confirmarCadastroPorToken}
      gerarMensagemSucesso={(resultado) => (
        <>
          Olá, <strong>{resultado.nome}</strong>! Seu endereço de e-mail ({resultado.email}) foi confirmado com sucesso e seu acesso ao ERP já está liberado.
        </>
      )}
    />
  );
};

export default ConfirmarCadastroPage;
