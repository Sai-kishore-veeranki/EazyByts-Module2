package com.eazybyts.stocksim.trading.controller;


import com.eazybyts.stocksim.trading.model.Portfolio;
import com.eazybyts.stocksim.trading.service.TradingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trades")
public class TradingController {

    private final TradingService tradingService;

    @Autowired
    public TradingController(TradingService tradingService) {
        this.tradingService = tradingService;
    }

    /**
     * Executes a buy order for a user.
     * Example: POST /api/trades/buy
     */
    @PostMapping("/buy")
    public String buyStock(
            @RequestParam Long userId,
            @RequestParam String stockSymbol,
            @RequestParam int quantity) {
        tradingService.buyStock(userId, stockSymbol, quantity);
        return "Buy order executed for " + quantity + " shares of " + stockSymbol;
    }

    /**
     * Executes a sell order for a user.
     * Example: POST /api/trades/sell
     */
    @PostMapping("/sell")
    public String sellStock(
            @RequestParam Long userId,
            @RequestParam String stockSymbol,
            @RequestParam int quantity) {
        tradingService.sellStock(userId, stockSymbol, quantity);
        return "Sell order executed for " + quantity + " shares of " + stockSymbol;
    }

    /**
     * Retrieves the user's current portfolio.
     * Example: GET /api/trades/portfolio/1
     */
    @GetMapping("/portfolio/{userId}")
    public List<Portfolio> getUserPortfolio(@PathVariable Long userId) {
        return tradingService.getUserPortfolio(userId);
    }
}
