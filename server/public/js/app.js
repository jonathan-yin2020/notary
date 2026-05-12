// ============ STATE ============
let currentUser = null;
let currentPage = 'home';
let bookings = [];
let selectedDate = new Date();
let calendarMonth = new Date();
let adminTab = 'calendar';

const app = document.getElementById('app');
const adminLink = document.getElementById('admin-link');
const loginLink = document.getElementById('login-link');
const logoutLink = document.getElementById('logout-link');

// ============ TOAST ============
function showToast(msg, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ============ AUTH ============
async function checkAuth() {
    try {
        const res = await fetch('/api/me');
        if (res.ok) {
            currentUser = await res.json();
            updateNav(true);
        }
    } catch (e) {}
}

function updateNav(loggedIn) {
    adminLink.style.display = loggedIn ? 'inline' : 'none';
    loginLink.style.display = loggedIn ? 'none' : 'inline';
    logoutLink.style.display = loggedIn ? 'inline' : 'none';
}

// ============ NAVIGATION ============
document.querySelectorAll('[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(e.target.closest('[data-page]').dataset.page);
    });
});

logoutLink.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    currentUser = null;
    updateNav(false);
    navigateTo('home');
    showToast('Signed out', 'success');
});

function navigateTo(page) {
    currentPage = page;
    document.querySelectorAll('.header-nav [data-page]').forEach(a => a.classList.remove('active'));
    const active = document.querySelector(`.header-nav [data-page="${page}"]`);
    if (active) active.classList.add('active');

    switch (page) {
        case 'home': renderHome(); break;
        case 'book': renderBook(); break;
        case 'reviews': renderReviews(); break;
        case 'login': renderLogin(); break;
        case 'admin': renderAdmin(); break;
        default: renderHome();
    }
    window.scrollTo(0, 0);
}

// ============ HELPERS ============
function starsHtml(rating) {
    let html = '<div class="stars">';
    for (let i = 0; i < 5; i++) {
        html += i < Math.round(rating)
            ? '<svg class="star-filled" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>'
            : '<svg class="star-empty" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }
    html += '</div>';
    return html;
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function buildGCalUrl(booking) {
    // Parse date and time into start/end (1 hour default)
    const datePart = booking.booking_date.split('T')[0].replace(/-/g, '');
    const timePart = booking.booking_time.slice(0, 5).replace(':', '') + '00';
    const start = datePart + 'T' + timePart;

    // End time = start + 1 hour
    const startHour = parseInt(booking.booking_time.slice(0, 2));
    const endHour = String(startHour + 1).padStart(2, '0');
    const end = datePart + 'T' + endHour + booking.booking_time.slice(3, 5) + '00';

    const title = encodeURIComponent(`Notary: ${booking.service_type} — ${booking.customer_name}`);
    const location = encodeURIComponent(booking.location || '');
    const details = encodeURIComponent(
        `Customer: ${booking.customer_name}\n` +
        `Email: ${booking.customer_email || ''}\n` +
        `Phone: ${booking.customer_phone || ''}\n` +
        (booking.notes ? `Notes: ${booking.notes}` : '')
    );

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&location=${location}&details=${details}`;
}

// ============ HOME PAGE ============
async function renderHome() {
    let profile = {};
    let reviews = [];
    try {
        const [pRes, rRes] = await Promise.all([fetch('/api/profile'), fetch('/api/reviews')]);
        profile = await pRes.json();
        reviews = await rRes.json();
    } catch (e) {}

    const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '5.0';

    app.innerHTML = `
        <!-- Hero -->
        <section class="hero">
            <div class="hero-pattern"></div>
            <div class="hero-content">
                <p class="hero-label">Commissioned Notary Public</p>
                <h1>Trusted notary services,<br>when and where you need them.</h1>
                <p class="hero-desc">Mobile notary appointments at your home, office, hospital, or coffee shop. Punctual, discreet, and professional.</p>
                <div class="hero-actions">
                    <a href="#" class="btn-gold" data-nav="book">Book an appointment</a>
                    <a href="#about" class="btn-outline-hero">Learn more</a>
                </div>
                <div class="hero-badges">
                    <span><span class="badge-icon">✓</span> Bonded & Insured</span>
                    <span><span class="badge-icon">⏱</span> Same-day available</span>
                    <span><span class="badge-icon">📍</span> Mobile service</span>
                </div>
            </div>
        </section>

        <!-- About -->
        <section class="section" id="about">
            <div class="about-grid">
                <div>
                    <p class="section-label">About</p>
                    <h2 class="section-title">Meet ${profile.name || 'Thomas Lam'}</h2>
                </div>
                <div class="about-text">
                    <p>${profile.bio || 'I\'m a state-commissioned notary public with over a decade of experience handling loan signings, real estate documents, and general notarizations.'}</p>
                    <p>I serve individuals, law firms, title companies, and lenders across the metro area. Available on weekends and evenings by appointment.</p>
                    <dl class="about-details">
                        <div><dt>Commission</dt><dd>State Notary Public</dd></div>
                        <div><dt>Experience</dt><dd>10+ years</dd></div>
                        <div><dt>Languages</dt><dd>English, Cantonese</dd></div>
                        <div><dt>Service area</dt><dd>Metro & surrounding counties</dd></div>
                    </dl>
                </div>
            </div>
        </section>

        <!-- Services -->
        <section class="services-section">
            <div class="section">
                <p class="section-label">Services</p>
                <h2 class="section-title">What I handle</h2>
                <div class="services-grid">
                    <div class="service-card">
                        <div class="icon">✍️</div>
                        <h3>Loan Signings</h3>
                        <p>Refinances, purchases, HELOCs — full signing agent service with same-day scan-backs.</p>
                    </div>
                    <div class="service-card">
                        <div class="icon">📜</div>
                        <h3>Acknowledgments & Jurats</h3>
                        <p>Notarization for affidavits, deeds, contracts, and sworn statements.</p>
                    </div>
                    <div class="service-card">
                        <div class="icon">🌐</div>
                        <h3>Apostille & Authentication</h3>
                        <p>Coordination of state-level apostille for international documents.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Reviews -->
        <section class="section">
            <div class="reviews-header">
                <div>
                    <p class="section-label">Google Reviews</p>
                    <h2 class="section-title">What clients say</h2>
                </div>
                <div class="reviews-summary">
                    <div>
                        <div class="reviews-avg">${avgRating}</div>
                        <div class="reviews-count">${reviews.length} Google reviews</div>
                    </div>
                    ${starsHtml(Math.round(avgRating))}
                </div>
            </div>
            <div class="reviews-grid">
                ${reviews.slice(0, 6).map(r => `
                    <div class="review-card">
                        <div class="review-card-header">
                            <div>
                                <div class="review-author">${r.author_name}</div>
                                <div class="review-time">${new Date(r.review_date).toLocaleDateString()}</div>
                            </div>
                            ${starsHtml(r.rating)}
                        </div>
                        <p class="review-text">"${r.review_text}"</p>
                    </div>
                `).join('')}
            </div>
            <p class="reviews-note">Reviews shown above are sample placeholders for development. Connect a Google Business Profile to display live reviews.</p>
        </section>

        <!-- CTA -->
        <section class="cta-section">
            <div class="cta-box">
                <h2>Ready to schedule?</h2>
                <p>Pick a date and time that works for you. I'll confirm by email or phone within 24 hours.</p>
                <a href="#" class="btn-gold" data-nav="book">Book an appointment</a>
            </div>
        </section>
    `;

    // Wire up nav buttons inside content
    app.querySelectorAll('[data-nav]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(el.dataset.nav);
        });
    });
}

// ============ BOOK PAGE ============
function renderBook() {
    app.innerHTML = `
        <div class="book-page">
            <p class="section-label">Book</p>
            <h1>Request an appointment</h1>
            <p class="page-desc">Fill in the details below. I'll confirm your appointment within 24 hours.</p>
            <form class="booking-form" id="booking-form">
                <div class="form-row">
                    <div class="form-group">
                        <label for="customer_name">Full name</label>
                        <input type="text" id="customer_name" name="customer_name" required maxlength="120">
                    </div>
                    <div class="form-group">
                        <label for="customer_phone">Phone</label>
                        <input type="tel" id="customer_phone" name="customer_phone" required maxlength="40">
                    </div>
                </div>
                <div class="form-group">
                    <label for="customer_email">Email</label>
                    <input type="email" id="customer_email" name="customer_email" required maxlength="200">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="service_type">Service</label>
                        <select id="service_type" name="service_type" required>
                            <option>Loan Signing</option>
                            <option>Acknowledgment</option>
                            <option>Jurat</option>
                            <option>Power of Attorney</option>
                            <option>Apostille / Authentication</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="location">Meeting location</label>
                        <input type="text" id="location" name="location" placeholder="Address or 'video call'" required maxlength="300">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="booking_date">Preferred date</label>
                        <input type="date" id="booking_date" name="booking_date" required>
                    </div>
                    <div class="form-group">
                        <label for="booking_time">Preferred time</label>
                        <select id="booking_time" name="booking_time" required>
                            <option value="09:00">9:00 AM</option>
                            <option value="10:00" selected>10:00 AM</option>
                            <option value="11:00">11:00 AM</option>
                            <option value="12:00">12:00 PM</option>
                            <option value="13:00">1:00 PM</option>
                            <option value="14:00">2:00 PM</option>
                            <option value="15:00">3:00 PM</option>
                            <option value="16:00">4:00 PM</option>
                            <option value="17:00">5:00 PM</option>
                            <option value="18:00">6:00 PM</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="notes">Notes (optional)</label>
                    <textarea id="notes" name="notes" maxlength="1000" placeholder="Document type, number of signers, etc."></textarea>
                </div>
                <button type="submit" class="btn-primary" id="book-submit">Request appointment</button>
            </form>
        </div>
    `;

    // Set min date to today
    const dateInput = document.getElementById('booking_date');
    dateInput.min = new Date().toISOString().split('T')[0];

    document.getElementById('booking-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('book-submit');
        btn.disabled = true;
        btn.textContent = 'Submitting…';

        const fd = new FormData(e.target);
        const data = Object.fromEntries(fd.entries());

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                document.querySelector('.book-page').innerHTML = `
                    <div class="form-success">
                        <h3>Thank you</h3>
                        <p>Your request has been received. You'll hear back within 24 hours to confirm.</p>
                        <br>
                        <a href="#" class="btn-gold" data-nav="home">Back to home</a>
                    </div>
                `;
                app.querySelector('[data-nav]').addEventListener('click', (ev) => {
                    ev.preventDefault();
                    navigateTo('home');
                });
                showToast('Booking request received', 'success');
            } else {
                showToast('Could not submit. Please try again.', 'error');
                btn.disabled = false;
                btn.textContent = 'Request appointment';
            }
        } catch (err) {
            showToast('Connection error', 'error');
            btn.disabled = false;
            btn.textContent = 'Request appointment';
        }
    });
}

// ============ LOGIN PAGE ============
function renderLogin() {
    if (currentUser) { navigateTo('admin'); return; }

    app.innerHTML = `
        <div class="login-page">
            <h1>Admin access</h1>
            <p class="page-desc">Sign in to view your bookings calendar.</p>
            <form class="login-form" id="login-form">
                <div class="form-group">
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" required placeholder="admin@notary.local">
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required placeholder="Enter password">
                </div>
                <button type="submit" class="btn-primary">Sign in</button>
                <p class="login-error" id="login-error"></p>
            </form>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorEl = document.getElementById('login-error');

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (res.ok) {
                currentUser = await res.json();
                updateNav(true);
                navigateTo('admin');
                showToast('Welcome back', 'success');
            } else {
                const data = await res.json();
                errorEl.textContent = data.error || 'Invalid credentials';
            }
        } catch (err) {
            errorEl.textContent = 'Connection error';
        }
    });
}

// ============ ADMIN PAGE ============
async function renderAdmin() {
    if (!currentUser) { navigateTo('login'); return; }

    app.innerHTML = `
        <div class="admin-page">
            <div class="admin-header">
                <div>
                    <p class="section-label">Admin</p>
                    <h1>Bookings calendar</h1>
                </div>
                <div class="admin-count" id="admin-count"></div>
            </div>
            <div class="admin-tabs">
                <button class="${adminTab === 'calendar' ? 'active' : ''}" data-tab="calendar">📅 Calendar</button>
                <button class="${adminTab === 'customers' ? 'active' : ''}" data-tab="customers">👥 Customers</button>
            </div>
            <div id="admin-content"></div>
        </div>
    `;

    document.querySelectorAll('.admin-tabs button').forEach(btn => {
        btn.addEventListener('click', () => {
            adminTab = btn.dataset.tab;
            renderAdmin();
        });
    });

    if (adminTab === 'calendar') {
        await loadBookingsCalendar();
    } else {
        await loadCustomers();
    }
}

// ============ CALENDAR ============
async function loadBookingsCalendar() {
    const content = document.getElementById('admin-content');

    try {
        const res = await fetch('/api/admin/bookings');
        bookings = await res.json();
        document.getElementById('admin-count').textContent = `${bookings.length} total`;
    } catch (err) {
        content.innerHTML = '<p>Error loading bookings.</p>';
        return;
    }

    content.innerHTML = `
        <div class="admin-layout">
            <div class="calendar-card">
                <div class="calendar-card-title">📅 Calendar</div>
                <div class="mini-calendar" id="mini-calendar"></div>
            </div>
            <div id="day-bookings"></div>
        </div>
    `;

    renderMiniCalendar();
    renderDayBookings();
}

function renderMiniCalendar() {
    const container = document.getElementById('mini-calendar');
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const monthName = calendarMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    // Which days have bookings
    const bookedDays = new Set();
    bookings.forEach(b => {
        const d = new Date(b.booking_date);
        if (d.getFullYear() === year && d.getMonth() === month) {
            bookedDays.add(d.getDate());
        }
    });

    let html = `
        <div class="mini-calendar-header">
            <button id="cal-prev">←</button>
            <h4>${monthName}</h4>
            <button id="cal-next">→</button>
        </div>
        <div class="mini-calendar-grid">
            <div class="day-label">Su</div><div class="day-label">Mo</div><div class="day-label">Tu</div>
            <div class="day-label">We</div><div class="day-label">Th</div><div class="day-label">Fr</div><div class="day-label">Sa</div>
    `;

    // Previous month padding
    const prevDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
        html += `<div class="day-cell other-month">${prevDays - i}</div>`;
    }

    // Current month
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
        const isSelected = selectedDate.getFullYear() === year && selectedDate.getMonth() === month && selectedDate.getDate() === day;
        const hasBooking = bookedDays.has(day);
        const classes = ['day-cell'];
        if (isToday) classes.push('today');
        if (isSelected) classes.push('selected');
        if (hasBooking) classes.push('has-booking');
        html += `<div class="${classes.join(' ')}" data-day="${day}">${day}</div>`;
    }

    // Next month padding
    const totalCells = firstDay + daysInMonth;
    const remaining = (7 - (totalCells % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
        html += `<div class="day-cell other-month">${i}</div>`;
    }

    html += '</div>';
    container.innerHTML = html;

    // Events
    document.getElementById('cal-prev').addEventListener('click', () => {
        calendarMonth.setMonth(calendarMonth.getMonth() - 1);
        renderMiniCalendar();
    });
    document.getElementById('cal-next').addEventListener('click', () => {
        calendarMonth.setMonth(calendarMonth.getMonth() + 1);
        renderMiniCalendar();
    });

    container.querySelectorAll('.day-cell:not(.other-month)').forEach(cell => {
        cell.addEventListener('click', () => {
            const day = parseInt(cell.dataset.day);
            selectedDate = new Date(year, month, day);
            renderMiniCalendar();
            renderDayBookings();
        });
    });
}

function renderDayBookings() {
    const container = document.getElementById('day-bookings');
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    const dayBookings = bookings.filter(b => b.booking_date && b.booking_date.startsWith(dateStr));

    let html = `<h2 class="day-title">${formatDate(selectedDate)}</h2>`;

    if (dayBookings.length === 0) {
        html += '<div class="no-bookings">No appointments on this day.</div>';
    } else {
        dayBookings.forEach(b => {
            const badgeClass = b.status === 'confirmed' ? 'badge-confirmed' : b.status === 'cancelled' ? 'badge-cancelled' : 'badge-pending';
            html += `
                <div class="booking-card">
                    <div class="booking-card-header">
                        <div>
                            <div class="booking-card-name">${b.customer_name}</div>
                            <div class="booking-card-meta">${b.booking_time.slice(0,5)} · ${b.service_type}</div>
                        </div>
                        <span class="badge ${badgeClass}">${b.status}</span>
                    </div>
                    <div class="booking-card-details">
                        <div class="detail-item">✉️ ${b.customer_email || '-'}</div>
                        <div class="detail-item">📞 ${b.customer_phone || '-'}</div>
                        <div class="detail-item detail-full">📍 ${b.location || '-'}</div>
                    </div>
                    ${b.notes ? `<div class="booking-card-notes">${b.notes}</div>` : ''}
                    <div class="booking-card-actions">
                        <button class="btn-confirm" data-id="${b.id}" data-status="confirmed" ${b.status === 'confirmed' ? 'disabled' : ''}>Confirm</button>
                        <button data-id="${b.id}" data-status="pending" ${b.status === 'pending' ? 'disabled' : ''}>Mark pending</button>
                        <button class="btn-cancel" data-id="${b.id}" data-status="cancelled" ${b.status === 'cancelled' ? 'disabled' : ''}>Cancel</button>
                        <a href="${buildGCalUrl(b)}" target="_blank" class="btn-gcal">📅 Add to Google Calendar</a>
                    </div>
                </div>
            `;
        });
    }

    container.innerHTML = html;

    // Status update buttons
    container.querySelectorAll('[data-status]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.dataset.id;
            const status = btn.dataset.status;
            try {
                const res = await fetch(`/api/admin/bookings/${id}/status`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status })
                });
                if (res.ok) {
                    bookings = bookings.map(b => b.id == id ? { ...b, status } : b);
                    renderDayBookings();
                    showToast('Updated', 'success');
                }
            } catch (err) {
                showToast('Error updating', 'error');
            }
        });
    });
}

// ============ CUSTOMERS ============
async function loadCustomers() {
    const content = document.getElementById('admin-content');
    try {
        const res = await fetch('/api/admin/customers');
        const customers = await res.json();

        content.innerHTML = `
            <div class="customers-card">
                <table class="customers-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Address</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${customers.map(c => `
                            <tr>
                                <td>${c.name}</td>
                                <td>${c.email || '-'}</td>
                                <td>${c.phone || '-'}</td>
                                <td>${c.address || '-'}</td>
                                <td>${c.notes || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        content.innerHTML = '<p>Error loading customers.</p>';
    }
}

// ============ INIT ============
checkAuth().then(() => navigateTo('home'));
