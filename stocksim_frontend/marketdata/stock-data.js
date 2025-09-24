// Function to fetch and display popular stock prices
export async function loadPopularStocks() {
    const stockListContainer = document.getElementById('stock-list-container');
    const popularStocksUrl = 'http://localhost:8080/api/marketdata/popular';

    try {
        const response = await fetch(popularStocksUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const stocks = await response.json();

        // Clear loading message
        stockListContainer.innerHTML = '';
        
        if (stocks.length === 0) {
            stockListContainer.innerHTML = '<p class="error-message">No popular stocks found.</p>';
            return;
        }

        stocks.forEach(stock => {
            const stockCard = document.createElement('div');
            stockCard.className = 'stock-card';
            stockCard.innerHTML = `
                <div class="stock-symbol">${stock.symbol}</div>
                <div class="stock-price">$${parseFloat(stock.price).toFixed(2)}</div>
                <div class="stock-actions">
                    <button class="buy-btn" data-symbol="${stock.symbol}" data-price="${stock.price}">Buy</button>
                    <button class="sell-btn" data-symbol="${stock.symbol}" data-price="${stock.price}">Sell</button>
                </div>
            `;
            stockListContainer.appendChild(stockCard);
        });

        // Remove previous event listeners to avoid duplicates
        document.querySelectorAll('.buy-btn').forEach(btn => {
            btn.replaceWith(btn.cloneNode(true));
        });
        document.querySelectorAll('.sell-btn').forEach(btn => {
            btn.replaceWith(btn.cloneNode(true));
        });
        // Re-select buttons after cloning
        document.querySelectorAll('.buy-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const symbol = this.dataset.symbol;
                const price = this.dataset.price;
                console.log('Buy button clicked:', symbol);
                openTradeModal('buy', symbol, price);
            });
        });
        document.querySelectorAll('.sell-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const symbol = this.dataset.symbol;
                const price = this.dataset.price;
                console.log('Sell button clicked:', symbol);
                openTradeModal('sell', symbol, price);
            });
        });

    } catch (error) {
        console.error("Failed to fetch popular stocks:", error);
        stockListContainer.innerHTML = '<p class="error-message">Failed to load stock data. Please try again later.</p>';
    }
}


// Trade modal logic
function openTradeModal(action, symbol, price) {
    const modal = document.getElementById('trade-modal');
    const title = document.getElementById('trade-modal-title');
    const actionBtn = document.getElementById('trade-action-btn');
    const quantityInput = document.getElementById('trade-quantity');
    const messageEl = document.getElementById('trade-message');
    modal.style.display = 'block';
    title.textContent = `${action === 'buy' ? 'Buy' : 'Sell'} ${symbol} @ $${parseFloat(price).toFixed(2)}`;
    actionBtn.textContent = action.charAt(0).toUpperCase() + action.slice(1);
    actionBtn.dataset.action = action;
    actionBtn.dataset.symbol = symbol;
    actionBtn.dataset.price = price;
    quantityInput.value = '';
    messageEl.textContent = '';
}

document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('trade-modal').style.display = 'none';
});

document.getElementById('trade-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const actionBtn = document.getElementById('trade-action-btn');
    const action = actionBtn.dataset.action;
    const symbol = actionBtn.dataset.symbol;
    const price = actionBtn.dataset.price;
    const quantity = document.getElementById('trade-quantity').value;
    const messageEl = document.getElementById('trade-message');
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('userToken');

    if (!userId || !token) {
        messageEl.textContent = 'You must be logged in to trade.';
        messageEl.style.color = 'red';
        return;
    }

    let endpoint = '';
    if (action === 'buy') {
        endpoint = `http://localhost:8080/api/trades/buy?userId=${userId}&stockSymbol=${encodeURIComponent(symbol)}&quantity=${quantity}`;
    } else {
        endpoint = `http://localhost:8080/api/trades/sell?userId=${userId}&stockSymbol=${encodeURIComponent(symbol)}&quantity=${quantity}`;
    }

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        const text = await response.text();
        if (!response.ok) {
            messageEl.textContent = `Trade failed: ${text}`;
            messageEl.style.color = 'red';
        } else {
            messageEl.textContent = text;
            messageEl.style.color = 'green';
            setTimeout(() => {
                document.getElementById('trade-modal').style.display = 'none';
            }, 1500);
        }
    } catch (err) {
        messageEl.textContent = `Trade failed: ${err.message}`;
        messageEl.style.color = 'red';
    }
});

// Automatically call the function when the script is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('stock-list-container')) {
        loadPopularStocks();
    }
});
