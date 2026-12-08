const $ = (selector) => document.querySelector(selector);
const state = { products: [], cart: JSON.parse(localStorage.getItem('garlina_cart') || '[]') };
const fallbackImages = {
  Dress: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
  Top: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=700&q=80',
  Skirt: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&q=80',
  Lehenga: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80',
  'Co-ord Set': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80'
};
const escapeHTML = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function imageFor(product) { return product.imageUrl || fallbackImages[product.category] || fallbackImages.Dress; }
function saveCart() { localStorage.setItem('garlina_cart', JSON.stringify(state.cart)); updateCartCount(); }
function updateCartCount() {
  const count = state.cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  $('#cartCount').textContent = count;
  $('#cartCountDrawer').textContent = count;
}
async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Could not load products');
    state.products = await response.json();
    renderProducts();
  } catch (error) {
    $('#productGrid').innerHTML = '<p class="empty-state">Our collection is taking a little break. Please refresh in a moment.</p>';
  }
}
function filteredProducts() {
  const category = $('#categoryFilter').value;
  const query = $('#searchInput').value.trim().toLowerCase();
  return state.products.filter(product => {
    const matchesCategory = !category || product.category === category;
    const matchesQuery = !query || [product.name, product.description, product.category].join(' ').toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
}
function renderProducts() {
  const grid = $('#productGrid');
  const products = filteredProducts();
  if (!products.length) {
    grid.innerHTML = '<p class="empty-state">No pieces found. Try another search.</p>';
    return;
  }
  grid.innerHTML = products.map(product => {
    const sizes = (product.sizes?.length ? product.sizes : ['S','M','L']).map(size => '<option value="'+escapeHTML(size)+'">'+escapeHTML(size)+'</option>').join('');
    const colors = (product.colors?.length ? product.colors : ['Classic']).map(color => '<option value="'+escapeHTML(color)+'">'+escapeHTML(color)+'</option>').join('');
    return `<article class="card">
      <div class="product-image-wrap"><img loading="lazy" src="${escapeHTML(imageFor(product))}" alt="${escapeHTML(product.name)}"><span class="product-badge">Garlina edit</span></div>
      <div class="content"><span class="product-category">${escapeHTML(product.category || 'Collection')}</span>
      <strong>${escapeHTML(product.name)}</strong><p class="product-description">${escapeHTML(product.description || 'A lovely piece for your wardrobe.')}</p>
      <div class="price">৳ ${Number(product.price).toLocaleString('en-BD')}</div>
      <div class="product-options"><label>Size <select data-sel="size">${sizes}</select></label><label>Color <select data-sel="color">${colors}</select></label></div>
      <button class="btn primary" data-add="${escapeHTML(product.id)}">Add to bag +</button></div></article>`;
  }).join('');
}
function openCart() { $('#cartDrawer').classList.remove('hidden'); $('#cartBackdrop').classList.remove('hidden'); renderCart(); }
function closeCart() { $('#cartDrawer').classList.add('hidden'); $('#cartBackdrop').classList.add('hidden'); }
function renderCart() {
  const wrap = $('#cartItems');
  if (!state.cart.length) wrap.innerHTML = '<p class="empty-state">Your bag is waiting for something lovely.</p>';
  else wrap.innerHTML = state.cart.map(item => `<div class="cart-row">
    <img src="${escapeHTML(item.imageUrl || fallbackImages.Dress)}" alt="${escapeHTML(item.name)}">
    <div><strong>${escapeHTML(item.name)}</strong><p>Size: ${escapeHTML(item.size)} · ${escapeHTML(item.color)}</p><p>৳ ${Number(item.price).toLocaleString('en-BD')}</p>
    <div class="qty"><button data-dec="${escapeHTML(item.key)}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-inc="${escapeHTML(item.key)}" aria-label="Increase quantity">+</button><button class="remove" data-del="${escapeHTML(item.key)}" aria-label="Remove item">Remove</button></div></div></div>`).join('');
  const total = state.cart.reduce((sum,item) => sum + Number(item.price)*Number(item.qty), 0);
  $('#cartTotal').textContent = total.toLocaleString('en-BD');
  $('#goCheckout').disabled = !state.cart.length;
  $('#goCheckout').style.opacity = state.cart.length ? '1' : '.5';
}
function addToCart(id, size, color) {
  const product = state.products.find(item => String(item.id) === String(id));
  if (!product) return;
  const key = [product.id,size,color].join('-');
  const existing = state.cart.find(item => item.key === key);
  if (existing) existing.qty += 1;
  else state.cart.push({key,id:product.id,name:product.name,price:product.price,imageUrl:imageFor(product),size,color,qty:1});
  saveCart(); openCart();
}
function toCheckout() {
  if (!state.cart.length) return;
  closeCart(); $('#checkout').classList.remove('hidden'); $('#checkout').scrollIntoView({behavior:'smooth',block:'start'});
}
async function placeOrder(event) {
  event.preventDefault();
  if (!state.cart.length) return alert('Your bag is empty.');
  const form = new FormData(event.target);
  const payload = {items:state.cart,customer:{name:form.get('name'),email:form.get('email'),phone:form.get('phone'),address:form.get('address')},note:form.get('note') || ''};
  try {
    const response = await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Order could not be placed');
    state.cart=[]; saveCart();
    $('#checkout').innerHTML = '<div class="success"><strong>Thank you for shopping with Garlina!</strong><br>Your order #'+escapeHTML(result.id)+' has been received. We will contact you shortly.</div>';
  } catch(error) { alert(error.message || 'Order failed. Please try again.'); }
}
document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  if (add) { const card=add.closest('.card'); addToCart(add.dataset.add,card.querySelector('[data-sel="size"]').value,card.querySelector('[data-sel="color"]').value); }
  const inc=event.target.closest('[data-inc]'); if(inc){const item=state.cart.find(x=>x.key===inc.dataset.inc);if(item)item.qty++;saveCart();renderCart();}
  const dec=event.target.closest('[data-dec]'); if(dec){const item=state.cart.find(x=>x.key===dec.dataset.dec);if(item)item.qty=Math.max(1,item.qty-1);saveCart();renderCart();}
  const del=event.target.closest('[data-del]'); if(del){state.cart=state.cart.filter(x=>x.key!==del.dataset.del);saveCart();renderCart();}
  const categoryLink=event.target.closest('[data-category-link]'); if(categoryLink){$('#categoryFilter').value=categoryLink.dataset.categoryLink;renderProducts();}
});
$('#cartBtn').addEventListener('click',openCart);
$('#closeCart').addEventListener('click',closeCart);
$('#cartBackdrop').addEventListener('click',closeCart);
$('#goCheckout').addEventListener('click',toCheckout);
$('#cancelCheckout').addEventListener('click',()=>{$('#checkout').classList.add('hidden');$('#shop').scrollIntoView({behavior:'smooth'});});
$('#checkoutForm').addEventListener('submit',placeOrder);
$('#categoryFilter').addEventListener('change',renderProducts);
$('#searchInput').addEventListener('input',renderProducts);
$('#year').textContent = new Date().getFullYear();
updateCartCount();
loadProducts();