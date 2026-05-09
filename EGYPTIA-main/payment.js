/* ============================================================
   Payment & Confirmation Page JavaScript – EGYPTia
   ============================================================ */

const API_BASE = window.API_ORIGIN || '';
const PRICE_PER_PERSON = 20; // must match backend (noOfGuests * 20)

document.addEventListener('DOMContentLoaded', function () {

    // ══════════════════════════════════════════════════════════
    // PAYMENT PAGE LOGIC
    // ══════════════════════════════════════════════════════════

    const confirmBtn = document.getElementById('confirmBookingBtn');

    if (confirmBtn) {
        // Require login to access booking/payment (not only on confirm click)
        const existingToken = localStorage.getItem('accessToken');
        if (!existingToken) {
            const next = window.location.pathname + window.location.search + window.location.hash;
            window.location.href = 'login.html?next=' + encodeURIComponent(next);
            return;
        }

        confirmBtn.dataset.label = confirmBtn.textContent.trim();
        document.addEventListener('egyptia-lang-applied', function () {
            confirmBtn.dataset.label = confirmBtn.textContent.trim();
        });

        // ── Place catalog (all bookable destinations) ─────────
        const urlParams  = new URLSearchParams(window.location.search);
        const placeParam = urlParams.get('place') || 'Grand Egyptian Museum';

        const summaryPlaceHidden = document.getElementById('summaryPlace');
        const summaryPlaceSelect = document.getElementById('summaryPlaceSelect');

        function findPlaceByQuery(q) {
            if (q == null || q === '') return null;
            const raw = decodeURIComponent(String(q).replace(/\+/g, ' ')).trim();
            const places = window.EGYPTIA_PLACES || {};
            for (const k of Object.keys(places)) {
                const p = places[k];
                if (!p) continue;
                if (p.slug === raw || p.bookName === raw || k === raw) return p;
            }
            const low = raw.toLowerCase();
            for (const k of Object.keys(places)) {
                const p = places[k];
                if (!p) continue;
                if (p.bookName && p.bookName.toLowerCase() === low) return p;
                if (p.slug && p.slug.toLowerCase() === low) return p;
            }
            return { bookName: raw, pageTitle: raw, pageTitleAr: null, slug: null };
        }

        function placeLabel(p) {
            if (!p) return '';
            const ar = document.documentElement && document.documentElement.lang === 'ar';
            if (ar && p.pageTitleAr) return p.pageTitleAr;
            return p.pageTitle || p.bookName || '';
        }

        function buildSummaryPlaceOptions(selectedBookName) {
            if (!summaryPlaceSelect) return;
            const places = window.EGYPTIA_PLACES || {};
            const keys = Object.keys(places);
            keys.sort(function (a, b) {
                return (places[a].bookName || '').localeCompare(places[b].bookName || '', undefined, { sensitivity: 'base' });
            });
            const prev = selectedBookName || (summaryPlaceHidden && summaryPlaceHidden.value) || '';
            summaryPlaceSelect.innerHTML = '';
            const opt0 = document.createElement('option');
            opt0.value = '';
            opt0.textContent = '—';
            summaryPlaceSelect.appendChild(opt0);
            keys.forEach(function (k) {
                const p = places[k];
                if (!p || !p.bookName) return;
                const o = document.createElement('option');
                o.value = p.bookName;
                o.textContent = placeLabel(p);
                summaryPlaceSelect.appendChild(o);
            });
            if (prev && !Array.from(summaryPlaceSelect.options).some(function (o) { return o.value === prev; })) {
                const o = document.createElement('option');
                o.value = prev;
                o.textContent = prev;
                summaryPlaceSelect.appendChild(o);
            }
            if (prev) {
                summaryPlaceSelect.value = prev;
            }
            if (summaryPlaceHidden) summaryPlaceHidden.value = summaryPlaceSelect.value || prev;
        }

        const resolvedPlace = findPlaceByQuery(placeParam);
        const initialBookName = resolvedPlace && resolvedPlace.bookName ? resolvedPlace.bookName : placeParam;
        if (summaryPlaceHidden) summaryPlaceHidden.value = initialBookName;
        buildSummaryPlaceOptions(initialBookName);

        if (summaryPlaceSelect) {
            summaryPlaceSelect.addEventListener('change', function () {
                if (summaryPlaceHidden) summaryPlaceHidden.value = summaryPlaceSelect.value;
            });
        }

        document.addEventListener('egyptia-lang-applied', function () {
            const sel = (summaryPlaceSelect && summaryPlaceSelect.value) || (summaryPlaceHidden && summaryPlaceHidden.value) || initialBookName;
            buildSummaryPlaceOptions(sel);
        });

        // ── localStorage helpers ───────────────────────────────
        function _storageKey() {
            // Scope cards to the logged-in user so different accounts don't share
            const token = localStorage.getItem('accessToken') || 'guest';
            // Use the first 16 chars of the token as a lightweight user key
            return 'egyptia_saved_cards_' + token.substring(0, 16);
        }
        function loadCards() {
            try { return JSON.parse(localStorage.getItem(_storageKey()) || '[]'); }
            catch (e) { return []; }
        }
        function saveCards(cards) {
            localStorage.setItem(_storageKey(), JSON.stringify(cards));
        }

        // ── Card brand icon helper ─────────────────────────────
        function brandIcon(num) {
            // num is last-4 or full number — use first digit of full num if available
            const first = (num + '').replace(/\s/g, '')[0];
            if (first === '4') return '<i class="fa-brands fa-cc-visa" style="font-size:1.6rem;color:#1a1f71;"></i>';
            if (first === '5') return '<i class="fa-brands fa-cc-mastercard" style="font-size:1.6rem;color:#eb001b;"></i>';
            if (first === '3') return '<i class="fa-brands fa-cc-amex" style="font-size:1.6rem;color:#007bc1;"></i>';
            if (first === '6') return '<i class="fa-brands fa-cc-discover" style="font-size:1.6rem;color:#f76f20;"></i>';
            return '<i class="fa-brands fa-credit-card" style="font-size:1.6rem;color:#555;"></i>';
        }

        // ── Render card list ───────────────────────────────────
        const cardList = document.getElementById('cardList');
        function payT(k, fb) {
            return window.EGYPTIA_T ? window.EGYPTIA_T(k, fb) : fb;
        }

        function syncConfirmButton() {
            if (!confirmBtn) return;
            if (confirmBtn.getAttribute('data-processing') === '1') return;
            const hasCard = loadCards().length > 0;
            confirmBtn.disabled = !hasCard;
            confirmBtn.title = hasCard ? '' : payT('payment.card_required_short', 'Add a card below to confirm your booking.');
        }

        function renderCards() {
            const cards = loadCards();
            if (!cardList) return;
            cardList.innerHTML = '';
            if (cards.length === 0) {
                var noCard = payT('payment.no_cards', 'No saved cards. Add one below.');
                cardList.innerHTML =
                    '<p class="no-cards-msg" style="color:#888;font-size:.9rem;margin:.5rem 0;">' + noCard + '</p>';
                syncConfirmButton();
                return;
            }
            cards.forEach(function (card, idx) {
                const id = 'saved_card_' + idx;
                const label = document.createElement('label');
                label.className = 'card-item' + (idx === 0 ? ' selected' : '');
                label.htmlFor = id;
                const expLbl = payT('pay.expires', 'Expires');
                const remLbl = payT('pay.remove', 'Remove');
                const remAria = payT('pay.remove_aria', 'Remove card');
                label.innerHTML = `
                    <input type="radio" name="payCard" id="${id}" class="card-radio" ${idx === 0 ? 'checked' : ''} />
                    <span class="card-logo">${brandIcon(card.fullNum || card.last4)}</span>
                    <span class="card-number">&bull;&bull;&bull;&bull; ${card.last4}</span>
                    <span class="card-expiry">${expLbl} ${card.expiry}</span>
                    <button class="card-remove" type="button" aria-label="${remAria}" data-idx="${idx}">${remLbl}</button>
                `;
                label.querySelector('.card-remove').addEventListener('click', function (e) {
                    e.stopPropagation();
                    e.preventDefault();
                    const i = parseInt(this.dataset.idx, 10);
                    const updated = loadCards();
                    updated.splice(i, 1);
                    saveCards(updated);
                    renderCards();
                });
                label.addEventListener('click', function () {
                    cardList.querySelectorAll('.card-item').forEach(function (c) { c.classList.remove('selected'); });
                    label.classList.add('selected');
                });
                cardList.appendChild(label);
            });
            syncConfirmButton();
        }
        renderCards();
        document.addEventListener('egyptia-lang-applied', function () { renderCards(); });

        // ── Toggle add card form ───────────────────────────────
        const addToggle = document.getElementById('addPaymentToggle');
        const addForm   = document.getElementById('addCardForm');
        if (addToggle && addForm) {
            addToggle.addEventListener('click', function () {
                const open = addForm.classList.toggle('visible');
                addToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
            addToggle.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    addToggle.click();
                }
            });
        }

        // ── Format card number input ───────────────────────────
        const cardNumInput = document.getElementById('cardNumber');
        if (cardNumInput) {
            cardNumInput.addEventListener('input', function () {
                let v = this.value.replace(/\D/g, '').substring(0, 16);
                this.value = v.replace(/(.{4})/g, '$1 ').trim();
            });
        }

        // ── Format expiry input ────────────────────────────────
        const expiryInput = document.getElementById('cardExpiry');
        if (expiryInput) {
            expiryInput.addEventListener('input', function () {
                let v = this.value.replace(/\D/g, '').substring(0, 4);
                if (v.length >= 3) v = v.substring(0, 2) + '/' + v.substring(2);
                this.value = v;
            });
        }

        // ── Save new card (persists to localStorage) ───────────
        const saveCardBtn = document.getElementById('saveCardBtn');
        if (saveCardBtn) {
            saveCardBtn.addEventListener('click', function () {
                const rawNum = (document.getElementById('cardNumber')?.value || '').replace(/\s/g, '');
                const expiry = document.getElementById('cardExpiry')?.value || '';
                if (rawNum.length < 12 || !expiry) {
                    alert(payT('payment.card_invalid', 'Please enter a valid card number and expiry date.'));
                    return;
                }
                const last4 = rawNum.slice(-4);
                const cards = loadCards();
                cards.push({ last4, expiry, fullNum: rawNum[0] }); // store only first digit for brand detection
                saveCards(cards);
                renderCards();
                ['cardName', 'cardNumber', 'cardExpiry', 'cardCVV'].forEach(function (id) {
                    const el = document.getElementById(id);
                    if (el) el.value = '';
                });
                addForm?.classList.remove('visible');
                addToggle?.setAttribute('aria-expanded', 'false');
            });
        }

        // ── Update subtotal based on guest count ───────────────
        const summaryGuests = document.getElementById('summaryGuests');
        const subtotalEl    = document.getElementById('subtotalDisplay');
        if (summaryGuests && subtotalEl) {
            // Set initial subtotal
            subtotalEl.textContent = '$' + (PRICE_PER_PERSON * parseInt(summaryGuests.value, 10)).toFixed(2);
            summaryGuests.addEventListener('change', function () {
                const count = parseInt(this.value, 10) || 1;
                subtotalEl.textContent = '$' + (PRICE_PER_PERSON * count).toFixed(2);
            });
        }

        // ── Confirm Booking → POST to backend then redirect ────
        confirmBtn.addEventListener('click', async function () {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                window.location.href = 'login.html';
                return;
            }

            if (loadCards().length === 0) {
                alert(payT('payment.card_required', 'You must add a payment card before confirming your booking.'));
                return;
            }
            const selectedRadio = document.querySelector('input[name="payCard"]:checked');
            if (!selectedRadio) {
                alert(payT('payment.select_card', 'Please select a saved card to pay with.'));
                return;
            }

            const date   = document.getElementById('summaryDate')?.value || '';
            const guests = parseInt(document.getElementById('summaryGuests')?.value || '1', 10);
            const place  = document.getElementById('summaryPlace')?.value || placeParam;
            const total  = document.getElementById('subtotalDisplay')?.textContent || ('$' + PRICE_PER_PERSON);

            if (!date) {
                alert(payT('payment.date_required', 'Please select a date before confirming your booking.'));
                return;
            }

            const paymentMethod = 'card';

            // Disable button while request is in flight
            confirmBtn.setAttribute('data-processing', '1');
            confirmBtn.disabled    = true;
            confirmBtn.textContent = payT('payment.processing', 'Processing…');

            try {
                const res  = await fetch(`${API_BASE}/api/ticket/booking`, {
                    method:  'POST',
                    headers: {
                        'Content-Type':  'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        place,
                        date,
                        noOfGuests:    guests,
                        paymentMethod,
                    }),
                });

                const data = await res.json();

                if (res.status === 401 || res.status === 403) {
                    // Token expired or invalid → send to login
                    localStorage.removeItem('accessToken');
                    window.location.href = 'login.html';
                    return;
                }

                if (!res.ok) {
                    alert(data.message || payT('payment.booking_failed', 'Booking failed. Please try again.'));
                    confirmBtn.removeAttribute('data-processing');
                    confirmBtn.textContent   = confirmBtn.dataset.label || payT('payment.confirm', 'Confirm booking');
                    syncConfirmButton();
                    return;
                }

                // Success → redirect to confirmation page with real booking data
                const bookingId = data.booking?._id || '';
                const bookingStatus = data.booking?.status || 'pending';
                const params    = new URLSearchParams({
                    date,
                    guests:    String(guests),
                    total,
                    place,
                    bookingId,
                    status: bookingStatus,
                });
                window.location.href = 'booking-confirmation.html?' + params.toString();

            } catch (err) {
                alert(payT('payment.network_error', 'Network error. Make sure the backend server is running.'));
                confirmBtn.removeAttribute('data-processing');
                confirmBtn.textContent   = confirmBtn.dataset.label || payT('payment.confirm', 'Confirm booking');
                syncConfirmButton();
            }
        });
    }

    // ══════════════════════════════════════════════════════════
    // CONFIRMATION PAGE LOGIC  (booking-confirmation.html)
    // ══════════════════════════════════════════════════════════

    const ticketDate   = document.getElementById('ticketDate');
    const ticketGuests = document.getElementById('ticketGuests');
    const ticketTotal  = document.getElementById('ticketTotal');
    const ticketId     = document.getElementById('ticketId');
    const ticketDest   = document.getElementById('ticketDest');

    if (ticketDate) {
        const params = new URLSearchParams(window.location.search);

        function tConfirm(key, fallbackHtml) {
            try {
                var d = window.__EGYPTIA_I18N__ && window.__EGYPTIA_I18N__.dict;
                if (d && d[key]) return d[key];
            } catch (_) {}
            return fallbackHtml;
        }

        function applyConfirmationMessage() {
            const st = (params.get('status') || '').toLowerCase();
            const msgEl = document.querySelector('.confirmation-message');
            if (!msgEl) return;
            if (st === 'pending') {
                msgEl.innerHTML = tConfirm(
                    'confirm.msg_pending',
                    'Thank you! Your booking was received and is <strong>pending confirmation</strong>. You will be notified once it is approved. You can review it anytime under My Bookings.'
                );
            } else if (st === 'confirmed') {
                msgEl.innerHTML = tConfirm(
                    'confirm.msg_confirmed',
                    'Thank you! Your booking is <strong>confirmed</strong>. You can print this page as your receipt and get ready for an unforgettable experience.'
                );
            } else {
                msgEl.innerHTML = tConfirm(
                    'confirm.msg_default',
                    'Thank you for your purchase! Your payment was successful. You can<br />now print your ticket and get ready for an unforgettable experience.'
                );
            }
        }

        applyConfirmationMessage();
        document.addEventListener('egyptia-lang-applied', applyConfirmationMessage);

        // Destination
        if (ticketDest && params.get('place')) {
            ticketDest.textContent = params.get('place');
        }

        // Date
        if (params.get('date')) {
            const d = new Date(params.get('date'));
            const loc = document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-GB';
            ticketDate.textContent = isNaN(d) ? params.get('date') : d.toLocaleDateString(loc);
        }

        // Guests
        if (params.get('guests')) {
            const g = parseInt(params.get('guests'), 10);
            var dct = window.__EGYPTIA_I18N__ && window.__EGYPTIA_I18N__.dict;
            var suf =
                g === 1
                    ? (dct && dct['confirm.one_adult']) || ' Adult'
                    : (dct && dct['confirm.n_adults']) || ' Adults';
            ticketGuests.textContent = g + suf;
        }

        // Total
        if (params.get('total')) {
            ticketTotal.textContent = params.get('total');
        }

        // Booking ID – use real MongoDB _id if available, else generate a display fallback
        if (ticketId) {
            const realId = params.get('bookingId');
            if (realId) {
                // Show last 8 chars of the MongoDB ObjectId for readability
                ticketId.textContent = 'EGY-' + realId.slice(-8).toUpperCase();
                ticketId.title       = realId; // full ID on hover
            } else {
                ticketId.textContent = 'EGY-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
            }
        }
    }

});
