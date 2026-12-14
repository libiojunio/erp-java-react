package com.erp.comum.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.LinkedHashSet;
import java.util.Set;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

  @Value("${app.frontend-url:http://localhost:5173}")
  private String frontendUrl;

  @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173}")
  private String allowedOriginsConfig;

  @Override
  public void addCorsMappings(CorsRegistry registry) {
    Set<String> origins = new LinkedHashSet<>();
    if (frontendUrl != null && !frontendUrl.isBlank()) {
      origins.add(frontendUrl.trim());
    }
    if (allowedOriginsConfig != null && !allowedOriginsConfig.isBlank()) {
      for (String origin : allowedOriginsConfig.split(",")) {
        if (!origin.isBlank()) {
          origins.add(origin.trim());
        }
      }
    }

    registry.addMapping("/**")
        .allowedOrigins(origins.toArray(new String[0]))
        .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        .allowedHeaders("*")
        .exposedHeaders("Authorization")
        .allowCredentials(true)
        .maxAge(3600);
  }
}
