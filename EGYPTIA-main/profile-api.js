/* Loads profile + bookings after login; redirects admins and guests without a token. */

(function () {
    document.addEventListener('DOMContentLoaded', async function () {
        var token = localStorage.getItem('accessToken');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        var origin = window.API_ORIGIN || '';
        var headers = { Authorization: 'Bearer ' + token };

        function dateInputValue(raw) {
            if (raw == null || raw === '') return '';
            var s = String(raw);
            var m = s.match(/^(\d{4}-\d{2}-\d{2})/);
            if (m) return m[1];
            var d = new Date(s);
            return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
        }

        function formatDate(raw) {
            if (!raw) return '—';
            var d = new Date(raw);
            return isNaN(d.getTime()) ? raw : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        }

        /* ── Load profile ───────────────────────────────────────── */
        try {
            var res = await fetch(origin + '/api/user/profile', { headers: headers });
            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('accessToken');
                window.location.href = 'login.html';
                return;
            }
            if (!res.ok) {
                console.error('Profile load failed', res.status);
                return;
            }
            var u = await res.json();
            if (u.role === 'admin') {
                window.location.href = '/admin/index.html';
                return;
            }

            window.__EGYPTIA_PROFILE_EMAIL__ = u.email || '';

            var fullName = ((u.firstName || '') + ' ' + (u.lastName || '')).trim();
            var displayName = fullName || 'Traveler';

            var sideName = document.getElementById('sidebarDisplayName');
            if (sideName) sideName.textContent = displayName;

            var locEl = document.getElementById('sidebarLocation');
            if (locEl) {
                locEl.textContent = (u.location && u.location.trim()) ? u.location.trim() : 'Add your location in profile';
            }

            var memEl = document.getElementById('sidebarMemberSince');
            if (memEl) {
                if (u.createdAt) {
                    var d = new Date(u.createdAt);
                    memEl.textContent =
                        'Member since ' +
                        d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
                } else {
                    memEl.textContent = 'Welcome to EGYPTia';
                }
            }

            var pf = document.getElementById('profileFirstName');
            if (pf) pf.value = u.firstName || '';
            var pl = document.getElementById('profileLastName');
            if (pl) pl.value = u.lastName || '';

            var dob = document.getElementById('profileDob');
            if (dob) dob.value = dateInputValue(u.dateOfBirth);

            var phone = document.getElementById('profilePhone');
            if (phone) phone.value = u.phone || '';

            var loc = document.getElementById('profileLocation');
            if (loc) loc.value = u.location || '';

            var secEmail = document.getElementById('securityEmail');
            if (secEmail) secEmail.value = u.email || '';

            if (u.picture) {
                var img = document.getElementById('avatarImg');
                if (img) img.src = u.picture;
            }

            localStorage.setItem('userName', displayName);
            localStorage.setItem('userEmail', u.email || '');
        } catch (e) {
            console.error(e);
        }

        /* ── Load bookings ──────────────────────────────────────── */
        var container = document.getElementById('bookingsContainer');

        function statusBadgeHtml(status) {
            var cls = 'booking-badge--' + (status || 'confirmed').toLowerCase();
            var icon = status === 'cancelled' ? 'fa-xmark' : 'fa-circle-check';
            return '<span class="booking-badge ' + cls + '"><i class="fa-solid ' + icon + '"></i> ' +
                (status ? (status.charAt(0).toUpperCase() + status.slice(1)) : 'Confirmed') + '</span>';
        }

        function renderBookings(bookings) {
            if (!container) return;
            if (!bookings || bookings.length === 0) {
                container.innerHTML =
                    '<div class="booking-empty">' +
                    '<i class="fa-solid fa-ticket booking-empty-icon"></i>' +
                    '<p>You have no bookings yet.</p>' +
                    '<a href="tour-detail.html" class="btn-book-now">Book a Tour</a>' +
                    '</div>';
                return;
            }

            var html = '<div class="booking-cards">';
            bookings.forEach(function (b) {
                var isCancelled = (b.status || '').toLowerCase() === 'cancelled';
                html += '<div class="booking-card' + (isCancelled ? ' booking-card--cancelled' : '') + '" data-id="' + b._id + '">';

                /* Left stripe accent */
                html += '<div class="booking-card-accent"></div>';

                /* Header row */
                html += '<div class="booking-card-header">';
                html += '<div class="booking-card-title"><i class="fa-solid fa-location-dot"></i> ' + (b.place || 'Tour') + '</div>';
                html += statusBadgeHtml(b.status);
                html += '</div>';

                /* Details grid */
                html += '<div class="booking-card-grid">';
                html += '<div class="booking-card-item"><span class="bci-label">Date</span><span class="bci-value">' + formatDate(b.date) + '</span></div>';
                html += '<div class="booking-card-item"><span class="bci-label">Guests</span><span class="bci-value">' + (b.noOfGuests || 1) + '</span></div>';
                html += '<div class="booking-card-item"><span class="bci-label">Total Paid</span><span class="bci-value bci-value--price">$' + ((b.cost || 0).toFixed(2)) + '</span></div>';
                html += '<div class="booking-card-item"><span class="bci-label">Payment</span><span class="bci-value">' + (b.paymentMethod || 'Card') + '</span></div>';
                html += '</div>';

                /* Booking ID */
                html += '<div class="booking-card-id">Booking ID: <code>' + b._id + '</code></div>';

                /* Cancel button (only for confirmed) */
                if (!isCancelled) {
                    html += '<button class="booking-cancel-btn" data-id="' + b._id + '"><i class="fa-solid fa-ban"></i> Cancel Booking</button>';
                }

                html += '</div>'; /* .booking-card */
            });
            html += '</div>'; /* .booking-cards */
            container.innerHTML = html;

            /* Wire cancel buttons */
            container.querySelectorAll('.booking-cancel-btn').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    var id = btn.dataset.id;
                    if (!confirm('Are you sure you want to cancel this booking?')) return;
                    btn.disabled = true;
                    btn.textContent = 'Cancelling…';
                    try {
                        var r = await fetch(origin + '/api/ticket/cancel', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                            body: JSON.stringify({ id: id }),
                        });
                        if (r.ok) {
                            var card = container.querySelector('.booking-card[data-id="' + id + '"]');
                            if (card) {
                                card.classList.add('booking-card--cancelled');
                                var badge = card.querySelector('.booking-badge');
                                if (badge) badge.outerHTML = statusBadgeHtml('cancelled');
                                btn.remove();
                            }
                        } else {
                            var errData = await r.json().catch(function() { return {}; });
                            alert(errData.message || 'Could not cancel booking.');
                            btn.disabled = false;
                            btn.innerHTML = '<i class="fa-solid fa-ban"></i> Cancel Booking';
                        }
                    } catch (err) {
                        alert('Network error. Please try again.');
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fa-solid fa-ban"></i> Cancel Booking';
                    }
                });
            });
        }

        try {
            var bRes = await fetch(origin + '/api/ticket/', { headers: headers });
            if (bRes.ok) {
                var bookings = await bRes.json();
                renderBookings(bookings);
            } else {
                if (container) container.innerHTML = '<p class="booking-empty">Could not load bookings.</p>';
            }
        } catch (err) {
            console.error('Bookings fetch error:', err);
            if (container) container.innerHTML = '<p class="booking-empty">Could not load bookings.</p>';
        }
    });
})();

