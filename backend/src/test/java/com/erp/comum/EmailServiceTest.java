package com.erp.comum;

import com.erp.comum.exception.BusinessException;
import com.erp.comum.service.EmailService;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class EmailServiceTest {

  @SuppressWarnings("unchecked")
  private EmailService criarEmailService(JavaMailSender sender) {
    ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
    when(provider.getIfAvailable()).thenReturn(sender);
    EmailService service = new EmailService(provider);
    ReflectionTestUtils.setField(service, "emailRemetente", "deltalubrificantesadm@gmail.com");
    ReflectionTestUtils.setField(service, "nomeRemetente", "Delta Lubrificantes - ERP");
    return service;
  }

  @Test
  @DisplayName("Deve lançar BusinessException quando JavaMailSender não estiver configurado")
  void deveLancarErroQuandoMailSenderAusente() {
    EmailService service = criarEmailService(null);

    BusinessException ex = assertThrows(BusinessException.class, () ->
        service.enviarEmailConfirmacaoAlteracaoSenha(
            "usuario@teste.com",
            "Usuário Teste",
            "http://localhost:5173/confirmar-alteracao-senha?token=123"
        ));

    assertTrue(ex.getMessage().contains("não está configurado"));
  }

  @Test
  @DisplayName("Deve traduzir falha de autenticação SMTP do Gmail para mensagem clara de negócio")
  void deveTraduzirErroAutenticacaoGmail() {
    JavaMailSender sender = mock(JavaMailSender.class);
    when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
    doThrow(new MailAuthenticationException("535-5.7.8 Username and Password not accepted"))
        .when(sender).send(any(MimeMessage.class));

    EmailService service = criarEmailService(sender);

    BusinessException ex = assertThrows(BusinessException.class, () ->
        service.enviarEmailConfirmacaoAlteracaoSenha(
            "usuario@teste.com",
            "Usuário Teste",
            "http://localhost:5173/confirmar-alteracao-senha?token=123"
        ));

    assertTrue(ex.getMessage().contains("Senha de App"));
    assertTrue(ex.getMessage().contains("535-5.7.8"));
  }

  @Test
  @DisplayName("Deve propagar falha de envio SMTP com o detalhe da causa")
  void devePropagarErroEnvioSmtp() {
    JavaMailSender sender = mock(JavaMailSender.class);
    when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
    doThrow(new MailSendException("Connection timed out"))
        .when(sender).send(any(MimeMessage.class));

    EmailService service = criarEmailService(sender);

    BusinessException ex = assertThrows(BusinessException.class, () ->
        service.enviarEmailConfirmacaoCadastro(
            "usuario@teste.com",
            "Usuário Teste",
            "Operador",
            "Matriz ERP",
            "http://localhost:5173/confirmar-cadastro?token=123"
        ));

    assertTrue(ex.getMessage().contains("Connection timed out"));
  }
}
