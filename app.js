const ADMIN_EMAIL = 'emanreda62@lenocosmetics.com';
const SUPABASE_URL = 'https://bbciqdngruyjypkmujaf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_mYNi7P9fCPtpDbd7hPec0w_t_T83bmH';
const supabaseClient = window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
let currentUser = null;
let remoteReady = false;
let remoteLoadInFlight = false;

const DEFAULT_PRODUCTS = [
  {id:'p1',name:'سيروم النياسيناميد والزنك',branch:'skin',price:190,image:'niacinamide.jpeg',tag:'الأكثر طلبًا',description:'سيروم خفيف يدعم توازن البشرة ويمنحها مظهرًا أكثر صفاءً.'},
  {id:'p2',name:'غسول الوجه اليومي',branch:'skin',price:165,image:'polished-cleanser.png',tag:'تنظيف لطيف',description:'غسول رغوي لطيف مناسب للبشرة الدهنية والمختلطة ضمن روتينكِ اليومي.'},
  {id:'p3',name:'Face Emulgel',branch:'skin',price:180,image:'polished-face-emulgel.png',tag:'للبشرة الدهنية',description:'مرطب خفيف للبشرة الدهنية والمختلطة والمعرضة للحبوب.'},
  {id:'p4',name:'كريم ترطيب البشرة الجافة',branch:'skin',price:145,image:'polished-moisturizer.png',tag:'ترطيب عميق',description:'كريم غني بالجلسرين والبانثينول وزبدة الشيا للعناية اليومية.'},
  {id:'p5',name:'ماسك طين البنتونيت',branch:'skin',price:130,image:'bentonite-mask.jpeg',tag:'عناية أسبوعية',description:'ماسك يساعد على تنظيف المسام وتحسين مظهر الدهون الزائدة.'},
  {id:'p6',name:'واقي شمس LenO',branch:'skin',price:240,image:'polished-sunscreen.png',tag:'UVA / UVB',description:'حماية يومية بملمس مريح وطبقة نهائية خفيفة غير لامعة.'},
  {id:'p7',name:'كريم تحت العين',branch:'skin',price:175,image:'polished-dark-circles.png',tag:'عناية مركزة',description:'كريم لطيف لمنطقة حول العين ضمن روتين المساء.'},
  {id:'p8',name:'رويال سيروم',branch:'skin',price:210,image:'royal-serum.jpeg',tag:'Glow ritual',description:'سيروم مرطب يمنح البشرة ملمسًا أنعم وإشراقة صحية.'},
  {id:'p9',name:'كريم الشعر المغذّي',branch:'hair',price:150,image:'polished-hair-cream.png',tag:'للشعر الجاف',description:'كريم غني يساعد على تليين الشعر وتقليل الهيشان ومنحه مظهرًا مرتبًا.'},
  {id:'p10',name:'زيت تصفيف طبيعي',branch:'hair',price:170,image:'polished-styling-oil.png',tag:'لمعة ناعمة',description:'مزيج زيوت خفيف للتصفيف والترطيب اليومي ولمسة لامعة.'},
  {id:'p11',name:'Hair Stick Wax',branch:'hair',price:115,image:'polished-hair-wax.png',tag:'ثبات ناعم',description:'واكس سهل الاستخدام لتصفيف الخصل الصغيرة واللمسات النهائية.'},
  {id:'p12',name:'شامبو مضاد للتساقط',branch:'hair',price:160,image:'polished-shampoo.png',tag:'للاستخدام اليومي',description:'تنظيف لطيف لفروة الرأس مناسب للاستخدام اليومي.'},
  {id:'p13',name:'بلسم Total Repair',branch:'hair',price:160,image:'polished-conditioner.png',tag:'إصلاح وترطيب',description:'بلسم يساعد على نعومة الأطراف وسهولة التصفيف.'},
  {id:'p14',name:'بونيه حرير LenO',branch:'accessories',price:105,image:'accessory-bonnet-polished.png',tag:'Soft satin',description:'بونيه ساتان ناعم يساعد على حماية الشعر أثناء النوم.'},
  {id:'p15',name:'سكرنشيز ساتان',branch:'accessories',price:65,image:'accessory-scrunchies-polished.png',tag:'ألوان لطيفة',description:'ربطات شعر ساتان لطيفة بألوان مرحة للاستخدام اليومي.'},
  {id:'p16',name:'فرشاة رفع الخصل',branch:'accessories',price:55,image:'accessory-brush-polished.png',tag:'تفاصيل مرتبة',description:'فرشاة صغيرة للتصفيف الدقيق ولمسات اللوك النهائية.'},
  {id:'p17',name:'منشفة شعر مايكروفايبر',branch:'accessories',price:115,image:'accessory-towels-polished.png',tag:'سريعة الامتصاص',description:'منشفة خفيفة ولطيفة لتجفيف الشعر دون فرك زائد.'}
];

const DEFAULT_BRANCHES = [
  {id:'skin',name:'العناية بالبشرة',desc:'تنظيف وترطيب وروتين يومي أكثر توازنًا.',image:'collection-skin.png',color:'#cc7494'},
  {id:'hair',name:'العناية بالشعر',desc:'ترطيب، إصلاح، وتصفيف بلمسة أنيقة.',image:'collection-hair.png',color:'#b9825c'},
  {id:'body',name:'العناية بالجسم',desc:'نعومة يومية ولمسات عناية هادئة.',image:'collection-body.png',color:'#b98c9a'},
  {id:'accessories',name:'إكسسوارات الشعر',desc:'تفاصيل ساتان لطيفة تكمّل روتينكِ.',image:'collection-accessories.png',color:'#9e83ac'}
];

const DEFAULT_SETTINGS = {
  whatsapp:'', storeName:'LenO Cosmetics', currency:'ج.م',
  facebook:'https://www.facebook.com/share/1W1hjHGcY6/',
  instagram:'https://www.instagram.com/leno_cosmetics?igsh=N3lzeXNvNHdkenB6'
};

let products = read('lenoV2Products', DEFAULT_PRODUCTS);
let branches = read('lenoV2Branches', DEFAULT_BRANCHES);
let cart = read('lenoV2Cart', []);
let settings = read('lenoV2Settings', DEFAULT_SETTINGS);
let reviews = read('lenoV2Reviews', []);
let orders = read('lenoV2Orders', []);
let favourites = read('lenoV2Favourites', []);
let activeBranch = 'all';
let query = '';
let modalProductId = null;
let modalQty = 1;
let adminTab = 'dashboard';
let productEditId = null;
let branchEditId = null;
let routineStep = 'start';
let selectedRoutineBranch = null;
const localSnapshot = {
  products: JSON.parse(JSON.stringify(products)),
  branches: JSON.parse(JSON.stringify(branches)),
  settings: JSON.parse(JSON.stringify(settings)),
  orders: JSON.parse(JSON.stringify(orders)),
  reviews: JSON.parse(JSON.stringify(reviews))
};

function flatImagePath(value){
  if(typeof value !== 'string') return value;
  if(value.startsWith('assets/polished/')) return `polished-${value.slice('assets/polished/'.length)}`;
  if(value.startsWith('assets/')) return value.slice('assets/'.length);
  return value;
}
function clone(v){ return JSON.parse(JSON.stringify(v)); }
function read(key, fallback){ try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : clone(fallback); } catch { return clone(fallback); } }
function save(){
  localStorage.setItem('lenoV2Products', JSON.stringify(products));
  localStorage.setItem('lenoV2Branches', JSON.stringify(branches));
  localStorage.setItem('lenoV2Cart', JSON.stringify(cart));
  localStorage.setItem('lenoV2Settings', JSON.stringify(settings));
  localStorage.setItem('lenoV2Reviews', JSON.stringify(reviews));
  localStorage.setItem('lenoV2Orders', JSON.stringify(orders));
  localStorage.setItem('lenoV2Favourites', JSON.stringify(favourites));
}

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = n => `${Number(n || 0).toLocaleString('ar-EG')} ${settings.currency || 'ج.م'}`;
const esc = (v='') => String(v).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const formattedDate = d => new Intl.DateTimeFormat('ar-EG',{year:'numeric',month:'short',day:'numeric'}).format(new Date(d));

function productById(id){ return products.find(p => p.id === id); }
function branchById(id){ return branches.find(b => b.id === id); }
function productBranchName(id){ return branchById(id)?.name || 'قسم LenO'; }
function approvedReviewsFor(productId){ return reviews.filter(r => r.productId === productId && r.status === 'approved'); }
function isAdmin(){ return Boolean(currentUser && currentUser.email === ADMIN_EMAIL); }

function migrateData(){
  const branchDefaults = Object.fromEntries(DEFAULT_BRANCHES.map(b => [b.id, b]));
  const productDefaults = Object.fromEntries(DEFAULT_PRODUCTS.map(p => [p.id, p]));
  branches = [
    ...DEFAULT_BRANCHES.map(def => ({ ...(branches.find(b => b.id === def.id) || {}), ...def })),
    ...branches.filter(b => !branchDefaults[b.id])
  ];
  products = products.map(p => {
    const merged = productDefaults[p.id] ? { ...p, image: productDefaults[p.id].image, branch: productDefaults[p.id].branch, tag: productDefaults[p.id].tag, description: productDefaults[p.id].description, name: productDefaults[p.id].name, price: productDefaults[p.id].price } : p;
    return { ...merged, image: flatImagePath(merged.image) };
  });
  branches = branches.map(b => ({ ...b, image: flatImagePath(b.image) }));
  if(!settings.facebook) settings.facebook = DEFAULT_SETTINGS.facebook;
  if(!settings.instagram) settings.instagram = DEFAULT_SETTINGS.instagram;
}


function dbToProduct(row){ return {id:row.id,name:row.name,branch:row.branch,price:Number(row.price || 0),image:flatImagePath(row.image),tag:row.tag,description:row.description}; }
function productToDb(product){ return {id:product.id,name:product.name,branch:product.branch,price:Number(product.price || 0),image:product.image,tag:product.tag || 'LenO',description:product.description || ''}; }
function dbToBranch(row){ return {id:row.id,name:row.name,desc:row.description || '',image:flatImagePath(row.image),color:row.color || '#c65d88'}; }
function branchToDb(branch){ return {id:branch.id,name:branch.name,description:branch.desc || '',image:branch.image || '',color:branch.color || '#c65d88'}; }
function dbToReview(row){ return {id:row.id,orderCode:row.order_code,productId:row.product_id,rating:Number(row.rating),customerName:row.customer_name,comment:row.comment,status:row.status,createdAt:row.created_at}; }
function reviewToDb(review){ return {id:review.id,order_code:review.orderCode,product_id:review.productId,rating:Number(review.rating),customer_name:review.customerName,comment:review.comment,status:review.status,created_at:review.createdAt}; }
function dbToOrder(row){ return {id:row.id,code:row.code,total:Number(row.total || 0),items:row.items || [],status:row.status,createdAt:row.created_at}; }
function orderToDb(order){ return {id:order.id,code:order.code,total:Number(order.total || 0),items:order.items || [],status:order.status,created_at:order.createdAt}; }
function dbToSettings(row){ return {storeName:row.store_name || 'LenO Cosmetics',whatsapp:row.whatsapp || '',facebook:row.facebook || DEFAULT_SETTINGS.facebook,instagram:row.instagram || DEFAULT_SETTINGS.instagram,currency:row.currency || 'ج.م'}; }
function settingsToDb(value){ return {id:1,store_name:value.storeName || 'LenO Cosmetics',whatsapp:value.whatsapp || '',facebook:value.facebook || DEFAULT_SETTINGS.facebook,instagram:value.instagram || DEFAULT_SETTINGS.instagram,currency:value.currency || 'ج.م',updated_at:new Date().toISOString()}; }
function remoteErrorMessage(error){
  const code = error?.code || ''; const message = error?.message || '';
  if(code === '42P01' || /does not exist/i.test(message)) return 'قاعدة البيانات لم تُجهَّز بعد. شغّلي ملف supabase-setup.sql مرة واحدة في SQL Editor.';
  if(code === '42501' || /row-level security|permission denied/i.test(message)) return 'حساب الإدارة غير مُجهّز أو ليس لديه صلاحية التعديل في Supabase.';
  return message || 'تعذّر الاتصال بقاعدة البيانات. تأكدي من الإنترنت ثم أعيدي المحاولة.';
}
function requireRemote(){
  if(!supabaseClient){ showToast('إعداد الاتصال بقاعدة البيانات غير مكتمل.'); return false; }
  return true;
}
async function loadRemoteData({quiet=false}={}){
  if(!requireRemote() || remoteLoadInFlight) return;
  remoteLoadInFlight = true;
  try {
    const [branchesResult, productsResult, settingsResult, reviewsResult] = await Promise.all([
      supabaseClient.from('branches').select('*').order('created_at',{ascending:true}),
      supabaseClient.from('products').select('*').order('created_at',{ascending:true}),
      supabaseClient.from('store_settings').select('*').eq('id',1).maybeSingle(),
      supabaseClient.from('reviews').select('*').order('created_at',{ascending:false})
    ]);
    const firstError = [branchesResult.error,productsResult.error,settingsResult.error,reviewsResult.error].find(Boolean);
    if(firstError) throw firstError;
    branches = (branchesResult.data || []).map(dbToBranch);
    products = (productsResult.data || []).map(dbToProduct);
    reviews = (reviewsResult.data || []).map(dbToReview);
    if(settingsResult.data) settings = dbToSettings(settingsResult.data);
    if(isAdmin()){
      const ordersResult = await supabaseClient.from('orders').select('*').order('created_at',{ascending:false});
      if(ordersResult.error) throw ordersResult.error;
      orders = (ordersResult.data || []).map(dbToOrder);
    } else { orders = []; }
    remoteReady = true;
    save(); applySettings(); renderCollections(); renderShop(); renderCart(); renderReviews(); renderAdmin();
  } catch(error) {
    remoteReady = false;
    console.warn('LenO Supabase sync failed:', error);
    if(!quiet) showToast(remoteErrorMessage(error));
  } finally { remoteLoadInFlight = false; }
}
async function uploadSharedImage(file, folder='uploads'){
  if(!file || !file.size) return '';
  const extension = (file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi,'').toLowerCase();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${extension}`;
  const {error} = await supabaseClient.storage.from('product-images').upload(path,file,{cacheControl:'31536000',upsert:false});
  if(error) throw error;
  const {data} = supabaseClient.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}
async function remoteDelete(table, id){
  const {error} = await supabaseClient.from(table).delete().eq('id', id);
  if(error) throw error;
}
async function remoteUpsert(table, record){
  const {error} = await supabaseClient.from(table).upsert(record);
  if(error) throw error;
}
function applySettings(){
  document.title = `${settings.storeName || 'LenO Cosmetics'} | جمالكِ طبيعي، بطريقة LenO`;
  $$('.social-link[aria-label="Facebook"], .float-link[aria-label="Facebook"]').forEach(link => link.href = settings.facebook || DEFAULT_SETTINGS.facebook);
  $$('.social-link[aria-label="Instagram"], .float-link[aria-label="Instagram"]').forEach(link => link.href = settings.instagram || DEFAULT_SETTINGS.instagram);
}

function renderCollections(){
  const grid = $('#collectionsGrid');
  grid.innerHTML = branches.map(branch => `
    <article class="collection-card" data-branch="${esc(branch.id)}" tabindex="0" role="button" aria-label="عرض ${esc(branch.name)}">
      <img src="${esc(branch.image || 'polished-cleanser.png')}" alt="${esc(branch.name)}">
      <div class="collection-copy"><h3>${esc(branch.name)}</h3><p>${esc(branch.desc || 'اختاري ما يناسب روتينكِ اليومي.')}</p></div>
      <span class="collection-arrow">←</span>
    </article>`).join('');
  $$('.collection-card').forEach(card => {
    const open = () => { activeBranch = card.dataset.branch; renderShop(); document.querySelector('#shop').scrollIntoView({behavior:'smooth'}); };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' ') open(); });
  });
}

function renderFilters(){
  const box = $('#branchFilters');
  box.innerHTML = `<button class="filter-chip ${activeBranch==='all'?'active':''}" data-branch="all">الكل</button>` + branches.map(b => `<button class="filter-chip ${activeBranch===b.id?'active':''}" data-branch="${esc(b.id)}">${esc(b.name)}</button>`).join('');
  $$('.filter-chip').forEach(chip => chip.onclick = () => { activeBranch = chip.dataset.branch; renderShop(); });
}

function filteredProducts(){
  const normalized = query.trim().toLowerCase();
  return products.filter(p => (activeBranch === 'all' || p.branch === activeBranch) && (`${p.name} ${p.description} ${productBranchName(p.branch)}`.toLowerCase().includes(normalized)));
}

function renderShop(){
  renderFilters();
  const list = filteredProducts();
  const grid = $('#productGrid');
  const template = $('#productTemplate');
  grid.innerHTML = '';
  list.forEach(product => {
    const node = template.content.cloneNode(true);
    const imageButton = node.querySelector('.product-image');
    const image = node.querySelector('img');
    image.src = product.image;
    image.alt = product.name;
    node.querySelector('.product-tag').textContent = product.tag || 'LenO';
    node.querySelector('.branch-name').textContent = productBranchName(product.branch);
    node.querySelector('h3').textContent = product.name;
    node.querySelector('.product-desc').textContent = product.description;
    node.querySelector('.product-price').textContent = money(product.price);
    const heart = node.querySelector('.heart-btn');
    heart.classList.toggle('active', favourites.includes(product.id));
    heart.onclick = () => toggleFavourite(product.id);
    node.querySelector('.add-btn').onclick = () => addToCart(product.id, 1);
    node.querySelector('.review-link').onclick = () => openProduct(product.id);
    imageButton.onclick = () => openZoom(product.image, product.name);
    grid.appendChild(node);
  });
  $('#emptyProducts').classList.toggle('hidden', Boolean(list.length));
  $('#resultsLabel').textContent = activeBranch === 'all' ? `كل المنتجات · ${list.length} منتج` : `${productBranchName(activeBranch)} · ${list.length} منتج`;
}

function renderCart(){
  const container = $('#cartItems');
  const total = cart.reduce((sum, line) => sum + (productById(line.id)?.price || 0) * line.qty, 0);
  $('#cartCount').textContent = cart.reduce((sum, line) => sum + line.qty, 0);
  $('#cartTotal').textContent = money(total);
  if(!cart.length){
    container.innerHTML = '<div class="empty-state"><b>سلتكِ فارغة حتى الآن.</b><span>اختاري المنتجات التي تحبينها ثم عودي هنا.</span></div>';
    return;
  }
  container.innerHTML = cart.map(line => {
    const product = productById(line.id); if(!product) return '';
    return `<div class="cart-line"><img src="${esc(product.image)}" alt="${esc(product.name)}"><div><h4>${esc(product.name)}</h4><p>${money(product.price)}</p><div class="quantity-control"><button data-dec="${esc(product.id)}">−</button><span>${line.qty}</span><button data-inc="${esc(product.id)}">+</button></div></div><button class="remove-cart" data-remove="${esc(product.id)}">حذف</button></div>`;
  }).join('');
  $$('[data-inc]').forEach(button => button.onclick = () => changeQty(button.dataset.inc, 1));
  $$('[data-dec]').forEach(button => button.onclick = () => changeQty(button.dataset.dec, -1));
  $$('[data-remove]').forEach(button => button.onclick = () => { cart = cart.filter(line => line.id !== button.dataset.remove); save(); renderCart(); });
}

function addToCart(id, qty=1){
  const product = productById(id); if(!product) return;
  const line = cart.find(x => x.id === id);
  if(line) line.qty += qty; else cart.push({id, qty});
  save(); renderCart(); showToast(`تمت إضافة «${product.name}» إلى السلة`);
}
function changeQty(id, direction){
  const line = cart.find(x => x.id === id); if(!line) return;
  line.qty += direction; if(line.qty < 1) cart = cart.filter(x => x.id !== id);
  save(); renderCart();
}
function toggleFavourite(id){
  favourites = favourites.includes(id) ? favourites.filter(x => x !== id) : [...favourites, id];
  save(); renderShop();
}

function openProduct(id){
  const product = productById(id); if(!product) return;
  modalProductId = id; modalQty = 1; renderProductModal(); $('#productModal').showModal();
}
function renderProductModal(){
  const product = productById(modalProductId); if(!product) return;
  const productReviews = approvedReviewsFor(product.id);
  const reviewMarkup = productReviews.length ? productReviews.slice(0,3).map(review => `<div class="modal-review-item"><b>${esc(review.customerName)}</b> <span class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</span><br>${esc(review.comment)}</div>`).join('') : '<p class="small-note">لا توجد تقييمات منشورة لهذا المنتج حتى الآن.</p>';
  $('#productModalContent').innerHTML = `
    <div class="product-modal-wrap">
      <button class="modal-image-button" id="modalZoom"><img src="${esc(product.image)}" alt="${esc(product.name)}"><span class="zoom-label">اضغطي للتكبير ⌕</span></button>
      <div class="modal-product-copy"><p class="eyebrow">${esc(productBranchName(product.branch))}</p><h2>${esc(product.name)}</h2><p>${esc(product.description)}</p><div class="modal-price">${money(product.price)}</div><div class="modal-qty"><button id="modalDec">−</button><span>${modalQty}</span><button id="modalInc">+</button></div><button id="modalAdd" class="primary-btn full">أضيفي للسلة <span>←</span></button><div class="modal-reviews"><h4>آراء العملاء</h4>${reviewMarkup}<button class="review-link" id="modalReviewBtn">شاركي تجربتكِ بعد الاستلام <span>←</span></button></div></div>
    </div>`;
  $('#modalZoom').onclick = () => openZoom(product.image, product.name);
  $('#modalDec').onclick = () => { modalQty = Math.max(1, modalQty - 1); renderProductModal(); };
  $('#modalInc').onclick = () => { modalQty += 1; renderProductModal(); };
  $('#modalAdd').onclick = () => { addToCart(product.id, modalQty); $('#productModal').close(); };
  $('#modalReviewBtn').onclick = () => { $('#productModal').close(); openReviewModal(product.id); };
}

function openZoom(image, alt){
  const zoom = $('#zoomImage');
  zoom.src = image; zoom.alt = alt;
  zoom.style.transform = 'scale(1)'; zoom.style.transformOrigin = 'center center';
  if(!$('#zoomModal').open) $('#zoomModal').showModal();
}
function wireZoom(){
  const stage = $('.zoom-stage');
  const image = $('#zoomImage');
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    image.style.transformOrigin = `${x}% ${y}%`;
  });
  stage.addEventListener('pointerleave', () => { image.style.transform = 'scale(1)'; image.style.transformOrigin = 'center center'; });
  image.addEventListener('click', () => { image.style.transform = image.style.transform === 'scale(1.75)' ? 'scale(1)' : 'scale(1.75)'; });
}

function setCartOpen(state){ $('#cartDrawer').classList.toggle('open', state); $('#overlay').classList.toggle('show', state); }
function showToast(message){ const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 3400); }

function renderReviews(){
  const published = reviews.filter(review => review.status === 'approved');
  const grid = $('#reviewGrid');
  const empty = $('#emptyReviews');
  const average = published.length ? (published.reduce((sum, r) => sum + Number(r.rating), 0) / published.length).toFixed(1) : '—';
  $('#reviewAverage').textContent = average;
  $('#reviewCountText').textContent = published.length ? `${published.length} تقييم منشور` : 'لا توجد تقييمات منشورة بعد';
  empty.classList.toggle('hidden', Boolean(published.length));
  grid.innerHTML = published.slice(0,6).map(review => {
    const product = productById(review.productId);
    return `<article class="review-card"><div class="review-card-top"><div><h3>${esc(review.customerName)}</h3><small>${formattedDate(review.createdAt)}</small></div><div class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div></div><p>${esc(review.comment)}</p><span class="review-product">${esc(product?.name || 'منتج LenO')}</span></article>`;
  }).join('');
}

function openReviewModal(preselectedProductId=''){
  const select = $('#reviewProductSelect');
  select.innerHTML = `<option value="">اختاري المنتج</option>` + products.map(product => `<option value="${esc(product.id)}">${esc(product.name)}</option>`).join('');
  if(preselectedProductId) select.value = preselectedProductId;
  $('#reviewForm').reset();
  if(preselectedProductId) select.value = preselectedProductId;
  $('#reviewForm input[name="rating"]').value = '0';
  $$('#ratingInput button').forEach(button => button.classList.remove('active'));
  $('#reviewError').textContent = '';
  $('#reviewModal').showModal();
}
async function submitReview(event){
  event.preventDefault();
  const form = new FormData(event.target);
  const orderCode = form.get('orderCode').trim().toUpperCase();
  const productId = form.get('productId');
  const rating = Number(form.get('rating'));
  if(!rating){ $('#reviewError').textContent = 'اختاري عدد النجوم أولًا.'; return; }
  if(!requireRemote()) return;
  $('#reviewError').textContent = '';
  try {
    const {error} = await supabaseClient.rpc('submit_review',{p_order_code:orderCode,p_product_id:productId,p_rating:rating,p_customer_name:form.get('customerName').trim(),p_comment:form.get('comment').trim()});
    if(error) throw error;
    await loadRemoteData({quiet:true});
    $('#reviewModal').close();
    showToast('شكرًا لتقييمكِ. سيظهر بعد مراجعة فريق LenO.');
  } catch(error) {
    const message = error?.message || '';
    if(message.includes('ORDER_NOT_FOUND')) $('#reviewError').textContent = 'رقم الطلب غير موجود. تأكدي من كتابته كما ظهر لكِ بعد الطلب.';
    else if(message.includes('ORDER_NOT_COMPLETED')) $('#reviewError').textContent = 'يمكن كتابة التقييم بعد أن يعلّم فريق LenO الطلب كمكتمل.';
    else if(message.includes('PRODUCT_NOT_IN_ORDER')) $('#reviewError').textContent = 'هذا المنتج غير موجود ضمن الطلب الذي أدخلتِ رقمه.';
    else if(message.includes('REVIEW_EXISTS')) $('#reviewError').textContent = 'تم تسجيل تقييم لهذا المنتج بهذا الرقم من قبل.';
    else $('#reviewError').textContent = remoteErrorMessage(error);
  }
}

function renderRoutine(){
  const box = $('#routineSteps');
  if(routineStep === 'start'){
    box.innerHTML = `<button class="routine-choice" data-routine="skin">أريد عناية بالبشرة <span>←</span></button><button class="routine-choice" data-routine="hair">أريد عناية بالشعر <span>←</span></button><button class="routine-choice" data-routine="accessories">أبحث عن إكسسوارات للشعر <span>←</span></button>`;
    $$('[data-routine]').forEach(button => button.onclick = () => { selectedRoutineBranch = button.dataset.routine; routineStep = 'detail'; renderRoutine(); });
    return;
  }
  const branch = branchById(selectedRoutineBranch);
  const options = {
    skin:[['تنظيف وروتين يومي','p2'],['ترطيب مريح للبشرة','p4'],['حماية نهارية','p6']],
    hair:[['ترطيب وإصلاح الأطراف','p13'],['تصفيف ولمسة ناعمة','p10'],['ترتيب الخصل الصغيرة','p11']],
    accessories:[['حماية الشعر أثناء النوم','p14'],['تفاصيل أنيقة للتصفيف','p15'],['تجفيف ألطف للشعر','p17']]
  };
  box.innerHTML = `<button class="review-link" id="routineBack">← عودة</button><div class="routine-result"><h4>${esc(branch?.name || 'اختاري ما يناسبكِ')}</h4><p>اختاري الاهتمام الأقرب لكِ، ثم سننقلكِ إلى المنتج المقترح.</p></div>` + options[selectedRoutineBranch].map(([label, productId]) => `<button class="routine-choice" data-product-recommend="${productId}">${label}<span>←</span></button>`).join('');
  $('#routineBack').onclick = () => { routineStep = 'start'; renderRoutine(); };
  $$('[data-product-recommend]').forEach(button => button.onclick = () => { $('#routineModal').close(); openProduct(button.dataset.productRecommend); });
}
function openRoutine(){ routineStep = 'start'; renderRoutine(); $('#routineModal').showModal(); }

async function importLocalSnapshot(){
  if(!isAdmin() || !confirm('سيتم رفع المنتجات والأقسام والإعدادات المحفوظة على هذا الجهاز إلى Supabase. استخدميها مرة واحدة فقط عند النقل الأول. هل تريدين المتابعة؟')) return;
  try {
    const branchRows = localSnapshot.branches.map(branchToDb);
    const productRows = localSnapshot.products.map(productToDb);
    if(branchRows.length){ const {error} = await supabaseClient.from('branches').upsert(branchRows); if(error) throw error; }
    if(productRows.length){ const {error} = await supabaseClient.from('products').upsert(productRows); if(error) throw error; }
    const {error:settingsError} = await supabaseClient.from('store_settings').update(settingsToDb(localSnapshot.settings)).eq('id',1); if(settingsError) throw settingsError;
    if(localSnapshot.orders.length){ const {error} = await supabaseClient.from('orders').upsert(localSnapshot.orders.map(orderToDb)); if(error) throw error; }
    if(localSnapshot.reviews.length){ const {error} = await supabaseClient.from('reviews').upsert(localSnapshot.reviews.map(reviewToDb)); if(error) throw error; }
    await loadRemoteData({quiet:true}); showToast('تم نقل بيانات هذا الجهاز إلى قاعدة البيانات المشتركة.');
  } catch(error){ showToast(remoteErrorMessage(error)); }
}

function renderAdmin(){
  const panel = $('#adminPanel');
  panel.classList.toggle('hidden', !isAdmin());
  if(!isAdmin()) return;
  $$('.admin-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === adminTab));
  const content = $('#adminContent');
  if(adminTab === 'dashboard') return renderAdminDashboard(content);
  if(adminTab === 'products') return renderAdminProducts(content);
  if(adminTab === 'branches') return renderAdminBranches(content);
  if(adminTab === 'orders') return renderAdminOrders(content);
  if(adminTab === 'reviews') return renderAdminReviews(content);
  return renderAdminSettings(content);
}

function renderAdminDashboard(content){
  const pendingReviews = reviews.filter(review => review.status === 'pending').length;
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  content.innerHTML = `<div class="admin-grid"><div class="stat-card"><span>إجمالي المنتجات</span><b>${products.length}</b></div><div class="stat-card"><span>عدد الأقسام</span><b>${branches.length}</b></div><div class="stat-card"><span>طلبات تنتظر الإتمام</span><b>${pendingOrders}</b></div><div class="stat-card"><span>تقييمات بانتظار المراجعة</span><b>${pendingReviews}</b></div></div><div class="admin-content-grid" style="margin-top:24px"><div class="admin-card"><h3>أحدث المنتجات</h3>${products.slice(-5).reverse().map(product => adminProductRow(product)).join('')}</div><div class="admin-card"><h3>اختصارات سريعة</h3><p class="small-note">أضيفي منتجات وأقسامًا، راجعي الطلبات لتفعيل حق التقييم، ثم اعتمدي التقييمات التي ترغبين في نشرها.</p><div class="admin-row-actions"><button class="primary-btn" id="dashAddProduct">إضافة منتج جديد <span>←</span></button><button class="soft-btn" id="dashImportLocal">نقل بيانات هذا الجهاز إلى Supabase</button></div></div></div>`;
  $('#dashAddProduct').onclick = () => { adminTab = 'products'; productEditId = null; renderAdmin(); };
  if($('#dashImportLocal')) $('#dashImportLocal').onclick = importLocalSnapshot;
}

function renderAdminProducts(content){
  const editing = productEditId ? productById(productEditId) : null;
  content.innerHTML = `<div class="admin-content-grid"><div class="admin-card"><h3>${editing ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3><form class="admin-form" id="productForm"><div class="form-two"><label>اسم المنتج<input name="name" required value="${esc(editing?.name || '')}" placeholder="مثال: سيروم Glow"></label><label>السعر بالجنيه<input type="number" min="0" name="price" required value="${editing?.price ?? ''}" placeholder="190"></label></div><label>القسم<select name="branch" required>${branches.map(branch => `<option value="${esc(branch.id)}" ${editing?.branch===branch.id?'selected':''}>${esc(branch.name)}</option>`).join('')}</select></label><label>وصف قصير<textarea name="description" rows="3" required placeholder="وصف بسيط للمنتج">${esc(editing?.description || '')}</textarea></label><div class="form-two"><label>شارة صغيرة<input name="tag" value="${esc(editing?.tag || '')}" placeholder="مثال: الأكثر طلبًا"></label><label>رابط الصورة<input name="image" value="${esc(editing?.image || '')}" placeholder="رابط صورة أو اسم صورة"></label></div><label class="upload-label">أو ارفعي صورة من جهازكِ<input type="file" name="file" accept="image/*" hidden></label><div class="form-two"><button class="primary-btn full">${editing ? 'حفظ التعديلات' : 'إضافة المنتج'} <span>←</span></button>${editing ? '<button type="button" class="soft-btn" id="cancelProductEdit">إلغاء التعديل</button>' : ''}</div></form></div><div class="admin-card"><h3>كل المنتجات <small class="muted">(${products.length})</small></h3><div class="admin-products-list">${products.map(product => adminProductRow(product,true)).join('')}</div></div></div>`;
  $('#productForm').onsubmit = submitProduct;
  $$('#productForm [data-delete-product]').forEach(button => button.onclick = () => deleteProduct(button.dataset.deleteProduct));
  $$('[data-edit-product]').forEach(button => button.onclick = () => { productEditId = button.dataset.editProduct; renderAdmin(); });
  if($('#cancelProductEdit')) $('#cancelProductEdit').onclick = () => { productEditId = null; renderAdmin(); };
}
function adminProductRow(product, actions=false){
  return `<div class="admin-product-row"><img src="${esc(product.image)}" alt="${esc(product.name)}"><div class="row-main"><b>${esc(product.name)}</b><span>${esc(productBranchName(product.branch))} · ${money(product.price)}</span></div>${actions ? `<div class="admin-row-actions"><button class="edit-btn" data-edit-product="${esc(product.id)}">تعديل</button><button class="delete-btn" data-delete-product="${esc(product.id)}">حذف</button></div>` : ''}</div>`;
}

function renderAdminBranches(content){
  const editing = branchEditId ? branchById(branchEditId) : null;
  content.innerHTML = `<div class="admin-content-grid"><div class="admin-card"><h3>${editing ? 'تعديل القسم' : 'إضافة قسم جديد'}</h3><form class="admin-form" id="branchForm"><label>اسم القسم<input name="name" required value="${esc(editing?.name || '')}" placeholder="مثال: العناية بالجسم"></label><label>وصف قصير<input name="desc" value="${esc(editing?.desc || '')}" placeholder="مثال: عناية لطيفة للجسم"></label><label>رابط صورة القسم<input name="image" value="${esc(editing?.image || '')}" placeholder="رابط صورة أو اسم صورة"></label><label class="upload-label">أو ارفعي صورة من جهازكِ<input type="file" name="file" accept="image/*" hidden></label><label>لون تمييزي<input type="color" name="color" value="${esc(editing?.color || '#c65d88')}"></label><div class="form-two"><button class="primary-btn full">${editing ? 'حفظ التعديلات' : 'إضافة القسم'} <span>←</span></button>${editing ? '<button type="button" class="soft-btn" id="cancelBranchEdit">إلغاء التعديل</button>' : ''}</div></form><p class="small-note">يظهر كل قسم تلقائيًا في واجهة المتجر ببطاقة تحمل شعار LenO. يمكنكِ إضافة منتجات له فورًا.</p></div><div class="admin-card"><h3>الأقسام الحالية</h3><div class="branch-list">${branches.map(branch => `<div class="branch-row"><span class="branch-swatch" style="background:${esc(branch.color || '#c65d88')}"></span><div class="row-main"><b>${esc(branch.name)}</b><span>${products.filter(product => product.branch===branch.id).length} منتج · ${esc(branch.desc || 'بدون وصف')}</span></div><div class="admin-row-actions"><button class="edit-btn" data-edit-branch="${esc(branch.id)}">تعديل</button><button class="delete-btn" data-delete-branch="${esc(branch.id)}">حذف</button></div></div>`).join('')}</div></div></div>`;
  $('#branchForm').onsubmit = submitBranch;
  $$('[data-edit-branch]').forEach(button => button.onclick = () => { branchEditId = button.dataset.editBranch; renderAdmin(); });
  $$('[data-delete-branch]').forEach(button => button.onclick = () => deleteBranch(button.dataset.deleteBranch));
  if($('#cancelBranchEdit')) $('#cancelBranchEdit').onclick = () => { branchEditId = null; renderAdmin(); };
}

function renderAdminOrders(content){
  content.innerHTML = `<div class="admin-card"><h3>الطلبات المسجّلة من الموقع <small class="muted">(${orders.length})</small></h3><p class="small-note">بعد التأكد من استلام العميلة للطلب، اختاري «تم الاستلام». بعدها يمكنها إدخال رقم الطلب لكتابة تقييم للمنتجات الموجودة فيه.</p><div class="admin-order-list">${orders.length ? orders.map(order => {
    const itemText = order.items.map(item => `${esc(item.name)} × ${item.qty}`).join(' · ');
    return `<div class="order-row"><div class="row-main"><b>${esc(order.code)}</b><span>${formattedDate(order.createdAt)} · ${money(order.total)}</span><p>${itemText}</p></div><div class="admin-row-actions"><span class="status-pill ${order.status==='completed'?'done':''}">${order.status==='completed'?'مكتمل':'قيد المتابعة'}</span>${order.status!=='completed'?`<button class="status-btn" data-complete-order="${esc(order.id)}">تم الاستلام</button>`:''}<button class="delete-btn" data-delete-order="${esc(order.id)}">حذف</button></div></div>`;
  }).join('') : '<div class="empty-state"><b>لا توجد طلبات مسجلة بعد.</b><span>يظهر هنا كل طلب يُنشأ من سلة الموقع.</span></div>'}</div></div>`;
  $$('[data-complete-order]').forEach(button => button.onclick = () => completeOrder(button.dataset.completeOrder));
  $$('[data-delete-order]').forEach(button => button.onclick = () => deleteOrder(button.dataset.deleteOrder));
}

function renderAdminReviews(content){
  content.innerHTML = `<div class="admin-card"><h3>مراجعة تقييمات العملاء <small class="muted">(${reviews.length})</small></h3><p class="small-note">التقييمات المعلَّمة «بانتظار المراجعة» لا تظهر للزوار إلا بعد اعتمادها.</p><div class="admin-review-list">${reviews.length ? reviews.map(review => {
    const product = productById(review.productId);
    return `<div class="admin-review-row"><div class="row-main"><b>${esc(review.customerName)} <span class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</span></b><span>${esc(product?.name || 'منتج محذوف')} · ${esc(review.orderCode)} · ${formattedDate(review.createdAt)}</span><p>${esc(review.comment)}</p></div><div class="admin-row-actions"><span class="status-pill ${review.status==='approved'?'done':''}">${review.status==='approved'?'منشور':'بانتظار المراجعة'}</span>${review.status!=='approved'?`<button class="approve-btn" data-approve-review="${esc(review.id)}">اعتماد</button>`:`<button class="edit-btn" data-hide-review="${esc(review.id)}">إخفاء</button>`}<button class="delete-btn" data-delete-review="${esc(review.id)}">حذف</button></div></div>`;
  }).join('') : '<div class="empty-state"><b>لا توجد تقييمات حتى الآن.</b><span>عند إرسال العملاء لتقييماتهم، ستظهر هنا لمراجعتها.</span></div>'}</div></div>`;
  $$('[data-approve-review]').forEach(button => button.onclick = () => updateReviewStatus(button.dataset.approveReview, 'approved'));
  $$('[data-hide-review]').forEach(button => button.onclick = () => updateReviewStatus(button.dataset.hideReview, 'pending'));
  $$('[data-delete-review]').forEach(button => button.onclick = () => deleteReview(button.dataset.deleteReview));
}

function renderAdminSettings(content){
  content.innerHTML = `<div class="admin-card settings-form"><h3>إعدادات المتجر والتواصل</h3><form class="admin-form" id="settingsForm"><label>اسم المتجر<input name="storeName" value="${esc(settings.storeName || 'LenO Cosmetics')}"></label><label>رقم واتساب لاستلام الطلبات (بالكود الدولي)<input name="whatsapp" value="${esc(settings.whatsapp || '')}" placeholder="2010XXXXXXXX"></label><label>رابط Facebook<input name="facebook" value="${esc(settings.facebook || '')}"></label><label>رابط Instagram<input name="instagram" value="${esc(settings.instagram || '')}"></label><label>العملة<input name="currency" value="${esc(settings.currency || 'ج.م')}"></label><button class="primary-btn full">حفظ الإعدادات <span>←</span></button></form><p class="small-note">تظهر أيقونات Facebook وInstagram في التذييل، وتفتح الصفحة مباشرة عند الضغط عليها.</p></div>`;
  $('#settingsForm').onsubmit = submitSettings;
}

async function submitProduct(event){
  event.preventDefault();
  if(!requireRemote()) return;
  const form = new FormData(event.target); const existing = productEditId ? productById(productEditId) : null;
  let image = form.get('image').trim(); const file = form.get('file');
  try {
    if(file && file.size) image = await uploadSharedImage(file,'products');
    if(!image) image = existing?.image || '';
    if(!image){ showToast('اختاري صورة للمنتج أو أضيفي رابطًا للصورة.'); return; }
    const record = {id:existing?.id || `p-${Date.now()}`,name:form.get('name').trim(),price:Number(form.get('price')),branch:form.get('branch'),description:form.get('description').trim(),tag:form.get('tag').trim() || 'جديد',image};
    await remoteUpsert('products',productToDb(record));
    productEditId = null; await loadRemoteData({quiet:true}); showToast(existing ? 'تم حفظ تعديلات المنتج وظهرت على كل الأجهزة.' : 'تمت إضافة المنتج وظهر على كل الأجهزة.');
  } catch(error) { showToast(remoteErrorMessage(error)); }
}
async function submitBranch(event){
  event.preventDefault();
  if(!requireRemote()) return;
  const form = new FormData(event.target); const existing = branchEditId ? branchById(branchEditId) : null;
  let image = form.get('image').trim(); const file = form.get('file');
  try {
    if(file && file.size) image = await uploadSharedImage(file,'branches');
    if(!image) image = existing?.image || 'collection-skin.png';
    const record = {id:existing?.id || `branch-${Date.now()}`,name:form.get('name').trim(),desc:form.get('desc').trim(),image,color:form.get('color') || '#c65d88'};
    await remoteUpsert('branches',branchToDb(record));
    branchEditId = null; await loadRemoteData({quiet:true}); showToast(existing ? 'تم حفظ تعديلات القسم وظهرت على كل الأجهزة.' : 'تمت إضافة القسم وظهر على كل الأجهزة.');
  } catch(error) { showToast(remoteErrorMessage(error)); }
}
async function deleteProduct(id){
  const product = productById(id); if(!product || !confirm(`حذف «${product.name}» من المتجر؟`)) return;
  try { await remoteDelete('products',id); cart = cart.filter(item => item.id !== id); favourites = favourites.filter(item => item !== id); save(); await loadRemoteData({quiet:true}); showToast('تم حذف المنتج من المتجر المشترك.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function deleteBranch(id){
  const branch = branchById(id); if(!branch) return;
  const count = products.filter(product => product.branch === id).length;
  if(!confirm(`حذف قسم «${branch.name}»؟ سيتم حذف ${count} منتج مرتبط به.`)) return;
  try { await remoteDelete('branches',id); if(activeBranch === id) activeBranch = 'all'; await loadRemoteData({quiet:true}); renderCart(); showToast('تم حذف القسم ومنتجاته من المتجر المشترك.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function completeOrder(id){
  try { const {error} = await supabaseClient.from('orders').update({status:'completed'}).eq('id',id); if(error) throw error; await loadRemoteData({quiet:true}); showToast('أصبح الطلب مكتملًا، ويمكن للعميلة كتابة تقييمها.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function deleteOrder(id){
  if(!confirm('حذف هذا الطلب؟')) return;
  try { await remoteDelete('orders',id); await loadRemoteData({quiet:true}); showToast('تم حذف الطلب.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function updateReviewStatus(id, status){
  try { const {error} = await supabaseClient.from('reviews').update({status}).eq('id',id); if(error) throw error; await loadRemoteData({quiet:true}); showToast(status === 'approved' ? 'تم اعتماد التقييم ونشره.' : 'تم إخفاء التقييم من الصفحة.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function deleteReview(id){
  if(!confirm('حذف هذا التقييم نهائيًا؟')) return;
  try { await remoteDelete('reviews',id); await loadRemoteData({quiet:true}); showToast('تم حذف التقييم.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
async function submitSettings(event){
  event.preventDefault();
  const form = new FormData(event.target);
  const next = {storeName:form.get('storeName').trim() || 'LenO Cosmetics',whatsapp:form.get('whatsapp').trim(),facebook:form.get('facebook').trim() || DEFAULT_SETTINGS.facebook,instagram:form.get('instagram').trim() || DEFAULT_SETTINGS.instagram,currency:form.get('currency').trim() || 'ج.م'};
  try { const {error} = await supabaseClient.from('store_settings').update(settingsToDb(next)).eq('id',1); if(error) throw error; settings = next; save(); applySettings(); renderShop(); renderCart(); renderAdmin(); showToast('تم حفظ الإعدادات على المتجر المشترك.'); } catch(error){ showToast(remoteErrorMessage(error)); }
}
function fileToDataURL(file){ return new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); }
function exportData(){
  const data = {products,branches,settings,orders,reviews,exportedAt:new Date().toISOString()};
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'leno-cosmetics-backup.json'; link.click(); URL.revokeObjectURL(link.href); showToast('تم تنزيل نسخة احتياطية للمتجر.');
}
function createOrder(){
  const total = cart.reduce((sum,line) => sum + (productById(line.id)?.price || 0) * line.qty, 0);
  const code = `LENO-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const items = cart.map(line => { const product = productById(line.id); return {id:line.id,name:product?.name || 'منتج LenO',qty:line.qty,price:product?.price || 0}; });
  return {id:`o-${Date.now()}`,code,total,items,status:'pending',createdAt:new Date().toISOString()};
}
async function checkout(){
  if(!cart.length){ showToast('أضيفي منتجات إلى السلة أولًا.'); return; }
  if(!requireRemote()) return;
  const order = createOrder();
  try {
    const {error} = await supabaseClient.from('orders').insert(orderToDb(order));
    if(error) throw error;
    const lines = order.items.map((item,index) => `${index + 1}. ${item.name} × ${item.qty} = ${money(item.price * item.qty)}`).join('\n');
    const text = `مرحبًا LenO Cosmetics، أريد تأكيد الطلب التالي:%0Aرقم الطلب: ${encodeURIComponent(order.code)}%0A%0A${encodeURIComponent(lines)}%0A%0Aالإجمالي: ${encodeURIComponent(money(order.total))}`;
    cart = []; save(); renderCart(); setCartOpen(false);
    if(settings.whatsapp){ window.open(`https://wa.me/${settings.whatsapp.replace(/\D/g,'')}?text=${text}`, '_blank'); }
    else { navigator.clipboard?.writeText(decodeURIComponent(text)); }
    showToast(`تم إنشاء طلبكِ برقم ${order.code}. احتفظي به للتقييم بعد الاستلام.`);
    if(isAdmin()) await loadRemoteData({quiet:true});
  } catch(error){ showToast(remoteErrorMessage(error)); }
}

function wire(){
  $('#cartBtn').onclick = () => setCartOpen(true);
  $('#overlay').onclick = () => setCartOpen(false);
  $$('[data-close]').forEach(button => button.onclick = () => { const id = button.dataset.close; if(id === 'cartDrawer') setCartOpen(false); else $('#'+id).close(); });
  $('#loginBtn').onclick = () => $('#loginModal').showModal();
  $('#footerLogin').onclick = () => $('#loginModal').showModal();
  $('#loginForm').onsubmit = async event => {
    event.preventDefault();
    if(!requireRemote()) return;
    const username = $('#loginUser').value.trim(); const password = $('#loginPassword').value;
    const email = username.includes('@') ? username.toLowerCase() : `${username.toLowerCase()}@lenocosmetics.com`;
    const {data,error} = await supabaseClient.auth.signInWithPassword({email,password});
    if(error || !data.user){ $('#loginError').textContent = error?.message || 'اسم المستخدم أو كلمة المرور غير صحيحة.'; return; }
    currentUser = data.user;
    if(!isAdmin()) { await supabaseClient.auth.signOut(); currentUser = null; $('#loginError').textContent = 'هذا الحساب لا يملك صلاحية إدارة LenO.'; return; }
    $('#loginModal').close(); $('#loginError').textContent = ''; await loadRemoteData({quiet:true}); renderAdmin(); setTimeout(() => $('#adminPanel').scrollIntoView({behavior:'smooth'}),100); showToast('أهلًا د. إيمان، تم فتح لوحة التحكم المتصلة بقاعدة البيانات.');
  };
  $('#searchBtn').onclick = () => { $('#shop').scrollIntoView({behavior:'smooth'}); setTimeout(() => $('#productSearch').focus(),450); };
  $('#productSearch').oninput = event => { query = event.target.value; renderShop(); };
  $('#checkoutBtn').onclick = checkout;
  $('#newsletterForm').onsubmit = event => { event.preventDefault(); event.target.reset(); showToast('تم تسجيل بريدكِ. شكرًا لاهتمامكِ ✦'); };
  $('#openReviewBtn').onclick = () => openReviewModal();
  $('#reviewForm').onsubmit = submitReview;
  $$('#ratingInput button').forEach(button => button.onclick = () => { const rating = Number(button.dataset.rate); $('#reviewForm input[name="rating"]').value = String(rating); $$('#ratingInput button').forEach(star => star.classList.toggle('active', Number(star.dataset.rate) <= rating)); });
  $('#routineBtn').onclick = openRoutine;
  $('#logoutBtn').onclick = async () => { await supabaseClient?.auth.signOut(); currentUser = null; orders = []; renderAdmin(); showToast('تم تسجيل الخروج.'); };
  $('#exportBtn').onclick = exportData;
  $$('.admin-tab').forEach(tab => tab.onclick = () => { adminTab = tab.dataset.tab; renderAdmin(); });
  $('#year').textContent = new Date().getFullYear();
  $('#collectionPrev').onclick = () => $('#collectionsGrid').scrollBy({left:280,behavior:'smooth'});
  $('#collectionNext').onclick = () => $('#collectionsGrid').scrollBy({left:-280,behavior:'smooth'});
  $('#mobileMenu').onclick = () => $('#mainNav').classList.toggle('show');
  $$('#mainNav a').forEach(link => link.onclick = () => $('#mainNav').classList.remove('show'));
  wireZoom();
}
async function init(){
  migrateData(); save(); applySettings(); renderCollections(); renderShop(); renderCart(); renderReviews(); renderAdmin(); renderRoutine(); wire();
  if(!supabaseClient){ return; }
  const {data:{session}} = await supabaseClient.auth.getSession();
  currentUser = session?.user || null;
  await loadRemoteData({quiet:true});
  supabaseClient.auth.onAuthStateChange((_event, sessionValue) => { currentUser = sessionValue?.user || null; renderAdmin(); });
  window.addEventListener('focus', () => loadRemoteData({quiet:true}));
  setInterval(() => { if(document.visibilityState === 'visible') loadRemoteData({quiet:true}); }, 30000);
}
init();
