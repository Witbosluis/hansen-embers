// Hansen Embers - site scripts (v3)
// One handler only for the quote form (the old file had two copies, which could send each enquiry twice).

(function () {
  "use strict";

  // ---- Click tracking hook (works once a Google tag is added to index.html) ----
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (!el) return;
    var name = el.getAttribute("data-track");
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", "contact_click", { method: name });
      } else if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: "contact_click", method: name });
      }
    } catch (err) { /* tracking must never break the page */ }
  });

  // ---- Quote form ----
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("quote-form");
    if (!form) return;

    var endpoint = form.getAttribute("action");
    var submitButton = document.getElementById("quote-submit");
    var statusBox = document.getElementById("quote-status");
    var startedAtInput = document.getElementById("form-started-at");
    var nameInput = document.getElementById("name");
    var emailInput = document.getElementById("email");
    var contactInput = document.getElementById("contactNumber");
    var interestedIn = document.getElementById("interestedIn");
    var quantity = document.getElementById("quantity");
    var quantityField = quantity.closest(".form-field");
    var customEnquiryWrap = document.getElementById("custom-enquiry-wrap");
    var customEnquiry = document.getElementById("customEnquiry");
    var customQuantityWrap = document.getElementById("custom-quantity-wrap");
    var customQuantity = document.getElementById("customQuantity");

    var productTypes = ["20kg Kameeldoring", "15kg Kameeldoring"];
    var businessTypes = ["Custom Enquiry", "Restaurant Supply", "Guest House Supply", "Hospitality Supply", "Wholesale / Business Enquiry"];
    var minMs = 3000, cooldownMs = 30000, key = "hansenEmbersLastQuoteSubmit";
    var sending = false;

    startedAtInput.value = Date.now();

    function getLast() { try { return Number(localStorage.getItem(key) || 0); } catch (e) { return 0; } }
    function setLast() { try { localStorage.setItem(key, Date.now()); } catch (e) {} }

    function show(msg, type) {
      statusBox.textContent = msg;
      statusBox.className = "quote-status is-visible " + (type === "success" ? "is-success" : "is-error");
    }
    function clearStatus() { statusBox.textContent = ""; statusBox.className = "quote-status"; }

    function setError(input, msg) {
      var field = input.closest(".form-field");
      field.classList.add("is-invalid");
      var error = field.querySelector(".field-error");
      if (!error) {
        error = document.createElement("small");
        error.className = "field-error";
        field.appendChild(error);
      }
      error.textContent = msg;
    }
    function clearError(input) {
      var field = input.closest(".form-field");
      if (!field) return;
      field.classList.remove("is-invalid");
      var error = field.querySelector(".field-error");
      if (error) error.textContent = "";
    }

    // Quantity bands follow each product's price tiers
    var qtyBands = {
      "20kg Kameeldoring": ["1-9 Bags", "10-29 Bags", "30+ Bags", "Custom Quantity"],
      "15kg Kameeldoring": ["1-14 Bags", "15-39 Bags", "40+ Bags", "Custom Quantity"]
    };
    var lastBandType = "";
    function syncQuantityOptions(type) {
      var bands = qtyBands[type];
      if (!bands || type === lastBandType) return;
      var keep = quantity.value;
      quantity.innerHTML = "";
      var first = document.createElement("option");
      first.value = ""; first.textContent = "Select a quantity";
      quantity.appendChild(first);
      bands.forEach(function (b) {
        var o = document.createElement("option");
        o.value = b; o.textContent = b;
        quantity.appendChild(o);
      });
      quantity.value = bands.indexOf(keep) !== -1 ? keep : "";
      lastBandType = type;
    }

    function updateFields() {
      var type = interestedIn.value;
      syncQuantityOptions(type);
      var isProduct = productTypes.indexOf(type) !== -1;
      var isBusiness = businessTypes.indexOf(type) !== -1;

      quantityField.hidden = !isProduct;
      quantity.required = isProduct;
      if (!isProduct) quantity.value = "";

      customEnquiryWrap.hidden = !isBusiness;
      customEnquiry.required = isBusiness;
      if (!isBusiness) customEnquiry.value = "";

      var isCustomQty = isProduct && quantity.value === "Custom Quantity";
      customQuantityWrap.hidden = !isCustomQty;
      customQuantity.required = isCustomQty;
      if (!isCustomQty) customQuantity.value = "";
    }

    // Accepts 0831234567, 083 123 4567, +27 83 123 4567, 27831234567
    function normalisePhone(raw) {
      var v = raw.replace(/[\s\-().]/g, "");
      if (/^\+27\d{9}$/.test(v)) return "0" + v.slice(3);
      if (/^27\d{9}$/.test(v)) return "0" + v.slice(2);
      if (/^0\d{9}$/.test(v)) return v;
      return null;
    }

    function validate() {
      [nameInput, emailInput, contactInput, interestedIn, quantity, customEnquiry, customQuantity].forEach(clearError);
      var ok = true;
      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var type = interestedIn.value;

      if (!/^[A-Za-z\u00C0-\u024F'’.\- ]{2,60}$/.test(name)) {
        setError(nameInput, "Please enter your name (letters, spaces, apostrophes, full stops or hyphens).");
        ok = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
        setError(emailInput, "Please enter a valid email address.");
        ok = false;
      }
      var phone = normalisePhone(contactInput.value);
      if (!phone) {
        setError(contactInput, "Please enter a valid South African number, e.g. 083 465 5169 or +27 83 465 5169.");
        ok = false;
      }
      if (!type) {
        setError(interestedIn, "Please select what you are interested in.");
        ok = false;
      }
      if (productTypes.indexOf(type) !== -1 && !quantity.value) {
        setError(quantity, "Please select the quantity required.");
        ok = false;
      }
      if (!customQuantityWrap.hidden && !customQuantity.value.trim()) {
        setError(customQuantity, "Please tell us the quantity you need.");
        ok = false;
      }
      if (businessTypes.indexOf(type) !== -1 && !customEnquiry.value.trim()) {
        setError(customEnquiry, "Please tell us a little about your enquiry.");
        ok = false;
      }
      return ok ? phone : null;
    }

    interestedIn.addEventListener("change", updateFields);
    quantity.addEventListener("change", updateFields);
    [nameInput, emailInput, contactInput, interestedIn, quantity, customEnquiry, customQuantity].forEach(function (el) {
      el.addEventListener("input", function () { clearError(el); });
      el.addEventListener("change", function () { clearError(el); });
    });
    updateFields();

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (sending) return;           // blocks double clicks / double submits
      clearStatus();
      var now = Date.now();

      if (now - Number(startedAtInput.value) < minMs) {
        show("Please take a moment to complete the form before submitting.", "error");
        return;
      }
      var remain = cooldownMs - (now - getLast());
      if (remain > 0) {
        show("Please wait " + Math.ceil(remain / 1000) + " seconds before submitting another request.", "error");
        return;
      }
      var phone = validate();
      if (!phone) {
        show("Please correct the highlighted fields and try again.", "error");
        return;
      }
      if (form.elements.website.value.trim()) {
        show("Your request could not be submitted.", "error");
        return;
      }

      sending = true;
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";

      try {
        var data = new FormData(form);
        data.set("contactNumber", phone);   // send the cleaned 0XXXXXXXXX version
        await fetch(endpoint, { method: "POST", mode: "no-cors", body: data });
        setLast();
        form.reset();
        startedAtInput.value = Date.now();
        updateFields();
        show("Thank you for your enquiry. Hansen Embers will contact you shortly.", "success");
        try {
          if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { method: "quote_form" });
          else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: "generate_lead", method: "quote_form" });
        } catch (err) {}
      } catch (err) {
        show("We could not send your request. Please try again or contact us on WhatsApp.", "error");
      } finally {
        sending = false;
        submitButton.disabled = false;
        submitButton.textContent = "Request a Quote";
      }
    });
  });
})();
