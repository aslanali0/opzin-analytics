package com.opzin.analytics_backend.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesStatsResponse {
  private long totalSales;
  private BigDecimal totalAmount;
  private BigDecimal avgAmount;
  private List<DayStat> last7Days;

  @Getter
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class DayStat {
    private String date;
    private BigDecimal total;
  }
}
