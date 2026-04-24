package com.opzin.analytics_backend.service.sentiment;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class SentimentService {

  private final SentimentClient sentimentClient;

  public void processReviewSentiment(Long productId, Long saleId, String reviewText) {
    log.info("Starting AI Sentiment Analysis for product: {}", productId);

    sentimentClient.callAnalysisApi(productId, saleId, reviewText)
        .subscribe(response -> {
          if (response != null && response.getData() != null) {
            String result = response.getData().getSentiment();
            double score = response.getData().getConfidence();

            log.info("Analysis Success: Product={}, Result={}, Confidence={}",
                productId, result, score);
          } else {
            log.warn("AI Service returned empty response for product: {}", productId);
          }
        });
  }
}
