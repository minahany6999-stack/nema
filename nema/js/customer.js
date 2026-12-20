const { cloneInitialData } = window.NEMAData;

const root = document.querySelector('#customer-app');
const toastEl = document.querySelector('#toast');
const storeKey = 'nema-prototype-data';
const sessionKey = 'nema-customer-session';
let data;
let session;
let screen = 'splash';
let introStep = 0;
let selectedListing = null;
let selectedOrder = null;
let filterCategory = 'all';
let maxDistance = 10;
let maxPrice = 20;
let paymentOrder = null;
let paymentEnd = 0;
let timerHandle = null;

const svg = {
  leaf: '<svg viewBox="0 0 24 24"><path d="M20.5 3.5C12 3 5.2 5 4 11.2c-.7 3.7 2 6.3 5.1 5.7C15.2 15.7 18.5 10 20.5 3.5Z"/><path d="M3 21c3-6 7.4-9.4 13-12"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10H3V10Z"/><path d="M9 20v-6h6v6"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10m5 10V4m5 16v-7m5 7V7"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg>'
};
const icon = (name) => svg[name] || svg.leaf;
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const cash = (value) => `$${Number(value || 0).toFixed(2)}`;
const shortDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Today';
const getListing = (id) => data.listings.find((item) => item.id === Number(id));
function bagIllustration(category) {
  const produce = '<circle cx="40" cy="38" r="13" fill="#cdb98f"/><path d="M40 25c1-8 7-11 13-9-1 7-5 10-13 9Z" fill="#4a8b5c"/><path d="M40 25c-3-5-7-7-11-6" fill="none" stroke="#1f3d2b"/>';
  if (String(category).toLowerCase().includes('bakery')) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M16 48c0-15 10-25 24-25s24 10 24 25v8H16v-8Z" fill="#cdb98f" stroke="#8a7347" stroke-width="2"/><path d="M31 30c-4 5-5 10-4 15m16-16c-4 5-5 10-4 15m16-11c-3 4-4 8-3 12" fill="none" stroke="#fbf8f1" stroke-width="3"/><path d="M12 61h56" stroke="#2f5d41" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  if (String(category).toLowerCase().includes('restaurant')) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M18 45h44c-2 14-10 21-22 21S20 59 18 45Z" fill="#9cc8a6" stroke="#2f5d41" stroke-width="2"/><path d="M14 43h52" stroke="#1f3d2b" stroke-width="3" stroke-linecap="round"/><path d="M28 34c-3-5 3-7 0-12m12 12c-3-5 3-7 0-12m12 12c-3-5 3-7 0-12" fill="none" stroke="#8a7347" stroke-width="2" stroke-linecap="round"/><circle cx="35" cy="42" r="2" fill="#cdb98f"/><circle cx="47" cy="42" r="2" fill="#cdb98f"/></svg>`;
  }
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M15 48c0-14 11-25 25-25s25 11 25 25v13H15V48Z" fill="#e3f0e4" stroke="#2f5d41" stroke-width="2"/>${produce}<circle cx="25" cy="51" r="8" fill="#9cc8a6"/><path d="M25 42c0-5 3-7 7-7" fill="none" stroke="#2f5d41" stroke-width="2"/><path d="M40 61V45" stroke="#2f5d41" stroke-width="2" stroke-linecap="round"/></svg>`;
}

function loadData() {
  try {
    const saved = localStorage.getItem(storeKey);
    data = saved ? JSON.parse(saved) : cloneInitialData();
  } catch {
    data = cloneInitialData();
  }
  const savedSession = localStorage.getItem(sessionKey);
  if (savedSession) {
    try { session = JSON.parse(savedSession); screen = 'home'; } catch { session = null; }
  }
  data.orders.filter((order) => order.status === 'payment_pending' && order.lockExpiresAt <= Date.now()).forEach((order) => {
    order.status = 'expired';
    order.payments ||= [];
    order.payments.push({ status: 'abandoned', processedAt: new Date().toISOString() });
    const listing = getListing(order.listingId);
    if (listing) { listing.quantityAvailable += order.quantity; listing.status = 'active'; }
    data.notifications.unshift({ id: data.nextIds.notification++, role: 'customer', title: 'Reservation expired',
      body: 'Your 15-minute reservation expired. Your bag is available again.', read: false, time: 'Just now' });
  });
  if (!localStorage.getItem(storeKey)) persist();
  else persist();
}

function persist() {
  localStorage.setItem(storeKey, JSON.stringify(data));
}

function notifyCustomer(title, body) {
  data.notifications.unshift({ id: data.nextIds.notification++, role: 'customer', title, body, read: false, time: 'Just now' });
  persist();
}

function toast(message, error = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle('error', error);
  toastEl.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

function phoneBrand(actions = '') {
  return `<div class="phone-brand"><a class="brand" href="../index.html"><span class="brand-symbol">${icon('leaf')}</span><span>ne'ma</span></a>${actions}</div>`;
}

function phoneShell(content, active = '') {
  const tabs = [
    ['home','home','Explore'],['orders','bag','My orders'],['notifications','bell','Updates'],['profile','user','Profile']
  ];
  return `<div class="phone-screen page-transition">${content}</div>
    ${session ? `<nav class="bottom-tabs">${tabs.map(([screenName, glyph, label]) => `<button class="tab ${active === screenName ? 'active' : ''}" data-screen="${screenName}">${icon(glyph)}<span>${label}</span>${screenName === 'notifications' && data.notifications.some((n) => n.role === 'customer' && !n.read) ? '<i class="badge-dot"></i>' : ''}</button>`).join('')}</nav>` : ''}`;
}

function renderSplash() {
  root.innerHTML = phoneShell(`<div style="height:100%;display:flex;flex-direction:column;justify-content:space-between;padding-top:29px">
    ${phoneBrand()}
    <div style="text-align:center;padding:0 12px">
      <div class="splash-art"><span class="splash-halo"></span><span class="splash-leaf">${icon('leaf')}</span><span class="splash-bag">${icon('bag')}</span><span class="splash-spark"><svg viewBox="0 0 24 24"><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z"/></svg></span></div>
      <div class="phone-label">Good food deserves another table</div><h1 style="font-size:35px;margin:9px 0">Rescue a little<br><span style="color:var(--leaf)">goodness today.</span></h1>
      <p class="phone-copy">Meet your neighbourhood's surprise bags and make your next meal mean more.</p>
    </div>
    <div style="padding-bottom:20px"><button class="button button-primary button-full" data-action="onboard">Get started ${icon('arrow')}</button>
      <button class="button-plain button-full" style="margin-top:7px" data-action="go-login">I already have an account</button></div>
  </div>`);
}

function renderOnboarding() {
  const slides = [
    { tag:'A find around the corner', title:'Lovely food.<br>Just a little left.', copy:'Discover surprise bags from local bakeries, restaurants and markets, all at a thoughtful price.', glyph:'bag' },
    { tag:'A small choice with heart', title:'Rescue more<br>than dinner.', copy:'Every bag helps good food find a home and keeps a little more out of the waste stream.', glyph:'heart' },
    { tag:'Ready when you are', title:'Your next good<br>thing is nearby.', copy:'Reserve in a few taps, show your pickup code and enjoy the feel-good part.', glyph:'pin' }
  ];
  const slide = slides[introStep];
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="button-plain" data-action="skip-onboard">Skip</button>`)}
    <div class="onboard-visual"><span class="onboard-orbit"></span><span class="onboard-icon">${icon(slide.glyph)}</span><span class="onboard-leaf">${icon('leaf')}</span></div>
    <div class="onboard-copy"><div class="phone-label">${slide.tag}</div><h1>${slide.title}</h1><p class="phone-copy">${slide.copy}</p>
      <div class="onboard-dots">${slides.map((_,i) => `<i class="${i===introStep?'active':''}"></i>`).join('')}</div>
      <button class="button button-primary button-full" data-action="next-onboard">${introStep === 2 ? 'Let’s find your first bag' : 'Continue'} ${icon('arrow')}</button>
      ${introStep === 2 ? `<button class="button-plain button-full" data-action="go-login">Sign in to your account</button>` : ''}
    </div></div>`);
}

function renderAuth(register = false) {
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="icon-button" data-action="back-splash" aria-label="Back">${icon('close')}</button>`)}
    <div class="phone-label">${register ? 'A seat is waiting for you' : 'Welcome to Ne’ma'}</div>
    <h1>${register ? 'Join the good.' : 'Welcome back.'}</h1>
    <p class="phone-copy">${register ? 'Create your Customer account to start rescuing bags nearby.' : 'Sign in and see what good food is waiting nearby.'}</p>
    <form class="phone-form" data-form="${register ? 'register' : 'login'}">
      ${register ? `<div class="field"><label>Full name</label><input name="name" autocomplete="name" required placeholder="Your name"></div>` : ''}
      <div class="field"><label>Email address</label><input name="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${register ? '' : 'customer@nema.test'}"></div>
      <div class="field"><label>Password</label><input name="password" type="password" required minlength="${register ? 8 : 1}" placeholder="${register ? 'At least 8 characters' : 'Your password'}" value="${register ? '' : 'Nema@123'}"></div>
      ${register ? `<div class="field"><label>Phone (optional)</label><input name="phone" type="tel" placeholder="+20"></div>` : ''}
      <button class="button button-primary button-full" type="submit">${register ? 'Create my account' : 'Sign in'} ${icon('arrow')}</button>
    </form>
    ${!register ? `<button class="button button-soft button-full" style="margin-top:9px" data-action="demo-login">Continue with demo account</button>` : ''}
    <div class="switch-line">${register ? 'Already have an account?' : 'New to Ne’ma?'} <button data-action="${register ? 'show-login' : 'show-register'}">${register ? 'Sign in' : 'Create an account'}</button></div>
  </div>`);
}

function mapGraphic() {
  return `<div class="map-card" aria-label="Stylized nearby food rescue map">
    <span class="map-park one"></span><span class="map-park two"></span>
    <svg class="map-lines" viewBox="0 0 360 170" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-20 112C38 91 47 137 105 111S172 72 226 91 301 126 379 77"/><path d="M38-15c18 42 57 53 53 99s-6 63 48 104"/><path d="M252-10c-7 47 41 61 19 111s-8 57 33 83"/>
      <path class="road" d="M-10 48c74 38 114 4 170 34s110 56 214 26"/><path class="road" d="M150-12c-13 57 11 87 27 121s5 45 14 71"/>
    </svg>
    <span class="map-label">YOUR NEIGHBOURHOOD · CAIRO</span><span class="map-user" aria-label="You are here"></span>
    ${data.listings.filter((x) => x.status === 'active' && x.quantityAvailable > 0).slice(0,3).map((listing,index) => `<button class="map-pin p${index+1}" data-action="open-listing" data-id="${listing.id}" aria-label="${escapeHTML(listing.title)}">${icon('bag')}</button>`).join('')}
  </div>`;
}

function categoryFilter() {
  const categories = [['all','All nearby'],['bakery','Bakery'],['restaurant','Restaurant'],['supermarket','Market']];
  return `<div class="filter-chips">${categories.map(([value,label]) => `<button class="filter-chip ${filterCategory===value?'active':''}" data-action="category" data-value="${value}">${label}</button>`).join('')}</div>`;
}

function listingCard(listing) {
  const business = data.businesses.find((b) => b.id === listing.businessId);
  const percent = Math.round((1 - listing.discountedPrice / listing.originalPrice) * 100);
  return `<button class="bag-card" data-action="open-listing" data-id="${listing.id}" style="width:100%;text-align:left;color:inherit">
    <span class="bag-art">${bagIllustration(listing.category)}</span><span class="bag-info">
      <span class="bag-topline"><h3>${escapeHTML(listing.title)}</h3><span class="left-badge">${listing.quantityAvailable} left</span></span>
      <span class="bag-location">${escapeHTML(business?.name || 'Neighbourhood partner')} · ${listing.distanceKm.toFixed(1)} km</span>
      <span class="bag-price"><strong>${cash(listing.discountedPrice)}</strong><del>${cash(listing.originalPrice)}</del><span class="discount-pill">${percent}% off</span></span>
    </span></button>`;
}

function renderHome() {
  const listings = data.listings.filter((item) => item.status === 'active' && item.quantityAvailable > 0)
    .filter((item) => filterCategory === 'all' || item.category === filterCategory)
    .filter((item) => item.distanceKm <= maxDistance && item.discountedPrice <= maxPrice);
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="icon-button" data-screen="notifications" aria-label="Notifications">${icon('bell')}${data.notifications.some((n) => n.role==='customer'&&!n.read)?'<i class="badge-dot"></i>':''}</button>`)}
    <div class="phone-label">A little good, close by</div><h1>Good morning, ${escapeHTML((session?.name || 'Yara').split(' ')[0])}.</h1>
    <p class="phone-copy">There’s good food waiting to be rescued nearby.</p>
    ${mapGraphic()}
    <div class="section-row"><h2>Find your kind of bag</h2><button class="button-plain" data-action="show-filters">${icon('filter')} Filters</button></div>
    ${categoryFilter()}
    <div class="section-row"><h2>Good finds near you</h2><span>${listings.length} available</span></div>
    <div class="bag-list">${listings.length ? listings.map(listingCard).join('') : `<div class="card-panel">${empty('No bags nearby just yet','Try another category or widen your search.')}</div>`}</div>
    <div class="home-impact"><span class="home-impact-icon">${icon('heart')}</span><span><strong>${customerImpact().meals} meals saved</strong><small>Thanks to neighbours like you</small></span><span class="home-impact-arrow">${icon('arrow')}</span></div>
  </div>`, 'home');
}

function empty(title, copy) {
  return `<div class="empty-state">${icon('leaf')}<strong>${title}</strong><p>${copy}</p></div>`;
}

function renderFilterModal() {
  root.insertAdjacentHTML('beforeend', `<div class="overlay" data-action="close-overlay"><section class="sheet" data-sheet>
    <div class="sheet-handle"></div><div class="sheet-head"><div><h2>Find your bag</h2><p>Set a distance and price that feels right.</p></div><button class="icon-button" data-action="close-overlay">${icon('close')}</button></div>
    <form data-form="filters"><label class="range-label">Distance <strong><span id="distance-value">${maxDistance}</span> km</strong></label><input name="distance" type="range" min="1" max="25" value="${maxDistance}">
      <label class="range-label">Maximum price <strong>$<span id="price-value">${maxPrice}</span></strong></label><input name="price" type="range" min="3" max="30" value="${maxPrice}">
      <button class="button button-primary button-full" type="submit">Show nearby bags</button></form>
  </section></div>`);
}

function renderListingDetail() {
  const listing = getListing(selectedListing);
  if (!listing) return renderHome();
  const business = data.businesses.find((b) => b.id === listing.businessId);
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="icon-button" data-action="back-home" aria-label="Back">${icon('close')}</button>`)}
    <div class="detail-art">${bagIllustration(listing.category)}<span class="detail-stamp">GOOD<br>FIND</span></div>
    <div class="detail-overline"><span>${escapeHTML(business?.sector || 'local partner')} · ${listing.distanceKm.toFixed(1)} km away</span><span class="left-badge">${listing.quantityAvailable} left</span></div>
    <h1 style="font-size:23px;margin-top:6px">${escapeHTML(listing.title)}</h1>
    <div class="detail-price">${cash(listing.discountedPrice)} <del>${cash(listing.originalPrice)}</del><span class="discount-pill">${Math.round((1-listing.discountedPrice/listing.originalPrice)*100)}% off</span></div>
    <p class="phone-copy">${escapeHTML(listing.description)}</p>
    <div class="detail-info"><div>Pickup from<strong>${new Date(listing.pickupStart).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</strong></div>
      <div>Pickup until<strong>${new Date(listing.pickupEnd).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</strong></div>
      <div>Partner<strong>${escapeHTML(business?.name || 'Ne’ma partner')}</strong></div><div>Left to rescue<strong>${listing.quantityAvailable} bags</strong></div></div>
    <div class="card-panel"><div class="phone-label">A good choice adds up</div><p class="phone-copy">This surprise bag helps fresh food find a home and supports a local food business.</p></div>
    <button class="button button-primary button-full" data-action="reserve" data-id="${listing.id}" ${listing.quantityAvailable <= 0?'disabled':''}>Reserve this bag · ${cash(listing.discountedPrice)} ${icon('arrow')}</button>
    <p class="phone-copy" style="text-align:center;margin-top:8px">Your bag is held for 15 minutes while you pay.</p>
  </div>`);
}

function renderReserveSheet() {
  const listing = getListing(selectedListing);
  root.insertAdjacentHTML('beforeend', `<div class="overlay" data-action="close-overlay"><section class="sheet" data-sheet>
    <div class="sheet-handle"></div><div class="sheet-head"><div><div class="phone-label">RESERVE YOUR FIND</div><h2>${escapeHTML(listing?.title || 'Surprise bag')}</h2><p>${cash(listing?.discountedPrice)} · ${listing?.quantityAvailable || 0} left</p></div><button class="icon-button" data-action="close-overlay">${icon('close')}</button></div>
    <form data-form="reserve"><div class="field"><label>Quantity</label><select name="quantity">${Array.from({length:Math.min(5,listing?.quantityAvailable||1)},(_,i)=>`<option value="${i+1}">${i+1} ${i===0?'bag':'bags'}</option>`).join('')}</select></div>
      <button class="button button-primary button-full" type="submit">Hold for 15 minutes ${icon('clock')}</button></form>
  </section></div>`);
}

function formatCountdown(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
}

function renderPayment() {
  const listing = getListing(paymentOrder?.listingId);
  if (!paymentOrder) return renderHome();
  const remaining = paymentOrder.lockExpiresAt - Date.now();
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="icon-button" data-action="cancel-payment">${icon('close')}</button>`)}
    <div class="phone-label">A secure, simulated checkout</div><h1 style="font-size:24px">Make this bag yours.</h1>
    <div class="checkout-summary"><span class="checkout-art">${icon('leaf')}</span><span><strong>${escapeHTML(listing?.title || 'Surprise bag')}</strong><small>${paymentOrder.quantity} ${paymentOrder.quantity===1?'bag':'bags'} · Pickup today</small></span><b>${cash(paymentOrder.totalAmount)}</b></div>
    <div class="countdown-box">${icon('clock')}<span>Your bag is held for</span><strong id="lock-countdown">${formatCountdown(remaining)}</strong></div>
    ${paymentOrder.error ? `<div class="gate-result fail">${icon('close')} ${escapeHTML(paymentOrder.error)}</div>` : ''}
    <form class="payment-form" data-form="pay">
      <div class="field"><label>Card number</label><input name="card" inputmode="numeric" autocomplete="cc-number" required placeholder="4242 4242 4242 4242"></div>
      <div class="form-two"><div class="field"><label>Expiry date</label><input name="expiry" autocomplete="cc-exp" placeholder="MM / YY" value="12 / 28" required></div>
        <div class="field"><label>Security code</label><input name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="CVC" value="123" required></div></div>
      <button class="button button-primary button-full" type="submit">Pay ${cash(paymentOrder.totalAmount)} ${icon('shield')}</button>
    </form>
    ${paymentOrder.error ? `<button class="button button-soft button-full" style="margin-top:8px" data-action="retry-payment">Release and try again</button>` : ''}
    <p class="secure-note">${icon('shield')} Simulated payment · demo card 4242 succeeds · 4000 0000 0000 0002 declines</p>
  </div>`);
}

function createHold(listingId, quantity) {
  const listing = getListing(listingId);
  if (!listing || listing.status !== 'active' || quantity > listing.quantityAvailable) throw new Error('That bag is no longer available in this quantity.');
  listing.quantityAvailable -= quantity;
  if (!listing.quantityAvailable) listing.status = 'sold_out';
  paymentOrder = {
    id: data.nextIds.order++, listingId, quantity, totalAmount: Number((listing.discountedPrice * quantity).toFixed(2)),
    status: 'payment_pending', pickupCode: null, paid: false, lockExpiresAt: Date.now() + 15 * 60 * 1000,
    createdAt: new Date().toISOString(), customer: session?.name || 'Yara Khaled',
    commissionAmount: 0, merchantNet: 0, payments: [], error: ''
  };
  data.orders.unshift(paymentOrder);
  persist();
  screen = 'payment';
  startCountdown();
  renderPayment();
}

function startCountdown() {
  clearInterval(timerHandle);
  timerHandle = setInterval(() => {
    if (!paymentOrder || paymentOrder.status !== 'payment_pending') return clearInterval(timerHandle);
    const left = paymentOrder.lockExpiresAt - Date.now();
    const node = document.querySelector('#lock-countdown');
    if (node) node.textContent = formatCountdown(left);
    if (left <= 0) {
      paymentOrder.status = 'expired';
      paymentOrder.payments.push({ status: 'abandoned', processedAt: new Date().toISOString() });
      const listing = getListing(paymentOrder.listingId);
      if (listing) { listing.quantityAvailable += paymentOrder.quantity; listing.status = 'active'; }
      notifyCustomer('Reservation expired', 'Your 15-minute reservation expired. Your bag is available again.');
      paymentOrder = null;
      clearInterval(timerHandle);
      screen = 'orders';
      toast('Reservation expired. The bag has been released.');
      renderOrders();
    }
    persist();
  }, 1000);
}

function renderSuccess(order) {
  const listing = getListing(order.listingId);
  const canvas = phoneShell(`<div class="success-screen"><div class="success-top">${phoneBrand()}</div>
    <div class="success-mark">${icon('check')}</div><div class="phone-label">A very good thing</div>
    <h1 style="font-size:25px;margin:6px 0">Your bag is<br><span style="color:var(--leaf)">waiting for you.</span></h1>
    <p class="phone-copy">Your payment went through for ${escapeHTML(listing?.title || 'your surprise bag')}.</p>
    <div class="pickup-code"><small>YOUR PICKUP CODE</small><strong>${escapeHTML(order.pickupCode)}</strong><small>Show it to the Business Manager at pickup</small></div>
    <div class="card-panel" style="text-align:left"><div class="phone-label">PICKUP DETAILS</div><p class="phone-copy"><strong>${escapeHTML(data.businesses.find((b)=>b.id===listing?.businessId)?.name||'Local partner')}</strong><br>Today · ${listing ? new Date(listing.pickupEnd).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}) : 'See listing'}</p></div>
    <button class="button button-primary button-full" data-screen="orders">View my orders ${icon('arrow')}</button>
    <button class="button button-plain button-full" data-screen="home">Back to nearby bags</button>
  </div>`);
  root.innerHTML = canvas;
  confetti();
}

function confetti() {
  for (let i=0;i<13;i+=1) {
    const leaf = document.createElement('span');
    leaf.className = 'leaf-confetti';
    leaf.innerHTML = icon('leaf');
    leaf.style.left = `${15 + Math.random()*70}%`;
    leaf.style.top = `${35 + Math.random()*25}%`;
    leaf.style.setProperty('--dx', `${(Math.random()-.5)*140}px`);
    leaf.style.color = i%2 ? 'var(--leaf)' : 'var(--sage)';
    leaf.style.width = '13px';
    leaf.style.height = '13px';
    root.querySelector('.phone-screen')?.append(leaf);
  }
}

function customerImpact() {
  const ownOrders = data.orders.filter((order) => order.customer === session?.name || (session?.name === 'Yara Khaled' && order.customer === 'Yara Khaled'));
  const meals = ownOrders.filter((order) => order.status === 'completed').reduce((sum, order) => sum + order.quantity * 2, 0) + 12;
  const moneySaved = ownOrders.reduce((sum, order) => {
    const item = getListing(order.listingId);
    return sum + (item ? Math.max(0,item.originalPrice-item.discountedPrice)*order.quantity : 0);
  }, 0) + 18;
  return { meals, moneySaved };
}

function statusStyle(status) {
  return status === 'expired' ? 'risk' : status === 'reserved' || status === 'payment_pending' ? 'warning' : '';
}

function renderOrders() {
  const orders = data.orders.filter((order) => order.customer === session?.name || order.customer === 'Yara Khaled');
  root.innerHTML = phoneShell(`<div>${phoneBrand()}
    <div class="phone-label">A little good, all in one place</div><h1>My orders</h1><p class="phone-copy">Your rescued bags and the good they’re doing.</p>
    ${orders.length ? `<div class="order-list">${orders.map((order) => {
      const listing = getListing(order.listingId);
      return `<button class="card-panel order-card" data-action="order-detail" data-id="${order.id}">
        <div class="order-row-head"><span><span class="phone-label">ORDER #${order.id}</span><h3>${escapeHTML(listing?.title || 'Surprise bag')}</h3></span>
        <span class="status-chip ${statusStyle(order.status)}">${escapeHTML(order.status.replaceAll('_',' '))}</span></div>
        <div class="order-meta">${shortDate(order.createdAt)} · ${order.quantity} ${order.quantity===1?'bag':'bags'} · ${cash(order.totalAmount)}</div>
        ${order.status==='reserved'&&order.paid ? `<div class="pickup-code mini"><small>PICKUP CODE</small><strong>${escapeHTML(order.pickupCode)}</strong></div>`:''}
      </button>`;
    }).join('')}</div>` : empty('No orders yet','Your first rescued bag will appear here.')}
  </div>`, 'orders');
}

function renderOrderDetail(orderId) {
  const order = data.orders.find((x) => x.id === Number(orderId));
  if (!order) return renderOrders();
  const listing = getListing(order.listingId);
  const biz = data.businesses.find((b) => b.id === listing?.businessId);
  root.innerHTML = phoneShell(`<div>${phoneBrand(`<button class="icon-button" data-action="back-orders">${icon('close')}</button>`)}
    <div class="phone-label">ORDER #${order.id}</div><h1 style="font-size:24px">${escapeHTML(listing?.title || 'Surprise bag')}</h1>
    <div class="detail-art">${icon('leaf')}</div>
    <div class="detail-info"><div>Order status<strong>${escapeHTML(order.status)}</strong></div><div>Total paid<strong>${cash(order.totalAmount)}</strong></div>
    <div>Business<strong>${escapeHTML(biz?.name||'Ne’ma partner')}</strong></div><div>Pickup window<strong>${listing ? new Date(listing.pickupEnd).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}) : 'Today'}</strong></div></div>
    ${order.status==='reserved'&&order.paid ? `<div class="pickup-code"><small>YOUR PICKUP CODE</small><strong>${escapeHTML(order.pickupCode)}</strong><small>Visible only in your customer account</small></div>`:''}
    ${order.status==='expired' ? `<div class="gate-result fail">This reservation expired and the stock was released.</div>`:''}
    ${order.status==='completed' ? `<div class="gate-result pass">${icon('heart')} You rescued ${order.quantity*2} meals. Thank you.</div>`:''}
    <button class="button button-primary button-full" data-action="back-orders">Back to my orders</button>
  </div>`, 'orders');
}

function renderNotifications() {
  const notifications = data.notifications.filter((n) => n.role === 'customer');
  const impact = customerImpact();
  root.innerHTML = phoneShell(`<div>${phoneBrand()}
    <div class="phone-label">Your good news</div><h1>Notifications</h1><p class="phone-copy">A little update from the Ne’ma community.</p>
    <div class="impact-summary"><div class="impact-head">${icon('heart')}<span>YOUR RESCUE SO FAR</span></div>
      <div class="impact-metrics"><div><strong data-count="${impact.meals}">0</strong><small>meals saved</small></div><i></i><div><strong data-count="${impact.moneySaved}" data-prefix="$">$0</strong><small>money saved</small></div></div>
      <div class="impact-bottom">Small choices. A lot of good.</div></div>
    <div class="section-row"><h2>Recent updates</h2><button class="button-plain" data-action="mark-all-read">Mark all read</button></div>
    <div class="notification-list">${notifications.map((notice) => `<button class="notification-row ${notice.read?'read':''}" data-action="read-notification" data-id="${notice.id}">
      <span class="notification-icon">${icon(notice.title.includes('reserved')?'bag':'bell')}</span><span><strong>${escapeHTML(notice.title)}</strong><p>${escapeHTML(notice.body)}</p><small>${escapeHTML(notice.time)}</small></span>
      ${!notice.read?'<i class="notice-unread"></i>':''}</button>`).join('') || empty('No updates just yet','Your rescue journey will show up here.')}</div>
  </div>`, 'notifications');
  animateCounters();
}

function animateCounters() {
  root.querySelectorAll('[data-count]').forEach((node) => {
    const target = Number(node.dataset.count);
    const prefix = node.dataset.prefix || '';
    const start = performance.now();
    const animate = (time) => {
      const progress = Math.min(1,(time-start)/650);
      node.textContent = `${prefix}${Math.round(target*(1-Math.pow(1-progress,3)))}`;
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  });
}

function renderProfile() {
  const impact = customerImpact();
  root.innerHTML = phoneShell(`<div>${phoneBrand()}
    <div class="phone-label">A little more about you</div><h1>Your profile</h1>
    <div class="profile-hero"><div class="profile-person"><span class="profile-avatar">${escapeHTML((session?.name||'Y').split(' ').map(x=>x[0]).join('').slice(0,2))}</span>
      <span><strong>${escapeHTML(session?.name||'Yara Khaled')}</strong><small>${escapeHTML(session?.email||'customer@nema.test')}</small></span></div>
      <div class="profile-stat-row"><div class="profile-stat"><strong>${impact.meals}</strong><span>MEALS SAVED</span></div><div class="profile-stat"><strong>${cash(impact.moneySaved)}</strong><span>MONEY SAVED</span></div></div>
    </div>
    <div class="card-panel profile-action" data-screen="orders">${icon('bag')}<span><strong>My orders</strong><small>Pickup codes and order history</small></span>${icon('arrow')}</div>
    <div class="card-panel profile-action" data-screen="notifications">${icon('bell')}<span><strong>Notifications &amp; impact</strong><small>Your rescue updates and stats</small></span>${icon('arrow')}</div>
    <div class="card-panel profile-action"><span class="profile-action-icon">${icon('pin')}</span><span><strong>Pickup area</strong><small>Cairo · 5 km search radius</small></span><button class="button-plain" data-action="edit-area">Edit</button></div>
    <div class="card-panel profile-action"><span class="profile-action-icon">${icon('shield')}</span><span><strong>Demo mode</strong><small>Prototype data is saved in this browser</small></span></div>
    <button class="button button-outline button-full" style="margin-top:12px" data-action="logout">${icon('logout')} Sign out</button>
    <button class="button button-plain button-full" style="margin-top:7px" data-action="reset">Reset demo data</button>
  </div>`, 'profile');
}

function showScreen(next, extra) {
  clearInterval(timerHandle);
  screen = next;
  if (next === 'home') renderHome();
  else if (next === 'orders') renderOrders();
  else if (next === 'notifications') renderNotifications();
  else if (next === 'profile') renderProfile();
  else if (next === 'detail') { selectedListing = extra; renderListingDetail(); }
  else if (next === 'order-detail') renderOrderDetail(extra);
  else if (next === 'payment') { renderPayment(); startCountdown(); }
  else if (next === 'success') renderSuccess(extra);
}

document.addEventListener('click', async (event) => {
  const screenButton = event.target.closest('[data-screen]');
  if (screenButton && session) return showScreen(screenButton.dataset.screen);
  const action = event.target.closest('[data-action]');
  if (!action) {
    if (event.target.classList.contains('overlay')) root.querySelector('.overlay')?.remove();
    return;
  }
  const id = Number(action.dataset.id);
  switch (action.dataset.action) {
    case 'onboard': introStep=0; screen='onboarding'; renderOnboarding(); break;
    case 'next-onboard': if (introStep < 2) { introStep+=1; renderOnboarding(); } else renderAuth(true); break;
    case 'skip-onboard': renderAuth(true); break;
    case 'go-login': renderAuth(false); break;
    case 'show-register': renderAuth(true); break;
    case 'show-login': renderAuth(false); break;
    case 'back-splash': screen='splash'; renderSplash(); break;
    case 'demo-login': session={name:'Yara Khaled',email:'customer@nema.test'};localStorage.setItem(sessionKey,JSON.stringify(session));showScreen('home');break;
    case 'logout': session=null;localStorage.removeItem(sessionKey);screen='splash';renderSplash();break;
    case 'category': filterCategory=action.dataset.value;renderHome();break;
    case 'open-listing': selectedListing=id;screen='detail';renderListingDetail();break;
    case 'back-home': showScreen('home');break;
    case 'reserve':
      if (!session) return renderAuth(false);
      selectedListing=id;renderReserveSheet();break;
    case 'show-filters': renderFilterModal();break;
    case 'close-overlay': if (event.target === action || !event.target.closest('[data-sheet]')) root.querySelector('.overlay')?.remove();break;
    case 'retry-payment':
      try { createHold(paymentOrder.listingId,paymentOrder.quantity); }
      catch(error){toast(error.message,true);}
      break;
    case 'cancel-payment': {
      if (paymentOrder?.status==='payment_pending') {
        paymentOrder.status='cancelled';
        const listing=getListing(paymentOrder.listingId);
        if(listing){listing.quantityAvailable+=paymentOrder.quantity;listing.status='active';}
        paymentOrder=null;persist();notifyCustomer('Reservation cancelled','Your held bag is available again.');
      }
      showScreen('home');break;
    }
    case 'order-detail': selectedOrder=id;screen='order-detail';renderOrderDetail(id);break;
    case 'back-orders': showScreen('orders');break;
    case 'read-notification': {
      const notice=data.notifications.find((n)=>n.id===id);if(notice)notice.read=true;persist();renderNotifications();break;
    }
    case 'mark-all-read': data.notifications.filter((n)=>n.role==='customer').forEach((n)=>{n.read=true});persist();renderNotifications();toast('All notifications marked as read.');break;
    case 'edit-area': toast('Your current pickup area is Cairo.');break;
    case 'reset': {
      data=cloneInitialData();session=null;localStorage.removeItem(sessionKey);persist();screen='splash';renderSplash();toast('Demo data restored.');break;
    }
    default: break;
  }
});

document.addEventListener('submit', (event) => {
  const form=event.target.closest('form[data-form]');
  if(!form)return;
  event.preventDefault();
  const values=Object.fromEntries(new FormData(form).entries());
  try {
    switch(form.dataset.form){
      case 'login':
      case 'register': {
        session={name:values.name||'Yara Khaled',email:values.email||'customer@nema.test'};
        localStorage.setItem(sessionKey,JSON.stringify(session));showScreen('home');toast(`Welcome, ${session.name.split(' ')[0]}.`);break;
      }
      case 'filters': maxDistance=Number(values.distance);maxPrice=Number(values.price);root.querySelector('.overlay')?.remove();renderHome();break;
      case 'reserve': createHold(selectedListing,Number(values.quantity));break;
      case 'pay': {
        if(!paymentOrder||paymentOrder.status!=='payment_pending')throw new Error('Your reservation has expired. Reserve a bag again.');
        if(paymentOrder.lockExpiresAt<=Date.now()) { expirePayment(); throw new Error('Reservation expired. Please reserve another bag.');}
        const card=String(values.card).replace(/\s/g,'');
        const approved=card==='4242424242424242';
        const declined=card==='4000000000000002';
        if(!approved&&!declined)throw new Error('For this demo, use 4242 4242 4242 4242 or 4000 0000 0000 0002.');
        paymentOrder.payments.push({status:approved?'success':'declined',processedAt:new Date().toISOString(),gatewayRef:`SIM-${Date.now()}`});
        if(!approved){
          paymentOrder.status='cancelled';
          const item=getListing(paymentOrder.listingId);
          if(item){item.quantityAvailable+=paymentOrder.quantity;item.status='active';}
          paymentOrder.error='Payment declined. Your held stock was released. Try again with a different card.';
          persist();clearInterval(timerHandle);renderPayment();toast('Payment declined. Your bag is ready to reserve again.',true);break;
        }
        paymentOrder.status='reserved';paymentOrder.paid=true;paymentOrder.paidAt=new Date().toISOString();
        const store=data.businesses.find((b)=>b.id===getListing(paymentOrder.listingId)?.businessId);
        paymentOrder.commissionAmount=Number((paymentOrder.totalAmount*(store?.commissionRate||10)/100).toFixed(2));
        paymentOrder.merchantNet=Number((paymentOrder.totalAmount-paymentOrder.commissionAmount).toFixed(2));
        paymentOrder.pickupCode='DEMO42'&&!data.orders.some((o)=>o!==paymentOrder&&o.pickupCode==='DEMO42'&&o.status==='reserved')
          ?'DEMO42':makePickupCode();
        notifyCustomer('Your order is reserved',`Your ${getListing(paymentOrder.listingId)?.title||'surprise bag'} is paid. Pickup code ${paymentOrder.pickupCode}.`);
        data.impacts.unshift({id:data.nextIds.impact++,businessId:store?.id,sourceType:'order',sourceId:paymentOrder.id,mealsSaved:paymentOrder.quantity*2,
          lossesAvoided:paymentOrder.totalAmount,bagsSold:paymentOrder.quantity,revenue:paymentOrder.totalAmount,recycledWeightKg:0,verified:false,recordedAt:new Date().toISOString()});
        persist();const paidOrder=paymentOrder;paymentOrder=null;clearInterval(timerHandle);screen='success';renderSuccess(paidOrder);break;
      }
    }
  }catch(error){toast(error.message,true);}
});

function makePickupCode(){
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do{code=Array.from({length:6},()=>alphabet[Math.floor(Math.random()*alphabet.length)]).join('');}
  while(data.orders.some((order)=>order.pickupCode===code));
  return code;
}

function expirePayment(){
  if(!paymentOrder)return;
  paymentOrder.status='expired';paymentOrder.payments.push({status:'abandoned',processedAt:new Date().toISOString()});
  const listing=getListing(paymentOrder.listingId);
  if(listing){listing.quantityAvailable+=paymentOrder.quantity;listing.status='active';}
  notifyCustomer('Reservation expired','Your 15-minute reservation expired. The bag is available again.');
  paymentOrder=null;persist();clearInterval(timerHandle);screen='orders';renderOrders();
}

document.addEventListener('input',(event)=>{
  if(event.target.name==='distance')document.querySelector('#distance-value').textContent=event.target.value;
  if(event.target.name==='price')document.querySelector('#price-value').textContent=event.target.value;
});

loadData();
if(screen==='home'&&session)renderHome();else renderSplash();
