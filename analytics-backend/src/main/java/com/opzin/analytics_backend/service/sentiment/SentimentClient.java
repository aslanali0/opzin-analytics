package com.opzin.analytics_backend.service.sentiment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import com.opzin.analytics_backend.dto.SentimentRequest;
import com.opzin.analytics_backend.dto.SentimentResponse;

import reactor.core.publisher.Mono;

@Component
public class SentimentClient {

  private final WebClient webClient;

  public SentimentClient(WebClient.Builder webClientBuilder,
      @Value("${ai.sentiment.service.url:http://localhost:8000/api/v1}") String baseUrl) {
    this.webClient = webClientBuilder.baseUrl(baseUrl).build();
  }

  public Mono<SentimentResponse> callAnalysisApi(Long productId, Long saleId, String text) {
    SentimentRequest request = SentimentRequest.builder()
        .product_id(productId)
        .sale_id(saleId)
        .review_text(text)
        .build();
    return this.webClient.post()
        .uri("/analyze")
        .bodyValue(request)
        .retrieve()
        .bodyToMono(SentimentResponse.class)
        .onErrorResume(e -> {
          System.err.println("FastAPI Connection Error: " + e.getMessage());
          return Mono.empty();
        });
  }
}
