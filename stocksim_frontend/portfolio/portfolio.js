// Function to fetch and display the user's portfolio
export async function loadUserPortfolio() {
    const portfolioList = document.getElementById('portfolio-list');
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
        portfolioList.innerHTML = '<p class="error-message">Please log in to view your portfolio.</p>';
        return;
    }

    const portfolioUrl = `/api/trades/portfolio/${userId}`;

    try {
        const response = await fetch(portfolioUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const portfolio = await response.json();

        portfolioList.innerHTML = '';
        if (portfolio.length === 0) {
            portfolioList.innerHTML = '<p class="info-message">Your portfolio is currently empty.</p>';
            return;
        }

        portfolio.forEach(holding => {
            const holdingCard = document.createElement('div');
            holdingCard.className = 'holding-card';
            holdingCard.innerHTML = `
                <div class="holding-symbol">${holding.stockSymbol}</div>
                <div class="holding-quantity">Quantity: ${holding.quantity}</div>
                <div class="holding-value">Value: $${holding.currentValue ? holding.currentValue.toFixed(2) : 'N/A'}</div>
            `;
            portfolioList.appendChild(holdingCard);
        });

    } catch (error) {
        console.error("Failed to fetch user portfolio:", error);
        portfolioList.innerHTML = '<p class="error-message">Failed to load portfolio. Please try again later.</p>';
    }
}

// Function to handle trade requests
async function handleTrade(tradeType) {
    const symbol = document.getElementById('trade-symbol').value;
    const quantity = parseInt(document.getElementById('trade-quantity').value);
    const userId = localStorage.getItem('userId');
    const tradeMessage = document.getElementById('trade-message');

    if (!userId) {
        tradeMessage.textContent = 'Please log in to trade.';
        tradeMessage.style.color = 'red';
        return;
    }
    
    if (!symbol || !quantity || quantity <= 0) {
        tradeMessage.textContent = 'Please enter a valid stock symbol and quantity.';
        tradeMessage.style.color = 'red';
        return;
    }

    const tradeUrl = `/api/trades/${tradeType}`;
    
    try {
        const response = await fetch(tradeUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, stockSymbol: symbol, quantity })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Trade failed');
        }

        tradeMessage.textContent = `${tradeType.toUpperCase()} order for ${quantity} shares of ${symbol} executed successfully!`;
        tradeMessage.style.color = 'green';
        
        // Refresh the portfolio list after a successful trade
        loadUserPortfolio();

    } catch (error) {
        console.error("Trade failed:", error);
        tradeMessage.textContent = `Trade failed: ${error.message}`;
        tradeMessage.style.color = 'red';
    }
}

// Attach event listeners to the trade buttons
document.getElementById('buy-button').addEventListener('click', () => handleTrade('buy'));
document.getElementById('sell-button').addEventListener('click', () => handleTrade('sell'));

// Automatically load the portfolio when the component is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('portfolio-list')) {
        loadUserPortfolio();
    }
});
