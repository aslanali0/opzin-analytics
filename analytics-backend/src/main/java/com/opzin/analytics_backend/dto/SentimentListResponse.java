package com.opzin.analytics_backend.dto;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class SentimentListResponse {
  private String status;
  private List<SentimentItem> data;

  @Data
  public static class SentimentItem {
    private String id;
    @JsonProperty("sale_id")
    private Long saleId;
    @JsonProperty("product_id")
    private Long productId;
    private String sentiment;
    private double confidence;
    private String model;
    @JsonProperty("raw_text")
    private String rawText;
  }
}
