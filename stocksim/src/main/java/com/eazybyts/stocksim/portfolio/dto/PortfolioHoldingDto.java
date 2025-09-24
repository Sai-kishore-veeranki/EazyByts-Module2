package com.eazybyts.stocksim.portfolio.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PortfolioHoldingDto {

    private String stockSymbol;
    private int quantity;
    private BigDecimal averagePrice;
    private BigDecimal currentValue;
    private BigDecimal profitOrLoss;


}
