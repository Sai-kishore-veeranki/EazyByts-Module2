package com.eazybyts.stocksim.reporting.service;

import com.eazybyts.stocksim.marketdata.service.MarketDataService;
import com.eazybyts.stocksim.reporting.dto.ChartDataDto;
import com.eazybyts.stocksim.trading.model.Transaction;
import com.eazybyts.stocksim.trading.model.enums.TransactionType;
import com.eazybyts.stocksim.trading.repository.TransactionRepository;
import com.eazybyts.stocksim.user.model.User;
import com.eazybyts.stocksim.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportingService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final MarketDataService marketDataService;

    @Autowired
    public ReportingService(TransactionRepository transactionRepository,
                            UserRepository userRepository,
                            MarketDataService marketDataService) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.marketDataService = marketDataService;
    }

    public ChartDataDto getHistoricalPortfolioValue(Long userId) {
        List<Transaction> transactions = transactionRepository.findByUserId(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        BigDecimal currentCashBalance = user.getCashBalance() != null ? user.getCashBalance() : BigDecimal.ZERO;

        Map<LocalDate, List<Transaction>> groupedByDate = transactions.stream()
                .collect(Collectors.groupingBy(t -> t.getTransactionDate().atZone(ZoneId.systemDefault()).toLocalDate()));

        List<LocalDate> dates = groupedByDate.keySet().stream().sorted().collect(Collectors.toList());

        List<String> labels = new ArrayList<>();
        List<BigDecimal> data = new ArrayList<>();

        for (LocalDate date : dates) {
            List<Transaction> dailyTransactions = groupedByDate.get(date);

            for (Transaction t : dailyTransactions) {
                BigDecimal amount = t.getPricePerShare().multiply(BigDecimal.valueOf(t.getQuantity()));
                if (t.getType() == TransactionType.BUY) {
                    currentCashBalance = currentCashBalance.subtract(amount);
                } else {
                    currentCashBalance = currentCashBalance.add(amount);
                }
            }

            labels.add(date.toString());
            data.add(currentCashBalance);
        }

        ChartDataDto chartData = new ChartDataDto();
        chartData.setLabels(labels);
        chartData.setData(data);

        return chartData;
    }
}