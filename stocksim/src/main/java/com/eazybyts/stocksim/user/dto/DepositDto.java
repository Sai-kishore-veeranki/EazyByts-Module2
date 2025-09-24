package com.eazybyts.stocksim.user.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class DepositDto {

    private Long userId;

    private BigDecimal amount;

}
