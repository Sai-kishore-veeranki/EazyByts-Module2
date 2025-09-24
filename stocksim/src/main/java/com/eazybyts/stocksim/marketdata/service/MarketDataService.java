package com.eazybyts.stocksim.marketdata.service;

import com.eazybyts.stocksim.marketdata.api.StockApiClient;
import com.eazybyts.stocksim.marketdata.dto.StockPriceDto;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class MarketDataService {

    private final StockApiClient stockApiClient;

    public MarketDataService(StockApiClient stockApiClient) {
        this.stockApiClient = stockApiClient;
    }

    /**
     * Retrieves the current price of a stock using a cache.
     * The value is cached for a predefined time to avoid repeated API calls.
     * @param stockSymbol The stock ticker symbol.
     * @return The current price of the stock.
     */
    @Cacheable(value = "stockPrices", key = "#stockSymbol", cacheManager = "caffeineCacheManager")
    public Optional<BigDecimal> getCurrentPrice(String stockSymbol) {
        try {
            StockPriceDto priceDto = stockApiClient.fetchCurrentPrice(stockSymbol);
            return Optional.ofNullable(priceDto.getC());
        } catch (RuntimeException e) {
            System.err.println("Error fetching price for " + stockSymbol + ": " + e.getMessage());
            return Optional.empty();
        }
    }

}