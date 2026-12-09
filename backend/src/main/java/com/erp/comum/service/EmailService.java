package com.erp.comum.service;

import com.erp.comum.exception.BusinessException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

@Service
@Slf4j
public class EmailService {

  private static final String TEMPLATE_CONFIRMACAO = "templates/email/confirmacao-cadastro.html";
  private static final String TEMPLATE_ALTERACAO_SENHA = "templates/email/confirmacao-alteracao-senha.html";
  private static final String TEMPLATE_ALTERACAO_EMAIL = "templates/email/confirmacao-alteracao-email.html";

  private final ObjectProvider<JavaMailSender> mailSenderProvider;

  @Value("${app.mail.from:deltalubrificantesadm@gmail.com}")
  private String emailRemetente;

  @Value("${app.mail.from-name:Delta Lubrificantes - ERP}")
  private String nomeRemetente;

  public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider) {
    this.mailSenderProvider = mailSenderProvider;
  }

  /**
   * Envia o e-mail HTML de confirmação de cadastro do usuário.
   * Propaga {@link BusinessException} em caso de falha para exibição na tela.
   */
  public void enviarEmailConfirmacaoCadastro(
      String emailDestino,
      String nomeUsuario,
      String perfisDescricao,
      String empresaPadrao,
      String linkConfirmacao) {
    try {
      String corpoHtml = montarHtmlConfirmacao(
          nomeUsuario,
          emailDestino,
          perfisDescricao,
          empresaPadrao,
          linkConfirmacao);
      enviarEmailHtml(emailDestino, "Confirme seu cadastro de acesso - Delta Lubrificantes", corpoHtml);
    } catch (BusinessException ex) {
      throw ex;
    } catch (Exception ex) {
      throw traduzirErroEnvio(emailDestino, ex);
    }
  }

  /**
   * Envia o e-mail HTML de confirmação de alteração de senha do usuário.
   * Propaga {@link BusinessException} em caso de falha para exibição na tela.
   */
  public void enviarEmailConfirmacaoAlteracaoSenha(
      String emailDestino,
      String nomeUsuario,
      String linkConfirmacao) {
    try {
      String corpoHtml = montarHtmlAlteracaoSenha(
          nomeUsuario,
          emailDestino,
          linkConfirmacao);
      enviarEmailHtml(emailDestino, "Confirme a alteração da sua senha - Delta Lubrificantes", corpoHtml);
    } catch (BusinessException ex) {
      throw ex;
    } catch (Exception ex) {
      throw traduzirErroEnvio(emailDestino, ex);
    }
  }

  /**
   * Envia o e-mail HTML de confirmação de troca de e-mail para o endereço antigo do usuário.
   * Propaga {@link BusinessException} em caso de falha para exibição na tela.
   */
  public void enviarEmailConfirmacaoAlteracaoEmail(
      String emailAntigoDestino,
      String nomeUsuario,
      String novoEmail,
      String linkConfirmacao) {
    try {
      String corpoHtml = montarHtmlAlteracaoEmail(
          nomeUsuario,
          emailAntigoDestino,
          novoEmail,
          linkConfirmacao);
      enviarEmailHtml(emailAntigoDestino, "Confirme a alteração do seu e-mail - Delta Lubrificantes", corpoHtml);
    } catch (BusinessException ex) {
      throw ex;
    } catch (Exception ex) {
      throw traduzirErroEnvio(emailAntigoDestino, ex);
    }
  }

  private void enviarEmailHtml(String emailDestino, String assunto, String corpoHtml) throws Exception {
    JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
    if (mailSender == null) {
      throw new BusinessException(
          "Serviço de envio de e-mail (SMTP) não está configurado ou o backend precisa ser reiniciado após atualizar as dependências.");
    }

    MimeMessage mimeMessage = mailSender.createMimeMessage();
    MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, false, StandardCharsets.UTF_8.name());
    helper.setFrom(emailRemetente, nomeRemetente);
    helper.setTo(emailDestino);
    helper.setSubject(assunto);
    helper.setText(corpoHtml, true);

    mailSender.send(mimeMessage);
    log.info("E-mail '{}' enviado com sucesso para {}", assunto, emailDestino);
  }

  private BusinessException traduzirErroEnvio(String emailDestino, Exception ex) {
    String detalhe = extrairMensagemRaiz(ex);
    log.error("Falha ao enviar e-mail para {}: {}", emailDestino, detalhe, ex);

    if (ex instanceof MailAuthenticationException || detalhe.contains("535") || detalhe.toLowerCase().contains("authentication")) {
      return new BusinessException(
          "Falha de autenticação no servidor SMTP do Gmail (" + emailRemetente
              + "). O Gmail exige uma Senha de App (16 caracteres) com verificação em 2 etapas ativada para envios SMTP. Detalhe: "
              + detalhe);
    }

    if (ex instanceof MailException) {
      return new BusinessException(
          "Não foi possível enviar o e-mail para " + emailDestino + ". Verifique as configurações SMTP/rede do servidor. Detalhe: "
              + detalhe);
    }

    return new BusinessException(
        "Erro inesperado ao enviar o e-mail para " + emailDestino + ": " + detalhe);
  }

  private String extrairMensagemRaiz(Throwable throwable) {
    Throwable atual = throwable;
    while (atual.getCause() != null && atual.getCause() != atual) {
      atual = atual.getCause();
    }
    if (atual.getMessage() != null && !atual.getMessage().isBlank()) {
      return atual.getMessage().trim();
    }
    if (throwable.getMessage() != null && !throwable.getMessage().isBlank()) {
      return throwable.getMessage().trim();
    }
    return throwable.getClass().getSimpleName();
  }

  String montarHtmlConfirmacao(
      String nomeUsuario,
      String emailDestino,
      String perfisDescricao,
      String empresaPadrao,
      String linkConfirmacao) throws IOException {
    String template = carregarTemplate(TEMPLATE_CONFIRMACAO);

    String perfisSeguro = "-";
    if (perfisDescricao != null && !perfisDescricao.isBlank()) {
      perfisSeguro = perfisDescricao;
    }

    String empresaSegura = "-";
    if (empresaPadrao != null && !empresaPadrao.isBlank()) {
      empresaSegura = empresaPadrao;
    }

    String linkSeguro = HtmlUtils.htmlEscape(linkConfirmacao != null ? linkConfirmacao : "");

    return template
        .replace("{{NOME_USUARIO}}", HtmlUtils.htmlEscape(nomeUsuario != null ? nomeUsuario : "Usuário"))
        .replace("{{EMAIL_USUARIO}}", HtmlUtils.htmlEscape(emailDestino != null ? emailDestino : ""))
        .replace("{{PERFIS_USUARIO}}", HtmlUtils.htmlEscape(perfisSeguro))
        .replace("{{EMPRESA_PADRAO}}", HtmlUtils.htmlEscape(empresaSegura))
        .replace("{{LINK_CONFIRMACAO}}", linkSeguro)
        .replace("{{EMAIL_REMETENTE}}", HtmlUtils.htmlEscape(emailRemetente != null ? emailRemetente : ""));
  }

  String montarHtmlAlteracaoSenha(
      String nomeUsuario,
      String emailDestino,
      String linkConfirmacao) throws IOException {
    String template = carregarTemplate(TEMPLATE_ALTERACAO_SENHA);
    String linkSeguro = HtmlUtils.htmlEscape(linkConfirmacao != null ? linkConfirmacao : "");

    return template
        .replace("{{NOME_USUARIO}}", HtmlUtils.htmlEscape(nomeUsuario != null ? nomeUsuario : "Usuário"))
        .replace("{{EMAIL_USUARIO}}", HtmlUtils.htmlEscape(emailDestino != null ? emailDestino : ""))
        .replace("{{LINK_CONFIRMACAO}}", linkSeguro)
        .replace("{{EMAIL_REMETENTE}}", HtmlUtils.htmlEscape(emailRemetente != null ? emailRemetente : ""));
  }

  String montarHtmlAlteracaoEmail(
      String nomeUsuario,
      String emailAtual,
      String novoEmail,
      String linkConfirmacao) throws IOException {
    String template = carregarTemplate(TEMPLATE_ALTERACAO_EMAIL);
    String linkSeguro = HtmlUtils.htmlEscape(linkConfirmacao != null ? linkConfirmacao : "");

    return template
        .replace("{{NOME_USUARIO}}", HtmlUtils.htmlEscape(nomeUsuario != null ? nomeUsuario : "Usuário"))
        .replace("{{EMAIL_ATUAL}}", HtmlUtils.htmlEscape(emailAtual != null ? emailAtual : ""))
        .replace("{{NOVO_EMAIL}}", HtmlUtils.htmlEscape(novoEmail != null ? novoEmail : ""))
        .replace("{{LINK_CONFIRMACAO}}", linkSeguro)
        .replace("{{EMAIL_REMETENTE}}", HtmlUtils.htmlEscape(emailRemetente != null ? emailRemetente : ""));
  }

  private String carregarTemplate(String caminhoClasspath) throws IOException {
    ClassPathResource resource = new ClassPathResource(caminhoClasspath);
    try (InputStream is = resource.getInputStream()) {
      return new String(is.readAllBytes(), StandardCharsets.UTF_8);
    }
  }
}
