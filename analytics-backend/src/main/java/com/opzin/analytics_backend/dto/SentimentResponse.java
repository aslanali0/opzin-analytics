package com.opzin.analytics_backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.Data;

@Data
public class SentimentResponse {
  private String status;
  private AnalysisData data;

  @Data
  public static class AnalysisData {
    @JsonAlias("product_id")
    private Long productId;

    @JsonAlias("sale_id")
    private Long saleId;
    private String sentiment;
    private double confidence;

    @JsonAlias("raw_text")
    private String rawText;

    private String model;
  }
}
