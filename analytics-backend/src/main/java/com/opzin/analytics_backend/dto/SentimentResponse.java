package com.opzin.analytics_backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class SentimentResponse {
  private String status;
  private AnalysisData data;

  @Data
  public static class AnalysisData {
    @JsonProperty("product_id")
    private Long productId;

    @JsonProperty("sale_id")
    private Long saleId;
    private String sentiment;
    private double confidence;

    @JsonProperty("raw_text")
    private String rawText;

    private String model;
  }
}
