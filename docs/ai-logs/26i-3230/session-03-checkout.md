Build checkout.html, checkout.css, and checkout.js in the root folder of E_Group_Theatron.

Follow these exact project conventions and requirements:
1. Shared Architecture & Styling:
   - Link theatron-shared.css and checkout.css in the <head>, and load theatron-shared.js before checkout.js at the bottom of <body>.
   - Match the exact navbar, footer, dark luxury color palette, typography, and spacing from theatron-shared.css, index.html, showtimes.html, and seat-selection.html.
   - Use window.Theatron helpers from theatron-shared.js (STORAGE_KEYS, createPosterPlaceholder, updateNavbarState, normalizeBooking, generateBookingId).

2. Booking Draft Handoff (Input from Seat Selection):
   - Read the active booking draft from localStorage using STORAGE_KEYS.latestBooking ("theatron_latest_booking"), expecting movieTitle, poster, cinema, hall, format, date, time, seats (array), and seatSubtotal.
   - If theatron_latest_booking is missing, has no movieTitle, or has an empty seats array, display a clean empty-state card with buttons linking back to showtimes.html and seat-selection.html instead of crashing.
   - Include a 3-step booking progress bar at the top: "1. Showtimes" (completed), "2. Seat Selection" (completed), "3. Checkout" (active).

3. Checkout Form, Gourmet Add-Ons & Payment Methods:
   - Left Column:
     a) Attendee Details: Full Name, Email Address, and Phone Number inputs with clear inline validation.
     b) Gourmet Snacks & Beverages (Optional): Interactive add-on cards (e.g., Caramel Gourmet Popcorn, Loaded Nachos & Salsa, Truffle Fries, Signature Mocktail) with PKR prices and minus/quantity/plus stepper buttons.
     c) Payment Method Tabs: Switchable options for "Credit / Debit Card" (Cardholder Name, Card Number, Expiry MM/YY, CVV), "NayaPay / Raast" (Wallet / IBAN / Mobile Number), and "Pay at Cinema Lounge" (instant reservation note), with input validation for the selected method.
   - Right Column (Sticky Order Summary):
     - Display movie poster (with createPosterPlaceholder fallback), movie title, cinema, hall, format, date, time, selected seat chips, itemized PKR breakdown (Tickets Subtotal, Snacks & Add-Ons, Service Fee), bold Grand Total, a "Back to Seat Selection" link, and a "Confirm & Pay" button.

4. Final Booking Persistence & Confirmation Handoff:
   - On valid form submission, build the finalized booking object including a generated bookingId (using window.Theatron.generateBookingId if available, or a fallback "THT-..." ID), attendee info, selected add-ons, itemized totals, grandTotal, paymentMethod, status: "Confirmed", and createdAt ISO timestamp.
   - Normalize via window.Theatron.normalizeBooking if available, save to localStorage under STORAGE_KEYS.latestBooking ("theatron_latest_booking"), prepend/append it to the array stored under STORAGE_KEYS.bookings ("theatron_bookings"), and navigate to booking-confirmation.html.

Checking existing checkout and pricing references across the codebase before implementing the checkout files.

Implemented the checkout page across checkout.html, checkout.css, and checkout.js.

What Was Built

  

  

Shared Layout, Styling & Scripts


  

  
checkout.html links theatron-shared.css before checkout.css in <head>, and loads theatron-shared.js before checkout.js at the bottom of <body>.

  
Includes the shared .site-header navbar (#nav-tickets-count, #nav-patron-initials, #nav-patron-name), .site-footer, dark espresso/burgundy/gold palette, and typography (Cinzel, Plus Jakarta Sans, JetBrains Mono).

  

  

  

  

Booking Draft Handoff & Progress Bar


  

  
Includes the 3-step booking progress bar (1. Showtimes completed -> 2. Seat Selection completed -> 3. Checkout active).

  
Reads theatron_latest_booking via window.Theatron.STORAGE_KEYS (supporting latestBooking / LATEST) and renders #empty-checkout-state with links to seat-selection.html and showtimes.html if the draft is missing, lacks movieTitle, or has an empty seats array.

  

  

  

  

Checkout Form, Gourmet Add-Ons & Payment Tabs


  

  
Attendee Details: Full Name, Email Address, and Phone Number inputs with inline validation (and automatic pre-fill from draft/current user when available).

  
Gourmet Snacks & Beverages: Interactive add-on cards (Caramel Gourmet Popcorn — PKR 750, Loaded Nachos & Salsa — PKR 950, Truffle Fries — PKR 850, Signature Mocktail — PKR 650) with minus/quantity/plus steppers updating the summary live.

  
Payment Method Tabs: Switchable tabs for Credit / Debit Card (Cardholder Name, formatted Card Number, MM/YY Expiry, CVV), NayaPay / Raast (Wallet / IBAN / Mobile Number), and Pay at Cinema Lounge (instant concierge reservation note), with per-tab validation.

  
Sticky Order Summary: Displays movie poster (with createPosterPlaceholder fallback), title, cinema, hall, format, date/time, seat chips, itemized PKR totals (Tickets Subtotal, Snacks & Add-Ons, Service Fee at PKR 150 per seat, Grand Total), Confirm & Pay submit button, and Back to Seat Selection link.

  

  

  

  

Booking Finalization & Handoff


  

  
On valid submit, generates a THT-XXXXXX ID via window.Theatron.generateBookingId (with fallback), builds the itemized booking object with bookingId, attendee, addOns, seatSubtotal, snacksSubtotal, serviceFee, grandTotal, paymentMethod, status, and createdAt, normalizes it via window.Theatron.normalizeBooking, saves to theatron_latest_booking, prepends to theatron_bookings, and navigates to booking-confirmation.html.

  

  

  
Verification

  
Verified via a PowerShell structural check that all 41 element IDs referenced in checkout.js exist in checkout.html, stylesheet and script load order is correct, and CSS/JS braces are balanced. (Browser rendering and interactive end-to-end submission were not executed since node/headless browser CLI tools were not run.)