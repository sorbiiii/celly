// Disegna header e footer uguali su tutte le pagine, usando CONFIG (js/config.js).

function renderHeader(){
  const header = document.querySelector('header');
  if(!header) return;
  header.innerHTML = `
    <button class="menu-btn" id="openMainMenu" aria-label="Apri menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
    <a href="index.html" class="brand">Rovere &amp; Cielo</a>
    <button class="cart-btn" aria-label="Carrello (in arrivo)" title="Carrello — presto disponibile">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
    </button>
  `;
}

function renderFooter(){
  const footer = document.querySelector('footer');
  if(!footer) return;
  const waText = encodeURIComponent("Ciao! Ho una domanda su una borsetta.");
  footer.innerHTML = `
    <div class="socials">
      <a href="${CONFIG.instagramUrl}" target="_blank" rel="noopener" aria-label="Instagram">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="2" y="2" width="20" height="20" rx="5"></rect>
          <circle cx="12" cy="12" r="4.2"></circle>
          <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"></circle>
        </svg>
      </a>
      <a href="https://wa.me/${CONFIG.whatsappNumber}?text=${waText}" target="_blank" rel="noopener" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.82L2 22l5.4-1.42a9.9 9.9 0 0 0 4.64 1.18h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.17c-.24.68-1.4 1.3-1.95 1.38-.5.08-1.12.11-1.81-.11-.42-.14-.95-.3-1.64-.6-2.88-1.24-4.76-4.13-4.9-4.32-.14-.2-1.17-1.55-1.17-2.97 0-1.41.74-2.1 1-2.39.25-.28.56-.35.75-.35h.54c.17 0 .4-.06.63.48.24.57.8 1.98.87 2.12.07.14.11.3.02.49-.09.19-.14.3-.27.46-.14.17-.29.37-.41.5-.14.14-.28.3-.12.57.16.28.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.19.72-.84.91-1.13.19-.28.38-.23.63-.14.26.1 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.68-.17 1.36z"></path>
        </svg>
      </a>
    </div>
    <p>Rovere &amp; Cielo — scrivici su WhatsApp per info su disponibilità e spedizioni.</p>
  `;
}

renderHeader();
renderFooter();
