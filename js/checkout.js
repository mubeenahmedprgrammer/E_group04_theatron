(() => {
  'use strict';

  const T = window.Theatron || {};
  const LATEST_KEY =
    (T.STORAGE_KEYS && (T.STORAGE_KEYS.latestBooking || T.STORAGE_KEYS.LATEST)) ||
    'theatron_latest_booking';
  const BOOKINGS_KEY =
    (T.STORAGE_KEYS && (T.STORAGE_KEYS.bookings || T.STORAGE_KEYS.BOOKINGS)) ||
    'theatron_bookings';

  const SERVICE_FEE_PER_SEAT = 150;

  const GOURMET_ADDONS = [
    {
      id: 'caramel-popcorn',
      tag: 'Artisanal Kettle',
      name: 'Caramel Gourmet Popcorn',
      description: 'Warm kettle-popped corn glazed in salted Madagascar vanilla caramel.',
      price: 750,
    },
    {
      id: 'loaded-nachos',
      tag: 'Chef Signature',
      name: 'Loaded Nachos & Salsa',
      description: 'Crisp blue-corn tortilla chips, aged cheddar fondue, and charred tomato salsa.',
      price: 950,
    },
    {
      id: 'truffle-fries',
      tag: 'Lounge Favorite',
      name: 'Truffle Fries',
      description: 'Hand-cut shoestring potatoes tossed in black truffle oil and aged parmesan.',
      price: 850,
    },
    {
      id: 'signature-mocktail',
      tag: 'Botanical Reserve',
      name: 'Signature Mocktail',
      description: 'Chilled blood-orange, pomegranate, and rosemary sparkling citrus spritz.',
      price: 650,
    },
  ];

  const PAYMENT_LABELS = {
    card: 'Credit / Debit Card',
    nayapay: 'NayaPay / Raast',
    lounge: 'Pay at Cinema Lounge',
  };

  const state = {
    draft: null,
    bookings: [],
    seats: [],
    seatSubtotal: 0,
    serviceFee: 0,
    addonQuantities: new Map(),
    paymentMethod: 'card',
  };

  /**
   * Formats an integer PKR amount with thousands separators.
   * @param {number} amount
   * @returns {string}
   */
  function formatPkr(amount) {
    const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
    return `PKR ${safe.toLocaleString('en-US')}`;
  }

  /**
   * Safely reads JSON from localStorage using window.Theatron.readStorage when available.
   * @param {string} key
   * @returns {any}
   */
  function safeReadStorage(key) {
    if (typeof T.readStorage === 'function') {
      return T.readStorage(key);
    }
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /**
   * Safely writes JSON to localStorage using window.Theatron.writeStorage when available.
   * @param {string} key
   * @param {any} value
   */
  function safeWriteStorage(key, value) {
    if (typeof T.writeStorage === 'function') {
      T.writeStorage(key, value);
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore private-mode or quota errors
    }
  }

  /**
   * Generates a unique THT-XXXXXX booking ID via window.Theatron.generateBookingId or fallback.
   * @param {Array<object>} existingBookings
   * @returns {string}
   */
  function createBookingId(existingBookings) {
    if (typeof T.generateBookingId === 'function') {
      return T.generateBookingId(existingBookings);
    }
    const usedIds = new Set(
      (Array.isArray(existingBookings) ? existingBookings : [])
        .map((item) => item && (item.id || item.bookingId))
        .filter(Boolean)
    );
    let candidate = '';
    do {
      const num = Math.floor(100000 + Math.random() * 900000);
      candidate = `THT-${num}`;
    } while (usedIds.has(candidate));
    return candidate;
  }

  /**
   * Computes seatSubtotal from draft, falling back cleanly if seatSubtotal wasn't stamped.
   * @param {object} draft
   * @param {Array<string>} seats
   * @returns {number}
   */
  function resolveSeatSubtotal(draft, seats) {
    const rawSubtotal = Number(draft.seatSubtotal);
    if (Number.isFinite(rawSubtotal) && rawSubtotal >= 0) {
      return Math.round(rawSubtotal);
    }
    const rawPrice = Number(draft.pricePerSeat);
    let unitPrice = 1800;
    if (Number.isFinite(rawPrice) && rawPrice > 0) {
      unitPrice = rawPrice < 200 ? Math.round(rawPrice * 50) : Math.round(rawPrice);
    }
    return seats.length * unitPrice;
  }

  /**
   * Computes current gourmet snacks subtotal in PKR.
   * @returns {number}
   */
  function calculateSnacksSubtotal() {
    let total = 0;
    GOURMET_ADDONS.forEach((item) => {
      const qty = state.addonQuantities.get(item.id) || 0;
      total += qty * item.price;
    });
    return total;
  }

  /**
   * Returns an array of selected gourmet add-on objects.
   * @returns {Array<{ id: string, name: string, unitPrice: number, quantity: number, total: number }>}
   */
  function getSelectedAddOns() {
    const selected = [];
    GOURMET_ADDONS.forEach((item) => {
      const quantity = state.addonQuantities.get(item.id) || 0;
      if (quantity > 0) {
        selected.push({
          id: item.id,
          name: item.name,
          unitPrice: item.price,
          quantity,
          total: quantity * item.price,
        });
      }
    });
    return selected;
  }

  /**
   * Formats selected add-ons into a concise dining summary string for digital passes.
   * @param {Array<{ name: string, quantity: number }>} addOns
   * @returns {string}
   */
  function formatDiningSummary(addOns) {
    if (!Array.isArray(addOns) || addOns.length === 0) return '';
    return addOns.map((item) => `${item.quantity}x ${item.name}`).join(', ');
  }

  /**
   * Sets or clears an inline error message for a form input.
   * @param {string} inputId
   * @param {string} errorId
   * @param {string} message
   */
  function setFieldError(inputId, errorId, message) {
    const inputEl = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.classList.toggle('is-invalid', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errorEl) {
      if (message) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      } else {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
    }
  }

  /**
   * Shows or hides the form-wide error alert above the payment tabs / summary.
   * @param {string} message
   */
  function setFormAlert(message) {
    const alertEl = document.getElementById('checkout-form-alert');
    if (!alertEl) return;
    if (message) {
      alertEl.textContent = message;
      alertEl.hidden = false;
    } else {
      alertEl.textContent = '';
      alertEl.hidden = true;
    }
  }

  /**
   * Populates the sticky Order Summary sidebar with screening info and seat chips.
   */
  function renderScreeningSummary() {
    const draft = state.draft;
    const fallbackPoster =
      draft.posterFallback ||
      (typeof T.createPosterPlaceholder === 'function'
        ? T.createPosterPlaceholder(draft.movieTitle)
        : '');

    const posterEl = document.getElementById('summary-poster');
    if (posterEl) {
      posterEl.alt = `${draft.movieTitle} poster`;
      const moviePoster =
        typeof T.getMoviePosterUrl === 'function' ? T.getMoviePosterUrl(draft.movieTitle) : '';
      posterEl.src = moviePoster || draft.poster || fallbackPoster;
      posterEl.addEventListener(
        'error',
        () => {
          if (fallbackPoster && posterEl.src !== fallbackPoster) {
            posterEl.src = fallbackPoster;
          }
        },
        { once: true }
      );
    }

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText('summary-movie-title', draft.movieTitle);
    setText('summary-cinema', draft.cinema || 'THEATRON Grand Flagship');
    setText('summary-hall', draft.hall || 'Private Screening Lounge');
    setText('summary-format', draft.format || 'Signature Lounge');
    setText(
      'summary-datetime',
      [draft.date, draft.time].filter(Boolean).join(' • ') || 'Scheduled Screening'
    );
    setText(
      'summary-seat-count-label',
      `${state.seats.length} ${state.seats.length === 1 ? 'Seat' : 'Seats'}`
    );

    const chipsEl = document.getElementById('summary-seat-chips');
    if (chipsEl) {
      chipsEl.innerHTML = '';
      state.seats.forEach((seatCode) => {
        const chip = document.createElement('span');
        chip.className = 'summary-seat-chip';
        chip.textContent = seatCode;
        chipsEl.appendChild(chip);
      });
    }

    setText(
      'label-tickets-subtotal',
      `Tickets Subtotal (${state.seats.length} ${state.seats.length === 1 ? 'seat' : 'seats'})`
    );
    setText(
      'label-service-fee',
      `Service Fee (${formatPkr(SERVICE_FEE_PER_SEAT)} × ${state.seats.length})`
    );
  }

  /**
   * Renders interactive gourmet add-on cards with quantity steppers.
   */
  function renderAddOns() {
    const grid = document.getElementById('addons-grid');
    if (!grid) return;

    grid.innerHTML = '';
    GOURMET_ADDONS.forEach((item) => {
      const qty = state.addonQuantities.get(item.id) || 0;

      const card = document.createElement('article');
      card.className = `addon-card${qty > 0 ? ' is-selected' : ''}`;
      card.dataset.addonId = item.id;

      const top = document.createElement('div');
      top.className = 'addon-top';

      const info = document.createElement('div');

      const tag = document.createElement('span');
      tag.className = 'addon-tag';
      tag.textContent = item.tag;

      const title = document.createElement('h3');
      title.className = 'addon-name';
      title.textContent = item.name;

      const desc = document.createElement('p');
      desc.className = 'addon-desc';
      desc.textContent = item.description;

      info.append(tag, title, desc);
      top.appendChild(info);

      const bottom = document.createElement('div');
      bottom.className = 'addon-bottom';

      const price = document.createElement('span');
      price.className = 'addon-price';
      price.textContent = formatPkr(item.price);

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';
      stepper.setAttribute('aria-label', `${item.name} quantity`);

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'stepper-btn';
      minusBtn.dataset.action = 'decrement';
      minusBtn.dataset.addonId = item.id;
      minusBtn.disabled = qty <= 0;
      minusBtn.setAttribute('aria-label', `Decrease ${item.name} quantity`);
      minusBtn.textContent = '−';

      const qtySpan = document.createElement('span');
      qtySpan.className = 'stepper-qty';
      qtySpan.dataset.qtyFor = item.id;
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'stepper-btn';
      plusBtn.dataset.action = 'increment';
      plusBtn.dataset.addonId = item.id;
      plusBtn.disabled = qty >= 10;
      plusBtn.setAttribute('aria-label', `Increase ${item.name} quantity`);
      plusBtn.textContent = '+';

      stepper.append(minusBtn, qtySpan, plusBtn);
      bottom.append(price, stepper);
      card.append(top, bottom);
      grid.appendChild(card);
    });
  }

  /**
   * Updates card stepper UI and Order Summary totals in sync.
   */
  function updateTotalsAndSummary() {
    const selectedAddOns = getSelectedAddOns();
    const snacksSubtotal = calculateSnacksSubtotal();
    const grandTotal = state.seatSubtotal + snacksSubtotal + state.serviceFee;

    // Update each card's qty badge & active highlight
    GOURMET_ADDONS.forEach((item) => {
      const qty = state.addonQuantities.get(item.id) || 0;
      const card = document.querySelector(`.addon-card[data-addon-id="${item.id}"]`);
      if (card) {
        card.classList.toggle('is-selected', qty > 0);
        const qtyEl = card.querySelector(`[data-qty-for="${item.id}"]`);
        const decBtn = card.querySelector('button[data-action="decrement"]');
        const incBtn = card.querySelector('button[data-action="increment"]');
        if (qtyEl) qtyEl.textContent = String(qty);
        if (decBtn) decBtn.disabled = qty <= 0;
        if (incBtn) incBtn.disabled = qty >= 10;
      }
    });

    // Update Order Summary selected add-ons preview
    const previewWrap = document.getElementById('summary-addons-preview');
    const previewList = document.getElementById('summary-addons-list');
    if (previewWrap && previewList) {
      previewList.innerHTML = '';
      if (selectedAddOns.length === 0) {
        previewWrap.hidden = true;
      } else {
        selectedAddOns.forEach((addon) => {
          const li = document.createElement('li');
          li.className = 'addons-mini-item';

          const label = document.createElement('span');
          label.textContent = `${addon.quantity}× ${addon.name}`;

          const amount = document.createElement('span');
          amount.className = 'addons-mini-price';
          amount.textContent = formatPkr(addon.total);

          li.append(label, amount);
          previewList.appendChild(li);
        });
        previewWrap.hidden = false;
      }
    }

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText('summary-tickets-subtotal', formatPkr(state.seatSubtotal));
    setText('summary-snacks-subtotal', formatPkr(snacksSubtotal));
    setText('summary-service-fee', formatPkr(state.serviceFee));
    setText('summary-grand-total', formatPkr(grandTotal));
  }

  /**
   * Switches active payment method tab and displays its matching panel.
   * @param {'card'|'nayapay'|'lounge'} method
   */
  function switchPaymentMethod(method) {
    if (!PAYMENT_LABELS[method]) return;
    state.paymentMethod = method;

    document.querySelectorAll('.payment-tab').forEach((tab) => {
      const isSelected = tab.dataset.paymentMethod === method;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    const panelMap = {
      card: document.getElementById('panel-card'),
      nayapay: document.getElementById('panel-nayapay'),
      lounge: document.getElementById('panel-lounge'),
    };

    Object.entries(panelMap).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== method;
    });

    // Clear stale payment errors when switching tabs
    clearPaymentErrors();
    setFormAlert('');
  }

  /**
   * Clears validation errors on payment fields.
   */
  function clearPaymentErrors() {
    setFieldError('card-holder', 'error-card-holder', '');
    setFieldError('card-number', 'error-card-number', '');
    setFieldError('card-expiry', 'error-card-expiry', '');
    setFieldError('card-cvv', 'error-card-cvv', '');
    setFieldError('wallet-account', 'error-wallet-account', '');
  }

  /**
   * Validates Attendee Details fields.
   * @returns {{ valid: boolean, firstInvalidEl: HTMLElement|null, attendee: { fullName: string, email: string, phone: string } }}
   */
  function validateAttendeeFields() {
    const nameInput = document.getElementById('attendee-name');
    const emailInput = document.getElementById('attendee-email');
    const phoneInput = document.getElementById('attendee-phone');

    const fullName = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const phone = phoneInput ? phoneInput.value.trim() : '';

    let valid = true;
    let firstInvalidEl = null;

    if (fullName.length < 2) {
      setFieldError('attendee-name', 'error-attendee-name', 'Please enter the attendee full name (at least 2 characters).');
      valid = false;
      firstInvalidEl = firstInvalidEl || nameInput;
    } else {
      setFieldError('attendee-name', 'error-attendee-name', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      setFieldError('attendee-email', 'error-attendee-email', 'Please enter a valid email address for your digital pass.');
      valid = false;
      firstInvalidEl = firstInvalidEl || emailInput;
    } else {
      setFieldError('attendee-email', 'error-attendee-email', '');
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFieldError('attendee-phone', 'error-attendee-phone', 'Please enter a valid phone number (10–15 digits).');
      valid = false;
      firstInvalidEl = firstInvalidEl || phoneInput;
    } else {
      setFieldError('attendee-phone', 'error-attendee-phone', '');
    }

    return { valid, firstInvalidEl, attendee: { fullName, email, phone } };
  }

  /**
   * Validates the active payment method fields.
   * @returns {{ valid: boolean, firstInvalidEl: HTMLElement|null }}
   */
  function validatePaymentFields() {
    clearPaymentErrors();

    if (state.paymentMethod === 'lounge') {
      return { valid: true, firstInvalidEl: null };
    }

    if (state.paymentMethod === 'nayapay') {
      const walletInput = document.getElementById('wallet-account');
      const raw = walletInput ? walletInput.value.trim() : '';
      const compact = raw.replace(/[\s-]/g, '');
      const isMobile = /^(\+?92|0)?3\d{9}$/.test(compact);
      const isIban = /^PK\d{2}[A-Z0-9]{16,24}$/i.test(compact);
      const isGenericWallet = /^\d{10,16}$/.test(compact);

      if (!isMobile && !isIban && !isGenericWallet) {
        setFieldError(
          'wallet-account',
          'error-wallet-account',
          'Enter a valid NayaPay/Raast mobile number (e.g., 03001234567) or Pakistani IBAN (PK...).'
        );
        return { valid: false, firstInvalidEl: walletInput };
      }

      return { valid: true, firstInvalidEl: null };
    }

    // Credit / Debit Card validation
    const holderInput = document.getElementById('card-holder');
    const numberInput = document.getElementById('card-number');
    const expiryInput = document.getElementById('card-expiry');
    const cvvInput = document.getElementById('card-cvv');

    const holder = holderInput ? holderInput.value.trim() : '';
    const cardDigits = (numberInput ? numberInput.value : '').replace(/\D/g, '');
    const expiry = expiryInput ? expiryInput.value.trim() : '';
    const cvv = (cvvInput ? cvvInput.value : '').replace(/\D/g, '');

    let valid = true;
    let firstInvalidEl = null;

    if (holder.length < 2) {
      setFieldError('card-holder', 'error-card-holder', 'Enter the cardholder name as printed on the card.');
      valid = false;
      firstInvalidEl = firstInvalidEl || holderInput;
    }

    if (cardDigits.length < 13 || cardDigits.length > 19) {
      setFieldError('card-number', 'error-card-number', 'Enter a valid 13 to 19 digit card number.');
      valid = false;
      firstInvalidEl = firstInvalidEl || numberInput;
    }

    const expMatch = /^(\d{2})\/(\d{2})$/.exec(expiry);
    let expiryValid = false;
    if (expMatch) {
      const expMonth = parseInt(expMatch[1], 10);
      const expYear = 2000 + parseInt(expMatch[2], 10);
      if (expMonth >= 1 && expMonth <= 12) {
        const now = new Date();
        const curYear = now.getFullYear();
        const curMonth = now.getMonth() + 1;
        expiryValid = expYear > curYear || (expYear === curYear && expMonth >= curMonth);
      }
    }
    if (!expiryValid) {
      setFieldError('card-expiry', 'error-card-expiry', 'Enter a valid future expiry date in MM/YY format.');
      valid = false;
      firstInvalidEl = firstInvalidEl || expiryInput;
    }

    if (cvv.length < 3 || cvv.length > 4) {
      setFieldError('card-cvv', 'error-card-cvv', 'Enter a valid 3 or 4 digit CVV security code.');
      valid = false;
      firstInvalidEl = firstInvalidEl || cvvInput;
    }

    return { valid, firstInvalidEl };
  }

  /**
   * Prefills attendee inputs from draft or current signed-in user if fields are empty.
   */
  function prefillAttendeeInputs() {
    const currentUser = typeof T.getCurrentUser === 'function' ? T.getCurrentUser() : null;
    const draftAttendee = (state.draft && state.draft.attendee) || {};

    const nameEl = document.getElementById('attendee-name');
    const emailEl = document.getElementById('attendee-email');
    const phoneEl = document.getElementById('attendee-phone');

    if (nameEl && !nameEl.value) {
      nameEl.value =
        draftAttendee.fullName ||
        (state.draft && state.draft.patron) ||
        (currentUser && currentUser.name) ||
        '';
    }
    if (emailEl && !emailEl.value) {
      emailEl.value = draftAttendee.email || (currentUser && currentUser.email) || '';
    }
    if (phoneEl && !phoneEl.value) {
      phoneEl.value = draftAttendee.phone || (currentUser && currentUser.phone) || '';
    }
  }

  /**
   * Restores any pre-existing add-ons from draft if the user returns to checkout.
   */
  function restoreDraftAddOns() {
    if (!state.draft || !Array.isArray(state.draft.addOns)) return;
    state.draft.addOns.forEach((entry) => {
      if (!entry || !entry.id) return;
      const qty = Math.max(0, Math.min(10, parseInt(entry.quantity, 10) || 0));
      if (qty > 0 && GOURMET_ADDONS.some((item) => item.id === entry.id)) {
        state.addonQuantities.set(entry.id, qty);
      }
    });
  }

  /**
   * Persists the finalized booking and redirects to booking-confirmation.html.
   * @param {Event} event
   */
  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!state.draft || state.seats.length === 0) return;

    const attendeeCheck = validateAttendeeFields();
    const paymentCheck = validatePaymentFields();

    if (!attendeeCheck.valid || !paymentCheck.valid) {
      setFormAlert('Please review the highlighted fields before confirming your reservation.');
      const target = attendeeCheck.firstInvalidEl || paymentCheck.firstInvalidEl;
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
      return;
    }

    setFormAlert('');

    const existingRaw = safeReadStorage(BOOKINGS_KEY);
    const bookings = Array.isArray(existingRaw) ? existingRaw : [];
    const bookingId = createBookingId(bookings);
    const selectedAddOns = getSelectedAddOns();
    const snacksSubtotal = calculateSnacksSubtotal();
    const grandTotal = state.seatSubtotal + snacksSubtotal + state.serviceFee;
    const nowIso = new Date().toISOString();
    const diningSummary = formatDiningSummary(selectedAddOns);

    const rawFinalized = {
      id: bookingId,
      bookingId,
      movieTitle: state.draft.movieTitle,
      poster: state.draft.poster,
      cinema: state.draft.cinema || 'THEATRON Grand Flagship',
      hall: state.draft.hall || 'Private Screening Lounge',
      format: state.draft.format || 'Signature Lounge',
      date: state.draft.date,
      time: state.draft.time,
      seats: [...state.seats],
      seatSubtotal: state.seatSubtotal,
      snacksSubtotal,
      serviceFee: state.serviceFee,
      grandTotal,
      totalPaid: formatPkr(grandTotal),
      attendee: attendeeCheck.attendee,
      patron: attendeeCheck.attendee.fullName,
      addOns: selectedAddOns,
      dining: diningSummary,
      paymentMethod: PAYMENT_LABELS[state.paymentMethod] || state.paymentMethod,
      paymentMethodKey: state.paymentMethod,
      status: 'Confirmed',
      createdAt: nowIso,
      timestamp: nowIso,
    };

    const normalized =
      typeof T.normalizeBooking === 'function'
        ? T.normalizeBooking(rawFinalized, { existingBookings: bookings })
        : {
            ...rawFinalized,
            status: 'CONFIRMED',
          };

    // Preserve canonical normalized fields along with complete itemized checkout metadata
    const finalizedBooking = {
      ...normalized,
      bookingId: normalized.id || bookingId,
      format: rawFinalized.format,
      attendee: rawFinalized.attendee,
      addOns: rawFinalized.addOns,
      seatSubtotal: rawFinalized.seatSubtotal,
      snacksSubtotal: rawFinalized.snacksSubtotal,
      serviceFee: rawFinalized.serviceFee,
      grandTotal: rawFinalized.grandTotal,
      paymentMethod: rawFinalized.paymentMethod,
      paymentMethodKey: rawFinalized.paymentMethodKey,
      createdAt: rawFinalized.createdAt,
    };

    safeWriteStorage(LATEST_KEY, finalizedBooking);

    const deduplicatedBookings = bookings.filter(
      (entry) => entry && entry.id !== finalizedBooking.id && entry.bookingId !== finalizedBooking.bookingId
    );
    deduplicatedBookings.unshift(finalizedBooking);
    safeWriteStorage(BOOKINGS_KEY, deduplicatedBookings);

    window.location.href = 'booking-confirmation.html';
  }

  /**
   * Binds interactive listeners for snack steppers, payment tabs, live input formatting, and submit.
   */
  function bindEvents() {
    const addonsGrid = document.getElementById('addons-grid');
    if (addonsGrid) {
      addonsGrid.addEventListener('click', (event) => {
        const btn = event.target.closest('.stepper-btn');
        if (!btn) return;
        const addonId = btn.dataset.addonId;
        const action = btn.dataset.action;
        if (!addonId) return;

        const current = state.addonQuantities.get(addonId) || 0;
        const next = action === 'increment' ? Math.min(10, current + 1) : Math.max(0, current - 1);
        state.addonQuantities.set(addonId, next);
        updateTotalsAndSummary();
      });
    }

    document.querySelectorAll('.payment-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchPaymentMethod(tab.dataset.paymentMethod);
      });
    });

    // Live formatting for Card Number & Expiry
    const cardNumberEl = document.getElementById('card-number');
    if (cardNumberEl) {
      cardNumberEl.addEventListener('input', () => {
        const digits = cardNumberEl.value.replace(/\D/g, '').slice(0, 19);
        cardNumberEl.value = digits.replace(/(.{4})/g, '$1 ').trim();
        setFieldError('card-number', 'error-card-number', '');
      });
    }

    const cardExpiryEl = document.getElementById('card-expiry');
    if (cardExpiryEl) {
      cardExpiryEl.addEventListener('input', () => {
        const digits = cardExpiryEl.value.replace(/\D/g, '').slice(0, 4);
        cardExpiryEl.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
        setFieldError('card-expiry', 'error-card-expiry', '');
      });
    }

    const clearOnInput = [
      ['attendee-name', 'error-attendee-name'],
      ['attendee-email', 'error-attendee-email'],
      ['attendee-phone', 'error-attendee-phone'],
      ['card-holder', 'error-card-holder'],
      ['card-cvv', 'error-card-cvv'],
      ['wallet-account', 'error-wallet-account'],
    ];

    clearOnInput.forEach(([inputId, errorId]) => {
      const el = document.getElementById(inputId);
      if (el) {
        el.addEventListener('input', () => {
          setFieldError(inputId, errorId, '');
          setFormAlert('');
        });
      }
    });

    const form = document.getElementById('checkout-form');
    if (form) {
      form.addEventListener('submit', handleCheckoutSubmit);
    }
  }

  /**
   * Initializes the Checkout page from localStorage draft state.
   */
  function initCheckoutPage() {
    const currentUser = typeof T.getCurrentUser === 'function' ? T.getCurrentUser() : null;
    if (!currentUser) {
      window.location.replace('login.html?returnTo=checkout');
      return;
    }

    const storedBookings = safeReadStorage(BOOKINGS_KEY);
    state.bookings = Array.isArray(storedBookings) ? storedBookings : [];

    const latestBooking = safeReadStorage(LATEST_KEY);

    if (typeof T.updateNavbarState === 'function') {
      T.updateNavbarState(state.bookings, latestBooking && latestBooking.patron);
    }

    const emptyEl = document.getElementById('empty-checkout-state');
    const workspaceEl = document.getElementById('checkout-workspace');

    const hasValidMovie =
      latestBooking &&
      typeof latestBooking === 'object' &&
      typeof latestBooking.movieTitle === 'string' &&
      latestBooking.movieTitle.trim().length > 0;

    const seats =
      hasValidMovie && Array.isArray(latestBooking.seats)
        ? latestBooking.seats.map((s) => String(s).trim()).filter(Boolean)
        : [];

    if (!hasValidMovie || seats.length === 0) {
      if (emptyEl) {
        const copyEl = document.getElementById('empty-checkout-copy');
        if (copyEl && hasValidMovie) {
          copyEl.textContent = `You have selected "${latestBooking.movieTitle}", but no seats are reserved yet. Choose your velvet seats before checking out.`;
        }
        emptyEl.hidden = false;
      }
      if (workspaceEl) workspaceEl.hidden = true;
      return;
    }

    state.draft = latestBooking;
    state.seats = seats;
    state.seatSubtotal = resolveSeatSubtotal(latestBooking, seats);
    state.serviceFee = seats.length * SERVICE_FEE_PER_SEAT;

    restoreDraftAddOns();

    if (emptyEl) emptyEl.hidden = true;
    if (workspaceEl) workspaceEl.hidden = false;

    prefillAttendeeInputs();
    renderScreeningSummary();
    renderAddOns();
    updateTotalsAndSummary();
    switchPaymentMethod('card');
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', initCheckoutPage);
})();
