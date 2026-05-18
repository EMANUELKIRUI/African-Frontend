const state = {
  tenant: "Kenya",
  marketFilter: "All",
  activeConversation: "order-1024",
  wallet: 48250,
  escrow: 15400,
  notifications: 8,
  theme: localStorage.getItem("sokolink-theme") || "light"
};

const metrics = [
  ["GMV today", "KES 12.8M", "+18%"],
  ["Active bookings", "4,218", "+9%"],
  ["Escrow held", "KES 3.4M", "secure"],
  ["Live viewers", "98.7K", "+31%"]
];

const listings = [
  {
    id: "mk-1",
    type: "Marketplace",
    title: "Samsung Galaxy S24 Ultra",
    location: "Nairobi CBD",
    price: 146000,
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80",
    desc: "Verified seller, same-day delivery, escrow protected."
  },
  {
    id: "ht-1",
    type: "Hotel",
    title: "Mara View Boutique Hotel",
    location: "Narok",
    price: 18400,
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
    desc: "Breakfast included, instant booking, M-PESA accepted."
  },
  {
    id: "hs-1",
    type: "House rental",
    title: "Furnished Kilimani Apartment",
    location: "Kilimani",
    price: 8500,
    rating: "4.7",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    desc: "Nightly or monthly rental with host verification."
  },
  {
    id: "ev-1",
    type: "Event space",
    title: "Rooftop Launch Venue",
    location: "Westlands",
    price: 62000,
    rating: "4.6",
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    desc: "Capacity 180, sound package, escrow booking."
  },
  {
    id: "cr-1",
    type: "Car rental",
    title: "Toyota Prado TX",
    location: "JKIA pickup",
    price: 12000,
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=900&q=80",
    desc: "Self-drive or chauffeur, deposit held in escrow."
  },
  {
    id: "sv-1",
    type: "Service",
    title: "Licensed Electrician",
    location: "Nairobi metro",
    price: 2500,
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=900&q=80",
    desc: "Verified professional, same-day callout, job warranty."
  }
];

const activities = [
  ["Payment confirmed", "M-PESA callback matched order SL-9281", "success"],
  ["Booking reserved", "Escrow hold created for Prado rental", "success"],
  ["Risk alert", "High-value seller withdrawal queued for review", "warn"],
  ["Video upload", "Thumbnail generated and S3 asset replicated", "success"]
];

const bookingOptions = [
  ["Mara View Boutique Hotel", "Hotel", "Narok", 18400, "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=500&q=80"],
  ["Kilimani Apartment", "House rental", "Kilimani", 8500, "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=500&q=80"],
  ["Rooftop Launch Venue", "Event space", "Westlands", 62000, "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=500&q=80"],
  ["Toyota Prado TX", "Car rental", "JKIA", 12000, "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=500&q=80"],
  ["Licensed Electrician", "Service appointment", "Nairobi metro", 2500, "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=500&q=80"]
];

const reels = [
  {
    host: "Urban Makers",
    caption: "Live product drop: handmade leather bags with instant checkout.",
    image: "https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=700&q=80",
    product: "Leather tote",
    price: 6200
  },
  {
    host: "Mara Stays",
    caption: "Room tour before the weekend safari crowd arrives.",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=700&q=80",
    product: "Safari suite",
    price: 18400
  },
  {
    host: "Drive254",
    caption: "Car rental inspection checklist before handover.",
    image: "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=700&q=80",
    product: "Prado rental",
    price: 12000
  }
];

const conversations = [
  {
    id: "order-1024",
    name: "Urban Makers",
    context: "Order SL-1024",
    avatar: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=160&q=80",
    messages: [
      { from: "them", text: "Your tote is packed. Would you prefer rider delivery or pickup?" },
      { from: "me", text: "Rider delivery please. Use the Kilimani address." },
      { from: "them", text: "Confirmed. Escrow releases after delivery confirmation." }
    ]
  },
  {
    id: "hotel-778",
    name: "Mara View Hotel",
    context: "Booking request",
    avatar: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=160&q=80",
    messages: [
      { from: "them", text: "We have two rooms available for your dates." },
      { from: "me", text: "Please hold one with breakfast included." }
    ]
  },
  {
    id: "support-1",
    name: "SokoLink Support",
    context: "Dispute desk",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=160&q=80",
    messages: [
      { from: "them", text: "We received the evidence for your escrow dispute." },
      { from: "me", text: "Thank you. The seller uploaded the wrong tracking number." }
    ]
  }
];

const transactions = [
  ["M-PESA deposit", "Checkout Request ws_CO_1805", 5400, "credit"],
  ["Escrow hold", "Toyota Prado rental deposit", 12000, "hold"],
  ["Seller payout", "Urban Makers delivery confirmed", 7800, "debit"],
  ["Refund", "Cancelled event space booking", 3000, "credit"]
];

const tenantHealth = [
  ["Kenya", "99.98% uptime", "healthy"],
  ["Uganda", "Payment latency elevated", "warn"],
  ["Tanzania", "All services normal", "healthy"],
  ["Rwanda", "KYC queue high", "warn"]
];

const riskQueue = [
  ["Withdrawal review", "KES 420,000 seller payout", "warn"],
  ["Duplicate account", "Same ID across two tenants", "danger"],
  ["Livestream report", "Moderation review requested", "warn"],
  ["M-PESA mismatch", "Callback amount differs from quote", "danger"]
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const formatMoney = (value) => `KES ${Number(value).toLocaleString("en-KE")}`;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function setView(view) {
  $$("[data-view-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.viewPanel === view);
  });
  $$("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openDialog(dialog) {
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog(dialog) {
  dialog.close?.();
  dialog.removeAttribute("open");
}

function renderMetrics() {
  $("#metricGrid").innerHTML = metrics.map(([label, value, change]) => `
    <article class="metric-card">
      <span>${label}</span>
      <strong>${value}</strong>
      <small class="pill">${change}</small>
    </article>
  `).join("");
}

function renderRecommendations() {
  const recommended = listings.slice(0, 4);
  $("#recommendationList").innerHTML = recommended.map((item) => `
    <div class="mini-row">
      <div>
        <strong>${item.title}</strong>
        <span>${item.type} in ${state.tenant} - ${item.location}</span>
      </div>
      <b>${formatMoney(item.price)}</b>
    </div>
  `).join("");
}

function renderActivity() {
  $("#activityList").innerHTML = activities.map(([title, detail, level]) => `
    <div class="activity-row">
      <div>
        <strong>${title}</strong>
        <span>${detail}</span>
      </div>
      <small class="pill ${level === "warn" ? "warn" : ""}">${level}</small>
    </div>
  `).join("");
}

function renderMarketFilters() {
  const filters = ["All", "Marketplace", "Hotel", "House rental", "Event space", "Car rental", "Service"];
  $("#marketFilters").innerHTML = filters.map((filter) => `
    <button class="filter-chip ${state.marketFilter === filter ? "active" : ""}" data-market-filter="${filter}" type="button">${filter}</button>
  `).join("");
}

function listingMatchesSearch(item) {
  const query = $("#searchInput").value.trim().toLowerCase();
  const haystack = `${item.title} ${item.type} ${item.location} ${item.desc}`.toLowerCase();
  return !query || haystack.includes(query);
}

function renderListings() {
  const filtered = listings.filter((item) => {
    const categoryMatch = state.marketFilter === "All" || item.type === state.marketFilter;
    return categoryMatch && listingMatchesSearch(item);
  });

  $("#listingGrid").innerHTML = filtered.length ? filtered.map((item) => `
    <article class="listing-card">
      <img src="${item.image}" alt="${item.title}">
      <div class="listing-body">
        <div class="listing-meta">
          <span class="pill">${item.type}</span>
          <span class="pill warn">${item.rating} rating</span>
        </div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
        <strong>${formatMoney(item.price)}</strong>
        <button class="primary-button" data-buy="${item.id}" type="button">Buy or book</button>
      </div>
    </article>
  `).join("") : `<section class="panel"><h2>No listings found</h2><p>Try another category or search term.</p></section>`;
}

function renderBookings() {
  $("#bookingOptions").innerHTML = bookingOptions.map(([name, type, location, price, image]) => `
    <article class="booking-option">
      <img src="${image}" alt="${name}">
      <div>
        <h3>${name}</h3>
        <p>${type} - ${location} - available today</p>
      </div>
      <button class="secondary-button" data-reserve="${price}" type="button">${formatMoney(price)}</button>
    </article>
  `).join("");
}

function renderVideos() {
  $("#reelFeed").innerHTML = reels.map((reel) => `
    <article class="video-card">
      <img src="${reel.image}" alt="${reel.caption}">
      <div class="video-info">
        <strong>${reel.host}</strong>
        <h3>${reel.caption}</h3>
        <p>AI ranked for travel, commerce, and buyer intent.</p>
      </div>
      <div class="video-actions">
        <button data-live-buy="${reel.price}" type="button">Buy</button>
        <button type="button">Like</button>
        <button type="button">Chat</button>
      </div>
    </article>
  `).join("");

  $("#liveProducts").innerHTML = listings.slice(0, 3).map((item) => `
    <div class="live-product">
      <img src="${item.image}" alt="${item.title}">
      <div>
        <strong>${item.title}</strong>
        <span>${formatMoney(item.price)}</span>
      </div>
      <button class="outline-button" data-live-buy="${item.price}" type="button">Pin</button>
    </div>
  `).join("");
}

function renderChat() {
  $("#conversationList").innerHTML = conversations.map((conversation) => `
    <button class="chat-person ${conversation.id === state.activeConversation ? "active" : ""}" data-conversation="${conversation.id}" type="button">
      <img src="${conversation.avatar}" alt="">
      <span>
        <strong>${conversation.name}</strong>
        <span>${conversation.context}</span>
      </span>
    </button>
  `).join("");

  const conversation = conversations.find((item) => item.id === state.activeConversation) || conversations[0];
  $("#chatHeader").innerHTML = `
    <div class="chat-person">
      <img src="${conversation.avatar}" alt="">
      <span>
        <strong>${conversation.name}</strong>
        <span>Socket.IO room - presence online - calls available</span>
      </span>
    </div>
    <div class="top-actions">
      <button class="outline-button" id="voiceCall" type="button">Voice call</button>
      <button class="outline-button" id="videoCall" type="button">Video call</button>
    </div>
  `;

  $("#messageThread").innerHTML = conversation.messages.map((message) => `
    <div class="message ${message.from === "me" ? "me" : ""} ${message.voice ? "voice" : ""}">${message.text}</div>
  `).join("");
  $("#messageThread").scrollTop = $("#messageThread").scrollHeight;
}

function renderWallet() {
  $("#walletBalance").textContent = formatMoney(state.wallet);
  $("#escrowBalance").textContent = formatMoney(state.escrow);
  $("#transactionList").innerHTML = transactions.map(([title, detail, amount, type]) => `
    <div class="transaction-row">
      <div>
        <strong>${title}</strong>
        <span>${detail}</span>
      </div>
      <b>${type === "debit" || type === "hold" ? "-" : "+"}${formatMoney(amount)}</b>
    </div>
  `).join("");
}

function renderBusiness() {
  const stats = [
    ["Conversion rate", 78],
    ["Booking acceptance", 91],
    ["Delivery SLA", 86],
    ["Review quality", 94]
  ];

  $("#businessStats").innerHTML = stats.map(([label, value]) => `
    <div class="bar-row">
      <header><span>${label}</span><b>${value}%</b></header>
      <div class="bar-track"><span style="width: ${value}%"></span></div>
    </div>
  `).join("");

  $("#orderPipeline").innerHTML = [
    ["New", "34 orders awaiting seller confirmation"],
    ["Packed", "18 orders ready for rider pickup"],
    ["In escrow", "KES 815,000 awaiting completion"],
    ["Disputes", "3 orders require admin decision"]
  ].map(([title, detail]) => `
    <div class="pipeline-row">
      <div><strong>${title}</strong><span>${detail}</span></div>
      <button class="outline-button" type="button">Open</button>
    </div>
  `).join("");
}

function renderAdmin() {
  $("#tenantHealth").innerHTML = tenantHealth.map(([tenant, detail, level]) => `
    <div class="health-row">
      <div><strong>${tenant}</strong><span>${detail}</span></div>
      <small class="pill ${level === "warn" ? "warn" : ""}">${level}</small>
    </div>
  `).join("");

  $("#riskQueue").innerHTML = riskQueue.map(([title, detail, level]) => `
    <div class="risk-row">
      <div><strong>${title}</strong><span>${detail}</span></div>
      <small class="pill ${level}">${level}</small>
    </div>
  `).join("");
}

function setDateDefaults() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  $("#bookingStart").valueAsDate = today;
  $("#bookingEnd").valueAsDate = tomorrow;
}

function sendPayment(amount, purpose) {
  state.wallet += Number(amount);
  state.notifications += 1;
  transactions.unshift(["M-PESA STK push", purpose, Number(amount), "credit"]);
  $("#notificationCount").textContent = state.notifications;
  renderWallet();
  showToast("STK push sent. Payment confirmed and wallet ledger updated.");
}

function bindEvents() {
  $$("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  $$("[data-view-shortcut]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewShortcut));
  });

  $("#tenantSelect").addEventListener("change", (event) => {
    state.tenant = event.target.value;
    renderRecommendations();
    showToast(`Tenant switched to ${state.tenant}. All queries now scope to this market.`);
  });

  $("#searchInput").addEventListener("input", renderListings);

  $("#marketFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-market-filter]");
    if (!button) return;
    state.marketFilter = button.dataset.marketFilter;
    renderMarketFilters();
    renderListings();
  });

  $("#listingGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-buy]");
    if (!button) return;
    const listing = listings.find((item) => item.id === button.dataset.buy);
    $("#mpesaAmount").value = listing.price;
    $("#paymentPurpose").value = listing.type === "Marketplace" ? "Marketplace order" : "Escrow deposit";
    openDialog($("#checkoutModal"));
  });

  $("#openCheckout").addEventListener("click", () => openDialog($("#checkoutModal")));
  $("#closeCheckout").addEventListener("click", () => closeDialog($("#checkoutModal")));
  $("#checkoutForm").addEventListener("submit", (event) => {
    event.preventDefault();
    sendPayment($("#mpesaAmount").value, $("#paymentPurpose").value);
    closeDialog($("#checkoutModal"));
  });

  $("#openListingForm").addEventListener("click", () => openDialog($("#listingModal")));
  $("#closeListing").addEventListener("click", () => closeDialog($("#listingModal")));
  $("#listingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const title = $("#listingTitle").value.trim() || "New seller listing";
    const type = $("#listingCategory").value;
    const price = Number($("#listingPrice").value || 3500);
    listings.unshift({
      id: `new-${Date.now()}`,
      type,
      title,
      location: `${state.tenant} market`,
      price,
      rating: "New",
      image: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=900&q=80",
      desc: "New business listing with escrow and wallet checkout enabled."
    });
    renderMarketFilters();
    renderListings();
    closeDialog($("#listingModal"));
    showToast("Listing published to the selected tenant marketplace.");
  });

  $("#bookingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = Number($("#bookingGuests").value || 1) * 5000;
    state.escrow += amount;
    transactions.unshift(["Escrow booking hold", `${$("#bookingType").value} in ${$("#bookingLocation").value}`, amount, "hold"]);
    renderWallet();
    showToast("Reservation created. Funds are held safely in escrow.");
  });

  $("#quoteBooking").addEventListener("click", () => {
    showToast("Quote generated with availability, platform fee, escrow amount, and cancellation rules.");
  });

  $("#bookingOptions").addEventListener("click", (event) => {
    const button = event.target.closest("[data-reserve]");
    if (!button) return;
    state.escrow += Number(button.dataset.reserve);
    transactions.unshift(["Escrow booking hold", "Selected booking option", Number(button.dataset.reserve), "hold"]);
    renderWallet();
    showToast("Selected option reserved with escrow protection.");
  });

  $("#reelFeed").addEventListener("click", (event) => {
    const button = event.target.closest("[data-live-buy]");
    if (!button) return;
    $("#mpesaAmount").value = button.dataset.liveBuy;
    $("#paymentPurpose").value = "Marketplace order";
    openDialog($("#checkoutModal"));
  });

  $("#liveProducts").addEventListener("click", (event) => {
    const button = event.target.closest("[data-live-buy]");
    if (!button) return;
    showToast("Product pinned in livestream and added to shoppable checkout.");
  });

  $("#startLiveButton").addEventListener("click", () => {
    showToast("Livestream room created. Stream key, product pins, and chat are ready.");
  });

  $("#conversationList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-conversation]");
    if (!button) return;
    state.activeConversation = button.dataset.conversation;
    renderChat();
  });

  $("#messageForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#messageInput");
    const text = input.value.trim();
    if (!text) return;
    const conversation = conversations.find((item) => item.id === state.activeConversation);
    conversation.messages.push({ from: "me", text });
    input.value = "";
    renderChat();
  });

  $("#voiceNoteButton").addEventListener("click", () => {
    const conversation = conversations.find((item) => item.id === state.activeConversation);
    conversation.messages.push({ from: "me", text: "Voice note sent - 0:18", voice: true });
    renderChat();
    showToast("Voice note uploaded to S3 and sent over Socket.IO.");
  });

  $("#chatHeader").addEventListener("click", (event) => {
    if (event.target.closest("#voiceCall")) showToast("Voice call signaling started with Socket.IO.");
    if (event.target.closest("#videoCall")) showToast("Video call signaling started. WebRTC room negotiated.");
  });

  $("#walletTopUp").addEventListener("click", () => {
    $("#paymentPurpose").value = "Wallet top up";
    $("#mpesaAmount").value = 2500;
    openDialog($("#checkoutModal"));
  });

  $("#releaseEscrow").addEventListener("click", () => {
    const release = Math.min(state.escrow, 5400);
    state.escrow -= release;
    state.wallet += release;
    transactions.unshift(["Escrow release", "Delivery confirmed by buyer", release, "credit"]);
    renderWallet();
    showToast("Escrow released after delivery confirmation.");
  });

  $("#verifyBusiness").addEventListener("click", () => {
    showToast("Business verification package queued for admin KYC review.");
  });

  $("#runAudit").addEventListener("click", () => {
    showToast("Audit completed: tenant scoping, payment callbacks, escrow ledger, and risky withdrawals checked.");
  });

  $("#notificationButton").addEventListener("click", () => {
    state.notifications = 0;
    $("#notificationCount").textContent = "0";
    showToast("Notifications marked as read.");
  });

  $("#themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.body.classList.toggle("dark", state.theme === "dark");
    localStorage.setItem("sokolink-theme", state.theme);
  });
}

function init() {
  document.body.classList.toggle("dark", state.theme === "dark");
  $("#notificationCount").textContent = state.notifications;
  setDateDefaults();
  renderMetrics();
  renderRecommendations();
  renderActivity();
  renderMarketFilters();
  renderListings();
  renderBookings();
  renderVideos();
  renderChat();
  renderWallet();
  renderBusiness();
  renderAdmin();
  bindEvents();
}

init();
