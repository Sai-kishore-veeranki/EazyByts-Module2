// ===================== Navbar Logic =====================

// Account dropdown logic
function showAccountNav() {
    document.getElementById('nav-auth').style.display = 'none';
    document.getElementById('account-nav').style.display = 'inline-block';
}

function hideAccountNav() {
    document.getElementById('nav-auth').style.display = 'inline-block';
    document.getElementById('account-nav').style.display = 'none';
}

// Dropdown toggle
const navAccount = document.getElementById('nav-account');
const accountDropdown = document.getElementById('account-dropdown');
if (navAccount && accountDropdown) {
    navAccount.addEventListener('click', (e) => {
        e.preventDefault();
        // Prevent any navigation or hash change
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        if (e.stopPropagation) e.stopPropagation();
        window.history.replaceState(null, '', window.location.pathname);
        accountDropdown.style.display =
            accountDropdown.style.display === 'block' ? 'none' : 'block';
    });

    document.addEventListener('click', (e) => {
        if (!navAccount.contains(e.target) && !accountDropdown.contains(e.target)) {
            accountDropdown.style.display = 'none';
        }
    });
}

// Profile view logic
const navProfile = document.getElementById('nav-profile');
if (navProfile) {
    navProfile.addEventListener('click', async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem('userId');
        const token = localStorage.getItem('userToken');
        if (!userId || !token) return;
        try {
            const response = await fetch(`http://localhost:8080/api/users/profile/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const profile = await response.json();
            appContainer.innerHTML = `
                <h2>Welcome, ${profile.name || profile.email || 'User'}!</h2>
                <div class="profile-info">
                    <p><strong>Email:</strong> ${profile.email || ''}</p>
                    <p><strong>Balance:</strong> $${profile.balance != null ? profile.balance.toFixed(2) : ''}</p>
                </div>
            `;
        } catch (err) {
            appContainer.innerHTML = `<h2>Welcome!</h2><p style='color:red;'>Failed to load profile.</p>`;
        }
        accountDropdown.style.display = 'none';
    });
}

// Logout logic
const navLogout = document.getElementById('nav-logout');
if (navLogout) {
    navLogout.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        hideAccountNav();
        appContainer.innerHTML = '';
           navigateTo('auth');
           checkLoginStatus();
    });
}

// ===================== Main Routing Logic =====================

const appContainer = document.getElementById('app-container');
const navLinks = document.querySelectorAll('.nav-links a');
const logoutButton = document.getElementById('logout-button');

const routes = {
    dashboard: {
        html: 'marketdata/stock-data.html',
        js: async () => {
            const mod = await import('../marketdata/stock-data.js');
            if (mod.loadPopularStocks) mod.loadPopularStocks();
        }
    },
    portfolio: {
        html: 'portfolio-summary/portfolio-summary.html',
        js: async () => {
            const mod = await import('../portfolio-summary/portfolio-summary.js');
            if (mod.loadPortfolioSummary) mod.loadPortfolioSummary();
        }
    },
    reports: {
        html: 'portfolio-chart/portfolio-chart.html',
        js: async () => {
            const mod = await import('../portfolio-chart/portfolio-chart.js');
            if (mod.loadPortfolioChart) mod.loadPortfolioChart();
        }
    },
    deposit: {
        html: 'auth/user-auth.html',
        js: async () => {
            const mod = await import('../auth/user-auth.js');
            // Show only deposit section
            if (document.getElementById('deposit-section')) {
                document.getElementById('auth-forms').style.display = 'none';
                document.getElementById('deposit-section').style.display = 'block';
            }
            if (mod.handleAuthFormSubmit) mod.handleAuthFormSubmit();
        }
    },
    auth: {
        html: 'auth/user-auth.html',
        js: async () => {
            const mod = await import('../auth/user-auth.js');
            if (mod.handleAuthFormSubmit) mod.handleAuthFormSubmit();
        }
    }
};

async function navigateTo(route) {
    if (!routes[route]) {
        appContainer.innerHTML = '<h2>404 Page Not Found</h2>';
        return;
    }

    try {
        const response = await fetch(routes[route].html);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const html = await response.text();
        appContainer.innerHTML = html;
        if (routes[route].js) {
            await routes[route].js();
        }
    } catch (error) {
        let errorMsg = `<h2>Failed to load module.</h2><p>${error.message}</p>`;
        if (window.location.protocol === 'file:') {
            errorMsg += '<p style="color:red">Run this app with a local server (like Live Server or http-server).</p>';
        }
        console.error(`Failed to load module for route ${route}:`, error);
        appContainer.innerHTML = errorMsg;
    }
}

// Update navbar when logged in/out
function updateNav(loggedIn) {
    navLinks.forEach((link) => {
        if (link.id === 'nav-auth') {
            link.style.display = loggedIn ? 'none' : 'inline-block';
        }
            // Hide portfolio, deposit, and reports links before login
            if (['nav-portfolio', 'nav-deposit', 'nav-reports'].includes(link.id)) {
                link.style.display = loggedIn ? 'inline-block' : 'none';
            }
    });
    if (document.getElementById('account-nav')) {
        document.getElementById('account-nav').style.display = loggedIn ? 'inline-block' : 'none';
        document.getElementById('account-nav').parentElement.style.display = loggedIn ? 'inline-block' : 'none';
    }
}

function checkLoginStatus() {
    const token = localStorage.getItem('userToken');
    const loggedIn = !!token;
    updateNav(loggedIn);
    if (loggedIn) {
        showAccountNav();
    } else {
        hideAccountNav();
    }
    return loggedIn;
}

// ===================== Initialize =====================
document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();
    navigateTo(checkLoginStatus() ? 'dashboard' : 'auth');
});

navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const route = e.target.id.replace('nav-', '');
        navigateTo(route);
    });
});

if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        checkLoginStatus();
        navigateTo('auth');
        const authForms = document.getElementById('auth-forms');
        const depositSection = document.getElementById('deposit-section');
        if (authForms) authForms.style.display = 'block';
        if (depositSection) depositSection.style.display = 'none';
    });
}

// Make updateNav globally available
window.updateNav = updateNav;
