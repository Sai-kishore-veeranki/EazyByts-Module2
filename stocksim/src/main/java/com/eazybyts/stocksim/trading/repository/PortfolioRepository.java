package com.eazybyts.stocksim.trading.repository;


import com.eazybyts.stocksim.trading.model.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    Optional<Portfolio> findByUserIdAndStockSymbol(Long userId, String stockSymbol);
    List<Portfolio> findByUserId(Long userId);
}
