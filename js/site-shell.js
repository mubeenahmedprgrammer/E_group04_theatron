(() => {
  const startShell = () => {
  const pageName = window.location.pathname.split('/').pop() || 'index.html';
  const inPages = window.location.pathname.includes('/pages/');
  const inMemberFolder = window.location.pathname.includes('/26i-3113/');
  const inAdminFolder = window.location.pathname.includes('/admin/');
  const hasRootBase = Boolean(document.querySelector('base[href]'));
  const rootPrefix = inPages ? (hasRootBase ? '' : '../') : inMemberFolder || inAdminFolder ? '../' : '';
  const pagePrefix = `${rootPrefix}pages/`;
  const adminPrefix = `${rootPrefix}admin/`;
  const homeUrl = `${rootPrefix}index.html`;
  const loginUrl = `${pagePrefix}login.html`;
  const bookingsUrl = `${pagePrefix}my-bookings.html`;
  const legacyDemoBookingIds = new Set(['THT-849201', 'THT-517394', 'THT-309482']);
  const pages = [
    ['booking-confirmation.html', 'Booking confirmation'],
    ['checkout.html', 'Checkout'],
    ['cinema-detail.html', 'Cinema details'],
    ['food-snacks.html', 'Food & snacks'],
    ['login.html', 'Sign in'],
    ['movie-details.html', 'Movie details'],
    ['movies.html', 'Movies'],
    ['my-bookings.html', 'My bookings'],
    ['reviews.html', 'Reviews'],
    ['seat-selection.html', 'Seat selection'],
    ['showtimes.html', 'Showtimes']
  ];
  const makeLink = (href, label) => `<a href="${href}">${label}</a>`;
  const active = (filename) => pageName === filename ? ' aria-current="page"' : '';
  const getCurrentUser = () => {
    for (const storage of [window.localStorage, window.sessionStorage]) {
      try {
        const user = JSON.parse(storage.getItem('theatron_current_user') || 'null');
        if (user && typeof user === 'object' && user.name) return user;
      } catch {
        continue;
      }
    }
    return null;
  };
  const getConfirmedTicketCount = () => {
    try {
      const bookings = JSON.parse(window.localStorage.getItem('theatron_bookings') || '[]');
      if (!Array.isArray(bookings)) return 0;
      return bookings.filter((booking) =>
        booking &&
        !legacyDemoBookingIds.has(String(booking.id || booking.bookingId || '')) &&
        String(booking.status || '').toUpperCase() === 'CONFIRMED'
      ).length;
    } catch {
      return 0;
    }
  };

  document.querySelectorAll('.utility-bar, .top-utility').forEach((element) => element.remove());
  document.querySelectorAll('.admin-btn').forEach((element) => element.remove());
  document.querySelectorAll('.mobile-drawer, .mobile-drawer-overlay').forEach((element) => element.remove());
  document.querySelectorAll('nav').forEach((nav) => {
    if (nav.matches('.booking-progress, .sidebar-nav')) return;
    const header = nav.closest('header');
    if (header) header.remove();
    else nav.remove();
  });
  document.querySelectorAll('body > footer, body > .site-footer').forEach((footer) => footer.remove());

  const header = document.createElement('header');
  header.className = 'theatron-shell-header';
  header.innerHTML = `
    <nav class="theatron-shell-nav" aria-label="Main navigation">
      <a class="theatron-shell-brand" href="${homeUrl}" aria-label="THEATRON Cinema Lounges home">
        <span class="theatron-shell-mark" aria-hidden="true">T</span>
        <span class="theatron-shell-wordmark"><strong>THEATRON</strong><small>CINEMA LOUNGES</small></span>
      </a>
      <input class="theatron-shell-toggle" type="checkbox" id="theatron-shell-toggle" aria-label="Toggle navigation menu">
      <label class="theatron-shell-menu-button" for="theatron-shell-toggle" aria-hidden="true"><span></span><span></span><span></span></label>
      <div class="theatron-shell-links">
        <a href="${homeUrl}"${active('index.html')}>Home</a>
        <a href="${pagePrefix}movies.html"${active('movies.html')}>Movies</a>
        <a href="${pagePrefix}comingsoon.html"${active('comingsoon.html')}>Coming Soon</a>
        <a href="${pagePrefix}26I3113_cinemas.html"${active('26I3113_cinemas.html')}>Cinemas</a>
        <a href="${pagePrefix}showtimes.html"${active('showtimes.html')}>Showtimes</a>
      </div>
      <div class="theatron-shell-actions">
        <a class="theatron-shell-action" data-tickets-link href="${bookingsUrl}" aria-label="View my tickets">Tickets <span class="theatron-shell-action-count">0</span></a>
        <a class="theatron-shell-action" data-account-link href="${loginUrl}" aria-label="Log in">Log in</a>
      </div>
    </nav>`;
  document.body.prepend(header);

  const updateAccountLink = () => {
    const accountLink = header.querySelector('[data-account-link]');
    if (!accountLink) return;
    const user = getCurrentUser();
    if (user) {
      accountLink.href = bookingsUrl;
      accountLink.textContent = user.name;
      accountLink.setAttribute('aria-label', `Open ${user.name}'s account`);
    } else {
      accountLink.href = loginUrl;
      accountLink.textContent = 'Log in';
      accountLink.setAttribute('aria-label', 'Log in');
    }
  };
  const updateTicketCount = () => {
    const ticketsLink = header.querySelector('[data-tickets-link]');
    const countElement = ticketsLink?.querySelector('.theatron-shell-action-count');
    if (!ticketsLink || !countElement) return;
    const count = getConfirmedTicketCount();
    countElement.textContent = String(count);
    ticketsLink.setAttribute('aria-label', `View my tickets, ${count} confirmed`);
  };
  updateAccountLink();
  updateTicketCount();
  window.addEventListener('storage', updateAccountLink);
  window.addEventListener('storage', (event) => {
    if (event.key === 'theatron_bookings' || event.key === null) updateTicketCount();
  });
  window.addEventListener('theatron:auth-change', updateAccountLink);
  window.addEventListener('theatron:storage-change', (event) => {
    if (event.detail?.key === 'theatron_bookings') updateTicketCount();
  });

  const footer = document.createElement('footer');
  footer.className = 'theatron-shell-footer';
  footer.innerHTML = `
    <div class="theatron-shell-footer-inner">
      <div class="theatron-shell-footer-grid">
        <div class="theatron-shell-footer-brand">
          <a class="theatron-shell-brand" href="${homeUrl}" aria-label="THEATRON Cinema Lounges home">
            <span class="theatron-shell-mark" aria-hidden="true">T</span>
            <span class="theatron-shell-wordmark"><strong>THEATRON</strong><small>CINEMA LOUNGES</small></span>
          </a>
          <p>Architectural cinema palaces engineered for discerning film patrons, with immersive projection, acoustic auditoriums, and in-seat hospitality.</p>
          <div class="theatron-shell-footer-badges"><span>DOLBY ATMOS</span><span>IMAX LASER</span></div>
        </div>
        <div class="theatron-shell-footer-col">
          <h2>Explore cinema</h2>
          ${makeLink(`${pagePrefix}movies.html`, 'Now showing')}
          ${makeLink(`${pagePrefix}comingsoon.html`, 'Coming soon')}
          ${makeLink(`${pagePrefix}26I3113_cinemas.html`, 'Signature cinemas')}
          ${makeLink(`${pagePrefix}cinema-detail.html`, 'Cinema details')}
          ${makeLink(`${pagePrefix}showtimes.html`, 'Showtimes')}
        </div>
        <div class="theatron-shell-footer-col">
          <h2>Booking & membership</h2>
          ${makeLink(`${pagePrefix}seat-selection.html`, 'Select seats')}
          ${makeLink(`${pagePrefix}checkout.html`, 'Checkout')}
          ${makeLink(`${pagePrefix}booking-confirmation.html`, 'Booking confirmation')}
          ${makeLink(`${pagePrefix}my-bookings.html`, 'My bookings')}
          ${makeLink(`${pagePrefix}login.html`, 'Member sign in')}
          ${makeLink(`${pagePrefix}26I3113_profile.html`, 'Member profile')}
          ${makeLink(`${pagePrefix}26I3113_offers.html`, 'Offers')}
        </div>
        <div class="theatron-shell-footer-col">
          <h2>More from Theatron</h2>
          ${makeLink(`${pagePrefix}food-snacks.html`, 'Food & snacks')}
          ${makeLink(`${pagePrefix}reviews.html`, 'Reviews')}
          ${makeLink(`${pagePrefix}aboutus.html`, 'About us')}
          ${makeLink(`${pagePrefix}helpandcontact.html`, 'Help & contact')}
          ${makeLink(`${adminPrefix}dashboard.html`, 'Staff dashboard')}
          ${makeLink(`${adminPrefix}movies.html`, 'Manage movies')}
          ${makeLink(`${adminPrefix}showtimes.html`, 'Manage showtimes')}
        </div>
      </div>
      <div class="theatron-shell-legal">
        <span>&copy; 2026 THEATRON Cinema Lounges. All rights reserved.</span>
        <div class="theatron-shell-legal-links"><a href="${pagePrefix}helpandcontact.html">Contact</a><a href="${pagePrefix}aboutus.html">About THEATRON</a></div>
      </div>
    </div>`;
  document.body.append(footer);
  document.body.classList.add('theatron-shell-ready');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startShell);
  } else {
    startShell();
  }
})();
