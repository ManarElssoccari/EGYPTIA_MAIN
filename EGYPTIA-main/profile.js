/* Profile UI: save to API (multipart), password change, avatar preview. */

document.addEventListener('DOMContentLoaded', function () {
    var origin = window.API_ORIGIN || '';

    var logoutBtn = document.getElementById('profileLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('userId');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userName');
            window.location.href = 'index.html';
        });
    }

    function showToast(message, type) {
        var existing = document.querySelector('.profile-toast');
        if (existing) existing.remove();
        var toast = document.createElement('div');
        toast.className = 'profile-toast profile-toast--' + type;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(function () {
            toast.classList.add('profile-toast--visible');
        }, 10);
        setTimeout(function () {
            toast.classList.remove('profile-toast--visible');
            setTimeout(function () {
                toast.remove();
            }, 300);
        }, 3000);
    }

    async function patchUserProfile(includeAvatar) {
        var token = localStorage.getItem('accessToken');
        if (!token) {
            window.location.href = 'login.html';
            return { ok: false };
        }
        var fd = new FormData();
        fd.append('firstName', document.getElementById('profileFirstName').value.trim());
        fd.append('lastName', document.getElementById('profileLastName').value.trim());
        fd.append('phone', document.getElementById('profilePhone').value.trim());
        fd.append('location', document.getElementById('profileLocation').value.trim());
        var dobEl = document.getElementById('profileDob');
        fd.append('dateOfBirth', dobEl && dobEl.value ? dobEl.value : '');
        var secEmail = document.getElementById('securityEmail').value.trim();
        if (secEmail) {
            fd.append('email', secEmail);
        }
        var avatarInput = document.getElementById('avatarInput');
        if (includeAvatar && avatarInput && avatarInput.files[0]) {
            fd.append('picture', avatarInput.files[0]);
        }
        var res = await fetch(origin + '/api/user/update', {
            method: 'PATCH',
            headers: { Authorization: 'Bearer ' + token },
            body: fd,
        });
        var data = {};
        try {
            data = await res.json();
        } catch (e) {
            data = { message: 'Invalid server response' };
        }
        if (!res.ok) {
            showToast(data.message || 'Could not save profile', 'error');
            return { ok: false, data: data };
        }
        return { ok: true, data: data };
    }

    function refreshSidebarFromForm() {
        var fn = document.getElementById('profileFirstName').value.trim();
        var ln = document.getElementById('profileLastName').value.trim();
        var name = (fn + ' ' + ln).trim() || 'Traveler';
        var sn = document.getElementById('sidebarDisplayName');
        if (sn) sn.textContent = name;
        var loc = document.getElementById('profileLocation').value.trim();
        var sl = document.getElementById('sidebarLocation');
        if (sl) sl.textContent = loc || 'Add your location in profile';
        localStorage.setItem('userName', name);
    }

    // ── Avatar upload (preview; upload on Save) ─────────────────
    var avatarEditBtn = document.getElementById('avatarEditBtn');
    var avatarInput = document.getElementById('avatarInput');
    var avatarImg = document.getElementById('avatarImg');

    if (avatarEditBtn && avatarInput && avatarImg) {
        avatarEditBtn.addEventListener('click', function () {
            avatarInput.click();
        });
        avatarInput.addEventListener('change', function () {
            var file = this.files[0];
            if (file && file.type.startsWith('image/')) {
                var reader = new FileReader();
                reader.onload = function (e) {
                    avatarImg.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // ── Sidebar navigation highlighting ───────────────────────
    document.querySelectorAll('.profile-nav-item').forEach(function (item) {
        item.addEventListener('click', function () {
            document.querySelectorAll('.profile-nav-item').forEach(function (n) {
                n.classList.remove('active');
            });
            this.classList.add('active');
        });
    });

    // ── Profile form ───────────────────────────────────────────
    var profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            var fn = document.getElementById('profileFirstName').value.trim();
            var ln = document.getElementById('profileLastName').value.trim();
            if (!fn || !ln) {
                showToast('Please enter your first and last name.', 'error');
                return;
            }
            var result = await patchUserProfile(true);
            if (!result.ok) return;
            showToast('Profile saved.', 'success');
            refreshSidebarFromForm();
            var email = document.getElementById('securityEmail').value.trim();
            window.__EGYPTIA_PROFILE_EMAIL__ = email;
            localStorage.setItem('userEmail', email);
            if (result.data && result.data.picture && avatarImg) {
                avatarImg.src = result.data.picture;
            } else {
                try {
                    var token = localStorage.getItem('accessToken');
                    var r = await fetch((origin || '') + '/api/user/profile', {
                        headers: { Authorization: 'Bearer ' + token },
                    });
                    if (r.ok) {
                        var u = await r.json();
                        if (u.picture && avatarImg) avatarImg.src = u.picture;
                    }
                } catch (err) {
                    /* ignore */
                }
            }
            if (avatarInput) avatarInput.value = '';
        });
    }

    // ── Security: password + email ─────────────────────────────
    var securityForm = document.getElementById('securityForm');
    if (securityForm) {
        securityForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            var token = localStorage.getItem('accessToken');
            var newPwd = document.getElementById('securityPassword').value;
            var curPwd = document.getElementById('securityCurrentPassword').value;
            var conf = document.getElementById('securityConfirmPassword').value;
            var email = document.getElementById('securityEmail').value.trim();
            var loaded = window.__EGYPTIA_PROFILE_EMAIL__ || '';
            var didSomething = false;

            if (newPwd) {
                if (!curPwd) {
                    showToast('Enter your current password to set a new one.', 'error');
                    return;
                }
                if (newPwd !== conf) {
                    showToast('New passwords do not match.', 'error');
                    return;
                }
                var pr = await fetch(origin + '/api/user/changepassword', {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: 'Bearer ' + token,
                    },
                    body: JSON.stringify({ oldPassword: curPwd, newPassword: newPwd }),
                });
                var pd = {};
                try {
                    pd = await pr.json();
                } catch (err) {
                    pd = {};
                }
                if (!pr.ok) {
                    showToast(pd.message || 'Password update failed', 'error');
                    return;
                }
                showToast('Password updated.', 'success');
                document.getElementById('securityPassword').value = '';
                document.getElementById('securityConfirmPassword').value = '';
                document.getElementById('securityCurrentPassword').value = '';
                didSomething = true;
            }

            if (email && email !== loaded) {
                var fn = document.getElementById('profileFirstName').value.trim();
                var ln = document.getElementById('profileLastName').value.trim();
                if (!fn || !ln) {
                    showToast('Fill first and last name in Profile before changing email.', 'error');
                    return;
                }
                var result = await patchUserProfile(false);
                if (!result.ok) return;
                window.__EGYPTIA_PROFILE_EMAIL__ = email;
                localStorage.setItem('userEmail', email);
                showToast('Email updated.', 'success');
                didSomething = true;
                if (result.data && result.data.picture) {
                    var av = document.getElementById('avatarImg');
                    if (av) av.src = result.data.picture;
                }
            }

            if (!didSomething && !newPwd) {
                showToast('Enter a new password or change your email to update security.', 'error');
            }
        });
    }
});
