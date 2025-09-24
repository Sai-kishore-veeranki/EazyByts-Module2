package com.eazybyts.stocksim.marketdata.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// A simple DTO to represent the API response.
// Real-world APIs might return more data like volume, etc.
@Data
@AllArgsConstructor
@NoArgsConstructor
public class StockPriceDto {
    private BigDecimal c;   // Current price
    private BigDecimal d;   // Price change
    private BigDecimal dp;  // Percent change
    private BigDecimal h;   // High price of the day
    private BigDecimal l;   // Low price of the day
    private BigDecimal o;   // Open price of the day
    private BigDecimal pc;  // Previous close price
    private Long t;         // Timestamp



}
