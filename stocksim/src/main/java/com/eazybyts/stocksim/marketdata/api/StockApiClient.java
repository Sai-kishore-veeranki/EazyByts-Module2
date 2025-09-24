package com.eazybyts.stocksim.marketdata.api;


import com.eazybyts.stocksim.marketdata.dto.StockPriceDto;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;


@Component
public class StockApiClient {

    private final RestTemplate restTemplate;
    private static final String BASE_URL = "https://finnhub.io/api/v1";
    private static final String API_KEY = "place your key"; 

    public StockApiClient(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder.build();
    }

    public StockPriceDto fetchCurrentPrice(String stockSymbol) {
        String url = String.format("%s/quote?symbol=%s&token=%s", BASE_URL, stockSymbol, API_KEY);
        try {
            return restTemplate.getForObject(url, StockPriceDto.class);
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch stock price for " + stockSymbol, e);
        }
    }
}




//d36jc9hr01qumnp618kgd36jc9hr01qumnp618l0