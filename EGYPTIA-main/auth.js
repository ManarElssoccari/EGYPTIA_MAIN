/* ============================================================
   EGYPTia – Auth API (Login & Sign Up)
   Connects to the Express backend running on port 8080
   ============================================================ */

const API_BASE = `${window.API_ORIGIN || ''}/api/auth`;

/* ── Helpers ─────────────────────────────────────────────── */

function showMessage(form, message, isError = true) {
    let msgEl = form.querySelector('.auth-message');
    if (!msgEl) {
        msgEl = document.createElement('p');
        form.appendChild(msgEl);
    }
    msgEl.textContent = message;
    msgEl.className = `auth-message ${isError ? 'auth-message--error' : 'auth-message--success'}`;
}

function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.textContent = loading ? 'Please wait…' : btn.dataset.label;
}

function getNextUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const next = params.get('next');
        if (!next) return '';
        // Only allow same-site relative redirects
        if (next.startsWith('/') || next.startsWith('./') || /^[a-zA-Z0-9_\-./?=&%]+$/.test(next)) {
            return next;
        }
    } catch (_) {}
    return '';
}

/* ── LOGIN ───────────────────────────────────────────────── */

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.dataset.label = loginBtn.textContent;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email    = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        setLoading(loginBtn, true);

        try {
            const res  = await fetch(`${API_BASE}/login`, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ email, password }),
            });
            let data = {};
            try {
                data = await res.json();
            } catch {
                data = {
                    message:
                        'Bad response from server. Open the site from the API URL (e.g. http://127.0.0.1:8000/login.html) or set localStorage EGYPTIA_API_ORIGIN to your backend port.',
                };
            }

            if (!res.ok) {
                showMessage(
                    loginForm,
                    data.message ||
                        ('Login failed (' + res.status + '). Check email/password and that the API is running on the correct port.'),
                );
            } else {
                localStorage.setItem('accessToken', data.accessToken);
                localStorage.setItem('userId',      data.id);
                localStorage.setItem('userEmail',   data.email);
                localStorage.setItem('userRole',    data.role || 'user');
                localStorage.setItem('userName',    data.name || '');
                if (data.role === 'admin') {
                    showMessage(loginForm, 'Administrator account — opening control panel…', false);
                    setTimeout(() => { window.location.href = '/admin/index.html'; }, 800);
                } else {
                    showMessage(loginForm, 'Welcome back! Loading your bookings…', false);
                    setTimeout(() => {
                        const next = getNextUrl();
                        window.location.href = next || 'my-bookings.html';
                    }, 700);
                }
            }
        } catch {
            showMessage(loginForm, 'Network error. Make sure the server is running.');
        } finally {
            setLoading(loginBtn, false);
        }
    });
}

/* ── SIGN UP ─────────────────────────────────────────────── */

const signupForm = document.getElementById('signupForm');
if (signupForm) {
    const signupBtn = document.getElementById('signupBtn');
    signupBtn.dataset.label = signupBtn.textContent;

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = document.getElementById('signupFirstName').value.trim();
        const lastName  = document.getElementById('signupLastName').value.trim();
        const email     = document.getElementById('signupEmail').value.trim();
        const password  = document.getElementById('signupPassword').value;

        setLoading(signupBtn, true);

        try {
            const res  = await fetch(`${API_BASE}/signup`, {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ firstName, lastName, email, password }),
            });
            let data = {};
            try {
                data = await res.json();
            } catch {
                data = { message: 'Bad response from server. Check API URL / port (see login page notes).' };
            }

            if (!res.ok) {
                showMessage(signupForm, data.message || 'Sign up failed. Please try again.');
            } else {
                showMessage(signupForm, 'Account created! Redirecting to login…', false);
                setTimeout(() => { window.location.href = 'login.html'; }, 1500);
            }
        } catch {
            showMessage(signupForm, 'Network error. Make sure the server is running.');
        } finally {
            setLoading(signupBtn, false);
        }
    });
}
