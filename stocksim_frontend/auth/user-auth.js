// A simple function to make API calls
const apiCall = async (url, method, body) => {
    try {
        // Add Authorization header if token exists and not for /auth endpoints
        const headers = {
            'Content-Type': 'application/json',
        };
        const token = localStorage.getItem('userToken');
        if (token && !url.includes('/api/auth/')) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(url, {
            method: method,
            headers,
            body: JSON.stringify(body)
        });
        // Use text for registration and deposit endpoints, json for others
        let data;
        if (url.includes('/api/auth/register') || url.includes('/api/users/deposit')) {
            data = await response.text();
            if (!response.ok) {
                throw new Error(data || 'Something went wrong');
            }
            return { message: data };
        } else {
            data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }
            return data;
        }
    } catch (error) {
        console.error('API call failed:', error);
        return { error: true, message: error.message };
    }
};

// Attach registration event listener after HTML is loaded
export function handleAuthFormSubmit() {
    // Modern auth UI: show login by default, switch to register on link click
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const showRegisterLink = document.getElementById('show-register-link');
    const showLoginLink = document.getElementById('show-login-link');

    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
        });
    }
    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('reg-email');
            const passwordInput = document.getElementById('reg-password');
            const button = e.target.querySelector('button[type="submit"]');
            const messageEl = document.getElementById('reg-message');

            button.disabled = true;
            messageEl.textContent = '';

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                messageEl.textContent = 'Please enter both email and password.';
                messageEl.style.color = 'red';
                button.disabled = false;
                return;
            }

            try {
                const registrationRequest = { email, password };
                const result = await apiCall('http://localhost:8080/api/auth/register', 'POST', registrationRequest);

                if (result.error) {
                    messageEl.textContent = `Registration failed: ${result.message}`;
                    messageEl.style.color = 'red';
                } else {
                    messageEl.textContent = result.message || 'Registration successful! You can now log in.';
                    messageEl.style.color = 'green';
                    emailInput.value = '';
                    passwordInput.value = '';
                }
            } catch (err) {
                messageEl.textContent = 'Registration failed: Unexpected error.';
                messageEl.style.color = 'red';
            }
            button.disabled = false;
        });
    }
    // Attach login and deposit listeners as before
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            const authRequest = { email, password };
            const result = await apiCall('http://localhost:8080/api/auth/login', 'POST', authRequest);

            const messageEl = document.getElementById('login-message');
            if (result.error) {
                messageEl.textContent = `Login failed: ${result.message}`;
                messageEl.style.color = 'red';
            } else {
                messageEl.textContent = 'Login successful!';
                messageEl.style.color = 'green';

                // Store user info only
                localStorage.setItem('userToken', result.token);
                localStorage.setItem('userId', result.userId);
                // Hide auth forms
                const authForms = document.getElementById('auth-forms');
                if (authForms) authForms.style.display = 'none';
                if (window.showAccountNav) window.showAccountNav();
                setTimeout(() => {
                    if (window.navigateTo) {
                        window.navigateTo('dashboard');
                    } else {
                        // Fallback: reload page or show dashboard manually
                        location.reload();
                    }
                }, 500);
            }
        });
    }
    const depositForm = document.getElementById('deposit-form');
    if (depositForm) {
        depositForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const amount = document.getElementById('deposit-amount').value;
            const userId = localStorage.getItem('userId');

            let depositDto = {};
            if (userId && amount) {
                depositDto = {
                    userId: parseInt(userId),
                    amount: parseFloat(amount)
                };
            } else {
                depositDto = { userId: null, amount: null };
            }

            const result = await apiCall('http://localhost:8080/api/users/deposit', 'PATCH', depositDto);

            const messageEl = document.getElementById('deposit-message');
            if (result.error) {
                messageEl.textContent = `Deposit failed: ${result.message}`;
                messageEl.style.color = 'red';
            } else {
                messageEl.textContent = 'Deposit successful!';
                messageEl.style.color = 'green';
                // Redirect to dashboard after deposit
                setTimeout(() => {
                    if (window.navigateTo) {
                        window.navigateTo('dashboard');
                    } else if (typeof navigateTo === 'function') {
                        navigateTo('dashboard');
                    } else {
                        window.location.reload();
                    }
                }, 1000);
            }
        });
    }
}

// Removed duplicate login event listener. Login logic is handled in handleAuthFormSubmit and now always redirects to dashboard/account after login.

// Handle Deposit
document.getElementById('deposit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = document.getElementById('deposit-amount').value;
    const userId = localStorage.getItem('userId');

    const depositDto = {
        userId: parseInt(userId),
        amount: parseFloat(amount)
    };

    const result = await apiCall('http://localhost:8080/api/users/deposit', 'PATCH', depositDto);

    const messageEl = document.getElementById('deposit-message');
    if (result.error) {
        messageEl.textContent = `Deposit failed: ${result.message}`;
        messageEl.style.color = 'red';
    } else {
        messageEl.textContent = 'Deposit successful!';
        messageEl.style.color = 'green';
    }
});