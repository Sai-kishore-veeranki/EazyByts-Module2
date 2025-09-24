// Function to fetch and display the portfolio summary
export async function loadPortfolioSummary() {
    const userId = localStorage.getItem('userId');
    if (!userId) {
        document.getElementById('holdings-list').innerHTML = '<p class="error-message">Please log in to view your portfolio summary.</p>';
        return;
    }

    const summaryUrl = `http://localhost:8080/api/portfolio/${userId}`;
    const holdingsList = document.getElementById('holdings-list');

    try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(summaryUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const summary = await response.json();

        // Update summary cards
    document.getElementById('total-value').textContent = `$${summary.totalPortfolioValue.toFixed(2)}`;
    document.getElementById('cash-balance').textContent = `$${summary.cashBalance.toFixed(2)}`;

    const totalProfitLossEl = document.getElementById('total-pl');
    const profitOrLoss = summary.totalProfitOrLoss;
    totalProfitLossEl.textContent = `$${profitOrLoss.toFixed(2)}`;
    totalProfitLossEl.style.color = profitOrLoss >= 0 ? 'green' : 'red';

        // Update holdings list
        holdingsList.innerHTML = '';
        if (summary.holdings.length === 0) {
            holdingsList.innerHTML = '<p class="info-message">You have no stock holdings in your portfolio.</p>';
            return;
        }

        summary.holdings.forEach(holding => {
            const holdingCard = document.createElement('div');
            holdingCard.className = 'holding-summary-card';

            const profitLoss = holding.profitOrLoss;
            const profitLossColor = profitLoss >= 0 ? 'green' : 'red';

            holdingCard.innerHTML = `
                <div class="holding-symbol">${holding.stockSymbol}</div>
                <div class="holding-info">
                    <p>Quantity: <span>${holding.quantity}</span></p>
                    <p>Avg. Price: <span>$${holding.averagePrice.toFixed(2)}</span></p>
                    <p>Current Value: <span>$${holding.currentValue.toFixed(2)}</span></p>
                    <p>P/L: <span style="color: ${profitLossColor};">$${profitLoss.toFixed(2)}</span></p>
                </div>
            `;
            holdingsList.appendChild(holdingCard);
        });

    } catch (error) {
        console.error("Failed to fetch portfolio summary:", error);
        holdingsList.innerHTML = '<p class="error-message">Failed to load portfolio summary. Please try again later.</p>';
        document.getElementById('total-value').textContent = 'Error';
        document.getElementById('cash-balance').textContent = 'Error';
        document.getElementById('total-pl').textContent = 'Error';
    }
}

// Call the function on page load
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('portfolio-summary-container')) {
        loadPortfolioSummary();
    }
});
