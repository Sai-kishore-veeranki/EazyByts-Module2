package com.eazybyts.stocksim.trading.service;

import com.eazybyts.stocksim.exception.InsufficientFundsException;
import com.eazybyts.stocksim.marketdata.service.MarketDataService;
import com.eazybyts.stocksim.trading.model.Portfolio;
import com.eazybyts.stocksim.trading.model.Transaction;
import com.eazybyts.stocksim.trading.model.enums.TransactionType;
import com.eazybyts.stocksim.trading.repository.PortfolioRepository;
import com.eazybyts.stocksim.trading.repository.TransactionRepository;
import com.eazybyts.stocksim.user.model.User;
import com.eazybyts.stocksim.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TradingService {

    private final TransactionRepository transactionRepository;
    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;
    private final MarketDataService marketDataService;

    @Autowired
    public TradingService(TransactionRepository transactionRepository,
                          PortfolioRepository portfolioRepository,
                          UserRepository userRepository,
                          MarketDataService marketDataService) {
        this.transactionRepository = transactionRepository;
        this.portfolioRepository = portfolioRepository;
        this.userRepository = userRepository;
        this.marketDataService = marketDataService;
    }

    @Transactional
    public void buyStock(Long userId, String stockSymbol, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        BigDecimal currentPrice = marketDataService.getCurrentPrice(stockSymbol)
                .orElseThrow(() -> new IllegalStateException("Could not fetch current price for " + stockSymbol));

        BigDecimal totalCost = currentPrice.multiply(BigDecimal.valueOf(quantity));
        if (user.getCashBalance() == null || user.getCashBalance().compareTo(totalCost) < 0) {
            throw new InsufficientFundsException("Insufficient funds./n please deposit some amount");
        }

        // Record transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setStockSymbol(stockSymbol);
        transaction.setType(TransactionType.BUY);
        transaction.setQuantity(quantity);
        transaction.setPricePerShare(currentPrice);
        transaction.setTransactionDate(LocalDateTime.now());
        transactionRepository.save(transaction);

        // Update portfolio
        portfolioRepository.findByUserIdAndStockSymbol(userId, stockSymbol)
                .ifPresentOrElse(
                        portfolio -> {
                            BigDecimal existingValue = portfolio.getAveragePrice().multiply(BigDecimal.valueOf(portfolio.getQuantity()));
                            BigDecimal newValue = currentPrice.multiply(BigDecimal.valueOf(quantity));
                            int totalQuantity = portfolio.getQuantity() + quantity;
                            BigDecimal newAvgPrice = existingValue.add(newValue)
                                    .divide(BigDecimal.valueOf(totalQuantity), 2, BigDecimal.ROUND_HALF_UP);

                            portfolio.setQuantity(totalQuantity);
                            portfolio.setAveragePrice(newAvgPrice);
                            portfolioRepository.save(portfolio);
                        },
                        () -> {
                            Portfolio newHolding = new Portfolio();
                            newHolding.setUserId(userId);
                            newHolding.setStockSymbol(stockSymbol);
                            newHolding.setQuantity(quantity);
                            newHolding.setAveragePrice(currentPrice);
                            portfolioRepository.save(newHolding);
                        }
                );

        // Deduct funds
        user.setCashBalance(user.getCashBalance().subtract(totalCost));
        userRepository.save(user);
    }

    @Transactional
    public void sellStock(Long userId, String stockSymbol, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Portfolio holding = portfolioRepository.findByUserIdAndStockSymbol(userId, stockSymbol)
                .orElseThrow(() -> new IllegalStateException("You do not own any shares of " + stockSymbol));

        if (holding.getQuantity() < quantity) {
            throw new IllegalStateException("Insufficient shares to sell. You only have " + holding.getQuantity());
        }

        BigDecimal currentPrice = marketDataService.getCurrentPrice(stockSymbol)
                .orElseThrow(() -> new IllegalStateException("Could not fetch current price for " + stockSymbol));

        BigDecimal saleProceeds = currentPrice.multiply(BigDecimal.valueOf(quantity));
        user.setCashBalance(user.getCashBalance().add(saleProceeds));
        userRepository.save(user);

        if (holding.getQuantity() == quantity) {
            portfolioRepository.delete(holding);
        } else {
            holding.setQuantity(holding.getQuantity() - quantity);
            portfolioRepository.save(holding);
        }

        // Log transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setStockSymbol(stockSymbol);
        transaction.setType(TransactionType.SELL);
        transaction.setQuantity(quantity);
        transaction.setPricePerShare(currentPrice);
        transaction.setTransactionDate(LocalDateTime.now());
        transactionRepository.save(transaction);
    }

    public List<Portfolio> getUserPortfolio(Long userId) {
        return portfolioRepository.findByUserId(userId);
    }
}