(function () {
  "use strict";

  document.querySelectorAll(".animate-rise").forEach(function (el) {
    el.addEventListener("animationend", function () {
      el.style.opacity = "1";
    });
  });

  var orderPage = document.querySelector(".order-page");
  if (!orderPage) return;

  var menuEl = document.getElementById("menu-json");
  var langEl = document.getElementById("lang-json");
  var MENU = {};
  var LANG = "uz";
  try {
    MENU = JSON.parse(menuEl.textContent);
    LANG = JSON.parse(langEl.textContent);
  } catch (e) {
    return;
  }

  var i18n = window.__I18N || {};

  function findItem(id) {
    for (var cat in MENU) {
      if (!Object.prototype.hasOwnProperty.call(MENU, cat)) continue;
      var block = MENU[cat];
      var items = block && Array.isArray(block.items) ? block.items : [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) return items[i];
      }
    }
    return null;
  }

  function itemName(it) {
    if (!it || !it.name) return it && it.id ? it.id : "";
    return it.name[LANG] || it.name.uz || it.id;
  }

  function itemIcon(it) {
    var id = it && it.id ? String(it.id) : "";
    var lead = id.charAt(0).toLowerCase();
    if (lead === "t") return "🍽";
    if (lead === "s") return "🍰";
    if (lead === "d") return "🥤";
    if (lead === "a") return "🥗";
    return "🍴";
  }

  function dishSvgData(name, icon) {
    var safeName = String(name || "").replace(/[<>&"]/g, "");
    var safeIcon = String(icon || "🍴").replace(/[<>&"]/g, "");
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f4d3a8"/><stop offset="100%" stop-color="#d98a49"/></linearGradient></defs>' +
      '<rect width="240" height="160" fill="url(#g)"/>' +
      '<circle cx="120" cy="76" r="42" fill="rgba(255,255,255,0.85)"/>' +
      '<text x="120" y="88" text-anchor="middle" font-size="34">' +
      safeIcon +
      "</text>" +
      '<text x="120" y="140" text-anchor="middle" font-size="13" font-family="Arial, sans-serif" fill="#4a2a13">' +
      safeName.slice(0, 20) +
      "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function itemImage(it) {
    if (it && it.image) return it.image;
    return dishSvgData(itemName(it), itemIcon(it));
  }

  function initDishImages() {
    document.querySelectorAll(".dish-card").forEach(function (card) {
      var id = card.getAttribute("data-id");
      var img = card.querySelector(".dish-photo");
      if (!img) return;
      var it = findItem(id);
      if (!it) return;
      img.src = itemImage(it);
      img.alt = itemName(it);
    });
  }

  var cart = {};

  function cartCount() {
    var n = 0;
    for (var k in cart) n += cart[k];
    return n;
  }

  function cartTotal() {
    var sum = 0;
    for (var id in cart) {
      var it = findItem(id);
      if (it) sum += it.price * cart[id];
    }
    return sum;
  }

  function formatMoney(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function buildCartPayload() {
    var lines = [];
    for (var id in cart) {
      if (!Object.prototype.hasOwnProperty.call(cart, id)) continue;
      var qty = cart[id];
      var it = findItem(id);
      if (it) lines.push({ id: id, qty: qty, price: it.price, name: itemName(it) });
    }
    return lines;
  }

  function renderCart() {
    var list = document.getElementById("cartList");
    var countEl = document.getElementById("cartCount");
    var totalEl = document.getElementById("cartTotal");
    if (!list) return;

    list.innerHTML = "";
    if (cartCount() === 0) {
      var emptyLi = document.createElement("li");
      emptyLi.textContent = i18n.empty_cart || "";
      list.appendChild(emptyLi);
    } else {
      for (var id in cart) {
        var it = findItem(id);
        if (!it) continue;

        var li = document.createElement("li");
        var left = document.createElement("div");
        left.className = "cart-item-main";

        var thumb = document.createElement("img");
        thumb.className = "cart-item-photo";
        thumb.src = itemImage(it);
        thumb.alt = itemName(it);

        var text = document.createElement("span");
        text.textContent = itemName(it) + " × " + cart[id];

        var rm = document.createElement("button");
        rm.type = "button";
        rm.textContent = i18n.remove || "Remove";
        rm.dataset.remove = id;

        left.appendChild(thumb);
        left.appendChild(text);
        li.appendChild(left);
        li.appendChild(rm);
        list.appendChild(li);
      }
    }

    if (countEl) countEl.textContent = String(cartCount());
    if (totalEl) totalEl.textContent = formatMoney(cartTotal());
  }

  var list = document.getElementById("cartList");
  if (list) {
    list.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.dataset && t.dataset.remove) {
        delete cart[t.dataset.remove];
        renderCart();
      }
    });
  }

  document.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-add");
      cart[id] = (cart[id] || 0) + 1;
      renderCart();
      btn.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }],
        { duration: 280, easing: "ease-out" }
      );
    });
  });

  document.querySelectorAll(".menu-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var id = tab.getAttribute("data-tab");
      document.querySelectorAll(".menu-tab").forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      document.querySelectorAll(".menu-panel").forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-panel") === id);
      });
    });
  });

  var cartToggle = document.getElementById("cartToggle");
  var cartPanel = document.getElementById("cartPanel");
  if (cartToggle && cartPanel) {
    cartToggle.addEventListener("click", function () {
      var open = cartPanel.hidden;
      cartPanel.hidden = !open;
      cartToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var modal = document.getElementById("checkoutModal");
  var dialog = document.getElementById("checkoutDialog");
  var modalTitle = document.getElementById("modalTitle");
  var openCheckout = document.getElementById("openCheckout");
  var checkoutDismissX = document.getElementById("checkoutDismissX");
  var checkoutOkBtn = document.getElementById("checkoutOkBtn");

  var step1 = document.getElementById("step1");
  var step2 = document.getElementById("step2");
  var step3 = document.getElementById("step3");
  var step4 = document.getElementById("step4");

  var seatBackBtn = document.getElementById("seatBackBtn");
  var seatSubmitBtn = document.getElementById("seatSubmitBtn");
  var bookingBackBtn = document.getElementById("bookingBackBtn");
  var bookingSubmitBtn = document.getElementById("bookingSubmitBtn");

  var bookingName = document.getElementById("bookingName");
  var bookingPhone = document.getElementById("bookingPhone");
  var bookingGuests = document.getElementById("bookingGuests");
  var bookingDate = document.getElementById("bookingDate");
  var bookingTime = document.getElementById("bookingTime");
  var bookingNote = document.getElementById("bookingNote");
  var bookingError = document.getElementById("bookingError");

  var orderApiUrl = (orderPage && orderPage.getAttribute("data-order-api")) || "/api/order";

  var checkoutState = {
    location: null,
    seat: null,
    submitting: false,
  };

  function setStep(stepNumber) {
    if (step1) step1.hidden = stepNumber !== 1;
    if (step2) step2.hidden = stepNumber !== 2;
    if (step3) step3.hidden = stepNumber !== 3;
    if (step4) step4.hidden = stepNumber !== 4;

    if (!modalTitle || !dialog) return;
    if (stepNumber === 1) modalTitle.textContent = dialog.dataset.whereTitle || "";
    if (stepNumber === 2) modalTitle.textContent = dialog.dataset.seatTitle || "";
    if (stepNumber === 3) modalTitle.textContent = dialog.dataset.bookingTitle || i18n.booking_title || "";
    if (stepNumber === 4) modalTitle.style.display = "none";
    else modalTitle.style.display = "";
  }

  function resetCheckout() {
    checkoutState.location = null;
    checkoutState.seat = null;
    checkoutState.submitting = false;

    if (bookingError) {
      bookingError.hidden = true;
      bookingError.textContent = "";
    }

    if (seatSubmitBtn) seatSubmitBtn.disabled = true;
    if (bookingSubmitBtn) bookingSubmitBtn.disabled = false;

    if (step1) {
      step1.querySelectorAll(".choice-card").forEach(function (c) {
        c.classList.remove("selected");
      });
    }

    if (step2) {
      step2.querySelectorAll(".choice-card").forEach(function (c) {
        c.classList.remove("selected");
      });
    }

    var now = new Date();
    var yyyy = String(now.getFullYear());
    var mm = String(now.getMonth() + 1).padStart(2, "0");
    var dd = String(now.getDate()).padStart(2, "0");
    if (bookingDate) {
      bookingDate.min = yyyy + "-" + mm + "-" + dd;
      bookingDate.value = yyyy + "-" + mm + "-" + dd;
    }
    if (bookingTime) bookingTime.value = "19:00";

    setStep(1);
  }

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    modal.removeAttribute("hidden");
    resetCheckout();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("hidden", "");
    resetCheckout();
  }

  function showError(msg) {
    if (!bookingError) return;
    bookingError.hidden = false;
    bookingError.textContent = msg;
  }

  function validateBooking() {
    var name = bookingName ? bookingName.value.trim() : "";
    var phone = bookingPhone ? bookingPhone.value.trim() : "";
    var guests = bookingGuests ? Number(bookingGuests.value) : 0;
    var dateValue = bookingDate ? bookingDate.value : "";
    var timeValue = bookingTime ? bookingTime.value : "";

    if (name.length < 2) return { ok: false, message: i18n.err_name || "Invalid name" };
    if (phone.replace(/\D/g, "").length < 7) return { ok: false, message: i18n.err_phone || "Invalid phone" };
    if (!Number.isFinite(guests) || guests < 1) return { ok: false, message: i18n.err_guests || "Invalid guests" };
    if (!dateValue || !timeValue) return { ok: false, message: i18n.err_booking_time || "Invalid date/time" };

    return {
      ok: true,
      payload: {
        customer_name: name,
        phone: phone,
        guests: guests,
        booking_date: dateValue,
        booking_time: timeValue,
        note: bookingNote ? bookingNote.value.trim() : "",
      },
    };
  }

  function parseResponse(r) {
    return r.text().then(function (text) {
      var data = {};
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (_e) {
          data = { ok: false, error: "parse" };
        }
      }
      return { status: r.status, data: data };
    });
  }

  function submitOrder() {
    if (checkoutState.submitting) return;

    var lines = buildCartPayload();
    if (!lines.length) return;

    var v = validateBooking();
    if (!v.ok) {
      showError(v.message);
      return;
    }

    checkoutState.submitting = true;
    if (bookingSubmitBtn) bookingSubmitBtn.disabled = true;
    if (bookingError) bookingError.hidden = true;

    fetch(orderApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        cart: lines,
        location: checkoutState.location,
        seat: checkoutState.seat,
        customer_name: v.payload.customer_name,
        phone: v.payload.phone,
        guests: v.payload.guests,
        booking_date: v.payload.booking_date,
        booking_time: v.payload.booking_time,
        note: v.payload.note,
      }),
    })
      .then(parseResponse)
      .then(function (res) {
        if (res.status >= 200 && res.status < 300 && res.data && res.data.ok) {
          cart = {};
          renderCart();
          if (cartPanel) cartPanel.hidden = true;
          setStep(4);
          return;
        }
        checkoutState.submitting = false;
        if (bookingSubmitBtn) bookingSubmitBtn.disabled = false;
        showError(i18n.err_submit || "Submit failed");
      })
      .catch(function () {
        checkoutState.submitting = false;
        if (bookingSubmitBtn) bookingSubmitBtn.disabled = false;
        showError(i18n.err_submit || "Submit failed");
      });
  }

  if (openCheckout) {
    openCheckout.addEventListener("click", function () {
      if (cartCount() === 0) return;
      openModal();
    });
  }

  if (checkoutDismissX) checkoutDismissX.addEventListener("click", closeModal, true);
  if (checkoutOkBtn) checkoutOkBtn.addEventListener("click", closeModal, true);

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  if (step1) {
    step1.querySelectorAll("[data-location]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var picked = btn.getAttribute("data-location");
        checkoutState.location = picked;
        step1.querySelectorAll(".choice-card").forEach(function (c) {
          c.classList.toggle("selected", c === btn);
        });
        setStep(2);
      });
    });
  }

  if (step2) {
    step2.querySelectorAll("[data-seat]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var picked = btn.getAttribute("data-seat");
        checkoutState.seat = picked;
        step2.querySelectorAll(".choice-card").forEach(function (c) {
          c.classList.toggle("selected", c === btn);
        });
        if (seatSubmitBtn) seatSubmitBtn.disabled = !picked;
      });
    });
  }

  if (seatBackBtn) {
    seatBackBtn.addEventListener("click", function () {
      setStep(1);
    });
  }

  if (seatSubmitBtn) {
    seatSubmitBtn.addEventListener("click", function () {
      if (!checkoutState.seat) return;
      setStep(3);
    });
  }

  if (bookingBackBtn) {
    bookingBackBtn.addEventListener("click", function () {
      setStep(2);
    });
  }

  if (bookingSubmitBtn) {
    bookingSubmitBtn.addEventListener("click", function () {
      submitOrder();
    });
  }

  initDishImages();
  renderCart();
})();
