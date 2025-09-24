package com.eazybyts.stocksim.reporting.controller;


import com.eazybyts.stocksim.reporting.dto.ChartDataDto;
import com.eazybyts.stocksim.reporting.service.ReportingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportingController {

    private final ReportingService reportingService;

    @Autowired
    public ReportingController(ReportingService reportingService) {
        this.reportingService = reportingService;
    }

    @GetMapping("/portfolio-value/{userId}")
    public ResponseEntity<ChartDataDto> getHistoricalPortfolioValue(@PathVariable Long userId) {
        ChartDataDto chartData = reportingService.getHistoricalPortfolioValue(userId);
        return ResponseEntity.ok(chartData);
    }
}
