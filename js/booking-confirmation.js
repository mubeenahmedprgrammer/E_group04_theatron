(() => {
  'use strict';

  /**
   * Resolves the confirmed booking from localStorage and persists it without duplicates.
   * @returns {{ booking: object, allBookings: Array<object> }}
   */
  function resolveAndSaveBooking() {
    const T = window.Theatron;
    const rawStoredList = T.readStorage(T.STORAGE_KEYS.BOOKINGS);
    const bookings = Array.isArray(rawStoredList) ? rawStoredList : [];
    const latestRaw = T.readStorage(T.STORAGE_KEYS.LATEST);
    const isFinalizedBooking =
      latestRaw &&
      typeof latestRaw === 'object' &&
      String(latestRaw.status || '').toUpperCase() === 'CONFIRMED' &&
      (latestRaw.paymentMethod || latestRaw.paymentMethodKey);

    if (!isFinalizedBooking) return null;

    const confirmedBooking = T.normalizeBooking(latestRaw, {
      existingBookings: bookings,
    });
    confirmedBooking.status = 'CONFIRMED';

    // Stamp resolved ID back on theatron_latest_booking so page refreshes stay idempotent.
    T.writeStorage(T.STORAGE_KEYS.LATEST, confirmedBooking);

    // Append to theatron_bookings only if this booking ID does not already exist.
    const alreadyExists = bookings.some((entry) => entry && entry.id === confirmedBooking.id);
    if (!alreadyExists) {
      bookings.unshift(confirmedBooking);
      T.writeStorage(T.STORAGE_KEYS.BOOKINGS, bookings);
    }

    return { booking: confirmedBooking, allBookings: bookings };
  }

  function initConfirmationPage() {
    const T = window.Theatron;
    const result = resolveAndSaveBooking();
    if (!result) {
      window.location.replace('showtimes.html');
      return;
    }
    const { booking, allBookings } = result;

    const ticketEl = document.getElementById('digital-ticket');
    T.populateTicketCard(ticketEl, booking);
    T.updateNavbarState(allBookings, booking.patron);

    const printBtn = document.getElementById('print-pass-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initConfirmationPage);
})();
