package com.eazybyts.stocksim.marketdata.dto;

import java.math.BigDecimal;

public record StockPriceResponse(String symbol, BigDecimal price) {}
