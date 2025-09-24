package com.eazybyts.stocksim.portfolio.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class PortfolioSummaryDto {

    private BigDecimal totalPortfolioValue;
    private BigDecimal cashBalance;
    private List<PortfolioHoldingDto> holdings;
    private BigDecimal totalProfitOrLoss;


}
