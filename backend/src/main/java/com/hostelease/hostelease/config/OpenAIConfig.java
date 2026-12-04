
package com.hostelease.hostelease.config;

import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.annotation.PostConstruct;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

@Configuration
public class OpenAIConfig {

    @Value("${openai.api.key}")
    private String apiKey;

    @Bean
    public RestClient openAIRestClient() {

        return RestClient.builder()
                .baseUrl("https://api.openai.com/v1")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey.trim())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }

    @PostConstruct
public void checkApiKey() {
    System.out.println("API key length: " + apiKey.length());
    System.out.println("API key starts correctly: " + apiKey.startsWith("sk-proj-"));
    System.out.println("API key ends with expected suffix: " + apiKey.endsWith("g3IA"));
    System.out.println("Windows OPENAI_API_KEY exists: "
        + (System.getenv("OPENAI_API_KEY") != null));
}
}
