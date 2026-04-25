package com.opzin.analytics_backend.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.opzin.analytics_backend.model.Sale;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

  Page<Sale> findByCustomer_NameContainingIgnoreCase(String search, Pageable pageable);

  @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s")
  BigDecimal sumTotalAmount();

  @Query("SELECT s FROM Sale s WHERE s.createdAt >= :since")
  List<Sale> findSince(@Param("since") LocalDateTime since);
}
