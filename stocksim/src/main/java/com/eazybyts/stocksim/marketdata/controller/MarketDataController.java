package com.eazybyts.stocksim.marketdata.controller;



import com.eazybyts.stocksim.marketdata.dto.StockPriceResponse;
import com.eazybyts.stocksim.marketdata.service.MarketDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/marketdata")
public class MarketDataController {

    private final MarketDataService marketDataService;

    @Autowired
    public MarketDataController(MarketDataService marketDataService) {
        this.marketDataService = marketDataService;
    }

    /**
     * Returns current prices for a predefined list of popular stocks.
     * @return Map of stock symbols to their current prices.
     */
    @GetMapping("/popular")
    public List<StockPriceResponse> getPopularStockPrices() {
        List<String> popularSymbols = Arrays.asList(
                "AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", // Your original picks
                "META", "NVDA", "NFLX", "ADBE", "INTC",  // Tech giants
                "JPM", "BAC", "WFC", "GS", "MS",         // Financials
                "UNH", "JNJ", "PFE", "MRK", "ABBV",      // Healthcare
                "XOM"       // Energy

        );
        List<StockPriceResponse> response = new ArrayList<>();

        for (String symbol : popularSymbols) {
            marketDataService.getCurrentPrice(symbol)
                    .ifPresent(price -> response.add(new StockPriceResponse(symbol, price)));
        }

        return response;
    }
}