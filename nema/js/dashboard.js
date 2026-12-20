const { cloneInitialData } = window.NEMAData;
const root = document.querySelector('#dashboard-app');
const toastEl = document.querySelector('#toast');
const key = 'nema-prototype-data';
const roles = [
  ['business_manager','Business Manager'],['charity_rep','Charity Representative'],['collector','Collector'],['system_admin','System Admin']
];
let data;
let section = 'overview';
let modal = null;
let notificationOpen = false;
let businessId = 1;
let erpOutage = false;
let filterRisk = 'all';
let activeTaskId = null;

const paths = {
  leaf:'<path d="M20.5 3.5C12 3 5.2 5 4 11.2c-.7 3.7 2 6.3 5.1 5.7C15.2 15.7 18.5 10 20.5 3.5Z"/><path d="M3 21c3-6 7.4-9.4 13-12"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
  box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
  heart:'<path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z"/>',
  bag:'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>',
  chart:'<path d="M4 20V10m5 10V4m5 16v-7m5 7V7"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8m2 3a5 5 0 0 1 3 4.7V20"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  spark:'<path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/>',
  location:'<path d="M3 12c4-7 14-7 18 0-4 7-14 7-18 0Z"/><circle cx="12" cy="12" r="2.5"/>'
};
const icon=(name)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.leaf}</svg>`;
const esc=(value='')=>String(value).replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=(amount)=>`$${Number(amount||0).toFixed(2)}`;
const shortDate=(date)=>date?new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'—';
const getListing=(id)=>data.listings.find((listing)=>listing.id===Number(id));
const getBusiness=()=>data.businesses.find((b)=>b.id===businessId)||data.businesses[0];
const currentRole=()=>data.activeRole;
const me=()=>currentRole()==='business_manager'?{name:'Omar Nabil',role:'Business Manager'}:
  currentRole()==='charity_rep'?{name:'Salma Amin',role:'Charity Representative'}:
  currentRole()==='collector'?{name:'Samir Fawzy',role:'Collector'}:{name:'Maya Hassan',role:'System Admin'};

function load(){
  try{data=JSON.parse(localStorage.getItem(key))||cloneInitialData()}catch{data=cloneInitialData()}
  if(!data.activeRole)data.activeRole='business_manager';
  businessId=data.selectedBusinessId||1;
  persist();
}
function persist(){data.selectedBusinessId=businessId;localStorage.setItem(key,JSON.stringify(data))}
function toast(message,error=false){
  toastEl.textContent=message;toastEl.classList.toggle('error',error);toastEl.classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>toastEl.classList.remove('show'),3300);
}
function notify(role,title,body){
  data.notifications.unshift({id:data.nextIds.notification++,role,title,body,read:false,time:'Just now'});persist();
}
function titleCase(text){return String(text||'').replaceAll('_',' ').replace(/\b\w/g,(c)=>c.toUpperCase())}
function riskType(score){return Number(score)>90?'critical':Number(score)>70?'manual':'routine'}
function riskChip(score){const type=riskType(score);return `<span class="risk-chip ${type}">${type} · ${Number(score)}</span>`}
function stampStatus(status){
  const c=['rejected','unfit','failed','expired','composted'].includes(status)?'failed':
    ['pending','matching','assigned','detected','delivered-awaiting-confirmation'].includes(status)?'pending':
    ['routine','closed','completed','fit'].includes(status)?'neutral':'';
  return `<span class="status-chip ${c}">${esc(titleCase(status))}</span>`;
}
function empty(title,copy){return `<div class="empty-state">${icon('leaf')}<strong>${title}</strong><p>${copy}</p></div>`}

function navItems(role){
  if(role==='business_manager')return [['overview','grid','Overview'],['inventory','box','Inventory'],['alerts','spark','Expiry Alerts'],['listings','bag','Surprise bag listings'],['orders','check','Pickup code validation'],['donations','heart','Donations tracker'],['impact','chart','Impact report']];
  if(role==='charity_rep')return [['overview','grid','Overview'],['requests','heart','Incoming requests'],['progress','box','In progress'],['history','chart','Donation history']];
  if(role==='collector')return [['overview','grid','My tasks'],['location','pin','My location']];
  return [['overview','grid','Platform overview'],['incidents','shield','Verify incidents'],['merchants','users','Merchant verification'],['impact','chart','Impact reports'],['donations','heart','All donations']];
}

function renderShell(content){
  const role=currentRole();
  const meData=me();
  const unread=data.notifications.filter((n)=>n.role===role&&!n.read).length;
  const businessChooser=role==='business_manager'?`<select class="business-picker" aria-label="Select business" data-action="business-select">${data.businesses.map((b)=>`<option value="${b.id}" ${b.id===businessId?'selected':''}>${esc(b.name)}</option>`).join('')}</select>`:'';
  root.innerHTML=`<div class="dashboard-app">
    <header class="dash-topbar"><div class="dash-brandgroup"><a class="brand" href="./index.html"><span class="brand-symbol">${icon('leaf')}</span><span>ne'ma</span></a><span class="product-name">FOOD RESCUE WORKSPACE</span></div>
      <div class="dash-controls"><div class="role-picker"><label for="role-select">DEMO ROLE</label><select id="role-select" aria-label="Switch demo role">${roles.map(([id,label])=>`<option value="${id}" ${id===role?'selected':''}>${label}</option>`).join('')}</select></div>
      ${businessChooser}<button class="bell-button" data-action="notifications" aria-label="Notifications">${icon('bell')}${unread?`<span class="bell-count">${unread>9?'9+':unread}</span>`:''}</button>
      <button class="reset-button" data-action="reset">Reset demo</button><a class="back-button" href="./index.html">Launcher</a></div>
    </header>
    ${notificationOpen?notificationPopover():''}
    <div class="dash-layout"><aside class="sidebar"><div class="sidebar-title">Workspace</div><nav class="side-nav">
      ${navItems(role).map(([id,glyph,label])=>`<button class="side-link ${id===section?'active':''}" data-section="${id}">${icon(glyph)}${label}</button>`).join('')}
    </nav><div class="side-bottom"><strong>${esc(role==='business_manager'?getBusiness().name:meData.name)}</strong>${esc(meData.role)}<br><span style="display:inline-flex;gap:4px;align-items:center;margin-top:8px">${icon('shield')} Prototype data saved locally</span></div></aside>
    <main class="dash-main">${content}</main></div>
    ${modal?modalHTML():''}</div>`;
}

function pageHeading(title,description,actions=''){
  return `<div class="dash-heading"><div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
}
function kpi(label,value,sub,glyph){
  return `<article class="kpi-card"><div class="kpi-icon">${icon(glyph)}</div><div><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div><svg class="kpi-sparkline" viewBox="0 0 90 28" aria-hidden="true"><path d="M2 22 17 18 29 20 42 9 55 14 67 6 88 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 22 17 18 29 20 42 9 55 14 67 6 88 3V28H2Z" fill="currentColor" opacity=".1" stroke="none"/></svg></article>`;
}
function panelHeading(title,copy,extra=''){
  return `<div class="panel-head"><div><h2>${title}</h2><p>${copy}</p></div>${extra}</div>`;
}
function chart(){
  const records=data.impacts.slice(-7);
  const maxMeals=Math.max(1,...records.map((r)=>r.mealsSaved||0));
  const maxRevenue=Math.max(1,...records.map((r)=>r.revenue||0));
  const points=records.map((record,index)=>{
    const x=48+index*100;
    const y=138-Math.max(0,Number(record.mealsSaved)||0)/maxMeals*96;
    const barHeight=Math.max(4,(Number(record.revenue)||0)/maxRevenue*76);
    return {record,index,x,y,barY:138-barHeight,barHeight};
  });
  const linePath=points.map((point,index)=>`${index?'L':'M'} ${point.x} ${point.y}`).join(' ');
  const areaPath=points.length?`${linePath} L ${points[points.length-1].x} 146 L ${points[0].x} 146 Z`:'';
  return `<div class="chart chart-svg"><svg viewBox="0 0 700 176" preserveAspectRatio="none" role="img" aria-label="Seven-day meals rescued and sales revenue chart">
      <defs><linearGradient id="meal-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9cc8a6" stop-opacity=".48"/><stop offset="1" stop-color="#9cc8a6" stop-opacity=".02"/></linearGradient><linearGradient id="revenue-bars" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cdb98f"/><stop offset="1" stop-color="#8a7347"/></linearGradient></defs>
      <path d="${areaPath}" fill="url(#meal-area)" stroke="none"/>
      ${points.map(({record,index,x,barY,barHeight})=>`<g class="chart-mark"><rect x="${x-11}" y="${barY}" width="22" height="${barHeight}" rx="7" fill="url(#revenue-bars)" stroke="none"><title>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][index]}: ${Number(record.revenue)||0} sales revenue</title></rect><text x="${x}" y="168" text-anchor="middle">${['M','T','W','T','F','S','S'][index]}</text></g>`).join('')}
      <path d="${linePath}" fill="none" stroke="#2f5d41" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${points.map(({record,index,x,y})=>`<circle class="chart-point" cx="${x}" cy="${y}" r="5"><title>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][index]}: ${Number(record.mealsSaved)||0} meals rescued</title></circle>`).join('')}
    </svg></div>
    <div class="chart-legend"><span><i></i>Meals rescued</span><span><i></i>Sales revenue</span></div>`;
}
function riskDonut(items){
  const counts={routine:0,manual:0,critical:0};
  items.forEach((item)=>counts[riskType(item.riskScore)]++);
  const total=items.length;
  if(!total)return empty('No inventory yet','Sync ERP or upload a CSV to see Risk Score distribution.');
  const circumference=2*Math.PI*48;
  let offset=0;
  const segments=[['routine','#4a8b5c'],['manual','#cdb98f'],['critical','#975438']].map(([key,color])=>{
    const length=circumference*counts[key]/total;
    const segment=`<circle cx="64" cy="64" r="48" fill="none" stroke="${color}" stroke-width="14" stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${-offset}"><title>${titleCase(key)}: ${counts[key]} items</title></circle>`;
    offset+=length;
    return segment;
  }).join('');
  return `<div class="risk-donut-wrap"><div class="risk-donut"><svg viewBox="0 0 128 128" role="img" aria-label="Risk Score distribution: ${counts.routine} routine, ${counts.manual} manual and ${counts.critical} critical items"><g transform="rotate(-90 64 64)">${segments}</g></svg><span><strong>${total}</strong><small>items</small></span></div><div class="risk-donut-legend">${[['routine','Routine','routine'],['manual','Manual','manual'],['critical','Critical','critical']].map(([key,label,klass])=>`<div><i class="${klass}"></i><span>${label}</span><strong>${counts[key]}</strong></div>`).join('')}</div></div>`;
}
function inventoryForBusiness(){
  return data.inventory.filter((item)=>item.businessId===businessId).map((item)=>({...item,surplus:data.surplus.find((s)=>s.itemId===item.id)}));
}
function businessImpact(){
  return data.impacts.filter((record)=>record.businessId===businessId);
}
function riskScoreFor(item){
  const today=new Date();const expiry=new Date(`${item.expiryDate}T00:00:00`);
  const todayStart=new Date(today.getFullYear(),today.getMonth(),today.getDate());
  const days=Math.round((expiry-todayStart)/86400000);
  if(days<=0)return 100;
  const pressure=Math.max(0,Math.min(100,(7-days)/7*100));
  const unsold=Math.max(0,Math.min(100,(item.quantity/(Math.max(.01,item.avgDailySales)*Math.max(days,1)))*100));
  return Math.round(pressure*.6+unsold*.4);
}
function managerOverview(){
  const inventory=inventoryForBusiness();
  const alerts=data.surplus.filter((s)=>{const item=data.inventory.find((i)=>i.id===s.itemId);return item?.businessId===businessId&&s.status!=='closed'&&s.status!=='composted'});
  const listings=data.listings.filter((l)=>l.businessId===businessId&&l.status==='active');
  const orders=data.orders.filter((o)=>data.listings.find((l)=>l.id===o.listingId)?.businessId===businessId);
  const impacts=businessImpact();
  const meals=impacts.reduce((n,x)=>n+(x.mealsSaved||0),0);
  const revenue=impacts.reduce((n,x)=>n+(x.revenue||0),0);
  const recent=inventory.filter((x)=>x.riskScore>70&&x.surplus&&x.surplus.status!=='closed').sort((a,b)=>b.riskScore-a.riskScore).slice(0,4);
  return `${pageHeading(`Good morning, ${esc(me().name.split(' ')[0])}`,`Here's what is happening at ${esc(getBusiness().name)} today.`,
    `<button class="button button-outline" data-section="inventory">${icon('box')} Inventory</button><button class="button button-primary" data-section="alerts">${icon('spark')} Review expiry alerts</button>`)}
    <div class="grid kpi-grid">${kpi('Inventory items',inventory.length,'Current stock with Risk Scores','box')}${kpi('Items at risk',alerts.length,'Need a surplus decision','spark')}${kpi('Active listings',listings.length,'Visible to nearby customers','bag')}${kpi('Meals rescued',meals,`${cash(revenue)} sales revenue`,'heart')}</div>
    <div class="grid dashboard-grid"><section class="panel">${panelHeading('Rescue impact','Your food-saving activity over the last seven days',`<span class="status-chip">Last 7 days</span>`)}${chart()}</section>
      <section class="panel">${panelHeading('Expiry alerts','Suggestions based on current Risk Scores')}<div class="alert-list">${recent.map((item)=>`<div class="alert-row ${item.riskScore>90?'critical':''}">
        <div class="alert-name">${esc(item.name)}${riskChip(item.riskScore)}</div><div class="alert-meta">Expires ${shortDate(item.expiryDate)} · ${item.quantity} ${esc(item.unit)} · ${item.riskScore>90?'automatic Safety Gate':'manager choice'}</div>
        ${item.riskScore>90?`<span class="critical-note">${icon('shield')} Automatic Safety Gate</span>`:`<button class="button button-soft button-small" data-action="open-action" data-id="${item.surplus.id}">Choose response</button>`}</div>`).join('')||empty('No new alerts','Your inventory is looking good.')}</div></section></div>
    <section class="panel panel-gap">${panelHeading('Risk Score distribution','Routine, manual and critical items in this inventory')}${riskDonut(inventory)}</section>
    <section class="panel panel-gap">${panelHeading('Inventory health','Latest score for every item',`<button class="tiny-link" data-section="inventory">View inventory ${icon('arrow')}</button>`)}${inventoryTable(inventory.slice(0,5))}</section>`;
}
function inventoryTable(items){
  if(!items.length)return empty('No inventory yet','Sync ERP or upload a CSV to start scoring items.');
  return `<div class="table-wrap"><table><thead><tr><th>INVENTORY ITEM</th><th>STORAGE</th><th>EXPIRY DATE</th><th>QUANTITY</th><th>RISK SCORE</th><th>STATUS</th></tr></thead><tbody>
    ${items.map((item)=>`<tr><td><span class="item-cell"><span class="item-thumb">${icon('leaf')}</span><span>${esc(item.name)}<small class="item-caption">${esc(item.foodType)} · ${esc(item.source)}</small></span></span></td>
      <td>${titleCase(item.storageType)}</td><td>${shortDate(item.expiryDate)}</td><td>${item.quantity} ${esc(item.unit)}</td>
      <td><span class="risk-meter"><span class="risk-track"><span class="${item.riskScore>90?'high':''}" style="width:${Math.min(100,item.riskScore)}%"></span></span>${riskChip(item.riskScore)}</span></td>
      <td>${item.surplus?stampStatus(item.surplus.status):stampStatus('routine')}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function managerInventory(){
  const items=inventoryForBusiness();
  const actions=`<label class="toggle-row"><span>Simulate ERP outage</span><span class="toggle"><input type="checkbox" data-action="erp-toggle" ${erpOutage?'checked':''}><span></span></span></label>
    <button class="button button-outline" data-action="erp-sync">${icon('spark')} Sync ERP</button><button class="button button-primary" data-action="upload">${icon('upload')} Upload CSV</button><input id="csv-input" type="file" accept=".csv,.json" hidden>`;
  return `${pageHeading('Inventory & Risk Scores','See expiry dates, current Risk Scores and source data.',actions)}
    ${data.lastErpError?`<div class="gate-result fail">${icon('close')} ERP sync failed and was logged. Use manual upload or try again at the next scheduled sync.</div>`:''}
    <section class="panel">${panelHeading('Inventory health',`${items.length} items · score is refreshed after every sync or upload`) }
      ${inventoryTable(items)}</section>
    <section class="panel panel-gap">${panelHeading('Manual upload fallback','Upload a POS export as CSV or JSON. New items are scored immediately.')}
      <form data-form="manual-upload" class="form-grid"><div class="field full"><label>Choose upload file</label><input name="inventoryFile" type="file" accept=".csv,.json" required></div>
      <div class="field full"><p class="alert-meta">CSV columns: name, food_type, storage_type, quantity, unit, unit_price, expiry_date, avg_daily_sales</p>
        <button class="button button-primary" type="submit">${icon('upload')} Upload and score inventory</button>
        <button class="button button-outline" type="button" data-action="csv-template">Download CSV template</button></div></form></section>`;
}
function managerAlerts(){
  const alerts=data.surplus.filter((surplus)=>{
    const item=data.inventory.find((x)=>x.id===surplus.itemId);
    return item?.businessId===businessId&&surplus.riskScore>70&&surplus.status!=='closed'&&surplus.status!=='composted';
  }).sort((a,b)=>b.riskScore-a.riskScore);
  return `${pageHeading('Expiry alerts','Above 70 is surplus. Exactly 70 stays routine; above 90 follows the automatic path.')}
    <div class="grid">${alerts.map((surplus)=>{
      const item=data.inventory.find((x)=>x.id===surplus.itemId);
      return `<article class="panel expiry-card ${surplus.riskScore>90?'critical':''}"><div class="task-head"><div><h3>${esc(item.name)} ${riskChip(surplus.riskScore)}</h3>
        <p>${esc(item.foodType)} · ${item.quantity} ${esc(item.unit)} · expires ${shortDate(item.expiryDate)}</p></div>${stampStatus(surplus.status)}</div>
        <div class="task-actions">${surplus.riskScore>90?`<span class="critical-note">${icon('shield')} Automatic Safety Gate · no manager choice</span>`:
          `<button class="button button-primary button-small" data-action="surplus-action" data-id="${surplus.id}" data-choice="donate">Donate</button>
           <button class="button button-soft button-small" data-action="surplus-action" data-id="${surplus.id}" data-choice="discount">50% discount</button>
           <button class="button button-outline button-small" data-action="surplus-action" data-id="${surplus.id}" data-choice="compost">Compost</button>`}
          ${surplus.status==='matching'?'<span class="status-chip pending">Charity matching</span>':''}</div>
      </article>`;
    }).join('')||`<section class="panel">${empty('All clear','New surplus items with a score above 70 will appear here.')}</section>`}</div>`;
}
function listingForm(){
  const items=inventoryForBusiness().filter((item)=>item.surplus&&item.surplus.status!=='closed'&&item.surplus.status!=='composted');
  return `${pageHeading('Surprise bag listings','Turn surplus into a lovely local find. Default discounted price is 50% of original.')}
    <section class="panel">${panelHeading('Publish a surprise bag',getBusiness().verified?'Available stock will be shown to nearby customers.':'Merchant verification is required to publish listings.')}
      ${!getBusiness().verified?`<div class="gate-result fail">${icon('shield')} Your Business must be verified by the System Admin before listings can be published.</div>`:
        items.length?`<form data-form="listing" class="form-grid">
          <div class="field"><label>Surplus item</label><select name="surplusId">${items.map((x)=>`<option value="${x.surplus.id}">${esc(x.name)} · Risk Score ${x.riskScore} · ${x.quantity} ${esc(x.unit)}</option>`).join('')}</select></div>
          <div class="field"><label>Title</label><input name="title" required placeholder="Today's bakery surprise bag"></div>
          <div class="field"><label>Listing kind</label><select name="kind"><option value="surprise_bag">Surprise bag</option><option value="raw_ingredients">Raw ingredients</option></select></div>
          <div class="field"><label>Category</label><select name="category"><option value="supermarket">Supermarket</option><option value="bakery">Bakery</option><option value="restaurant">Restaurant</option></select></div>
          <div class="field"><label>Original price</label><input name="originalPrice" type="number" step=".01" min="0" required placeholder="12.00"></div>
          <div class="field"><label>Discounted price · 50% default</label><input name="discountedPrice" type="number" step=".01" min="0" placeholder="Leave empty for 50%"></div>
          <div class="field"><label>Quantity available</label><input name="quantity" type="number" min="1" required></div>
          <div class="field"><label>Pickup end</label><input name="pickupEnd" type="datetime-local"></div>
          <div class="field full"><label>Description</label><textarea name="description" placeholder="A fresh surprise bag made with care."></textarea></div>
          <div class="field full"><button class="button button-primary" type="submit">Publish listing ${icon('arrow')}</button></div>
        </form>`:empty('No surplus items to list','Choose a 50% discount action from the expiry alerts first.')}</section>
    <section class="panel panel-gap">${panelHeading('Published listings','Active bags currently available on Ne’ma')}${listingTable(data.listings.filter((x)=>x.businessId===businessId))}</section>`;
}
function listingTable(listings){
  if(!listings.length)return empty('No published listings','Your surprise bags will show here after you publish.');
  return `<div class="table-wrap"><table><thead><tr><th>LISTING</th><th>KIND</th><th>PRICE</th><th>LEFT</th><th>PICKUP</th><th>STATUS</th></tr></thead><tbody>
    ${listings.map((l)=>`<tr><td><span class="item-cell">${icon('bag')}${esc(l.title)}</span></td><td>${titleCase(l.kind)}</td>
      <td><strong>${cash(l.discountedPrice)}</strong> <del>${cash(l.originalPrice)}</del></td><td>${l.quantityAvailable}</td><td>${shortDate(l.pickupEnd)}</td><td>${stampStatus(l.status)}</td></tr>`).join('')}</tbody></table></div>`;
}
function managerOrders(){
  const orders=data.orders.filter((o)=>data.listings.find((l)=>l.id===o.listingId)?.businessId===businessId);
  return `${pageHeading('Pickup code validation','Validate the six-character code at handover. Invalid codes leave orders reserved.')}
    <section class="panel">${panelHeading('Confirm customer handover','Only paid orders with status Reserved can be completed.')}
      <form data-form="pickup-code" class="form-grid"><div class="field"><label>Order ID</label><select name="orderId">${orders.filter((o)=>o.status==='reserved'&&o.paid).map((o)=>`<option value="${o.id}">#${o.id} · ${esc(getListing(o.listingId)?.title)} · ${o.customer}</option>`).join('')||'<option value="">No paid reserved orders</option>'}</select></div>
      <div class="field"><label>Six-character pickup code</label><input class="code-field" name="code" maxlength="6" required placeholder="DEMO42"></div>
      <div class="field full"><button class="button button-primary" type="submit">${icon('check')} Validate pickup code</button></div></form></section>
    <section class="panel panel-gap">${panelHeading('Recent orders','Commission and merchant net are saved per order')}${ordersTable(orders)}</section>`;
}
function ordersTable(orders){
  if(!orders.length)return empty('No orders yet','Paid reservations will appear here.');
  return `<div class="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>BAG</th><th>TOTAL</th><th>COMMISSION</th><th>MERCHANT NET</th><th>STATUS</th></tr></thead><tbody>
    ${orders.map((o)=>`<tr><td>#${o.id}</td><td>${esc(o.customer)}</td><td>${esc(getListing(o.listingId)?.title||'Surprise bag')}</td>
    <td>${cash(o.totalAmount)}</td><td>${cash(o.commissionAmount)}</td><td>${cash(o.merchantNet)}</td><td>${stampStatus(o.status)}</td></tr>`).join('')}</tbody></table></div>`;
}
function donationTable(donations){
  if(!donations.length)return empty('No donations yet','Donation requests will be tracked here.');
  return `<div class="table-wrap"><table><thead><tr><th>FOOD</th><th>BUSINESS</th><th>RISK</th><th>SAFETY GATE</th><th>CHARITY MATCH</th><th>STATUS</th><th>CREATED</th></tr></thead><tbody>
  ${donations.map((d)=>{const item=data.inventory.find((x)=>x.id===d.itemId);const match=d.matches.find((m)=>m.status==='accepted')||d.matches.find((m)=>m.status==='pending');
    const charity=data.charities.find((c)=>c.id===match?.charityId);
    const business=data.businesses.find((b)=>b.id===item?.businessId);
    return `<tr><td>${esc(item?.name||'Food donation')}</td><td>${esc(business?.name||'—')}</td><td>${riskChip(item?.riskScore||0)}</td><td>${d.safetyResult==='passed'?'<span class="status-chip">Passed</span>':`<span class="status-chip failed">Failed · ${esc(d.safetyReason)}</span>`}</td>
    <td>${esc(charity?.name||'Waiting for response')}</td><td>${stampStatus(d.status)}</td><td>${shortDate(d.createdAt)}</td></tr>`}).join('')}</tbody></table></div>`;
}
function managerDonations(){
  return `${pageHeading('Donations tracker','Follow each donation from Safety Gate through charity acceptance and delivery.')}
    <section class="panel">${panelHeading('Donation journeys','All donations linked to this Business')}${donationTable(data.donations.filter((d)=>data.inventory.find((i)=>i.id===d.itemId)?.businessId===businessId))}</section>`;
}
function impactPage(records){
  const sums=records.reduce((a,r)=>({meals:a.meals+(r.mealsSaved||0),loss:a.loss+(r.lossesAvoided||0),recycled:a.recycled+(r.recycledWeightKg||0),revenue:a.revenue+(r.revenue||0)}),{meals:0,loss:0,recycled:0,revenue:0});
  return `${pageHeading('Impact report','Rescue results are recorded per order, pickup task or composted waste.')}
    <div class="grid kpi-grid">${kpi('Meals saved',sums.meals,'ceil(kg × 2.5) on donations','heart')}${kpi('Losses avoided',cash(sums.loss),'Sales and donated food value','chart')}
    ${kpi('Bags sold',records.reduce((a,x)=>a+(x.bagsSold||0),0),'Two meals saved per bag','bag')}${kpi('Recycled weight',`${sums.recycled.toFixed(1)} kg`,'Organic waste composted','leaf')}</div>
    <section class="panel">${panelHeading('Impact records',`${records.length} source-linked records`)}${impactTable(records)}</section>`;
}
function impactTable(records){
  if(!records.length)return empty('No impact recorded','Completed orders and donation incidents appear here.');
  return `<div class="table-wrap"><table><thead><tr><th>DATE</th><th>BUSINESS</th><th>SOURCE</th><th>MEALS SAVED</th><th>LOSSES AVOIDED</th><th>RECYCLED KG</th><th>REVENUE</th><th>STATUS</th></tr></thead><tbody>
    ${records.slice().sort((a,b)=>new Date(b.recordedAt)-new Date(a.recordedAt)).map((r)=>`<tr><td>${shortDate(r.recordedAt)}</td><td>${esc(data.businesses.find((b)=>b.id===r.businessId)?.name||'—')}</td><td>${titleCase(r.sourceType)} #${r.sourceId}</td>
    <td>${r.mealsSaved||0}</td><td>${cash(r.lossesAvoided)}</td><td>${Number(r.recycledWeightKg||0).toFixed(1)}</td><td>${cash(r.revenue)}</td><td>${r.verified?'<span class="status-chip">Verified</span>':'<span class="status-chip pending">Awaiting review</span>'}</td></tr>`).join('')}
  </tbody></table></div>`;
}

function charityRequests(){
  const donations=data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1&&m.status==='pending'));
  return donations.length?donations.map((d)=>{
    const item=data.inventory.find((i)=>i.id===d.itemId);
    const match=d.matches.find((m)=>m.charityId===1&&m.status==='pending');
    const biz=data.businesses.find((b)=>b.id===item.businessId);
    return `<article class="task-card"><div class="task-head"><div><h3>${esc(item.name)} ${riskChip(item.riskScore)}</h3><p>${esc(biz.name)} · ${item.quantity} kg · ${esc(item.storageType)} · ${esc(biz.address)}</p></div><span class="status-chip pending">Rank ${match.rank}</span></div>
      <p class="alert-meta">Safety Gate passed · Storage ${d.storageOk?'OK':'not OK'} · Cooling ${d.coolingOk?'OK':'not OK'}</p>
      <div class="task-actions"><button class="button button-primary button-small" data-action="charity-response" data-donation="${d.id}" data-response="accept">Accept donation</button><button class="button button-outline button-small" data-action="charity-response" data-donation="${d.id}" data-response="reject">Reject &amp; escalate</button></div></article>`;
  }).join(''):empty('No incoming requests','Donation requests addressed to your charity will appear here.');
}
function charityProgress(){
  const ds=data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1&&m.status==='accepted'));
  return ds.length?ds.map((d)=>{
    const item=data.inventory.find((i)=>i.id===d.itemId);
    const task=data.tasks.find((t)=>t.id===d.taskId);
    const step=d.status==='closed'?4:d.status==='delivered'?4:d.status==='delivered-awaiting-confirmation'?3:d.status==='picked_up'?2:1;
    return `<article class="task-card"><div class="task-head"><div><h3>${esc(item.name)}</h3><p>${data.businesses.find((b)=>b.id===item.businessId)?.name} · ${item.quantity} kg · ${titleCase(d.status)}</p></div>${stampStatus(d.status)}</div>
      <div class="stepper">${['Accepted','Picked up','Delivered','Verified'].map((name,i)=>`<span class="step ${i<step?'done':i===step?'active':''}">${name}</span>`).join('')}</div>
      ${d.status==='delivered-awaiting-confirmation'?`<div class="gate-result pass">${icon('check')} Collector marked this food delivered. Confirm receipt to send it for admin verification.</div><button class="button button-primary button-small" data-action="confirm-delivery" data-id="${d.id}">Confirm delivery</button>`:''}
      ${task?.qualityResult==='unfit'?`<div class="gate-result fail">Collector inspection found this food unfit. It has been routed to composting.</div>`:''}</article>`;
  }).join(''):empty('No in-progress donations','Accepted donations and delivery steps appear here.');
}
function charityHistory(){
  const ds=data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1));
  return donationTable(ds);
}
function collectorTasks(){
  const tasks=data.tasks.filter((t)=>t.collectorId===1);
  return tasks.length?tasks.map((task)=>taskCard(task)).join(''):empty('No assigned pickups','Tasks will arrive when a charity accepts a donation.');
}
function taskCard(task){
  const donation=data.donations.find((d)=>d.id===task.donationId);
  const item=data.inventory.find((i)=>i.id===donation?.itemId);
  const business=data.businesses.find((b)=>b.id===item?.businessId);
  const completed=task.status==='delivered'?4:task.status==='picked_up'?3:task.qualityResult==='fit'?2:task.acceptedAt?1:0;
  return `<article class="task-card"><div class="task-head"><div><h3>${esc(item?.name||'Surplus food')} · Task #${task.id}</h3><p>${esc(business?.name||'Partner business')} · ${esc(business?.address||'Pickup location')}</p></div>${stampStatus(task.status)}</div>
    <div class="stepper">${['Accept','Inspect','Pickup','Deliver'].map((label,i)=>`<span class="step ${i<completed?'done':i===completed?'active':''}">${label}</span>`).join('')}</div>
    ${task.status==='assigned'&&!task.acceptedAt?`<div class="task-actions"><button class="button button-primary button-small" data-action="accept-task" data-id="${task.id}">Accept task</button><button class="button button-outline button-small" data-action="reject-task" data-id="${task.id}">Reject &amp; reassign</button></div>`:''}
    ${task.acceptedAt&&task.status==='assigned'&&!task.qualityResult?`<div class="task-actions"><button class="button button-soft button-small" data-action="inspect-fit" data-id="${task.id}">Inspect · fit</button><button class="button button-danger button-small" data-action="inspect-unfit" data-id="${task.id}">Inspect · unfit</button></div>`:''}
    ${task.qualityResult==='fit'&&task.status==='assigned'?`<form data-form="pickup" data-id="${task.id}" class="form-grid panel-gap"><div class="field"><label>Collected weight (kg)</label><input name="weightKg" type="number" min=".1" step=".1" value="${item.quantity}" required></div>
      <div class="field"><label>GPS location</label><button class="button button-outline button-small" type="button" data-action="gps" data-id="${task.id}">${icon('pin')} Use browser GPS</button></div>
      <div class="field"><label>Latitude · manual fallback</label><input name="latitude" type="number" step="any" value="${task.gps?.latitude||'30.0460'}" required></div>
      <div class="field"><label>Longitude · manual fallback</label><input name="longitude" type="number" step="any" value="${task.gps?.longitude||'31.2300'}" required></div>
      <div class="field full"><button class="button button-primary button-small" type="submit">Record pickup</button></div></form>`:''}
    ${task.status==='picked_up'?`<div class="task-actions"><span class="status-chip">Pickup · ${task.weightKg} kg · ${task.gps?.latitude||'GPS recorded'}</span><button class="button button-primary button-small" data-action="deliver-task" data-id="${task.id}">Mark delivered</button></div>`:''}
    ${task.status==='unfit'?`<div class="gate-result fail">${icon('leaf')} Unfit food routed to ${esc(data.waste.find((w)=>w.surplusId===data.surplus.find((s)=>s.itemId===donation?.itemId)?.id)?.plant||'composting')} and added to recycled weight.</div>`:''}
    ${task.status==='delivered'?`<div class="gate-result pass">${icon('check')} Delivered. Charity Partner has been notified to confirm receipt.</div>`:''}
  </article>`;
}
function collectorLocation(){
  return `${pageHeading('My location','Keep your current location up to date for nearest-collector assignment.')}
    <section class="panel">${panelHeading('Current location','A location is used only to rank nearby pickup tasks.')}
    <form data-form="collector-location" class="form-grid"><div class="field"><label>Latitude</label><input name="latitude" type="number" step="any" value="${data.collectors[0].latitude}" required></div>
    <div class="field"><label>Longitude</label><input name="longitude" type="number" step="any" value="${data.collectors[0].longitude}" required></div>
    <div class="field full"><button class="button button-outline" type="button" data-action="my-gps">${icon('pin')} Use browser geolocation</button><button class="button button-primary" type="submit">Save location</button></div></form></section>`;
}

function merchantTable(short=false){
  return `<div class="table-wrap"><table><thead><tr><th>BUSINESS</th><th>SECTOR</th><th>ADDRESS</th><th>ERP</th><th>VERIFICATION</th>${short?'':'<th>REVIEW</th>'}</tr></thead><tbody>
    ${data.businesses.map((b)=>`<tr><td><span class="item-cell">${icon('box')}${esc(b.name)}</span></td><td>${titleCase(b.sector)}</td><td>${esc(b.address)}</td><td>${b.erpConnected?'Connected':'Manual upload'}</td>
    <td>${b.verified?'<span class="status-chip">Verified</span>':'<span class="status-chip pending">Needs review</span>'}</td>${short?'':`<td>${b.verified?`<button class="button button-outline button-small" data-action="merchant-verify" data-id="${b.id}" data-value="false">Revoke</button>`:`<button class="button button-primary button-small" data-action="merchant-verify" data-id="${b.id}" data-value="true">Verify merchant</button>`}</td>`}</tr>`).join('')}
  </tbody></table></div>`;
}
function adminOverview(){
  const pending=data.donations.filter((d)=>d.status==='delivered');
  const allMeals=data.impacts.reduce((n,r)=>n+(r.mealsSaved||0),0);
  return `${pageHeading('Platform overview','Your Ne’ma network is moving food where it can do more good.')}
    <div class="grid kpi-grid">${kpi('Business partners',data.businesses.length,'Merchant accounts','users')}${kpi('Donation journeys',data.donations.length,'Across Charity Partners','heart')}
    ${kpi('Verify & close',pending.length,'Delivered incidents waiting for you','shield')}${kpi('Meals saved',allMeals,'Impact recorded so far','chart')}</div>
    <div class="grid dashboard-grid"><section class="panel">${panelHeading('Rescue impact','Meals, orders and composting across Ne’ma')}${chart()}</section>
    <section class="panel">${panelHeading('Incidents to verify','Close only after charity delivery confirmation')}${pending.length?pending.map((d)=>`<div class="alert-row"><div class="alert-name">${esc(data.inventory.find((i)=>i.id===d.itemId)?.name)}${stampStatus(d.status)}</div><div class="alert-meta">${esc(data.businesses.find((b)=>b.id===data.inventory.find((i)=>i.id===d.itemId)?.businessId)?.name)} · created ${shortDate(d.createdAt)}</div><button class="button button-primary button-small" data-action="verify-incident" data-id="${d.id}">Verify &amp; close</button></div>`).join(''):empty('No incidents pending','Delivery incidents will be shown here.')}</section></div>
    <section class="panel panel-gap">${panelHeading('Merchant verification','Only verified businesses may publish listings',`<button class="tiny-link" data-section="merchants">Review all</button>`)}${merchantTable(true)}</section>`;
}
function adminDonations(){
  const rows=data.donations.map((d)=>({...d,businessName:data.businesses.find((b)=>b.id===data.inventory.find((i)=>i.id===d.itemId)?.businessId)?.name||''}));
  return `${pageHeading('All donations','Review Safety Gate decisions, charity matching and pickup status.')}
    <section class="panel">${panelHeading('Donation register',`${rows.length} donation records`)}${donationTable(rows)}
    </section>`;
}
function adminIncidents(){
  const incidents=data.donations.filter((d)=>d.status==='delivered');
  return `${pageHeading('Verify incidents','Confirm the charity handover and close impact records.')}
    <section class="panel">${panelHeading('Waiting for verification',`${incidents.length} delivered donation(s)`)}
    ${incidents.length?incidents.map((d)=>`<article class="task-card"><div class="task-head"><div><h3>${esc(data.inventory.find((i)=>i.id===d.itemId)?.name||'Donation')}</h3><p>${esc(data.businesses.find((b)=>b.id===data.inventory.find((i)=>i.id===d.itemId)?.businessId)?.name)} · ${shortDate(d.createdAt)}</p></div>${stampStatus(d.status)}</div>
      <p class="alert-meta">Charity has confirmed delivery. Review the impact summary and close this incident.</p>
      <div class="task-actions"><button class="button button-primary button-small" data-action="verify-incident" data-id="${d.id}">${icon('shield')} Verify &amp; close</button></div></article>`).join(''):empty('Nothing to verify','Incidents confirmed by Charity Partners appear here.')}</section>`;
}

function currentContent(){
  const role=currentRole();
  if(role==='business_manager'){
    if(section==='inventory')return managerInventory();
    if(section==='alerts')return managerAlerts();
    if(section==='listings')return listingForm();
    if(section==='orders')return managerOrders();
    if(section==='donations')return `${pageHeading('Donations tracker','Follow donations addressed to Charity Partners.') }<section class="panel">${donationTable(data.donations.filter((d)=>data.inventory.find((i)=>i.id===d.itemId)?.businessId===businessId))}</section>`;
    if(section==='impact')return impactPage(businessImpact());
    return managerOverview();
  }
  if(role==='charity_rep'){
    if(section==='requests')return `${pageHeading('Incoming donation requests','Food donations offered to Cairo Community Pantry, ranked by fit and proximity.')}<section class="panel">${panelHeading('Needs your response','Accept to assign the nearest Collector; reject to escalate.')}${charityRequests()}</section>`;
    if(section==='progress')return `${pageHeading('In-progress donations','Accepted requests, pickup steps and delivery confirmation.')}<section class="panel">${charityProgress()}</section>`;
    if(section==='history')return `${pageHeading('Donation history','Requests and their complete outcomes.')}<section class="panel">${charityHistory()}</section>`;
    const pending=data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1&&m.status==='pending')).length;
    const active=data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1&&m.status==='accepted'&&d.status!=='closed')).length;
    return `${pageHeading('Welcome, Salma','Here are the food donations addressed to your Charity.') }
      <div class="grid kpi-grid">${kpi('Incoming requests',pending,'Awaiting your response','heart')}${kpi('In progress',active,'Accepted donation journeys','box')}${kpi('Donation history',data.donations.filter((d)=>d.matches.some((m)=>m.charityId===1)).length,'All requests to your Charity','chart')}${kpi('Your status','Active','Ready to receive donations','check')}</div>
      <section class="panel">${panelHeading('New requests','AI-ranked Charity Matches',`<button class="tiny-link" data-section="requests">View requests</button>`)}${charityRequests()}</section>`;
  }
  if(role==='collector'){
    if(section==='location')return collectorLocation();
    const tasks=data.tasks.filter((t)=>t.collectorId===1);
    return `${pageHeading('Your pickup tasks','Accept or reject assignments, inspect food and record each handover.')}
      <div class="grid kpi-grid">${kpi('Assigned',tasks.filter((t)=>t.status==='assigned').length,'Needs your review','pin')}${kpi('Picked up',tasks.filter((t)=>t.status==='picked_up').length,'Ready to deliver','box')}${kpi('Delivered',tasks.filter((t)=>t.status==='delivered').length,'Donation handovers','check')}${kpi('My location','Active','Collector routing enabled','location')}</div>
      <section class="panel">${panelHeading('Assigned pickups','Closest available Collector is assigned first')}${collectorTasks()}</section>`;
  }
  if(section==='merchants')return `${pageHeading('Merchant verification','Businesses must be verified before publishing a listing.')}<section class="panel">${panelHeading('Business accounts','Review sector, location and verification status')}${merchantTable()}</section>`;
  if(section==='incidents')return adminIncidents();
  if(section==='impact')return impactPage(data.impacts);
  if(section==='donations')return adminDonations();
  return adminOverview();
}

function notificationPopover(){
  const rows=data.notifications.filter((n)=>n.role===currentRole()).slice(0,8);
  return `<aside class="notification-popover"><div class="panel-head"><div><h2>Notifications</h2><p>Updates for ${esc(me().role)}</p></div><button class="tiny-link" data-action="mark-read">Mark all read</button></div>
    ${rows.map((n)=>`<div class="notification-item" data-action="read-notification" data-id="${n.id}"><strong>${esc(n.title)} ${n.read?'':'· NEW'}</strong><p>${esc(n.body)}</p><small>${esc(n.time)}</small></div>`).join('')||empty('You are all caught up','New activity will appear here.')}</aside>`;
}
function modalHTML(){
  if(modal?.type==='safety')return `<div class="modal-backdrop"><section class="modal" data-modal-content>
    <div class="modal-head"><div><h2>Safety Gate</h2><p>${esc(modal.item.name)} · pre-pickup automated food safety check</p></div><button class="modal-close" data-action="close-modal">${icon('close')}</button></div>
    <form data-form="safety-gate" data-id="${modal.surplus.id}">
      <div class="form-grid"><div class="field"><label>Food type</label><input name="foodType" value="${esc(modal.item.foodType)}" readonly></div><div class="field"><label>Storage type</label><input name="storageType" value="${esc(modal.item.storageType)}" readonly></div>
      <div class="field"><label>Storage conditions</label><select name="storageOk"><option value="true" ${modal.item.storageOk?'selected':''}>OK</option><option value="false" ${!modal.item.storageOk?'selected':''}>Not OK</option></select></div>
      <div class="field"><label>Cooling conditions</label><select name="coolingOk"><option value="true" ${modal.item.coolingOk?'selected':''}>OK</option><option value="false" ${!modal.item.coolingOk?'selected':''}>Not OK</option></select></div>
      <div class="field full"><label>Hours out of refrigeration</label><input name="hoursOut" type="number" min="0" step=".5" value="${Number(modal.item.hoursOut||0)}"></div></div>
      <p class="alert-meta">Safety rules: no raw_seafood or alcohol; item must not be expired; chilled food ≤ 2 hours out; frozen food ≤ 1 hour out.</p>
      <button class="button button-primary" type="submit">Run Safety Gate</button></form></section></div>`;
  if(modal?.type==='result')return `<div class="modal-backdrop"><section class="modal" data-modal-content>
    <div class="modal-head"><div><h2>${modal.passed?'Safety Gate passed':'Safety Gate failed'}</h2><p>${esc(modal.item.name)}</p></div><button class="modal-close" data-action="close-modal">${icon('close')}</button></div>
    <div class="gate-result ${modal.passed?'pass':'fail'}">${icon(modal.passed?'check':'close')} ${modal.passed?'The donation may be matched with eligible charities.':escapeReasons(modal.reason)}</div>
    <p class="alert-meta">${modal.passed?'Charity ranking considers distance (60%) and daily capacity (40%).':'This item has been routed to composting and a waste impact record has been created.'}</p>
    <button class="button button-primary" data-action="close-modal">${modal.passed?'Continue':'Done'}</button></section></div>`;
  if(modal?.type==='action')return `<div class="modal-backdrop"><section class="modal" data-modal-content>
    <div class="modal-head"><div><h2>${esc(modal.item.name)}</h2><p>Risk Score ${modal.surplus.riskScore} · choose a surplus response</p></div><button class="modal-close" data-action="close-modal">${icon('close')}</button></div>
    <p class="alert-meta">Scores 71–90 are a manager decision. A score above 90 follows the automatic Safety Gate path.</p>
    <div class="task-actions"><button class="button button-primary" data-action="action-choice" data-choice="donate">Donate</button>
    <button class="button button-soft" data-action="action-choice" data-choice="discount">50% discount</button>
    <button class="button button-outline" data-action="action-choice" data-choice="compost">Compost</button></div>
    </section></div>`;
  if(modal?.type==='inspection')return `<div class="modal-backdrop"><section class="modal" data-modal-content>
    <div class="modal-head"><div><h2>Physical food inspection</h2><p>${esc(modal.item.name)} · task #${modal.task.id}</p></div><button class="modal-close" data-action="close-modal">${icon('close')}</button></div>
    <form data-form="inspection" data-id="${modal.task.id}"><div class="field"><label>Inspection notes</label><textarea name="notes" placeholder="Food condition, packaging, temperature..."></textarea></div>
    <div class="task-actions"><button class="button button-primary" name="result" value="fit" type="submit">Mark fit</button><button class="button button-danger" name="result" value="unfit" type="submit">Unfit · compost</button></div></form></section></div>`;
  return '';
}
function escapeReasons(reason){return esc(reason||'Item did not meet food safety requirements.')}

function render(){
  const content=currentContent();
  renderShell(content);
}

function createDonation(surplus,item,managerAction=true,options={}){
  const reasons=[];
  if(['raw_seafood','alcohol'].includes(String(item.foodType).toLowerCase()))reasons.push(`${item.foodType} cannot be donated`);
  const expiry=new Date(`${item.expiryDate}T00:00:00`);const today=new Date();today.setHours(0,0,0,0);
  if(expiry<today)reasons.push('Item is expired');
  if(!options.storageOk)reasons.push('Storage conditions are not OK');
  if(!options.coolingOk)reasons.push('Cooling conditions are not OK');
  const limit=item.storageType==='frozen'?1:item.storageType==='chilled'?2:Infinity;
  if(Number(options.hoursOut)>limit)reasons.push(`Hours out of refrigeration exceed ${limit}`);
  const passed=reasons.length===0;
  const donation={id:data.nextIds.donation++,itemId:item.id,requestedBy:managerAction?me().name:'System',safetyResult:passed?'passed':'failed',
    storageOk:Boolean(options.storageOk),coolingOk:Boolean(options.coolingOk),safetyReason:reasons.join('; '),status:passed?'matching':'rejected',
    createdAt:new Date().toISOString(),matches:[],taskId:null};
  data.donations.unshift(donation);
  if(!passed){
    surplus.status='composted';surplus.action='compost';
    const waste={id:data.nextIds.waste++,surplusId:item.id,plant:'Nile Valley Organics',reason:'safety_failed',weightKg:item.quantity,recordedAt:new Date().toISOString()};
    data.waste.unshift(waste);addImpact(item.businessId,'waste',waste.id,0,0,item.quantity);
    notify('business_manager','Safety Gate failed',`${item.name}: ${reasons.join('; ')}`);
    return {passed:false,reason:reasons.join('; ')};
  }
  surplus.status='donated';surplus.action='donate';
  const business=data.businesses.find((b)=>b.id===item.businessId);
  const ranked=rankCharities(item,business);
  if(!ranked.length){
    donation.status='rejected';surplus.status='detected';surplus.action=null;
    notify('business_manager','No eligible Charity Partner','All eligible charities were filtered out. Choose 50% discount or Compost.');
    return {passed:true,reason:'No active charity has the required cold capability and capacity.'};
  }
  donation.matches=ranked.map((charity,index)=>({charityId:charity.id,status:'pending',rank:index+1}));
  notify('charity_rep','Donation request',`${item.name} · ${item.quantity} kg from ${business.name}`);
  if(item.riskScore>90)notify('collector','Critical donation nearby',`${item.name} passed its automated Safety Gate and is awaiting Charity acceptance.`);
  return {passed:true,reason:''};
}
function rankCharities(item,business){
  const eligible=data.charities.filter((c)=>c.active&&c.dailyCapacityKg>=item.quantity)
    .filter((c)=>!['chilled','frozen'].includes(item.storageType)||c.acceptsChilled)
    .map((c)=>({...c,distance:Math.hypot((c.latitude||30.04)-(business.latitude||30.04),(c.longitude||31.23)-(business.longitude||31.23))}));
  // The mock data uses the same weighted distance / capacity approach as the matching engine.
  const farthest=Math.max(1,...eligible.map((c)=>c.distance));
  const capacity=Math.max(1,...eligible.map((c)=>c.dailyCapacityKg));
  return eligible.map((c)=>({...c,score:(1-c.distance/farthest)*.6+c.dailyCapacityKg/capacity*.4}))
    .sort((a,b)=>b.score-a.score);
}
function addImpact(businessId,sourceType,sourceId,mealsSaved,lossesAvoided,recycledWeightKg,orderInfo={}){
  data.impacts.unshift({id:data.nextIds.impact++,businessId,sourceType,sourceId,mealsSaved,lossesAvoided,
    bagsSold:orderInfo.bagsSold||0,revenue:orderInfo.revenue||0,recycledWeightKg,verified:false,recordedAt:new Date().toISOString()});
}
function createWaste(surplus,item,reason,taskId=null,weight=null){
  surplus.status='composted';surplus.action='compost';
  const waste={id:data.nextIds.waste++,surplusId:surplus.id,plant:'Nile Valley Organics',reason,
    pickupTaskId:taskId,weightKg:Number(weight||item.quantity),recordedAt:new Date().toISOString()};
  data.waste.unshift(waste);
  addImpact(item.businessId,'waste',waste.id,0,0,waste.weightKg);
  return waste;
}
function assignCollector(donation){
  const item=data.inventory.find((i)=>i.id===donation.itemId);
  const business=data.businesses.find((b)=>b.id===item.businessId);
  const current=data.tasks.filter((t)=>t.status==='assigned').map((t)=>t.collectorId);
  const available=data.collectors.filter((c)=>c.active&&!current.includes(c.id)).sort((a,b)=>{
    const dist=(x)=>Math.hypot((x.latitude||30.04)-(business.latitude||30.04),(x.longitude||31.23)-(business.longitude||31.23));
    return dist(a)-dist(b);
  });
  if(!available.length){notify('business_manager','No Collector available','Pickup assignment will retry when a Collector is available.');return null}
  const task={id:data.nextIds.task++,donationId:donation.id,collectorId:available[0].id,businessId:business.id,status:'assigned',
    qualityResult:null,notes:'',weightKg:null,gps:null,acceptedAt:null,pickedUpAt:null,deliveredAt:null};
  donation.taskId=task.id;data.tasks.unshift(task);
  notify('collector','Pickup task assigned',`${item.name} at ${business.name} is ready for collection.`);
  return task;
}

function managerAction(id,choice){
  const surplus=data.surplus.find((x)=>x.id===Number(id));
  const item=data.inventory.find((x)=>x.id===surplus?.itemId);
  if(!surplus||!item)throw new Error('Surplus item was not found.');
  if(surplus.riskScore>90)throw new Error('Critical surplus follows the automatic Safety Gate. No manual action is available.');
  if(choice==='donate'){modal={type:'safety',surplus,item};render();return}
  if(choice==='compost'){
    createWaste(surplus,item,'manager_choice');surplus.action='compost';
    toast('Waste record created. Recycled weight was added to the impact report.');
  }else if(choice==='discount'){
    surplus.action='discount';surplus.status='action_selected';section='listings';
    toast('50% discount selected. Publish a surprise bag when ready.');
  }
  persist();render();
}
function doMatchResponse(donationId,response){
  const donation=data.donations.find((d)=>d.id===Number(donationId));
  const match=donation?.matches.find((m)=>m.charityId===1&&m.status==='pending');
  if(!donation||!match)throw new Error('This request is no longer waiting for a response.');
  if(response==='accept'){
    match.status='accepted';donation.status='accepted';
    const task=assignCollector(donation);
    toast(task?'Donation accepted. A Collector has been assigned.':'Donation accepted. Waiting for an available Collector.');
  }else{
    match.status='rejected';
    const next=donation.matches.filter((m)=>m.status==='pending').sort((a,b)=>a.rank-b.rank)[0];
    if(next){
      notify('business_manager','Donation request escalated',`${data.inventory.find((i)=>i.id===donation.itemId)?.name} moved to the next Charity Partner.`);
      notify('charity_rep','Donation request escalated',`A new request is waiting at rank ${next.rank}.`);
      toast(`Request rejected. Escalated to ${data.charities.find((c)=>c.id===next.charityId)?.name}.`);
    }else{
      donation.status='rejected';
      const surplus=data.surplus.find((s)=>s.itemId===donation.itemId);
      if(surplus){surplus.status='detected';surplus.action=null}
      notify('business_manager','All charities declined','Choose a 50% discount or Compost for the surplus item.');
      toast('All charities rejected. The item returned to detected for a new manager choice.');
    }
  }
  persist();render();
}
function merchantAction(id,verified){
  const merchant=data.businesses.find((b)=>b.id===Number(id));
  if(!merchant)throw new Error('Business not found.');
  merchant.verified=verified;
  notify('business_manager',verified?'Merchant verified':'Verification updated',`${merchant.name} verification status is now ${verified?'verified':'unverified'}.`);
  persist();render();toast(verified?'Merchant verified. Listings are enabled.':'Merchant verification revoked.');
}
function verifyDonation(id){
  const donation=data.donations.find((d)=>d.id===Number(id));
  if(!donation||donation.status!=='delivered')throw new Error('Only delivered donations can be verified and closed.');
  donation.status='closed';donation.verifiedBy='Maya Hassan';donation.closedAt=new Date().toISOString();
  const surplus=data.surplus.find((s)=>s.itemId===donation.itemId);
  if(surplus)surplus.status='closed';
  const task=data.tasks.find((t)=>t.id===donation.taskId);
  const item=data.inventory.find((i)=>i.id===donation.itemId);
  const impact=data.impacts.find((r)=>r.sourceType==='pickup_task'&&r.sourceId===task?.id);
  if(impact){impact.verified=true;impact.closedAt=donation.closedAt}
  else addImpact(item.businessId,'pickup_task',task?.id||0,Math.ceil(Number(task?.weightKg||item.quantity)*2.5),
    item.unitPrice*item.quantity,0);
  notify('business_manager','Donation incident closed',`${item.name} has been verified by the System Admin.`);
  persist();toast('Incident verified and impact report closed.');render();
}

function modalClose(){modal=null;render()}
function readForm(form){return Object.fromEntries(new FormData(form).entries())}
function parseCsv(text){
  const lines=text.trim().split(/\r?\n/);
  if(lines.length<2)throw new Error('No inventory rows found in this file.');
  const headers=lines.shift().split(',').map((x)=>x.trim());
  return lines.filter(Boolean).map((line)=>Object.fromEntries(line.split(',').map((value,index)=>[headers[index],value.trim()])));
}
function uploadRows(rows){
  const business=getBusiness();
  rows.forEach((row)=>{
    if(!row.name||!row.expiry_date||!row.quantity||!['ambient','chilled','frozen'].includes(row.storage_type))throw new Error('Each row needs name, quantity, expiry_date and storage_type (ambient, chilled or frozen).');
    const item={id:data.nextIds.item++,businessId:business.id,name:row.name,foodType:row.food_type||'prepared_food',storageType:row.storage_type,
      quantity:Number(row.quantity),unit:row.unit||'item',unitPrice:Number(row.unit_price||0),expiryDate:row.expiry_date,
      avgDailySales:Number(row.avg_daily_sales||1),riskScore:0,source:'pos_upload',storageOk:true,coolingOk:true,hoursOut:0};
    item.riskScore=riskScoreFor(item);data.inventory.unshift(item);
    if(item.riskScore>70){
      const surplus={id:data.nextIds.surplus++,itemId:item.id,riskScore:item.riskScore,quantity:item.quantity,status:'detected',action:null,detectedAt:new Date().toISOString()};
      data.surplus.unshift(surplus);
      if(item.riskScore>90){
        createDonation(surplus,item,false,{storageOk:item.storageOk,coolingOk:item.coolingOk,hoursOut:item.hoursOut});
        notify('business_manager','Critical surplus detected',`${item.name} followed the automatic Safety Gate path.`);
      }else notify('business_manager','Expiry alert',`${item.name} received a Risk Score of ${item.riskScore}.`);
    }
  });
  persist();
}
function requestGeolocation(form){
  if(!navigator.geolocation){toast('Browser geolocation is unavailable. Enter coordinates manually.',true);return}
  navigator.geolocation.getCurrentPosition((position)=>{
    form.elements.latitude.value=position.coords.latitude;form.elements.longitude.value=position.coords.longitude;
    toast('Location captured. Save to update your collector profile.');
  },()=>toast('Location permission was not granted. Enter coordinates manually.',true),{enableHighAccuracy:true,timeout:10000});
}

root.addEventListener('change',(event)=>{
  if(event.target.id==='role-select'){
    data.activeRole=event.target.value;section='overview';notificationOpen=false;persist();render();return;
  }
  if(event.target.matches('[data-action="business-select"]')){
    businessId=Number(event.target.value);data.selectedBusinessId=businessId;section='overview';persist();render();return;
  }
  if(event.target.matches('[data-action="erp-toggle"]')){erpOutage=event.target.checked;return}
});
root.addEventListener('input',(event)=>{
  if(event.target.matches('[data-filter-risk]')){filterRisk=event.target.value;render()}
});
root.addEventListener('click',async(event)=>{
  const sectionButton=event.target.closest('[data-section]');
  if(sectionButton){section=sectionButton.dataset.section;notificationOpen=false;render();return}
  if(event.target.classList.contains('modal-backdrop')){modalClose();return}
  const action=event.target.closest('[data-action]');
  if(!action)return;
  const id=Number(action.dataset.id);
  try{
    switch(action.dataset.action){
      case 'reset':
        data=cloneInitialData();businessId=1;section='overview';modal=null;notificationOpen=false;persist();render();toast('Demo data restored to its starting state.');return;
      case 'notifications':notificationOpen=!notificationOpen;render();return;
      case 'mark-read':data.notifications.filter((n)=>n.role===currentRole()).forEach((n)=>n.read=true);persist();render();toast('Notifications marked as read.');return;
      case 'read-notification':{const notice=data.notifications.find((n)=>n.id===id);if(notice)notice.read=true;persist();render();return}
      case 'business-select':return;
      case 'erp-sync':
        if(!getBusiness().erpConnected){toast('This business has no ERP connection. Use the manual upload fallback.',true);return}
        if(erpOutage){data.lastErpError=true;notify('business_manager','ERP sync failed','ERP connection failed. Use manual upload or retry the scheduled sync.');persist();render();toast('ERP outage simulated. Error logged; use manual upload.',true);return}
        data.lastErpError=false;data.inventory.filter((i)=>i.businessId===businessId&&i.source==='erp').forEach((item)=>{item.riskScore=riskScoreFor(item);item.syncedAt=new Date().toISOString()});
        persist();render();toast('ERP sync complete. Inventory Risk Scores refreshed.');return;
      case 'upload':
        document.querySelector('#csv-input')?.click();return;
      case 'csv-template':{
        const csv='name,food_type,storage_type,quantity,unit,unit_price,expiry_date,avg_daily_sales\\nFresh bread,baked_goods,ambient,12,bag,4.50,2026-12-25,4\\n';
        const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));link.download='nema-inventory-template.csv';link.click();URL.revokeObjectURL(link.href);return;
      }
      case 'surplus-action':managerAction(id,action.dataset.choice);return;
      case 'open-action':{
        const surplus=data.surplus.find((s)=>s.id===id);const item=data.inventory.find((i)=>i.id===surplus?.itemId);
        if(surplus?.riskScore>90){toast('Critical item follows its automatic Safety Gate path.');return}
        modal={type:'action',surplus,item};render();return;
      }
      case 'action-choice':managerAction(modal.surplus.id,action.dataset.choice);return;
      case 'close-modal':modalClose();return;
      case 'charity-response':doMatchResponse(Number(action.dataset.donation),action.dataset.response);return;
      case 'confirm-delivery':{
        const donation=data.donations.find((d)=>d.id===id);
        if(!donation||donation.status!=='delivered-awaiting-confirmation')throw new Error('This donation is not ready for delivery confirmation.');
        donation.status='delivered';notify('system_admin','Delivery needs verification',`${data.inventory.find((i)=>i.id===donation.itemId)?.name} is waiting for incident closure.`);
        persist();render();toast('Delivery confirmed. System Admin has been notified.');return;
      }
      case 'accept-task':{
        const task=data.tasks.find((t)=>t.id===id);if(!task||task.status!=='assigned')throw new Error('Pickup task is no longer assigned.');
        task.acceptedAt=new Date().toISOString();persist();render();toast('Task accepted. Inspect food quality before pickup.');return;
      }
      case 'reject-task':rejectTask(id);return;
      case 'inspect-fit':
      case 'inspect-unfit':{
        const task=data.tasks.find((t)=>t.id===id);const donation=data.donations.find((d)=>d.id===task?.donationId);
        const item=data.inventory.find((i)=>i.id===donation?.itemId);
        activeTaskId=id;modal={type:'inspection',task,item};render();return;
      }
      case 'gps':{
        const form=document.querySelector(`form[data-form="pickup"][data-id="${id}"]`);
        if(form)requestGeolocation(form);return;
      }
      case 'my-gps':{
        const form=document.querySelector('form[data-form="collector-location"]');if(form)requestGeolocation(form);return;
      }
      case 'deliver-task':{
        const task=data.tasks.find((t)=>t.id===id);if(!task||task.status!=='picked_up')throw new Error('Record pickup before delivery.');
        task.status='delivered';task.deliveredAt=new Date().toISOString();
        const donation=data.donations.find((d)=>d.id===task.donationId);donation.status='delivered-awaiting-confirmation';
        const item=data.inventory.find((i)=>i.id===donation.itemId);
        addImpact(item.businessId,'pickup_task',task.id,Math.ceil(task.weightKg*2.5),item.unitPrice*item.quantity,0);
        notify('charity_rep','Delivery alert',`${item.name} is delivered and waiting for your confirmation.`);
        persist();render();toast('Delivery recorded. Charity Partner has been notified.');return;
      }
      case 'verify-incident':verifyDonation(id);return;
      case 'merchant-verify':merchantAction(id,action.dataset.value==='true');return;
      default:return;
    }
  }catch(error){toast(error.message,true)}
});

function rejectTask(id){
  const task=data.tasks.find((t)=>t.id===id);if(!task||task.status!=='assigned')throw new Error('Only assigned tasks can be rejected.');
  task.status='rejected';
  const prior=data.tasks.filter((t)=>t.donationId===task.donationId&&t.status==='rejected').map((t)=>t.collectorId);
  const collector=data.collectors.find((c)=>c.id===2&&!prior.includes(c.id));
  if(collector){
    const replacement={...task,id:data.nextIds.task++,collectorId:collector.id,status:'assigned',acceptedAt:null,qualityResult:null,notes:'',weightKg:null,gps:null,pickedUpAt:null,deliveredAt:null};
    data.tasks.unshift(replacement);
    const donation=data.donations.find((d)=>d.id===task.donationId);donation.taskId=replacement.id;
    notify('collector','Pickup task reassigned','A nearby donation pickup is ready for review.');
    toast('Task rejected and assigned to the next nearest Collector.');
  }else{
    notify('business_manager','No Collector available','Pickup assignment will retry when a Collector is available.');
    toast('No other Collector is available. Assignment will retry.',true);
  }
  persist();render();
}

root.addEventListener('submit',async(event)=>{
  const form=event.target.closest('form[data-form]');if(!form)return;event.preventDefault();
  const values=readForm(form);
  try{
    switch(form.dataset.form){
      case 'safety-gate':{
        const surplus=data.surplus.find((s)=>s.id===Number(form.dataset.id));
        const item=data.inventory.find((i)=>i.id===surplus?.itemId);
        const result=createDonation(surplus,item,true,{storageOk:values.storageOk==='true',coolingOk:values.coolingOk==='true',hoursOut:Number(values.hoursOut)});
        modal={type:'result',passed:result.passed,reason:result.reason,item};persist();render();return;
      }
      case 'listing':{
        const business=getBusiness();if(!business.verified)throw new Error('This Business must be verified by System Admin before publishing.');
        const surplus=data.surplus.find((s)=>s.id===Number(values.surplusId));
        const item=data.inventory.find((i)=>i.id===surplus?.itemId);
        const original=Number(values.originalPrice);const discounted=values.discountedPrice?Number(values.discountedPrice):Number((original*.5).toFixed(2));
        if(discounted>original)throw new Error('Discounted price cannot be higher than original price.');
        const quantity=Number(values.quantity);if(quantity<=0)throw new Error('Quantity must be greater than zero.');
        surplus.status='listed';surplus.action='discount';surplus.decidedAt=new Date().toISOString();
        data.listings.unshift({id:data.nextIds.listing++,surplusId:surplus.id,businessId:business.id,title:values.title,kind:values.kind,
          category:values.category||business.sector,originalPrice:original,discountedPrice:discounted,quantityAvailable:quantity,
          pickupStart:new Date().toISOString(),pickupEnd:values.pickupEnd||new Date(Date.now()+4*3600000).toISOString(),
          status:'active',distanceKm:1.4,description:values.description||'A surprise bag of good food from your local partner.'});
        persist();render();toast('Surprise bag published and ready for customers.');return;
      }
      case 'pickup-code':{
        const order=data.orders.find((o)=>o.id===Number(values.orderId));
        if(!order||order.status!=='reserved'||!order.paid)throw new Error('Only paid orders with status Reserved can be handed over.');
        if(values.code.trim().toUpperCase()!==order.pickupCode){toast('Invalid pickup code. Order remains reserved.',true);return}
        order.status='completed';order.completedAt=new Date().toISOString();
        const listing=data.listings.find((l)=>l.id===order.listingId);const business=data.businesses.find((b)=>b.id===listing?.businessId);
        const existing=data.impacts.find((r)=>r.sourceType==='order'&&r.sourceId===order.id);
        if(existing)existing.verified=true;
        else addImpact(business.id,'order',order.id,order.quantity*2,order.totalAmount,0,{bagsSold:order.quantity,revenue:order.totalAmount});
        notify('customer','Pickup confirmed · thank you',`You saved ${order.quantity*2} meals and avoided ${cash(order.totalAmount)} in food loss.`);
        persist();render();toast('Code valid. Handover complete; customer impact notification sent.');return;
      }
      case 'inspection':{
        const submitter=event.submitter;const result=submitter?.value||'fit';
        const taskId=Number(activeTaskId||form.dataset.id);const task=data.tasks.find((t)=>t.id===taskId);
        if(!task)throw new Error('Pickup task not found.');
        const donation=data.donations.find((d)=>d.id===task.donationId);
        const surplus=data.surplus.find((s)=>s.itemId===donation.itemId);
        const item=data.inventory.find((i)=>i.id===donation.itemId);
        task.notes=values.notes||'Inspection completed.';
        if(result==='unfit'){
          task.qualityResult='unfit';task.status='unfit';donation.status='rejected';
          createWaste(surplus,item,'unfit_on_pickup',task.id,item.quantity);
          notify('business_manager','Food unfit on pickup',`${item.name} has been sent to composting.`);
          toast('Unfit food routed to composting; recycled weight recorded.');
        }else{task.qualityResult='fit';toast('Food marked fit. Record pickup weight and GPS.')}
        modal=null;persist();render();return;
      }
      case 'pickup':{
        const task=data.tasks.find((t)=>t.id===Number(form.dataset.id));
        if(!task||task.qualityResult!=='fit')throw new Error('A fit inspection is required before pickup.');
        task.status='picked_up';task.weightKg=Number(values.weightKg);task.gps={latitude:Number(values.latitude),longitude:Number(values.longitude)};task.pickedUpAt=new Date().toISOString();
        const donation=data.donations.find((d)=>d.id===task.donationId);donation.status='picked_up';
        persist();render();toast('Pickup weight and GPS recorded.');return;
      }
      case 'manual-upload':{
        const file=values.inventoryFile;if(!file)throw new Error('Choose a CSV or JSON upload.');
        const text=await file.text();const rows=file.name.toLowerCase().endsWith('.json')?JSON.parse(text):parseCsv(text);
        if(!Array.isArray(rows))throw new Error('JSON upload must contain an array of inventory items.');
        uploadRows(rows);render();toast(`${rows.length} inventory item(s) uploaded and scored.`);return;
      }
      case 'collector-location':{
        data.collectors[0].latitude=Number(values.latitude);data.collectors[0].longitude=Number(values.longitude);
        persist();render();toast('Collector location updated.');return;
      }
    }
  }catch(error){toast(error.message,true)}
});

load();
render();
setInterval(()=>{
  const role=currentRole();const unread=data.notifications.filter((n)=>n.role===role&&!n.read).length;
  const count=root.querySelector('.bell-count');
  if(unread&&!count){const bell=root.querySelector('.bell-button');bell?.insertAdjacentHTML('beforeend',`<span class="bell-count">${unread>9?'9+':unread}</span>`)}
  else if(unread&&count)count.textContent=unread>9?'9+':unread;
  else count?.remove();
},5000);
