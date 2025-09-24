package com.eazybyts.stocksim.reporting.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChartDataDto {

    private List<String> labels; // x-axis labels (e.g., dates)
    private List<BigDecimal> data; // y-axis data (e.g., portfolio values)


}
