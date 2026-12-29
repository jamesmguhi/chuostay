/* ChuoStay — Vanilla ES6+ Interactivity
 * Features:
 * - Accessible mobile navigation toggle
 * - Dynamic rendering of hostel listings (sample + localStorage user-submitted)
 * - Filtering, search, sorting, and removable active filter chips
 * - Interactive side-by-side comparison table with lowest-cost highlight
 * - Real semester cost calculation: rent * months + deposit + (utilities * months)
 * - Live cost preview on sample listing submission form
 * - Room switcher & printable summary on details page
 * - Client-side form validation with inline errors & first-error focus
 * - localStorage persistence for user-submitted sample listings ONLY
 */

(function () {
  "use strict";

  const STORAGE_KEY = "chuostay_user_listings";
  const THEME_STORAGE_KEY = "chuostay_theme_v1";
  const PRESET_STORAGE_KEY = "chuostay_theme_preset_v1";
  const THEME_PRESETS = [
    { id: "chuostay-teal", label: "ChuoStay Teal", dot: "theme-dot--teal" },
    { id: "classic-blue", label: "Classic Blue", dot: "theme-dot--classic" },
    { id: "energy-vibrance", label: "Energy Vibrance", dot: "theme-dot--energy" },
    { id: "velvet-dawn", label: "Velvet Dawn", dot: "theme-dot--velvet" },
    { id: "sunset-harmony", label: "Sunset Harmony", dot: "theme-dot--sunset" },
    { id: "early-sunrise", label: "Early Sunrise", dot: "theme-dot--sunrise" }
  ];
  const SAVED_STORAGE_KEY = "chuostay_saved_v1";
  const RECEIPTS_STORAGE_KEY = "chuostay_receipts_v1";
  const CONTACT = {
    email: "jamesmguhi@gmail.com",
    customerCareDisplay: "0617 770 650",
    customerCareTel: "+255617770650",
    whatsappNumber: "255617770650",
    technicianDisplay: "0668 070 650",
    technicianTel: "+255668070650",
    alternateDisplay: "0798 077 650",
    alternateTel: "+255798077650"
  };

  /* Apply saved theme & color preset immediately to prevent flash */
  try {
    const initialTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (initialTheme === "dark" || initialTheme === "light") {
      document.documentElement.setAttribute("data-theme", initialTheme);
    }
    const initialPreset = localStorage.getItem(PRESET_STORAGE_KEY) || "chuostay-teal";
    document.documentElement.setAttribute("data-preset", initialPreset);
  } catch (e) {
    /* ignore storage errors */
  }
  const AREA_IMAGE_MAP = {
    "IAA Campus": "assets/images/hostel-survey.svg",
    Njiro: "assets/images/hostel-sinza.svg",
    Kikwakwaru: "assets/images/hostel-ubungo.svg",
    "TEMDO St": "assets/images/hostel-sinza.svg",
    "Nane Nane St": "assets/images/hostel-mwenge.svg",
    "Mbingu Duniani St": "assets/images/hostel-ubungo.svg",
    "TANESCO St": "assets/images/hostel-kijitonyama.svg",
    "SDA St": "assets/images/hostel-mlimani.svg",
    "Lemala St": "assets/images/hostel-survey.svg"
  };

  /* Offline-safe inline SVG icons */
  const ICONS = {
    pin: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    room: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v11"></path><path d="M3 13h18"></path><path d="M21 18V9a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4"></path></svg>`,
    wifi: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`,
    shield: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    water: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`,
    book: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    check: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    heart: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    heartFilled: `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    sun: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
    moon: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
    chat: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`
  };

  /* Saved / Favorites helpers */
  function getSavedIds() {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function setSavedIds(ids) {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function toggleSavedId(id) {
    const ids = getSavedIds();
    const idx = ids.indexOf(id);
    let saved = false;
    if (idx === -1) {
      ids.push(id);
      saved = true;
    } else {
      ids.splice(idx, 1);
    }
    setSavedIds(ids);
    updateSavedBadges();
    return saved;
  }

  function updateSavedBadges() {
    const count = getSavedIds().length;
    document.querySelectorAll("#saved-count-badge").forEach(function (el) {
      el.textContent = String(count);
    });
  }

  /* Saved Receipts helpers */
  function getSavedReceipts() {
    try {
      const raw = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveReceiptsList(list) {
    try {
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(list.slice(0, 15)));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  /* Toast notification */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById("app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className = "app-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /* Dark Mode Toggle injected into header */
  function initThemeToggle() {
    const headerInner = document.querySelector(".header-inner");
    const navToggle = document.getElementById("nav-toggle");
    if (!headerInner || document.getElementById("theme-toggle-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "theme-toggle-btn";
    btn.className = "theme-toggle";

    function renderThemeBtn() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      btn.innerHTML = isDark ? `${ICONS.sun}<span>Light</span>` : `${ICONS.moon}<span>Dark</span>`;
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", String(isDark));
    }

    btn.addEventListener("click", function () {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (e) {
        /* ignore */
      }
      renderThemeBtn();
    });

    renderThemeBtn();

    const pickerWrap = document.createElement("div");
    pickerWrap.className = "theme-picker-wrap";
    pickerWrap.innerHTML = `
      <button type="button" id="theme-picker-btn" class="theme-toggle" aria-expanded="false" aria-controls="theme-picker-popover" aria-label="Choose color theme preset">
        <span class="theme-dot theme-dot--teal" id="theme-picker-active-dot" aria-hidden="true"></span>
        <span>Theme</span>
      </button>
      <div id="theme-picker-popover" class="theme-picker-popover" hidden>
        <p class="theme-picker-title">Color Theme Preset</p>
        <div class="theme-preset-list">
          ${THEME_PRESETS.map(function (p) {
            return `<button type="button" class="theme-preset-btn js-preset-btn" data-preset="${escapeHtml(p.id)}">
              <span class="theme-dot ${escapeHtml(p.dot)}" aria-hidden="true"></span>
              <span>${escapeHtml(p.label)}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    const controls = document.createElement("div");
    controls.className = "header-controls";
    if (navToggle) {
      headerInner.insertBefore(controls, navToggle);
      controls.appendChild(pickerWrap);
      controls.appendChild(btn);
      controls.appendChild(navToggle);
    } else {
      headerInner.appendChild(pickerWrap);
      headerInner.appendChild(btn);
    }

    const pickerBtn = document.getElementById("theme-picker-btn");
    const pickerPopover = document.getElementById("theme-picker-popover");
    const activeDot = document.getElementById("theme-picker-active-dot");

    function applyPreset(presetId) {
      const valid = THEME_PRESETS.find(function (p) { return p.id === presetId; }) || THEME_PRESETS[0];
      document.documentElement.setAttribute("data-preset", valid.id);
      try {
        localStorage.setItem(PRESET_STORAGE_KEY, valid.id);
      } catch (e) {
        /* ignore */
      }
      if (activeDot) activeDot.className = "theme-dot " + valid.dot;
      pickerPopover.querySelectorAll(".js-preset-btn").forEach(function (pb) {
        pb.classList.toggle("is-active", pb.getAttribute("data-preset") === valid.id);
      });
    }

    applyPreset(document.documentElement.getAttribute("data-preset") || "chuostay-teal");

    pickerBtn.addEventListener("click", function () {
      const isHidden = pickerPopover.hasAttribute("hidden");
      if (isHidden) {
        pickerPopover.removeAttribute("hidden");
        pickerBtn.setAttribute("aria-expanded", "true");
      } else {
        pickerPopover.setAttribute("hidden", "");
        pickerBtn.setAttribute("aria-expanded", "false");
      }
    });

    pickerPopover.addEventListener("click", function (event) {
      const pb = event.target.closest(".js-preset-btn");
      if (!pb) return;
      applyPreset(pb.getAttribute("data-preset"));
      showToast("Theme updated: " + pb.textContent.trim());
    });

    document.addEventListener("click", function (event) {
      if (!pickerWrap.contains(event.target) && !pickerPopover.hasAttribute("hidden")) {
        pickerPopover.setAttribute("hidden", "");
        pickerBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !pickerPopover.hasAttribute("hidden")) {
        pickerPopover.setAttribute("hidden", "");
        pickerBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Back to Top button injected on every page */
  function initBackToTop() {
    if (document.getElementById("back-to-top-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "back-to-top-btn";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "Scroll back to top");
    btn.innerHTML = `<span aria-hidden="true">&uarr;</span><span>Top</span>`;
    document.body.appendChild(btn);

    function toggleVisibility() {
      btn.classList.toggle("is-visible", window.scrollY > 320);
    }

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();
  }

  /* Floating Support Widget injected on every page */
  function initSupportWidget() {
    if (document.getElementById("support-widget")) return;
    const widget = document.createElement("div");
    widget.id = "support-widget";
    widget.className = "support-widget";
    widget.innerHTML = `
      <div id="support-panel" class="support-panel" hidden>
        <h3>Need Help?</h3>
        <p>Direct ChuoStay support &amp; inquiries:</p>
        <div class="support-links">
          <a class="support-link-item" href="https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello ChuoStay, I need help with student hostel listings.")}" target="_blank" rel="noopener noreferrer">
            <span>WhatsApp Chat</span>
            <small>${CONTACT.customerCareDisplay}</small>
          </a>
          <a class="support-link-item" href="tel:${CONTACT.customerCareTel}">
            <span>Customer Care</span>
            <small>${CONTACT.customerCareDisplay}</small>
          </a>
          <a class="support-link-item" href="tel:${CONTACT.technicianTel}">
            <span>Technician Support</span>
            <small>${CONTACT.technicianDisplay}</small>
          </a>
          <a class="support-link-item" href="tel:${CONTACT.alternateTel}">
            <span>Alternate Line</span>
            <small>${CONTACT.alternateDisplay}</small>
          </a>
          <a class="support-link-item" href="mailto:${CONTACT.email}">
            <span>Email Us</span>
            <small>Gmail</small>
          </a>
        </div>
      </div>
      <button type="button" id="support-fab" class="support-fab" aria-expanded="false" aria-controls="support-panel">
        ${ICONS.chat}
        <span>Support</span>
      </button>
    `;
    document.body.appendChild(widget);

    const fab = document.getElementById("support-fab");
    const panel = document.getElementById("support-panel");
    fab.addEventListener("click", function () {
      const open = panel.hasAttribute("hidden");
      if (open) {
        panel.removeAttribute("hidden");
        fab.setAttribute("aria-expanded", "true");
      } else {
        panel.setAttribute("hidden", "");
        fab.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("click", function (event) {
      if (!widget.contains(event.target) && !panel.hasAttribute("hidden")) {
        panel.setAttribute("hidden", "");
        fab.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hasAttribute("hidden")) {
        panel.setAttribute("hidden", "");
        fab.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Global favorite toggle click handler */
  function initFavoriteClicks() {
    document.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-fav-toggle");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      if (!id) return;
      const isNowSaved = toggleSavedId(id);
      document.querySelectorAll('.js-fav-toggle[data-id="' + CSS.escape(id) + '"]').forEach(function (el) {
        el.classList.toggle("is-saved", isNowSaved);
        el.setAttribute("aria-pressed", String(isNowSaved));
        el.setAttribute("title", isNowSaved ? "Remove from saved rooms" : "Save room");
        const iconOnly = el.getAttribute("data-icon-only") === "true";
        el.innerHTML = (isNowSaved ? ICONS.heartFilled : ICONS.heart) + (iconOnly ? "" : `<span>${isNowSaved ? "Saved" : "Save"}</span>`);
      });
      showToast(isNowSaved ? "Saved to your favorites!" : "Removed from saved rooms");
      document.dispatchEvent(new CustomEvent("chuostay:saved-changed"));
    });
  }

  /* Receipt Modal builder & actions */
  function ensureReceiptModal() {
    let modal = document.getElementById("receipt-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "receipt-modal";
    modal.className = "receipt-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "receipt-modal-title");
    modal.setAttribute("hidden", "");
    modal.innerHTML = `
      <div class="receipt-modal-dialog">
        <div id="receipt-paper" class="receipt-paper"></div>
        <div class="receipt-actions">
          <button type="button" id="receipt-print-btn" class="btn btn-primary btn-sm">Print / Save PDF</button>
          <button type="button" id="receipt-download-btn" class="btn btn-outline btn-sm">Download .txt</button>
          <a id="receipt-whatsapp-btn" class="btn btn-whatsapp btn-sm" href="#" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
          <button type="button" id="receipt-close-btn" class="btn btn-outline btn-sm" style="margin-left:auto;">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    function closeModal() {
      modal.setAttribute("hidden", "");
      document.body.classList.remove("printing-receipt");
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hasAttribute("hidden")) {
        closeModal();
      }
    });
    document.getElementById("receipt-close-btn").addEventListener("click", closeModal);
    document.getElementById("receipt-print-btn").addEventListener("click", function () {
      document.body.classList.add("printing-receipt");
      window.print();
      setTimeout(function () {
        document.body.classList.remove("printing-receipt");
      }, 600);
    });
    window.addEventListener("afterprint", function () {
      document.body.classList.remove("printing-receipt");
    });
    return modal;
  }

  function formatReceiptText(r) {
    const lines = [
      "========================================",
      "          CHUOSTAY — ESTIMATE RECEIPT   ",
      "   (Sample Demonstration Receipt Only)  ",
      "========================================",
      `Receipt Ref : ${r.ref}`,
      `Issued Date : ${r.issuedAt}`,
      `Student Name: ${r.studentName}`,
      "----------------------------------------",
      `Hostel      : ${r.listingName}`,
      `Location    : ${r.area}, Arusha (${r.campus})`,
      `Room Type   : ${r.roomType}`,
      `Duration    : ${r.durationLabel}`,
      "----------------------------------------",
      `Rent / Fee  : ${formatTZS(r.totalRent)}`,
      `Deposit     : ${formatTZS(r.deposit)}`,
      `Utilities   : ${formatTZS(r.totalUtilities)}`,
      "----------------------------------------",
      `EST. TOTAL  : ${formatTZS(r.grandTotal)}`
    ];
    if (r.splitCount > 1) {
      lines.push(`Split (${r.splitCount} students): ${formatTZS(Math.ceil(r.grandTotal / r.splitCount))} each`);
    }
    lines.push(
      "========================================",
      `Customer Care: ${CONTACT.customerCareDisplay}`,
      `Technician   : ${CONTACT.technicianDisplay}`,
      `Email        : ${CONTACT.email}`,
      "Note: Representative estimate generated",
      "in-browser; not a verified payment.",
      "========================================"
    );
    return lines.join("\n");
  }

  function openReceiptModal(receipt) {
    const modal = ensureReceiptModal();
    const paper = document.getElementById("receipt-paper");
    const perPerson = receipt.splitCount > 1 ? Math.ceil(receipt.grandTotal / receipt.splitCount) : receipt.grandTotal;
    const splitRow = receipt.splitCount > 1
      ? `<tr><th scope="row">Per Student (${receipt.splitCount} roommates)</th><td>${formatTZS(perPerson)}</td></tr>`
      : "";

    paper.innerHTML = `
      <div class="receipt-header">
        <div>
          <div class="receipt-brand" id="receipt-modal-title">Chuo<span>Stay</span></div>
          <span class="receipt-badge">Sample Estimate Receipt</span>
        </div>
        <div class="receipt-meta">
          <div><strong>Ref:</strong> ${escapeHtml(receipt.ref)}</div>
          <div>${escapeHtml(receipt.issuedAt)}</div>
        </div>
      </div>
      <p style="margin-bottom:0.4rem;"><strong>Prepared for:</strong> ${escapeHtml(receipt.studentName)}</p>
      <p style="margin-bottom:0.4rem;"><strong>Hostel:</strong> ${escapeHtml(receipt.listingName)}</p>
      <p style="margin-bottom:0.4rem;"><strong>Area:</strong> ${escapeHtml(receipt.area)}, Arusha &bull; ${escapeHtml(receipt.roomType)}</p>
      <p style="margin-bottom:0;"><strong>Duration:</strong> ${escapeHtml(receipt.durationLabel)}</p>
      <table class="receipt-table">
        <thead>
          <tr>
            <th scope="col">Cost Item</th>
            <th scope="col">Amount (TZS)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">${escapeHtml(receipt.rentLabel)}</th>
            <td>${formatTZS(receipt.totalRent)}</td>
          </tr>
          <tr>
            <th scope="row">Security Deposit (one-time)</th>
            <td>${formatTZS(receipt.deposit)}</td>
          </tr>
          <tr>
            <th scope="row">Estimated Utilities (${escapeHtml(receipt.months)} mo.)</th>
            <td>${formatTZS(receipt.totalUtilities)}</td>
          </tr>
          <tr class="receipt-total-row">
            <th scope="row">Estimated Total</th>
            <td>${formatTZS(receipt.grandTotal)}</td>
          </tr>
          ${splitRow}
        </tbody>
      </table>
      <div class="receipt-footer-note">
        <strong>Customer Care:</strong> ${CONTACT.customerCareDisplay} &bull;
        <strong>Technician:</strong> ${CONTACT.technicianDisplay} &bull;
        <strong>Email:</strong> ${CONTACT.email}<br>
        Generated client-side for budgeting and coursework demonstration. Not a verified payment confirmation.
      </div>
    `;

    const waBtn = document.getElementById("receipt-whatsapp-btn");
    waBtn.href = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
      `Hello ChuoStay, I generated estimate receipt ${receipt.ref} for ${receipt.listingName} (${receipt.durationLabel}). Estimated Total: ${formatTZS(receipt.grandTotal)}${receipt.splitCount > 1 ? ` (${formatTZS(perPerson)} each for ${receipt.splitCount} students)` : ""}. Name: ${receipt.studentName}.`
    )}`;

    const dlBtn = document.getElementById("receipt-download-btn");
    dlBtn.onclick = function () {
      const blob = new Blob([formatReceiptText(receipt)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ChuoStay-Receipt-${receipt.ref}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Receipt downloaded (.txt)");
    };

    modal.removeAttribute("hidden");
  }

  function getAmenityIcon(name) {
    const lower = String(name || "").toLowerCase();
    if (lower.includes("wi-fi") || lower.includes("wifi")) return ICONS.wifi;
    if (lower.includes("security") || lower.includes("cctv")) return ICONS.shield;
    if (lower.includes("water")) return ICONS.water;
    if (lower.includes("study")) return ICONS.book;
    return ICONS.check;
  }

  let compareIds = ["sample-temdo-lodge", "sample-mbingu-commons"];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTZS(amount) {
    const num = Number(amount) || 0;
    return "TZS " + Math.round(num).toLocaleString("en-US");
  }

  function isSemesterBilled(item) {
    return item && item.billingPeriod === "semester";
  }

  function calculateSemesterCost(rentPerMonth, months, deposit, utilitiesPerMonth, options = {}) {
    const dep = Math.max(0, Number(deposit) || 0);
    const utilMonthly = Math.max(0, Number(utilitiesPerMonth) || 0);
    if (options.billingPeriod === "semester") {
      const semCount = Math.max(1, Number(options.semesters) || 1);
      const semFee = Math.max(0, Number(options.semesterPrice) || 0);
      const totalRent = semFee * semCount;
      const totalUtilities = utilMonthly * (semCount * 4);
      return {
        isSemesterBilled: true,
        semesters: semCount,
        semesterPrice: semFee,
        rentPerMonth: 0,
        months: semCount * 4,
        totalRent,
        deposit: dep,
        utilitiesPerMonth: utilMonthly,
        totalUtilities,
        grandTotal: totalRent + dep + totalUtilities
      };
    }
    const rent = Math.max(0, Number(rentPerMonth) || 0);
    const dur = Math.max(1, Number(months) || 4);
    const totalRent = rent * dur;
    const totalUtilities = utilMonthly * dur;
    return {
      isSemesterBilled: false,
      semesters: 1,
      semesterPrice: totalRent,
      rentPerMonth: rent,
      months: dur,
      totalRent,
      deposit: dep,
      utilitiesPerMonth: utilMonthly,
      totalUtilities,
      grandTotal: totalRent + dep + totalUtilities
    };
  }

  function loadUserListings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveUserListings(listings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
  }

  function getAllListings() {
    const base = Array.isArray(window.CHUOSTAY_SAMPLE_LISTINGS)
      ? window.CHUOSTAY_SAMPLE_LISTINGS
      : [];
    const userSubmitted = loadUserListings();
    return [...userSubmitted, ...base];
  }

  /* Navigation toggle for mobile */
  function initNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Validation helpers */
  function setFieldError(field, message) {
    if (!field) return;
    const errorEl = document.getElementById(field.id + "-error");
    if (message) {
      field.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
      if (errorEl) errorEl.textContent = message;
    } else {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
    }
  }

  function focusFirstInvalid(form) {
    const first = form.querySelector(".is-invalid");
    if (first && typeof first.focus === "function") {
      first.focus();
    }
  }

  function wireLiveErrorClear(form) {
    if (!form) return;
    form.addEventListener("input", function (event) {
      if (event.target.classList && event.target.classList.contains("is-invalid")) {
        setFieldError(event.target, "");
      }
    });
    form.addEventListener("change", function (event) {
      if (event.target.classList && event.target.classList.contains("is-invalid")) {
        setFieldError(event.target, "");
      }
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone).replace(/\D/g, "");
    return digits.length >= 9 && digits.length <= 15;
  }

  /* Build a single listing card */
  function buildListingCard(item, options = {}) {
    const showCompare = Boolean(options.showCompare);
    const months = Number(item.defaultMonths) || 4;
    const semBilled = isSemesterBilled(item);
    const cost = calculateSemesterCost(
      item.monthlyRent,
      months,
      item.deposit,
      item.utilitiesPerMonth,
      { billingPeriod: item.billingPeriod, semesterPrice: item.semesterPrice, semesters: 1 }
    );
    const priceHtml = semBilled
      ? `${formatTZS(item.semesterPrice)} <span>/ semester</span>`
      : `${formatTZS(item.monthlyRent)} <span>/ month</span>`;
    const semesterNoteHtml = semBilled
      ? `Paid per semester (flat campus rate — not billed monthly)`
      : `${months}-month est. total: <strong>${formatTZS(cost.grandTotal)}</strong> (incl. deposit &amp; utilities)`;
    const isChecked = compareIds.includes(item.id);
    const availClass = item.availability === "Limited" ? "badge-limited" : "badge-avail";
    const tags = (item.amenities || []).slice(0, 4).map(function (a) {
      return `<li>${getAmenityIcon(a)}<span>${escapeHtml(a)}</span></li>`;
    }).join("");

    const originBadge = item.isUserSubmitted
      ? `<span class="badge badge-user">User Sample</span>`
      : `<span class="badge badge-sample">Sample Data</span>`;

    const videoBadge = item.video
      ? `<span class="badge badge-video">Video</span>`
      : "";

    const compareControl = showCompare
      ? `<label class="compare-check">
           <input type="checkbox" class="js-compare-toggle" data-id="${escapeHtml(item.id)}" ${isChecked ? "checked" : ""}>
           Compare
         </label>`
      : "";

    const deleteControl = item.isUserSubmitted && options.allowDelete
      ? `<button type="button" class="btn btn-danger-outline btn-sm js-delete-user-listing" data-id="${escapeHtml(item.id)}">Remove</button>`
      : "";

    const isSaved = getSavedIds().includes(item.id);
    const favBtn = `
      <button type="button" class="fav-btn js-fav-toggle ${isSaved ? "is-saved" : ""}" data-id="${escapeHtml(item.id)}" data-icon-only="true" aria-pressed="${String(isSaved)}" title="${isSaved ? "Remove from saved rooms" : "Save room"}">
        ${isSaved ? ICONS.heartFilled : ICONS.heart}
      </button>
    `;

    return `
      <article class="listing-card">
        <div class="listing-card-media">
          <img src="${escapeHtml(item.image || AREA_IMAGE_MAP[item.area] || "assets/images/hostel-sinza.svg")}"
               alt="${escapeHtml(item.imageAlt || ("Illustration of " + item.name))}"
               loading="lazy">
          <div class="badge-row">
            <div class="inline-actions" style="gap: 0.35rem;">
              ${originBadge}
              ${videoBadge}
            </div>
            <div class="inline-actions" style="gap: 0.35rem;">
              <span class="badge ${availClass}">${escapeHtml(item.availability)}</span>
              ${favBtn}
            </div>
          </div>
        </div>
        <div class="listing-card-body">
          <h3>${escapeHtml(item.name)}</h3>
          <div class="listing-meta-row">
            <span class="meta-chip">${ICONS.pin}<span>${escapeHtml(item.area)} &bull; ${escapeHtml(item.distanceKm)} km to ${escapeHtml(item.campus)}</span></span>
            <span class="meta-chip">${ICONS.room}<span>${escapeHtml(item.roomType)}</span></span>
          </div>
          <p class="listing-price">${priceHtml}</p>
          <p class="listing-semester-note">${semesterNoteHtml}</p>
          <ul class="amenity-tags" aria-label="Key amenities">${tags}</ul>
          <div class="listing-card-actions">
            ${compareControl}
            <div class="inline-actions">
              ${deleteControl}
              <a class="btn btn-primary btn-sm" href="details.html?id=${encodeURIComponent(item.id)}">View Details</a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  /* Home page featured listings + hero search */
  function initHomePage() {
    const featuredContainer = document.getElementById("featured-listings");
    if (featuredContainer) {
      const featured = getAllListings().slice(0, 3);
      featuredContainer.innerHTML = featured.map(function (item) {
        return buildListingCard(item, { showCompare: false });
      }).join("");
    }

    const heroSearchForm = document.getElementById("hero-search-form");
    if (heroSearchForm) {
      heroSearchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const params = new URLSearchParams();
        const q = document.getElementById("hero-query").value.trim();
        const area = document.getElementById("hero-area").value;
        const room = document.getElementById("hero-room").value;
        if (q) params.set("q", q);
        if (area) params.set("area", area);
        if (room) params.set("room", room);
        const query = params.toString();
        window.location.href = query ? "listings.html?" + query : "listings.html";
      });
    }
  }

  /* Comparison table renderer with lowest-cost highlight */
  function renderComparisonTable(allListings) {
    const tbody = document.getElementById("compare-table-body");
    const countLabel = document.getElementById("compare-count");
    if (!tbody) return;

    const validSelected = compareIds
      .map(function (id) { return allListings.find(function (l) { return l.id === id; }); })
      .filter(Boolean);

    compareIds = validSelected.map(function (item) { return item.id; });

    if (countLabel) {
      countLabel.textContent = validSelected.length + " selected for comparison (max 4)";
    }

    if (validSelected.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">Select at least one hostel checkbox above to compare rooms side by side.</td>
        </tr>
      `;
      return;
    }

    const enriched = validSelected.map(function (item) {
      const months = Number(item.defaultMonths) || 4;
      const semBilled = isSemesterBilled(item);
      return {
        item: item,
        semBilled: semBilled,
        calc: calculateSemesterCost(
          item.monthlyRent,
          months,
          item.deposit,
          item.utilitiesPerMonth,
          { billingPeriod: item.billingPeriod, semesterPrice: item.semesterPrice, semesters: 1 }
        )
      };
    });

    const lowestTotal = Math.min.apply(null, enriched.map(function (e) { return e.calc.grandTotal; }));

    tbody.innerHTML = enriched.map(function (entry) {
      const item = entry.item;
      const calc = entry.calc;
      const isLowest = enriched.length > 1 && calc.grandTotal === lowestTotal;
      const rateCell = entry.semBilled
        ? `${formatTZS(item.semesterPrice)}<br><span class="text-muted">per semester</span>`
        : `${formatTZS(item.monthlyRent)}<br><span class="text-muted">per month</span>`;
      return `
        <tr class="${isLowest ? "is-best-value" : ""}">
          <th scope="row">
            <a href="details.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.name)}</a>
            ${isLowest ? `<br><span class="badge-best-value">Lowest Est. Total</span>` : ""}
          </th>
          <td>${escapeHtml(item.area)} (${escapeHtml(item.distanceKm)} km)</td>
          <td>${escapeHtml(item.roomType)}</td>
          <td>${rateCell}</td>
          <td>${formatTZS(item.deposit)}</td>
          <td>${formatTZS(item.utilitiesPerMonth)}/mo</td>
          <td><strong>${formatTZS(calc.grandTotal)}</strong><br><span class="text-muted">(${entry.semBilled ? "1 semester" : calc.months + " months"})</span></td>
        </tr>
      `;
    }).join("");
  }

  /* Listings page */
  function initListingsPage() {
    const grid = document.getElementById("listings-grid");
    if (!grid) return;

    const searchInput = document.getElementById("filter-query");
    const areaSelect = document.getElementById("filter-area");
    const roomSelect = document.getElementById("filter-room");
    const budgetSelect = document.getElementById("filter-budget");
    const sortSelect = document.getElementById("filter-sort");
    const resetBtn = document.getElementById("filter-reset");
    const countEl = document.getElementById("results-count");
    const clearCompareBtn = document.getElementById("clear-compare-btn");
    const printCompareBtn = document.getElementById("print-compare-btn");
    const feedbackEl = document.getElementById("listings-feedback");
    const chipsEl = document.getElementById("filter-chips");

    /* Pre-fill from URL query parameters */
    const params = new URLSearchParams(window.location.search);
    if (params.get("q") && searchInput) searchInput.value = params.get("q");
    if (params.get("area") && areaSelect) areaSelect.value = params.get("area");
    if (params.get("room") && roomSelect) roomSelect.value = params.get("room");

    function showFeedback(message, type) {
      if (!feedbackEl) return;
      if (!message) {
        feedbackEl.innerHTML = "";
        return;
      }
      const cls = type === "warn" ? "callout--warn" : "callout--success";
      feedbackEl.innerHTML = `<div class="callout ${cls}" role="status">${escapeHtml(message)}</div>`;
    }

    function renderFilterChips() {
      if (!chipsEl) return;
      const chips = [];
      if (searchInput && searchInput.value.trim()) {
        chips.push({ key: "query", label: "Search: " + searchInput.value.trim() });
      }
      if (areaSelect && areaSelect.value) {
        chips.push({ key: "area", label: "Area: " + areaSelect.value });
      }
      if (roomSelect && roomSelect.value) {
        chips.push({ key: "room", label: "Room: " + roomSelect.value });
      }
      if (budgetSelect && Number(budgetSelect.value) > 0) {
        chips.push({ key: "budget", label: "Max Rent: " + formatTZS(budgetSelect.value) });
      }
      if (sortSelect && sortSelect.value !== "default") {
        chips.push({ key: "sort", label: "Sorted: " + sortSelect.options[sortSelect.selectedIndex].text });
      }

      chipsEl.innerHTML = chips.map(function (c) {
        return `<button type="button" class="filter-chip" data-clear-key="${c.key}" aria-label="Remove filter ${escapeHtml(c.label)}">${escapeHtml(c.label)} <span aria-hidden="true">&times;</span></button>`;
      }).join("");
    }

    if (chipsEl) {
      chipsEl.addEventListener("click", function (event) {
        const chip = event.target.closest(".filter-chip");
        if (!chip) return;
        const key = chip.getAttribute("data-clear-key");
        if (key === "query" && searchInput) searchInput.value = "";
        if (key === "area" && areaSelect) areaSelect.value = "";
        if (key === "room" && roomSelect) roomSelect.value = "";
        if (key === "budget" && budgetSelect) budgetSelect.value = "0";
        if (key === "sort" && sortSelect) sortSelect.value = "default";
        applyFilters();
      });
    }

    const savedOnlyBtn = document.getElementById("saved-only-btn");
    let showSavedOnly = false;
    updateSavedBadges();

    function applyFilters() {
      const all = getAllListings();
      const savedSet = new Set(getSavedIds());
      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const area = areaSelect ? areaSelect.value : "";
      const room = roomSelect ? roomSelect.value : "";
      const maxBudget = budgetSelect ? Number(budgetSelect.value) : 0;
      const sortBy = sortSelect ? sortSelect.value : "default";

      let filtered = all.filter(function (item) {
        if (showSavedOnly && !savedSet.has(item.id)) return false;
        if (area && item.area !== area) return false;
        if (room && item.roomType !== room) return false;
        if (maxBudget > 0 && Number(item.monthlyRent) > maxBudget) return false;
        if (query) {
          const hay = [item.name, item.area, item.campus, item.roomType, (item.amenities || []).join(" ")]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      if (sortBy === "price-asc") {
        filtered.sort(function (a, b) { return a.monthlyRent - b.monthlyRent; });
      } else if (sortBy === "price-desc") {
        filtered.sort(function (a, b) { return b.monthlyRent - a.monthlyRent; });
      } else if (sortBy === "distance-asc") {
        filtered.sort(function (a, b) { return a.distanceKm - b.distanceKm; });
      }

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} of ${all.length} sample listings`;
      }

      renderFilterChips();

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>No sample listings match your filters</h3>
            <p class="text-muted">Try widening your budget or clearing one of the active filters.</p>
            <button type="button" class="btn btn-outline" id="empty-reset-btn">Reset All Filters</button>
          </div>
        `;
        const emptyReset = document.getElementById("empty-reset-btn");
        if (emptyReset) emptyReset.addEventListener("click", resetFilters);
      } else {
        grid.innerHTML = filtered.map(function (item) {
          return buildListingCard(item, { showCompare: true, allowDelete: true });
        }).join("");
      }

      renderComparisonTable(all);
    }

    function resetFilters() {
      if (searchInput) searchInput.value = "";
      if (areaSelect) areaSelect.value = "";
      if (roomSelect) roomSelect.value = "";
      if (budgetSelect) budgetSelect.value = "0";
      if (sortSelect) sortSelect.value = "default";
      showSavedOnly = false;
      if (savedOnlyBtn) {
        savedOnlyBtn.classList.remove("is-active");
        savedOnlyBtn.setAttribute("aria-pressed", "false");
      }
      showFeedback("", "info");
      applyFilters();
    }

    if (savedOnlyBtn) {
      savedOnlyBtn.addEventListener("click", function () {
        showSavedOnly = !showSavedOnly;
        savedOnlyBtn.classList.toggle("is-active", showSavedOnly);
        savedOnlyBtn.setAttribute("aria-pressed", String(showSavedOnly));
        applyFilters();
      });
    }

    document.addEventListener("chuostay:saved-changed", function () {
      if (showSavedOnly) applyFilters();
    });

    [searchInput, areaSelect, roomSelect, budgetSelect, sortSelect].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el.tagName === "INPUT" ? "input" : "change", applyFilters);
    });

    if (resetBtn) resetBtn.addEventListener("click", resetFilters);

    if (printCompareBtn) {
      printCompareBtn.addEventListener("click", function () {
        window.print();
      });
    }

    if (clearCompareBtn) {
      clearCompareBtn.addEventListener("click", function () {
        compareIds = [];
        applyFilters();
        showFeedback("Comparison table cleared.", "info");
      });
    }

    grid.addEventListener("change", function (event) {
      const target = event.target;
      if (!target.classList.contains("js-compare-toggle")) return;
      const id = target.getAttribute("data-id");
      if (target.checked) {
        if (compareIds.length >= 4 && !compareIds.includes(id)) {
          target.checked = false;
          showFeedback("You can compare up to 4 sample rooms at a time. Uncheck one first.", "warn");
          return;
        }
        if (!compareIds.includes(id)) compareIds.push(id);
      } else {
        compareIds = compareIds.filter(function (x) { return x !== id; });
      }
      showFeedback("", "info");
      renderComparisonTable(getAllListings());
    });

    grid.addEventListener("click", function (event) {
      const btn = event.target.closest(".js-delete-user-listing");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const remaining = loadUserListings().filter(function (item) { return item.id !== id; });
      saveUserListings(remaining);
      compareIds = compareIds.filter(function (x) { return x !== id; });
      showFeedback("User-submitted sample listing removed from local browser storage.", "info");
      applyFilters();
    });

    applyFilters();
  }

  /* Details page: dynamic listing + room switcher + live semester calculator + inquiry form */
  function initDetailsPage() {
    const root = document.getElementById("details-root");
    if (!root) return;

    const all = getAllListings();
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    const listing = all.find(function (item) { return item.id === requestedId; }) || all[0];

    if (!listing) {
      root.innerHTML = `<div class="empty-state"><h2>Listing not found</h2><p><a class="btn btn-primary" href="listings.html">Back to Listings</a></p></div>`;
      return;
    }

    document.title = listing.name + " | ChuoStay";

    const crumb = document.getElementById("details-breadcrumb-name");
    if (crumb) crumb.textContent = listing.name;

    const switcherOptions = all.map(function (item) {
      return `<option value="${escapeHtml(item.id)}" ${item.id === listing.id ? "selected" : ""}>${escapeHtml(item.name)} — ${escapeHtml(item.area)}</option>`;
    }).join("");

    const amenitiesHtml = (listing.amenities || []).map(function (a) {
      return `<li>${getAmenityIcon(a)} ${escapeHtml(a)}</li>`;
    }).join("");

    const semBilled = isSemesterBilled(listing);
    const feeRowHtml = semBilled
      ? `<tr>
           <th scope="row">Semester Fee</th>
           <td>Per semester (flat rate — not monthly)</td>
           <td>${formatTZS(listing.semesterPrice)}</td>
         </tr>`
      : `<tr>
           <th scope="row">Monthly Rent</th>
           <td>Per month</td>
           <td>${formatTZS(listing.monthlyRent)}</td>
         </tr>`;

    const calcControlsHtml = semBilled
      ? `<div class="form-group">
           <label for="calc-months">Number of Semesters</label>
           <select id="calc-months" class="form-control">
             <option value="1" selected>1 semester (Flat fee)</option>
             <option value="2">2 semesters (Full Academic Year)</option>
           </select>
         </div>`
      : `<div class="form-group">
           <label for="calc-months">Semester Length (Months)</label>
           <select id="calc-months" class="form-control">
             <option value="3">3 months (Short term)</option>
             <option value="4" selected>4 months (1 Semester)</option>
             <option value="5">5 months (Extended)</option>
             <option value="8">8 months (Full Academic Year)</option>
           </select>
         </div>`;

    const calcRentLabel = semBilled
      ? `Semester Fee (<span id="calc-months-label">1</span> × ${formatTZS(listing.semesterPrice)})`
      : `Rent (<span id="calc-months-label">4</span> × ${formatTZS(listing.monthlyRent)})`;

    const originText = listing.isUserSubmitted
      ? "User-submitted sample listing (stored in your browser's localStorage)"
      : "Representative sample/demonstration data (not a live-verified rental)";

    root.innerHTML = `
      <div class="room-switcher-bar">
        <div class="room-switcher-group">
          <label for="room-switcher">Switch Sample Hostel:</label>
          <select id="room-switcher" class="form-control">${switcherOptions}</select>
        </div>
        <button type="button" id="print-summary-btn" class="btn btn-outline btn-sm">Print Cost Summary</button>
      </div>

      <div class="details-layout">
        <article class="card-panel">
          <div class="details-hero-img">
            <img src="${escapeHtml(listing.image || AREA_IMAGE_MAP[listing.area] || "assets/images/hostel-sinza.svg")}"
                 alt="${escapeHtml(listing.imageAlt || ("Illustration of " + listing.name))}">
          </div>
          <div class="inline-actions mb-2">
            <span class="badge ${listing.isUserSubmitted ? "badge-user" : "badge-sample"}">${listing.isUserSubmitted ? "User Sample" : "Sample Data"}</span>
            <span class="badge ${listing.availability === "Limited" ? "badge-limited" : "badge-avail"}">${escapeHtml(listing.availability)}</span>
            <span class="badge badge-sample">${escapeHtml(listing.genderPolicy || "Mixed Wings")}</span>
          </div>
          <h1>${escapeHtml(listing.name)}</h1>
          <div class="listing-meta-row mb-2">
            <span class="meta-chip">${ICONS.pin}<span>${escapeHtml(listing.area)} &bull; ${escapeHtml(listing.campus)} (${escapeHtml(listing.distanceKm)} km)</span></span>
            <span class="meta-chip">${ICONS.room}<span>${escapeHtml(listing.roomType)}</span></span>
          </div>
          <div class="callout callout--warn">
            <strong>Demonstration Notice:</strong> ${escapeHtml(originText)}.
          </div>
          <p>${escapeHtml(listing.description || listing.summary)}</p>

          <h2 class="mt-3">Included Amenities &amp; Features</h2>
          <ul class="amenity-tags" style="margin-bottom: 1.25rem;">${amenitiesHtml}</ul>

          ${listing.video ? `
          <h2 class="mt-3">Street &amp; Property Walkthrough Video</h2>
          <figure class="details-video-box">
            <video id="walkthrough-video" class="details-video" controls muted playsinline preload="none" poster="${escapeHtml(listing.image || AREA_IMAGE_MAP[listing.area] || "assets/images/hostel-ubungo.svg")}">
              <source src="${escapeHtml(listing.video)}" type="video/mp4">
              Your browser does not support HTML5 video playback.
            </video>
            <div class="video-audio-bar">
              <span class="video-audio-note">Original audio is muted. Optional chill ambient track synthesized in-browser.</span>
              <button type="button" id="ambient-audio-toggle" class="btn btn-outline btn-sm" aria-pressed="false">
                Ambient Music: Off
              </button>
            </div>
            <figcaption class="hero-caption">
              <span>${escapeHtml(listing.videoCaption || "Representative walkthrough clip (muted)")}</span>
              <span>Local MP4 &bull; Muted</span>
            </figcaption>
          </figure>
          ` : ""}

          <h2 class="mt-3">Fee Structure Breakdown</h2>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th scope="col">Cost Item</th>
                  <th scope="col">Billing Basis</th>
                  <th scope="col">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody>
                ${feeRowHtml}
                <tr>
                  <th scope="row">Security Deposit</th>
                  <td>One-time refundable (sample)</td>
                  <td>${formatTZS(listing.deposit)}</td>
                </tr>
                <tr>
                  <th scope="row">Estimated Utilities</th>
                  <td>Per month (water/power/Wi-Fi est.)</td>
                  <td>${formatTZS(listing.utilitiesPerMonth)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 class="mt-3">Sample Caretaker Contact</h2>
          <ul class="bullet-list">
            <li><strong>Contact Person:</strong> ${escapeHtml(listing.landlordName || "Sample Caretaker")}</li>
            <li><strong>Phone:</strong> ${escapeHtml(listing.contactPhone || "0617 770 650 (Customer Care)")}</li>
            <li><strong>Email:</strong> <a href="mailto:${escapeHtml(listing.contactEmail || "jamesmguhi@gmail.com")}">${escapeHtml(listing.contactEmail || "jamesmguhi@gmail.com")}</a></li>
          </ul>

          <h2 class="mt-3">Area Reference Map</h2>
          <p class="text-muted">Neighborhood map centered near ${escapeHtml(listing.area)}, Arusha (sample listing has no verified street address).</p>
          <button type="button" id="area-map-toggle" class="btn btn-outline btn-sm mb-2" aria-expanded="false" aria-controls="area-map-panel">
            ${ICONS.pin} <span>Show Area Reference Map</span>
          </button>
          <div id="area-map-panel" hidden>
            <div class="map-embed-wrap mb-2">
              <iframe
                title="Google Map of ${escapeHtml(listing.area)}, Arusha, Tanzania"
                src="https://maps.google.com/maps?q=${encodeURIComponent(listing.area + " Arusha Tanzania")}&amp;t=&amp;z=15&amp;ie=UTF8&amp;iwloc=&amp;output=embed"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen>
              </iframe>
            </div>
            <a class="btn btn-outline btn-sm"
               href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(listing.area + " Arusha Tanzania")}"
               target="_blank"
               rel="noopener noreferrer">
              Open ${escapeHtml(listing.area)} in Google Maps &#8599;
            </a>
          </div>
          <section class="card-panel mt-3" aria-labelledby="inquiry-heading">
            <h2 id="inquiry-heading">Ready to Visit This Room?</h2>
            <p class="text-muted">Finished reviewing the room details, fees, and area map? Open the viewing inquiry page to send your preferred move-in date.</p>
            <a class="btn btn-accent" href="inquiry.html?id=${encodeURIComponent(listing.id)}">
              Send a Viewing Inquiry &rarr;
            </a>
          </section>
        </article>

        <aside>
          <section class="card-panel mb-3" aria-labelledby="calc-heading">
            <h2 id="calc-heading">Semester Cost Calculator</h2>
            <p class="text-muted">${semBilled ? "Billed per semester: <code>(semester fee × semesters) + deposit + utilities</code>" : "Formula: <code>(rent × months) + deposit + (utilities × months)</code>"}</p>

            <div class="form-grid-2 mb-2">
              ${calcControlsHtml}
              <div class="form-group">
                <label for="calc-utilities">Monthly Utilities (TZS)</label>
                <input id="calc-utilities" type="number" min="0" step="5000" class="form-control" value="${escapeHtml(listing.utilitiesPerMonth)}">
              </div>
            </div>

            <div class="calc-summary" aria-live="polite">
              <div class="calc-row">
                <span>${calcRentLabel}</span>
                <strong id="calc-rent-total">${formatTZS(semBilled ? listing.semesterPrice : listing.monthlyRent * 4)}</strong>
              </div>
              <div class="calc-row">
                <span>Security Deposit (one-time)</span>
                <strong id="calc-deposit-total">${formatTZS(listing.deposit)}</strong>
              </div>
              <div class="calc-row">
                <span>Utilities (<span id="calc-util-months-label">4</span> mo.)</span>
                <strong id="calc-util-total">${formatTZS(listing.utilitiesPerMonth * 4)}</strong>
              </div>
              <div class="calc-total">
                <span>Estimated Total</span>
                <span id="calc-grand-total"></span>
              </div>
              <div class="split-bar">
                <span style="font-size:0.8rem; color:#cbd5e1;">Split cost:</span>
                <div class="split-pills" role="group" aria-label="Split cost between roommates">
                  <button type="button" class="split-pill is-active js-split-pill" data-split="1">1 student</button>
                  <button type="button" class="split-pill js-split-pill" data-split="2">2</button>
                  <button type="button" class="split-pill js-split-pill" data-split="3">3</button>
                </div>
                <span id="calc-split-output" class="split-result"></span>
              </div>
            </div>

            <div class="form-group mb-2">
              <label for="receipt-student-name">Name for Receipt (optional)</label>
              <input id="receipt-student-name" type="text" class="form-control" placeholder="e.g. James Mguhi">
            </div>

            <button type="button" id="generate-receipt-btn" class="btn btn-primary btn-block mb-2">Generate Sample Receipt</button>

            <div class="quick-actions-grid">
              <a id="details-whatsapp-btn" class="btn btn-whatsapp btn-sm" href="#" target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
              <button type="button" id="share-room-btn" class="btn btn-outline btn-sm">Copy Room Link</button>
              <button type="button" class="btn btn-outline btn-sm js-fav-toggle ${getSavedIds().includes(listing.id) ? "is-saved" : ""}" data-id="${escapeHtml(listing.id)}" aria-pressed="${String(getSavedIds().includes(listing.id))}">
                ${getSavedIds().includes(listing.id) ? ICONS.heartFilled : ICONS.heart}<span>${getSavedIds().includes(listing.id) ? "Saved" : "Save"}</span>
              </button>
              <a class="btn btn-outline btn-sm" href="tel:${CONTACT.customerCareTel}">Call Care</a>
            </div>
          </section>

          <section class="card-panel mb-3" id="saved-receipts-card" aria-labelledby="saved-receipts-heading">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
              <h2 id="saved-receipts-heading" style="font-size:1.1rem; margin:0;">Saved Receipts</h2>
              <button type="button" id="clear-receipts-btn" class="btn btn-danger-outline btn-sm" hidden>Clear All</button>
            </div>
            <p class="text-muted mb-1 mt-1" style="font-size:0.84rem;">Receipts you generate are stored locally in this browser.</p>
            <div id="saved-receipts-list" class="saved-receipts-list"></div>
          </section>
        </aside>
      </div>
    `;

    /* Wire up Area Reference Map toggle */
    const mapToggleBtn = document.getElementById("area-map-toggle");
    const mapPanel = document.getElementById("area-map-panel");
    if (mapToggleBtn && mapPanel) {
      mapToggleBtn.addEventListener("click", function () {
        const isHidden = mapPanel.hasAttribute("hidden");
        if (isHidden) {
          mapPanel.removeAttribute("hidden");
          mapToggleBtn.setAttribute("aria-expanded", "true");
          mapToggleBtn.querySelector("span").textContent = "Hide Area Reference Map";
        } else {
          mapPanel.setAttribute("hidden", "");
          mapToggleBtn.setAttribute("aria-expanded", "false");
          mapToggleBtn.querySelector("span").textContent = "Show Area Reference Map";
        }
      });
    }

    /* Wire up room switcher & print */
    const switcher = document.getElementById("room-switcher");
    if (switcher) {
      switcher.addEventListener("change", function () {
        window.location.href = "details.html?id=" + encodeURIComponent(switcher.value);
      });
    }

    const printBtn = document.getElementById("print-summary-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    /* Wire up optional Web Audio API ambient chill soundtrack for muted walkthrough video */
    const walkthroughVideo = document.getElementById("walkthrough-video");
    const ambientBtn = document.getElementById("ambient-audio-toggle");
    if (walkthroughVideo && ambientBtn) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      let audioCtx = null;
      let masterGain = null;
      let chordTimer = null;
      let musicEnabled = false;
      let chordIndex = 0;

      // Warm lo-fi chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
      const CHORDS = [
        [174.61, 220.00, 261.63, 329.63],
        [164.81, 196.00, 246.94, 293.66],
        [146.83, 174.61, 220.00, 261.63],
        [130.81, 164.81, 196.00, 246.94]
      ];

      function ensureAudioCtx() {
        if (!AudioCtx) return null;
        if (!audioCtx) {
          audioCtx = new AudioCtx();
          masterGain = audioCtx.createGain();
          masterGain.gain.value = 0.08;
          const filter = audioCtx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 920;
          masterGain.connect(filter);
          filter.connect(audioCtx.destination);
        }
        if (audioCtx.state === "suspended") {
          audioCtx.resume();
        }
        return audioCtx;
      }

      function playChord() {
        if (!musicEnabled || !audioCtx || !masterGain) return;
        const now = audioCtx.currentTime;
        const notes = CHORDS[chordIndex % CHORDS.length];
        chordIndex += 1;

        notes.forEach(function (freq, idx) {
          const osc = audioCtx.createOscillator();
          const noteGain = audioCtx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, now);

          noteGain.gain.setValueAtTime(0.0001, now);
          noteGain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.28 : 0.16, now + 0.8);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);

          osc.connect(noteGain);
          noteGain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 4.0);
        });
      }

      function startAmbient() {
        if (!AudioCtx) {
          ambientBtn.textContent = "Audio Unsupported";
          ambientBtn.disabled = true;
          return;
        }
        ensureAudioCtx();
        if (chordTimer) return;
        playChord();
        chordTimer = window.setInterval(playChord, 3800);
      }

      function stopAmbient() {
        if (chordTimer) {
          window.clearInterval(chordTimer);
          chordTimer = null;
        }
      }

      function updateAmbientBtn() {
        ambientBtn.setAttribute("aria-pressed", String(musicEnabled));
        ambientBtn.textContent = musicEnabled ? "Ambient Music: On" : "Ambient Music: Off";
        ambientBtn.classList.toggle("btn-primary", musicEnabled);
        ambientBtn.classList.toggle("btn-outline", !musicEnabled);
      }

      ambientBtn.addEventListener("click", function () {
        musicEnabled = !musicEnabled;
        updateAmbientBtn();
        if (musicEnabled) {
          startAmbient();
        } else {
          stopAmbient();
        }
      });

      walkthroughVideo.addEventListener("play", function () {
        if (musicEnabled) startAmbient();
      });

      walkthroughVideo.addEventListener("pause", stopAmbient);
      walkthroughVideo.addEventListener("ended", stopAmbient);
      window.addEventListener("pagehide", stopAmbient);
    }

    /* Wire up semester calculator, roommate split, WhatsApp, share & receipt system */
    const monthsSelect = document.getElementById("calc-months");
    const utilInput = document.getElementById("calc-utilities");
    const monthsLabel = document.getElementById("calc-months-label");
    const utilMonthsLabel = document.getElementById("calc-util-months-label");
    const rentTotalEl = document.getElementById("calc-rent-total");
    const utilTotalEl = document.getElementById("calc-util-total");
    const grandTotalEl = document.getElementById("calc-grand-total");
    const splitOutputEl = document.getElementById("calc-split-output");
    const waDetailsBtn = document.getElementById("details-whatsapp-btn");
    const shareRoomBtn = document.getElementById("share-room-btn");
    const genReceiptBtn = document.getElementById("generate-receipt-btn");
    const receiptNameInput = document.getElementById("receipt-student-name");
    const savedReceiptsListEl = document.getElementById("saved-receipts-list");

    let splitCount = 1;
    let latestCalc = null;

    function updateCalc() {
      const val = Number(monthsSelect.value) || (semBilled ? 1 : 4);
      const u = Math.max(0, Number(utilInput.value) || 0);
      const res = calculateSemesterCost(
        listing.monthlyRent,
        val,
        listing.deposit,
        u,
        semBilled ? { billingPeriod: "semester", semesterPrice: listing.semesterPrice, semesters: val } : {}
      );
      latestCalc = res;
      monthsLabel.textContent = String(semBilled ? res.semesters : res.months);
      utilMonthsLabel.textContent = String(res.months);
      rentTotalEl.textContent = formatTZS(res.totalRent);
      utilTotalEl.textContent = formatTZS(res.totalUtilities);
      grandTotalEl.textContent = formatTZS(res.grandTotal);

      const perPerson = Math.ceil(res.grandTotal / splitCount);
      if (splitOutputEl) {
        splitOutputEl.textContent = splitCount > 1 ? `${formatTZS(perPerson)} / each` : "";
      }

      if (waDetailsBtn) {
        const durLabel = semBilled ? `${res.semesters} semester(s)` : `${res.months} month(s)`;
        waDetailsBtn.href = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
          `Hello ChuoStay, I'm interested in ${listing.name} (${listing.area}, ${listing.roomType}). Estimated total for ${durLabel}: ${formatTZS(res.grandTotal)}${splitCount > 1 ? ` (${formatTZS(perPerson)} each for ${splitCount} students)` : ""}.`
        )}`;
      }
    }

    document.querySelectorAll(".js-split-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        splitCount = Number(pill.getAttribute("data-split")) || 1;
        document.querySelectorAll(".js-split-pill").forEach(function (p) {
          p.classList.toggle("is-active", p === pill);
        });
        updateCalc();
      });
    });

    if (shareRoomBtn) {
      shareRoomBtn.addEventListener("click", function () {
        const shareUrl = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () {
            showToast("Room link copied!");
          }).catch(function () {
            showToast("Copy link from address bar");
          });
        } else {
          showToast("Copy link from address bar");
        }
      });
    }

    function renderSavedReceipts() {
      if (!savedReceiptsListEl) return;
      const clearAllBtn = document.getElementById("clear-receipts-btn");
      const receipts = getSavedReceipts();
      if (clearAllBtn) clearAllBtn.hidden = receipts.length === 0;
      if (receipts.length === 0) {
        savedReceiptsListEl.innerHTML = `<p class="text-muted mb-0" style="font-size:0.82rem;">No saved receipts yet. Click "Generate Sample Receipt" above.</p>`;
        return;
      }
      savedReceiptsListEl.innerHTML = receipts.map(function (r) {
        return `
          <div class="saved-receipt-item">
            <div>
              <strong>${escapeHtml(r.ref)}</strong> &bull; ${escapeHtml(r.listingName)}<br>
              <span class="text-muted">${escapeHtml(formatTZS(r.grandTotal))} &bull; ${escapeHtml(r.issuedAt)}</span>
            </div>
            <div class="inline-actions" style="gap:0.35rem;">
              <button type="button" class="btn btn-outline btn-sm js-open-receipt" data-ref="${escapeHtml(r.ref)}">View</button>
              <button type="button" class="btn btn-danger-outline btn-sm js-delete-receipt" data-ref="${escapeHtml(r.ref)}">Remove</button>
            </div>
          </div>
        `;
      }).join("");
    }

    const clearReceiptsBtn = document.getElementById("clear-receipts-btn");
    if (clearReceiptsBtn) {
      clearReceiptsBtn.addEventListener("click", function () {
        saveReceiptsList([]);
        renderSavedReceipts();
        showToast("All saved receipts cleared");
      });
    }

    if (savedReceiptsListEl) {
      savedReceiptsListEl.addEventListener("click", function (event) {
        const openBtn = event.target.closest(".js-open-receipt");
        if (openBtn) {
          const ref = openBtn.getAttribute("data-ref");
          const found = getSavedReceipts().find(function (r) { return r.ref === ref; });
          if (found) openReceiptModal(found);
          return;
        }
        const delBtn = event.target.closest(".js-delete-receipt");
        if (delBtn) {
          const ref = delBtn.getAttribute("data-ref");
          const next = getSavedReceipts().filter(function (r) { return r.ref !== ref; });
          saveReceiptsList(next);
          renderSavedReceipts();
          showToast("Receipt removed");
        }
      });
    }

    if (genReceiptBtn) {
      genReceiptBtn.addEventListener("click", function () {
        if (!latestCalc) updateCalc();
        const inqName = document.getElementById("inq-name");
        const studentName = (receiptNameInput && receiptNameInput.value.trim())
          || (inqName && inqName.value.trim())
          || "Student Guest";
        const refNum = "CS-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);
        const nowStr = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
        const durLabel = semBilled ? `${latestCalc.semesters} semester(s)` : `${latestCalc.months} month(s)`;
        const rentLabel = semBilled
          ? `Semester Fee (${latestCalc.semesters} sem.)`
          : `Room Rent (${latestCalc.months} mo.)`;

        const receipt = {
          ref: refNum,
          issuedAt: nowStr,
          studentName: studentName,
          listingId: listing.id,
          listingName: listing.name,
          area: listing.area,
          campus: listing.campus,
          roomType: listing.roomType,
          months: latestCalc.months,
          durationLabel: durLabel,
          rentLabel: rentLabel,
          totalRent: latestCalc.totalRent,
          deposit: latestCalc.deposit,
          totalUtilities: latestCalc.totalUtilities,
          grandTotal: latestCalc.grandTotal,
          splitCount: splitCount
        };

        const list = getSavedReceipts();
        list.unshift(receipt);
        saveReceiptsList(list);
        renderSavedReceipts();
        openReceiptModal(receipt);
        showToast(`Receipt ${receipt.ref} generated!`);
      });
    }

    monthsSelect.value = semBilled ? "1" : String(listing.defaultMonths || 4);
    monthsSelect.addEventListener("change", updateCalc);
    utilInput.addEventListener("input", updateCalc);
    updateCalc();
    renderSavedReceipts();
  }

  /* Dedicated Viewing Inquiry page (inquiry.html) */
  function initInquiryPage() {
    const root = document.getElementById("inquiry-root");
    if (!root) return;

    const all = getAllListings();
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    let listing = all.find(function (item) { return item.id === requestedId; });
    if (!listing && all.length > 0) listing = all[0];

    if (!listing) {
      root.innerHTML = `
        <article class="empty-state">
          <h2>No listing selected</h2>
          <p class="text-muted">Please choose a hostel from Listings before submitting an inquiry.</p>
          <a class="btn btn-primary" href="listings.html">Browse Listings</a>
        </article>
      `;
      return;
    }

    const backLink = document.getElementById("inquiry-breadcrumb-back");
    if (backLink) {
      backLink.href = "details.html?id=" + encodeURIComponent(listing.id);
      backLink.textContent = listing.name;
    }
    document.title = "Inquiry: " + listing.name + " | ChuoStay";

    const semBilled = isSemesterBilled(listing);
    const priceLabel = semBilled
      ? `${formatTZS(listing.semesterPrice)} / semester`
      : `${formatTZS(listing.monthlyRent)} / month`;
    const switcherOptions = all.map(function (item) {
      return `<option value="${escapeHtml(item.id)}" ${item.id === listing.id ? "selected" : ""}>${escapeHtml(item.name)} — ${escapeHtml(item.area)}</option>`;
    }).join("");

    root.innerHTML = `
      <div class="room-switcher-bar mb-3">
        <div class="room-switcher-group">
          <label for="inq-room-switcher">Selected Hostel:</label>
          <select id="inq-room-switcher" class="form-control">${switcherOptions}</select>
        </div>
        <a class="btn btn-outline btn-sm" href="details.html?id=${encodeURIComponent(listing.id)}">&larr; Back to Room Details</a>
      </div>

      <div class="two-col inquiry-layout">
        <section class="card-panel" aria-labelledby="inquiry-heading">
          <h2 id="inquiry-heading">Viewing Inquiry Form</h2>
          <p class="text-muted">Demo form with client-side validation only. No data leaves your browser.</p>

          <div id="inquiry-confirmation" aria-live="polite"></div>

          <form id="inquiry-form" novalidate>
            <div class="form-group mb-2">
              <label for="inq-name">Full Name</label>
              <input id="inq-name" name="name" type="text" class="form-control" placeholder="e.g. Amina Hassan" required>
              <span id="inq-name-error" class="field-error" role="alert"></span>
            </div>
            <div class="form-group mb-2">
              <label for="inq-email">Student Email</label>
              <input id="inq-email" name="email" type="email" class="form-control" placeholder="e.g. amina@university.example" required>
              <span id="inq-email-error" class="field-error" role="alert"></span>
            </div>
            <div class="form-group mb-2">
              <label for="inq-phone">Phone Number</label>
              <input id="inq-phone" name="phone" type="tel" class="form-control" placeholder="e.g. 0712 345 678" required>
              <span id="inq-phone-error" class="field-error" role="alert"></span>
            </div>
            <div class="form-group mb-2">
              <label for="inq-movein">Preferred Move-in Date</label>
              <input id="inq-movein" name="movein" type="date" class="form-control" required>
              <span id="inq-movein-error" class="field-error" role="alert"></span>
            </div>
            <div class="form-group mb-3">
              <label for="inq-message">Questions / Viewing Notes</label>
              <textarea id="inq-message" name="message" class="form-control" placeholder="Ask about room viewing times, water supply, or roommates..."></textarea>
              <span id="inq-message-error" class="field-error" role="alert"></span>
            </div>
            <button type="submit" class="btn btn-accent btn-block">Submit Demo Inquiry</button>
          </form>
        </section>

        <aside class="card-panel">
          <h3>Hostel Summary</h3>
          <div class="details-hero-img mt-2">
            <img src="${escapeHtml(listing.image || AREA_IMAGE_MAP[listing.area] || "assets/images/hostel-sinza.svg")}"
                 alt="${escapeHtml(listing.imageAlt || ("Illustration of " + listing.name))}">
          </div>
          <p class="mb-1"><strong>${escapeHtml(listing.name)}</strong></p>
          <p class="text-muted mb-2">${escapeHtml(listing.area)} &bull; ${escapeHtml(listing.distanceKm)} km to ${escapeHtml(listing.campus)}<br>${escapeHtml(listing.roomType)}</p>
          <p class="listing-price mb-2">${priceLabel}</p>
          <ul class="bullet-list mb-3">
            <li><strong>Customer Care:</strong> <a href="tel:${CONTACT.customerCareTel}">${CONTACT.customerCareDisplay}</a></li>
            <li><strong>Technician:</strong> <a href="tel:${CONTACT.technicianTel}">${CONTACT.technicianDisplay}</a></li>
            <li><strong>Email:</strong> <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
          </ul>
          <a class="btn btn-whatsapp btn-sm btn-block" href="https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(`Hello ChuoStay, I'd like to schedule a viewing for ${listing.name} (${listing.area}).`)}" target="_blank" rel="noopener noreferrer">
            Chat on WhatsApp Instead
          </a>
        </aside>
      </div>
    `;

    const switcher = document.getElementById("inq-room-switcher");
    if (switcher) {
      switcher.addEventListener("change", function () {
        window.location.href = "inquiry.html?id=" + encodeURIComponent(switcher.value);
      });
    }

    const form = document.getElementById("inquiry-form");
    const confirmBox = document.getElementById("inquiry-confirmation");
    wireLiveErrorClear(form);

    const todayIso = new Date().toISOString().split("T")[0];
    const moveinInputInit = document.getElementById("inq-movein");
    if (moveinInputInit) moveinInputInit.setAttribute("min", todayIso);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const nameField = document.getElementById("inq-name");
      const emailField = document.getElementById("inq-email");
      const phoneField = document.getElementById("inq-phone");
      const moveinField = document.getElementById("inq-movein");
      const msgField = document.getElementById("inq-message");

      let ok = true;
      if (nameField.value.trim().length < 2) {
        setFieldError(nameField, "Please enter your full name (at least 2 characters).");
        ok = false;
      } else setFieldError(nameField, "");

      if (!isValidEmail(emailField.value)) {
        setFieldError(emailField, "Please enter a valid email address.");
        ok = false;
      } else setFieldError(emailField, "");

      if (!isValidPhone(phoneField.value)) {
        setFieldError(phoneField, "Please enter a valid phone number (9–15 digits).");
        ok = false;
      } else setFieldError(phoneField, "");

      if (!moveinField.value) {
        setFieldError(moveinField, "Please choose a preferred move-in date.");
        ok = false;
      } else if (moveinField.value < todayIso) {
        setFieldError(moveinField, "Please choose today or a future move-in date.");
        ok = false;
      } else setFieldError(moveinField, "");

      if (msgField.value.trim().length > 0 && msgField.value.trim().length < 8) {
        setFieldError(msgField, "If adding a note, please write at least 8 characters.");
        ok = false;
      } else setFieldError(msgField, "");

      if (!ok) {
        confirmBox.innerHTML = `<div class="callout callout--error">Please fix the highlighted fields before submitting.</div>`;
        focusFirstInvalid(form);
        return;
      }

      const calc = calculateSemesterCost(
        listing.monthlyRent,
        semBilled ? 1 : (listing.defaultMonths || 4),
        listing.deposit,
        listing.utilitiesPerMonth,
        semBilled ? { billingPeriod: "semester", semesterPrice: listing.semesterPrice, semesters: 1 } : {}
      );
      confirmBox.innerHTML = `
        <div class="callout callout--success">
          <h3>Demo Inquiry Recorded</h3>
          <p class="mb-1">Thank you, <strong>${escapeHtml(nameField.value.trim())}</strong>. Your sample viewing request for <strong>${escapeHtml(listing.name)}</strong> (move-in: ${escapeHtml(moveinField.value)}) was validated successfully.</p>
          <p class="mb-0">Estimated ${semBilled ? "1-semester" : calc.months + "-month"} budget: <strong>${formatTZS(calc.grandTotal)}</strong>. <em>No message was transmitted to a live server.</em></p>
        </div>
      `;
      form.reset();
    });
  }

  /* List Property page: submit sample listing to localStorage + live preview */
  function initListPropertyPage() {
    const form = document.getElementById("list-property-form");
    if (!form) return;

    wireLiveErrorClear(form);

    const statusBox = document.getElementById("submit-status");
    const savedContainer = document.getElementById("user-listings-preview");
    const clearAllBtn = document.getElementById("clear-user-listings");

    const rentEl = document.getElementById("prop-rent");
    const depositEl = document.getElementById("prop-deposit");
    const utilitiesEl = document.getElementById("prop-utilities");
    const monthsEl = document.getElementById("prop-months");

    function updateLivePreview() {
      const mLabel = document.getElementById("lp-months-label");
      const umLabel = document.getElementById("lp-util-months-label");
      const rTotal = document.getElementById("lp-rent-total");
      const dTotal = document.getElementById("lp-deposit-total");
      const uTotal = document.getElementById("lp-util-total");
      const gTotal = document.getElementById("lp-grand-total");
      if (!rTotal || !gTotal) return;

      const calc = calculateSemesterCost(
        rentEl ? rentEl.value : 0,
        monthsEl ? monthsEl.value : 4,
        depositEl ? depositEl.value : 0,
        utilitiesEl ? utilitiesEl.value : 0
      );
      if (mLabel) mLabel.textContent = String(calc.months);
      if (umLabel) umLabel.textContent = String(calc.months);
      rTotal.textContent = formatTZS(calc.totalRent);
      if (dTotal) dTotal.textContent = formatTZS(calc.deposit);
      if (uTotal) uTotal.textContent = formatTZS(calc.totalUtilities);
      gTotal.textContent = formatTZS(calc.grandTotal);
    }

    [rentEl, depositEl, utilitiesEl, monthsEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", updateLivePreview);
    });
    updateLivePreview();

    function renderSaved() {
      if (!savedContainer) return;
      const items = loadUserListings();
      if (items.length === 0) {
        savedContainer.innerHTML = `<p class="text-muted">No user-submitted sample listings saved in this browser yet.</p>`;
        if (clearAllBtn) clearAllBtn.style.display = "none";
        return;
      }
      if (clearAllBtn) clearAllBtn.style.display = "inline-flex";
      savedContainer.innerHTML = `
        <div class="listings-grid">
          ${items.map(function (item) {
            return buildListingCard(item, { showCompare: false, allowDelete: true });
          }).join("")}
        </div>
      `;
    }

    if (savedContainer) {
      savedContainer.addEventListener("click", function (event) {
        const btn = event.target.closest(".js-delete-user-listing");
        if (!btn) return;
        const id = btn.getAttribute("data-id");
        saveUserListings(loadUserListings().filter(function (x) { return x.id !== id; }));
        renderSaved();
      });
    }

    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", function () {
        localStorage.removeItem(STORAGE_KEY);
        statusBox.innerHTML = `<div class="callout">All user-submitted sample listings were cleared from local browser storage.</div>`;
        renderSaved();
      });
    }

    const todayIso = new Date().toISOString().split("T")[0];
    const moveinInputInit = document.getElementById("inq-movein");
    if (moveinInputInit) moveinInputInit.setAttribute("min", todayIso);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const nameEl = document.getElementById("prop-name");
      const areaEl = document.getElementById("prop-area");
      const campusEl = document.getElementById("prop-campus");
      const distanceEl = document.getElementById("prop-distance");
      const roomEl = document.getElementById("prop-room");
      const descEl = document.getElementById("prop-description");
      const contactEl = document.getElementById("prop-contact");

      let ok = true;

      if (nameEl.value.trim().length < 4) {
        setFieldError(nameEl, "Enter a hostel or room name (minimum 4 characters).");
        ok = false;
      } else setFieldError(nameEl, "");

      if (!areaEl.value) {
        setFieldError(areaEl, "Please select a neighborhood.");
        ok = false;
      } else setFieldError(areaEl, "");

      if (campusEl.value.trim().length < 2) {
        setFieldError(campusEl, "Enter the nearest campus name.");
        ok = false;
      } else setFieldError(campusEl, "");

      const distance = Number(distanceEl.value);
      if (!distanceEl.value || Number.isNaN(distance) || distance <= 0 || distance > 30) {
        setFieldError(distanceEl, "Enter a distance between 0.1 and 30 km.");
        ok = false;
      } else setFieldError(distanceEl, "");

      if (!roomEl.value) {
        setFieldError(roomEl, "Please select a room type.");
        ok = false;
      } else setFieldError(roomEl, "");

      const rent = Number(rentEl.value);
      if (!rentEl.value || Number.isNaN(rent) || rent < 50000) {
        setFieldError(rentEl, "Monthly rent must be at least TZS 50,000.");
        ok = false;
      } else setFieldError(rentEl, "");

      const deposit = Number(depositEl.value);
      if (depositEl.value === "" || Number.isNaN(deposit) || deposit < 0) {
        setFieldError(depositEl, "Deposit must be 0 or greater.");
        ok = false;
      } else setFieldError(depositEl, "");

      const utilities = Number(utilitiesEl.value);
      if (utilitiesEl.value === "" || Number.isNaN(utilities) || utilities < 0) {
        setFieldError(utilitiesEl, "Monthly utilities must be 0 or greater.");
        ok = false;
      } else setFieldError(utilitiesEl, "");

      if (descEl.value.trim().length < 15) {
        setFieldError(descEl, "Please provide a brief description (at least 15 characters).");
        ok = false;
      } else setFieldError(descEl, "");

      if (!isValidPhone(contactEl.value)) {
        setFieldError(contactEl, "Enter a valid sample contact phone number (9–15 digits).");
        ok = false;
      } else setFieldError(contactEl, "");

      if (!ok) {
        statusBox.innerHTML = `<div class="callout callout--error">Please fix the validation errors highlighted below before saving your sample listing.</div>`;
        focusFirstInvalid(form);
        return;
      }

      const amenities = Array.from(form.querySelectorAll('input[name="amenities"]:checked'))
        .map(function (cb) { return cb.value; });
      if (amenities.length === 0) amenities.push("Backup Water");

      const area = areaEl.value;
      const months = Number(monthsEl.value) || 4;
      const newListing = {
        id: "user-" + Date.now(),
        name: nameEl.value.trim() + " (User Sample)",
        area: area,
        campus: campusEl.value.trim(),
        distanceKm: Number(distance.toFixed(1)),
        roomType: roomEl.value,
        monthlyRent: Math.round(rent),
        deposit: Math.round(deposit),
        utilitiesPerMonth: Math.round(utilities),
        defaultMonths: months,
        availability: "Available",
        genderPolicy: "Mixed Wings",
        image: AREA_IMAGE_MAP[area] || "assets/images/hostel-sinza.svg",
        imageAlt: "Representative illustration for user-submitted sample listing in " + area,
        amenities: amenities,
        summary: descEl.value.trim(),
        description: descEl.value.trim(),
        landlordName: "User-Submitted Sample Entry",
        contactPhone: contactEl.value.trim(),
        contactEmail: "jamesmguhi@gmail.com",
        isUserSubmitted: true
      };

      const existing = loadUserListings();
      existing.unshift(newListing);
      saveUserListings(existing);

      const calc = calculateSemesterCost(newListing.monthlyRent, months, newListing.deposit, newListing.utilitiesPerMonth);
      statusBox.innerHTML = `
        <div class="callout callout--success" role="status">
          <h3>Sample Listing Saved Locally</h3>
          <p class="mb-1"><strong>${escapeHtml(newListing.name)}</strong> was saved to your browser's <code>localStorage</code> and now appears on the Listings page.</p>
          <p class="mb-2">Estimated ${months}-month total cost: <strong>${formatTZS(calc.grandTotal)}</strong>.</p>
          <div class="inline-actions">
            <a class="btn btn-primary btn-sm" href="listings.html">View All Listings</a>
            <a class="btn btn-outline btn-sm" href="details.html?id=${encodeURIComponent(newListing.id)}">Open Details Page</a>
          </div>
        </div>
      `;

      form.reset();
      updateLivePreview();
      renderSaved();
    });

    renderSaved();
  }

  /* About page: FAQ accordion + contact form validation */
  function initAboutPage() {
    const aboutMapToggle = document.getElementById("about-map-toggle");
    const aboutMapPanel = document.getElementById("about-map-panel");
    if (aboutMapToggle && aboutMapPanel) {
      aboutMapToggle.addEventListener("click", function () {
        const isHidden = aboutMapPanel.hasAttribute("hidden");
        if (isHidden) {
          aboutMapPanel.removeAttribute("hidden");
          aboutMapToggle.setAttribute("aria-expanded", "true");
          aboutMapToggle.textContent = "Hide IAA Area Map";
        } else {
          aboutMapPanel.setAttribute("hidden", "");
          aboutMapToggle.setAttribute("aria-expanded", "false");
          aboutMapToggle.textContent = "Show IAA Area Map";
        }
      });
    }

    const triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const panelId = btn.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);
        if (!panel) return;
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });

    const contactForm = document.getElementById("about-contact-form");
    if (!contactForm) return;
    wireLiveErrorClear(contactForm);
    const statusBox = document.getElementById("contact-status");

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const nameEl = document.getElementById("contact-name");
      const emailEl = document.getElementById("contact-email");
      const topicEl = document.getElementById("contact-topic");
      const msgEl = document.getElementById("contact-message");

      let ok = true;
      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "Please enter your name.");
        ok = false;
      } else setFieldError(nameEl, "");

      if (!isValidEmail(emailEl.value)) {
        setFieldError(emailEl, "Please enter a valid email address.");
        ok = false;
      } else setFieldError(emailEl, "");

      if (!topicEl.value) {
        setFieldError(topicEl, "Please choose a message topic.");
        ok = false;
      } else setFieldError(topicEl, "");

      if (msgEl.value.trim().length < 10) {
        setFieldError(msgEl, "Please write at least 10 characters.");
        ok = false;
      } else setFieldError(msgEl, "");

      if (!ok) {
        statusBox.innerHTML = `<div class="callout callout--error">Please fix the highlighted fields above.</div>`;
        focusFirstInvalid(contactForm);
        return;
      }

      statusBox.innerHTML = `
        <div class="callout callout--success" role="status">
          <h3>Feedback Received (Demo)</h3>
          <p class="mb-0">Thanks, <strong>${escapeHtml(nameEl.value.trim())}</strong>. Your note about <strong>${escapeHtml(topicEl.value)}</strong> passed client-side validation. No data was sent to an external server.</p>
        </div>
      `;
      contactForm.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initThemeToggle();
    initFavoriteClicks();
    initSupportWidget();
    initBackToTop();
    updateSavedBadges();
    initHomePage();
    initListingsPage();
    initDetailsPage();
    initInquiryPage();
    initListPropertyPage();
    initAboutPage();
  });
})();
