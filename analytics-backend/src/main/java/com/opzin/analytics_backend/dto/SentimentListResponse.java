package com.opzin.analytics_backend.dto;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.Data;

@Data
public class SentimentListResponse {
  private String status;
  private List<SentimentItem> data;

  @Data
  public static class SentimentItem {
    private String id;
    @JsonAlias("sale_id")
    private Long saleId;
    @JsonAlias("product_id")
    private Long productId;
    private String sentiment;
    private double confidence;
    private String model;
    @JsonAlias("raw_text")
    private String rawText;
  }
}
