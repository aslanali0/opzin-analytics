
package com.opzin.analytics_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SentimentRequest {
  private Long sale_id;
  private Long product_id;
  private String review_text;
}
