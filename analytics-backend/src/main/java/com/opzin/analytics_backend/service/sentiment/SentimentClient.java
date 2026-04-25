package com.opzin.analytics_backend.service.sentiment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import com.opzin.analytics_backend.dto.SentimentListResponse;
import com.opzin.analytics_backend.dto.SentimentRequest;
import com.opzin.analytics_backend.dto.SentimentResponse;

import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Mono;

@Slf4j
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
          log.error("Sentiment analysis error: {}", e.getMessage());
          return Mono.empty();
        });
  }

  public SentimentListResponse getSentiments(int limit, int skip) {
    return this.webClient.get()
        .uri(u -> u.path("/sentiments").queryParam("limit", limit).queryParam("skip", skip).build())
        .retrieve()
        .bodyToMono(SentimentListResponse.class)
        .onErrorResume(e -> {
          log.error("Sentiment fetch error: {}", e.getMessage());
          return Mono.empty();
        })
        .block();
  }

  public SentimentListResponse getSentimentsByProduct(Long productId) {
    return this.webClient.get()
        .uri("/sentiments/product/" + productId)
        .retrieve()
        .bodyToMono(SentimentListResponse.class)
        .onErrorResume(e -> {
          log.error("Sentiment fetch error: {}", e.getMessage());
          return Mono.empty();
        })
        .block();
  }

  public SentimentListResponse getSentimentsBySale(Long saleId) {
    return this.webClient.get()
        .uri("/sentiments/sale/" + saleId)
        .retrieve()
        .bodyToMono(SentimentListResponse.class)
        .onErrorResume(e -> {
          log.error("Sentiment fetch error: {}", e.getMessage());
          return Mono.empty();
        })
        .block();
  }
}
