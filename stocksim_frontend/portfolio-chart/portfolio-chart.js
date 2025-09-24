// Load Chart.js library
const chartJsScript = document.createElement('script');
chartJsScript.src = 'https://cdn.jsdelivr.net/npm/chart.js';
document.head.appendChild(chartJsScript);

// Function to fetch and render the portfolio chart
export async function loadPortfolioChart() {
    const userId = localStorage.getItem('userId');
    const chartMessageEl = document.getElementById('chart-message');
    
    if (!userId) {
        chartMessageEl.textContent = 'Please log in to view your portfolio chart.';
        chartMessageEl.style.color = 'red';
        return;
    }

    const chartUrl = `http://localhost:8080/api/reports/portfolio-value/${userId}`;
    const ctx = document.getElementById('portfolioChart').getContext('2d');
    
    try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(chartUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) {
            let errorText = await response.text();
            chartMessageEl.textContent = `Failed to load chart data. Status: ${response.status}. ${errorText}`;
            chartMessageEl.style.color = 'red';
            chartMessageEl.style.display = 'block';
            return;
        }
        const chartData = await response.json();

        chartMessageEl.style.display = 'none';

        if (!chartData.labels || chartData.labels.length === 0) {
            chartMessageEl.textContent = 'No trading history to display a chart.';
            chartMessageEl.style.display = 'block';
            return;
        }

        // Destroy previous chart instance if exists
        if (window.portfolioChartInstance) {
            window.portfolioChartInstance.destroy();
        }
        window.portfolioChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        type: 'line',
                        label: 'Portfolio Value (Line)',
                        data: chartData.data,
                        borderColor: '#0077ff',
                        backgroundColor: 'rgba(0, 123, 255, 0.1)',
                        borderWidth: 3,
                        pointRadius: 4,
                        pointBackgroundColor: '#0077ff',
                        tension: 0.3,
                        fill: false
                    },
                    {
                        type: 'bar',
                        label: 'Portfolio Value (Bar)',
                        data: chartData.data,
                        backgroundColor: 'rgba(255, 193, 7, 0.35)',
                        borderColor: 'rgba(255, 193, 7, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Date',
                            color: '#222',
                            font: {
                                size: 16,
                                weight: 'bold',
                                family: 'Segoe UI, Arial, sans-serif'
                            }
                        },
                        ticks: {
                            color: '#222',
                            font: {
                                size: 14,
                                weight: 'bold',
                                family: 'Segoe UI, Arial, sans-serif'
                            },
                            maxRotation: 45,
                            minRotation: 0
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.08)'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Value ($)',
                            color: '#222',
                            font: {
                                size: 16,
                                weight: 'bold',
                                family: 'Segoe UI, Arial, sans-serif'
                            }
                        },
                        ticks: {
                            color: '#222',
                            font: {
                                size: 14,
                                weight: 'bold',
                                family: 'Segoe UI, Arial, sans-serif'
                            }
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.08)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    }
                }
            }
        });

    } catch (error) {
        console.error("Failed to load chart data:", error);
        chartMessageEl.textContent = `Failed to load chart data. Error: ${error.message}`;
        chartMessageEl.style.color = 'red';
        chartMessageEl.style.display = 'block';
    }
}

// Ensure Chart.js is loaded before trying to render the chart
chartJsScript.onload = () => {
    if (document.getElementById('portfolioChart')) {
        loadPortfolioChart();
    }
};
