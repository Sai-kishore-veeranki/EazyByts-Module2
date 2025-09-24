package com.eazybyts.stocksim.portfolio.service;



import com.eazybyts.stocksim.marketdata.service.MarketDataService;
import com.eazybyts.stocksim.portfolio.dto.PortfolioHoldingDto;
import com.eazybyts.stocksim.portfolio.dto.PortfolioSummaryDto;
import com.eazybyts.stocksim.trading.model.Portfolio;
import com.eazybyts.stocksim.trading.repository.PortfolioRepository;
import com.eazybyts.stocksim.user.model.User;
import com.eazybyts.stocksim.user.repository.UserRepository;
import com.eazybyts.stocksim.user.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final MarketDataService marketDataService;
    private final UserService userService;
    private final UserRepository userRepository;

    @Autowired
    public PortfolioService(PortfolioRepository portfolioRepository, MarketDataService marketDataService, UserService userService,UserRepository userRepository) {
        this.portfolioRepository = portfolioRepository;
        this.marketDataService = marketDataService;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    public PortfolioSummaryDto getPortfolioSummary(Long userId) {
        // Find the user's portfolio holdings
        List<Portfolio> portfolioHoldings = portfolioRepository.findByUserId(userId);

        // Find the user's cash balance
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("user not found"));
        BigDecimal cashBalance = user.getCashBalance();

        // Calculate total portfolio value and P&L
        BigDecimal totalPortfolioValue = cashBalance;
        BigDecimal totalProfitOrLoss = BigDecimal.ZERO;

        List<PortfolioHoldingDto> holdingDtos = portfolioHoldings.stream().map(holding -> {
            // Get the current stock price
            BigDecimal currentPrice = marketDataService.getCurrentPrice(holding.getStockSymbol())
                    .orElse(holding.getAveragePrice()); // Fallback to average price if data isn't available

            BigDecimal currentValue = currentPrice.multiply(BigDecimal.valueOf(holding.getQuantity()));
            BigDecimal initialValue = holding.getAveragePrice().multiply(BigDecimal.valueOf(holding.getQuantity()));
            BigDecimal profitOrLoss = currentValue.subtract(initialValue);

            // Update total values
            totalPortfolioValue.add(currentValue);
            totalProfitOrLoss.add(profitOrLoss);

            // Create and populate the DTO
            PortfolioHoldingDto dto = new PortfolioHoldingDto();
            dto.setStockSymbol(holding.getStockSymbol());
            dto.setQuantity(holding.getQuantity());
            dto.setAveragePrice(holding.getAveragePrice());
            dto.setCurrentValue(currentValue);
            dto.setProfitOrLoss(profitOrLoss);

            return dto;
        }).collect(Collectors.toList());

        // Create the final summary DTO
        PortfolioSummaryDto summaryDto = new PortfolioSummaryDto();
        summaryDto.setTotalPortfolioValue(totalPortfolioValue);
        summaryDto.setCashBalance(cashBalance);
        summaryDto.setHoldings(holdingDtos);
        summaryDto.setTotalProfitOrLoss(totalProfitOrLoss);

        return summaryDto;
    }
}
