package com.erp.comum.exception;

import com.erp.comum.dto.ApiErrorResponse;
import com.erp.comum.dto.CampoErro;
import jakarta.persistence.OptimisticLockException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(BusinessException.class)
  public ResponseEntity<ApiErrorResponse> handleBusinessException(BusinessException ex, HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.UNPROCESSABLE_ENTITY.value())
        .erro("Erro de Negócio")
        .mensagem(ex.getMessage())
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(error);
  }

  @ExceptionHandler(ResourceNotFoundException.class)
  public ResponseEntity<ApiErrorResponse> handleResourceNotFoundException(ResourceNotFoundException ex, HttpServletRequest request) {
    return construirResposta(HttpStatus.NOT_FOUND, "Recurso Não Encontrado", ex.getMessage(), request);
  }

  @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
  public ResponseEntity<ApiErrorResponse> handleRotaNaoEncontrada(Exception ex, HttpServletRequest request) {
    return construirResposta(
        HttpStatus.NOT_FOUND,
        "Rota Não Encontrada",
        "A página ou rota solicitada não existe: " + request.getRequestURI(),
        request
    );
  }

  private ResponseEntity<ApiErrorResponse> construirResposta(
      HttpStatus status,
      String erro,
      String mensagem,
      HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(status.value())
        .erro(erro)
        .mensagem(mensagem)
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(status).body(error);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiErrorResponse> handleValidationException(MethodArgumentNotValidException ex, HttpServletRequest request) {
    List<CampoErro> erros = new ArrayList<>();
    for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
      erros.add(new CampoErro(fieldError.getField(), fieldError.getDefaultMessage()));
    }

    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.BAD_REQUEST.value())
        .erro("Falha de Validação")
        .mensagem("Um ou mais campos contêm valores inválidos")
        .path(request.getRequestURI())
        .errosValidacao(erros)
        .build();
    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
  }

  @ExceptionHandler(BadCredentialsException.class)
  public ResponseEntity<ApiErrorResponse> handleBadCredentialsException(BadCredentialsException ex, HttpServletRequest request) {
    String mensagem = "Credenciais de acesso inválidas";
    if (ex.getMessage() != null && !ex.getMessage().isBlank()) {
      mensagem = ex.getMessage();
    }
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.UNAUTHORIZED.value())
        .erro("Não Autorizado")
        .mensagem(mensagem)
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<ApiErrorResponse> handleAccessDeniedException(AccessDeniedException ex, HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.FORBIDDEN.value())
        .erro("Acesso Negado")
        .mensagem("Você não tem permissão para acessar este recurso")
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
  }

  @ExceptionHandler({ObjectOptimisticLockingFailureException.class, OptimisticLockException.class})
  public ResponseEntity<ApiErrorResponse> handleOptimisticLockingFailure(Exception ex, HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.CONFLICT.value())
        .erro("Concorrência Detectada")
        .mensagem("Registro foi modificado por outro usuário (concorrência detectada). Por favor, atualize a tela e tente novamente.")
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  public ResponseEntity<ApiErrorResponse> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex, HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.PAYLOAD_TOO_LARGE.value())
        .erro("Arquivo Muito Grande")
        .mensagem("O arquivo enviado excede o tamanho máximo permitido de 50MB.")
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(error);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiErrorResponse> handleGenericException(Exception ex, HttpServletRequest request) {
    ApiErrorResponse error = ApiErrorResponse.builder()
        .timestamp(LocalDateTime.now())
        .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
        .erro("Erro Interno do Servidor")
        .mensagem("Ocorreu um erro inesperado no servidor: " + ex.getMessage())
        .path(request.getRequestURI())
        .build();
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
  }
}
