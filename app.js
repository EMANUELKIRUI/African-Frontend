const state = {
  tenant: "Kenya",
  marketFilter: "All",
  activeConversation: "order-1024",
  wallet: 48250,
  escrow: 15400,
  notifications: 8,
  theme: localStorage.getItem("sokolink-theme") || "light",
  apiBaseUrl: localStorage.getItem("sokolink-api-base") || "http://localhost:4000/api/v1",
  token: localStorage.getItem("sokolink-access-token"),
  refreshToken: localStorage.getItem("sokolink-refresh-token"),
  user: JSON.parse(localStorage.getItem("sokolink-user") || "null"),
  apiOnline: false,
  backendMode: "sample",
  authMode: "login"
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

const apiPath = (path) => `${state.apiBaseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
const itemList = (payload) => Array.isArray(payload) ? payload : payload?.items || [];
const firstImage = (values, fallback) => values?.find(Boolean) || fallback;
const fallbackProductImage = "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=900&q=80";
const fallbackHotelImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80";

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  const response = await fetch(apiPath(path), {
    ...options,
    headers,
    body: options.body && typeof options.body !== "string" ? JSON.stringify(options.body) : options.body
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const detail = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(detail || response.statusText || "API request failed");
  }
  return payload;
}

function setSession(session) {
  state.token = session.accessToken;
  state.refreshToken = session.refreshToken;
  state.user = session.user;
  localStorage.setItem("sokolink-access-token", state.token);
  localStorage.setItem("sokolink-refresh-token", state.refreshToken);
  localStorage.setItem("sokolink-user", JSON.stringify(state.user));
  updateApiChrome();
}

function clearSession() {
  state.token = null;
  state.refreshToken = null;
  state.user = null;
  localStorage.removeItem("sokolink-access-token");
  localStorage.removeItem("sokolink-refresh-token");
  localStorage.removeItem("sokolink-user");
  updateApiChrome();
}

function updateApiChrome() {
  $("#apiBaseInput").value = state.apiBaseUrl;
  $("#apiStatus").textContent = state.apiOnline ? "API online" : "Sample data";
  $("#apiStatus").classList.toggle("online", state.apiOnline);
  $("#authButton").textContent = state.user ? state.user.fullName.split(" ")[0] : "Log in";
  $("#registerButton").hidden = Boolean(state.user);
}

function updateAuthModal() {
  const isRegister = state.authMode === "register";
  $("#authTitle").textContent = isRegister ? "Create account" : "Log in";
  $("#authIntro").textContent = isRegister
    ? "Register once to buy, sell, book, chat, and pay securely."
    : "Access your wallet, bookings, chats, and seller tools.";
  $("#authSubmit").textContent = isRegister ? "Register" : "Log in";
  $("#authSwitch").textContent = isRegister ? "Already have an account? Log in" : "New here? Register";
  document.querySelectorAll(".register-only").forEach((field) => {
    field.hidden = !isRegister;
  });
}

function openAuthModal(mode = "login") {
  state.authMode = mode;
  updateAuthModal();
  openDialog($("#authModal"));
}

function ratingFromReviews(reviews) {
  if (!reviews?.length) return "New";
  const total = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
  return (total / reviews.length).toFixed(1);
}

function normalizeProduct(product) {
  return {
    id: product.id,
    type: product.category?.name || "Marketplace",
    title: product.title,
    location: product.location || "Tenant market",
    price: Number(product.price || 0),
    rating: ratingFromReviews(product.reviews),
    image: firstImage([product.media?.[0]?.thumbnailUrl, product.media?.[0]?.url], fallbackProductImage),
    desc: product.description || "Seller listing with wallet checkout and escrow support.",
    categoryId: product.categoryId,
    sellerId: product.seller?.userId || product.sellerId,
    source: "api"
  };
}

function normalizeHotel(hotel) {
  const room = hotel.rooms?.[0];
  return {
    id: hotel.id,
    type: "Hotel",
    title: hotel.name,
    location: hotel.city || hotel.address || hotel.country || "Tenant market",
    price: Number(room?.basePrice || 0),
    rating: Number(hotel.rating || 0).toFixed(1),
    image: firstImage([room?.images?.[0], hotel.images?.[0]], fallbackHotelImage),
    desc: hotel.description || "Hotel listing with booking, availability, and escrow-ready checkout.",
    roomId: room?.id,
    source: "api"
  };
}

function normalizeBookingOption(hotel) {
  const room = hotel.rooms?.[0];
  return [
    hotel.name,
    room?.name || "Hotel room",
    hotel.city || hotel.address || "Tenant market",
    Number(room?.basePrice || 0),
    firstImage([room?.images?.[0], hotel.images?.[0]], fallbackHotelImage),
    room?.id || ""
  ];
}

function normalizeVideo(video) {
  const product = video.product || video.pinnedProducts?.[0]?.product;
  return {
    id: video.id,
    host: video.creator?.fullName || "SokoLink creator",
    caption: video.caption || video.title || "Shoppable creator video from the backend feed.",
    image: firstImage([video.thumbnailUrl, product?.media?.[0]?.thumbnailUrl, product?.media?.[0]?.url], fallbackProductImage),
    product: product?.title || "Pinned product",
    price: Number(product?.price || 0),
    source: "api"
  };
}

function normalizeConversation(conversation) {
  const peer = conversation.members?.find((member) => member.userId !== state.user?.id)?.user || conversation.members?.[0]?.user;
  const messages = (conversation.messages || []).map((message) => ({
    id: message.id,
    from: message.senderId === state.user?.id ? "me" : "them",
    text: message.body || message.text || message.content || "Message",
    voice: message.type === "VOICE_NOTE"
  }));
  return {
    id: conversation.id,
    name: peer?.fullName || conversation.title || "Conversation",
    context: conversation.type || "Backend thread",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=160&q=80",
    messages: messages.length ? messages : [{ from: "them", text: "Conversation loaded. Open messages to continue." }],
    source: "api"
  };
}

function replaceArray(target, values) {
  if (values.length) target.splice(0, target.length, ...values);
}

async function loadBackendData({ announce = false } = {}) {
  updateApiChrome();
  const loaded = [];

  try {
    await apiRequest("health");
    state.apiOnline = true;
    state.backendMode = "api";
  } catch {
    state.apiOnline = false;
    state.backendMode = "sample";
    updateApiChrome();
    if (announce) showToast("Could not reach the backend, so the frontend is showing sample data.");
    return;
  }

  const [categoriesResult, productsResult, hotelsResult] = await Promise.allSettled([
    apiRequest("marketplace/categories"),
    apiRequest("marketplace/products?status=ACTIVE&limit=24"),
    apiRequest("hotels?status=ACTIVE&limit=12")
  ]);

  if (categoriesResult.status === "fulfilled") {
    const categories = itemList(categoriesResult.value);
    const select = $("#listingCategory");
    if (categories.length) {
      select.innerHTML = categories.map((category) => (
        `<option value="${category.name}" data-category-id="${category.id}">${category.name}</option>`
      )).join("");
    }
  }

  const apiListings = [];
  if (productsResult.status === "fulfilled") apiListings.push(...itemList(productsResult.value).map(normalizeProduct));
  if (hotelsResult.status === "fulfilled") {
    const hotels = itemList(hotelsResult.value);
    apiListings.push(...hotels.map(normalizeHotel));
    replaceArray(bookingOptions, hotels.map(normalizeBookingOption));
  }
  if (apiListings.length) {
    replaceArray(listings, apiListings);
    loaded.push(`${apiListings.length} listings`);
  }

  if (state.token) {
    const protectedResults = await Promise.allSettled([
      apiRequest("payments/wallet"),
      apiRequest("payments/transactions?limit=20"),
      apiRequest("payments/escrow"),
      apiRequest("videos/feed?limit=10"),
      apiRequest("messaging/conversations"),
      apiRequest("admin/dashboard")
    ]);

    const walletResult = protectedResults[0];
    if (walletResult.status === "fulfilled") {
      state.wallet = Number(walletResult.value.balance || 0);
      state.escrow = Number(walletResult.value.heldBalance || 0);
      loaded.push("wallet");
    }

    const transactionResult = protectedResults[1];
    if (transactionResult.status === "fulfilled") {
      const rows = itemList(transactionResult.value).map((transaction) => [
        transaction.purpose || transaction.type || "Wallet transaction",
        transaction.reference || transaction.provider || transaction.status || "Ledger entry",
        Number(transaction.amount || 0),
        String(transaction.type || "").toLowerCase()
      ]);
      replaceArray(transactions, rows);
    }

    const escrowResult = protectedResults[2];
    if (escrowResult.status === "fulfilled") {
      const escrowItems = itemList(escrowResult.value);
      state.escrowId = escrowItems.find((item) => item.status === "HELD")?.id || escrowItems[0]?.id;
      if (escrowItems.length) state.escrow = escrowItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    }

    const videoResult = protectedResults[3];
    if (videoResult.status === "fulfilled") replaceArray(reels, itemList(videoResult.value).map(normalizeVideo));

    const conversationResult = protectedResults[4];
    if (conversationResult.status === "fulfilled") {
      const apiConversations = itemList(conversationResult.value).map(normalizeConversation);
      replaceArray(conversations, apiConversations);
      state.activeConversation = conversations[0]?.id || state.activeConversation;
    }

    const adminResult = protectedResults[5];
    if (adminResult.status === "fulfilled") {
      const dashboard = adminResult.value;
      replaceArray(tenantHealth, [
        [state.tenant, `${dashboard.users} users, ${dashboard.sellers} sellers`, "healthy"],
        ["Companies", `${dashboard.companies} company accounts`, "healthy"],
        ["Verification", `${dashboard.pendingVerifications} pending reviews`, dashboard.pendingVerifications ? "warn" : "healthy"]
      ]);
      replaceArray(riskQueue, (dashboard.auditLogs || []).map((log) => [
        log.action,
        `${log.entity || "Entity"} ${log.entityId || ""}`,
        "warn"
      ]));
    }
  }

  updateApiChrome();
  renderAll();
  if (announce) showToast(loaded.length ? `Backend connected: ${loaded.join(", ")} loaded.` : "Backend connected. Log in to unlock protected data.");
}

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
  const filters = ["All", ...new Set(listings.map((item) => item.type).filter(Boolean))];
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
  $("#bookingOptions").innerHTML = bookingOptions.map(([name, type, location, price, image, roomId]) => `
    <article class="booking-option">
      <img src="${image}" alt="${name}">
      <div>
        <h3>${name}</h3>
        <p>${type} - ${location} - available today</p>
      </div>
      <button class="secondary-button" data-reserve="${price}" data-room-id="${roomId || ""}" type="button">${formatMoney(price)}</button>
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
  if (!conversations.length) {
    $("#conversationList").innerHTML = "";
    $("#chatHeader").innerHTML = `<strong>No conversations yet</strong>`;
    $("#messageThread").innerHTML = `<div class="message">Log in and create a conversation from the backend API to start messaging.</div>`;
    return;
  }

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

async function sendPayment(amount, purpose) {
  const value = Number(amount);
  const label = $("#paymentPurpose").selectedOptions[0]?.textContent || purpose;

  if (state.token && state.apiOnline) {
    await apiRequest("payments/mpesa/stk-push", {
      method: "POST",
      body: {
        phone: $("#mpesaPhone").value.replace(/\s+/g, ""),
        amount: value,
        purpose,
        reference: label
      }
    });
    transactions.unshift(["M-PESA STK push", `${label} request queued`, value, "credit"]);
    showToast("STK push sent through the backend payment module.");
  } else {
    state.wallet += value;
    transactions.unshift(["M-PESA STK push", label, value, "credit"]);
    showToast("Sample STK push recorded. Log in to send it through the backend.");
  }

  state.notifications += 1;
  $("#notificationCount").textContent = state.notifications;
  renderWallet();
}

async function createBackendBooking(roomId, price) {
  await apiRequest("hotels/bookings", {
    method: "POST",
    body: {
      roomId,
      checkIn: $("#bookingStart").value,
      checkOut: $("#bookingEnd").value,
      rooms: Number($("#bookingGuests").value || 1),
      contactName: state.user?.fullName || "SokoLink customer",
      contactPhone: $("#mpesaPhone").value.replace(/\s+/g, ""),
      specialRequests: `${$("#bookingType").value} booking from web frontend`
    }
  });
  transactions.unshift(["Hotel booking", "Reservation created through backend", Number(price || 0), "hold"]);
  showToast("Booking created through the hotels API.");
  await loadBackendData();
}

function recordSampleBooking(amount, detail) {
  state.escrow += amount;
  transactions.unshift(["Escrow booking hold", detail, amount, "hold"]);
  renderWallet();
  showToast("Reservation created. Funds are held safely in escrow.");
}

function bindEvents() {
  $$("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  $$("[data-view-shortcut]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewShortcut));
  });

  $("#apiBaseInput").addEventListener("change", (event) => {
    state.apiBaseUrl = event.target.value.trim() || "http://localhost:4000/api/v1";
    localStorage.setItem("sokolink-api-base", state.apiBaseUrl);
    loadBackendData({ announce: true });
  });

  $("#refreshBackend").addEventListener("click", () => loadBackendData({ announce: true }));

  $("#authButton").addEventListener("click", () => {
    if (state.user) {
      clearSession();
      showToast("Logged out locally. Sample-safe mode remains available.");
      renderAll();
      return;
    }
    openAuthModal("login");
  });
  $("#registerButton").addEventListener("click", () => openAuthModal("register"));
  $("#heroRegister").addEventListener("click", () => openAuthModal("register"));
  $("#heroLogin").addEventListener("click", () => openAuthModal("login"));

  $("#closeAuth").addEventListener("click", () => closeDialog($("#authModal")));
  $("#authSwitch").addEventListener("click", () => {
    state.authMode = state.authMode === "register" ? "login" : "register";
    updateAuthModal();
  });
  $("#authForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const isRegister = state.authMode === "register";
    try {
      const body = {
        tenantSlug: $("#authTenant").value.trim() || "kenya",
        phone: $("#authPhone").value.replace(/\s+/g, ""),
        password: $("#authPassword").value
      };
      if (isRegister) {
        body.fullName = $("#authFullName").value.trim() || "SokoLink User";
        const email = $("#authEmail").value.trim();
        if (email) body.email = email;
      }

      const session = await apiRequest(isRegister ? "auth/register" : "auth/login", {
        method: "POST",
        body
      });
      setSession(session);
      closeDialog($("#authModal"));
      showToast(`${isRegister ? "Registered" : "Logged in"} as ${session.user.fullName}. Loading protected backend data.`);
      await loadBackendData({ announce: true });
    } catch (error) {
      showToast(`${isRegister ? "Registration" : "Login"} failed: ${error.message}`);
    }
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
    $("#paymentPurpose").value = listing.type === "Hotel" ? "BOOKING" : "ESCROW";
    openDialog($("#checkoutModal"));
  });

  $("#openCheckout").addEventListener("click", () => openDialog($("#checkoutModal")));
  $("#closeCheckout").addEventListener("click", () => closeDialog($("#checkoutModal")));
  $("#checkoutForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await sendPayment($("#mpesaAmount").value, $("#paymentPurpose").value);
      closeDialog($("#checkoutModal"));
    } catch (error) {
      showToast(`Payment failed: ${error.message}`);
    }
  });

  $("#openListingForm").addEventListener("click", () => openDialog($("#listingModal")));
  $("#closeListing").addEventListener("click", () => closeDialog($("#listingModal")));
  $("#listingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = $("#listingTitle").value.trim() || "New seller listing";
    const type = $("#listingCategory").value;
    const price = Number($("#listingPrice").value || 3500);
    const categoryId = $("#listingCategory").selectedOptions[0]?.dataset.categoryId;

    if (state.token && state.apiOnline && categoryId) {
      try {
        const product = await apiRequest("marketplace/products", {
          method: "POST",
          body: {
            categoryId,
            title,
            description: "Created from the SokoLink web frontend.",
            price,
            currency: "KES",
            stock: 1,
            location: `${state.tenant} market`,
            status: "ACTIVE",
            featured: false,
            tags: [type.toLowerCase()]
          }
        });
        listings.unshift(normalizeProduct(product));
        renderAll();
        closeDialog($("#listingModal"));
        showToast("Listing published through the marketplace API.");
        return;
      } catch (error) {
        showToast(`API listing failed: ${error.message}`);
      }
    }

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

  $("#bookingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const amount = Number($("#bookingGuests").value || 1) * 5000;
    const option = bookingOptions.find((item) => item[5]);
    if (state.token && state.apiOnline && option?.[5]) {
      try {
        await createBackendBooking(option[5], option[3]);
        return;
      } catch (error) {
        showToast(`Booking API failed: ${error.message}`);
      }
    }
    recordSampleBooking(amount, `${$("#bookingType").value} in ${$("#bookingLocation").value}`);
  });

  $("#quoteBooking").addEventListener("click", () => {
    showToast("Quote generated with availability, platform fee, escrow amount, and cancellation rules.");
  });

  $("#bookingOptions").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-reserve]");
    if (!button) return;
    if (state.token && state.apiOnline && button.dataset.roomId) {
      try {
        await createBackendBooking(button.dataset.roomId, button.dataset.reserve);
        return;
      } catch (error) {
        showToast(`Booking API failed: ${error.message}`);
      }
    }
    recordSampleBooking(Number(button.dataset.reserve), "Selected booking option");
  });

  $("#reelFeed").addEventListener("click", (event) => {
    const button = event.target.closest("[data-live-buy]");
    if (!button) return;
    $("#mpesaAmount").value = button.dataset.liveBuy;
    $("#paymentPurpose").value = "ESCROW";
    openDialog($("#checkoutModal"));
  });

  $("#liveProducts").addEventListener("click", (event) => {
    const button = event.target.closest("[data-live-buy]");
    if (!button) return;
    showToast("Product pinned in livestream and added to shoppable checkout.");
  });

  $("#startLiveButton").addEventListener("click", async () => {
    if (state.token && state.apiOnline) {
      try {
        await apiRequest("videos/livestreams", {
          method: "POST",
          body: {
            title: "SokoLink web live sale",
            streamUid: `web-${Date.now()}`,
            playbackUrl: "https://stream.example.test/sokolink-web",
            scheduledAt: new Date().toISOString()
          }
        });
        showToast("Livestream room created through the videos API.");
        return;
      } catch (error) {
        showToast(`Livestream API failed: ${error.message}`);
      }
    }
    showToast("Livestream room created. Stream key, product pins, and chat are ready.");
  });

  $("#conversationList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-conversation]");
    if (!button) return;
    state.activeConversation = button.dataset.conversation;
    renderChat();
  });

  $("#messageForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = $("#messageInput");
    const text = input.value.trim();
    if (!text) return;
    const conversation = conversations.find((item) => item.id === state.activeConversation);
    if (!conversation) return;
    if (state.token && state.apiOnline && conversation?.source === "api") {
      try {
        await apiRequest(`messaging/conversations/${conversation.id}/messages`, {
          method: "POST",
          body: { type: "TEXT", body: text }
        });
      } catch (error) {
        showToast(`Message API failed: ${error.message}`);
      }
    }
    conversation.messages.push({ from: "me", text });
    input.value = "";
    renderChat();
  });

  $("#voiceNoteButton").addEventListener("click", () => {
    const conversation = conversations.find((item) => item.id === state.activeConversation);
    if (!conversation) return;
    conversation.messages.push({ from: "me", text: "Voice note sent - 0:18", voice: true });
    renderChat();
    showToast("Voice note uploaded to S3 and sent over Socket.IO.");
  });

  $("#chatHeader").addEventListener("click", (event) => {
    if (event.target.closest("#voiceCall")) showToast("Voice call signaling started with Socket.IO.");
    if (event.target.closest("#videoCall")) showToast("Video call signaling started. WebRTC room negotiated.");
  });

  $("#walletTopUp").addEventListener("click", () => {
    $("#paymentPurpose").value = "WALLET_TOP_UP";
    $("#mpesaAmount").value = 2500;
    openDialog($("#checkoutModal"));
  });

  $("#releaseEscrow").addEventListener("click", async () => {
    if (state.token && state.apiOnline && state.escrowId) {
      try {
        await apiRequest(`payments/escrow/${state.escrowId}/release`, { method: "POST" });
        showToast("Escrow released through the payments API.");
        await loadBackendData();
        return;
      } catch (error) {
        showToast(`Escrow API failed: ${error.message}`);
      }
    }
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

function renderAll() {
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
}

function init() {
  document.body.classList.toggle("dark", state.theme === "dark");
  $("#notificationCount").textContent = state.notifications;
  setDateDefaults();
  updateApiChrome();
  renderAll();
  bindEvents();
  loadBackendData({ announce: false });
}

init();
