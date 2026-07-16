// ---- state ----
// menuArray comes from data.js (loaded before this file in index.html)
const state = {}; // id -> quantity
menuArray.forEach(item => state[item.id] = 0);
let customerName = "";

const menuListEl = document.getElementById('menuList');
const ticketBody = document.getElementById('ticketBody');
const ticketTotalWrap = document.getElementById('ticketTotalWrap');
const ticketTotalEl = document.getElementById('ticketTotal');
const completeBtn = document.getElementById('completeBtn');

document.getElementById('ticketDate').textContent =
  new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function renderMenu(){
  menuListEl.innerHTML = "";
  menuArray.forEach(item => {
    const qty = state[item.id];
    const row = document.createElement('div');
    row.className = 'menu-item';
    row.innerHTML = `
      <div class="menu-emoji">${item.emoji}</div>
      <div class="menu-info">
        <div class="name">${item.name}</div>
        <div class="ingredients">${item.ingredients.join(', ')}</div>
        <div class="price">$${item.price}</div>
      </div>
      <div class="qty-control">
        ${qty > 0 ? `<button class="qty-btn minus" data-id="${item.id}" data-action="dec">−</button>
        <span class="qty-num">${qty}</span>` : ''}
        <button class="qty-btn" data-id="${item.id}" data-action="inc">+</button>
      </div>
    `;
    menuListEl.appendChild(row);
  });
}

function renderTicket(){
  const orderedItems = menuArray.filter(item => state[item.id] > 0);

  if(orderedItems.length === 0){
    ticketBody.innerHTML = '<div class="ticket-empty">No items yet — add something tasty 🍕</div>';
    ticketTotalWrap.style.display = 'none';
    completeBtn.disabled = true;
    return;
  }

  ticketBody.innerHTML = orderedItems.map(item => {
    const qty = state[item.id];
    const lineTotal = qty * item.price;
    return `
      <div class="ticket-line">
        <div class="li-name">${qty}x ${item.name}
          <span class="li-ing">${item.ingredients.join(', ')}</span>
        </div>
        <div class="li-price">$${lineTotal}</div>
      </div>
    `;
  }).join('');

  const total = orderedItems.reduce((sum, item) => sum + item.price * state[item.id], 0);
  ticketTotalEl.textContent = `$${total}`;
  ticketTotalWrap.style.display = 'flex';
  completeBtn.disabled = false;
}

menuListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.qty-btn');
  if(!btn) return;
  const id = Number(btn.dataset.id);
  if(btn.dataset.action === 'inc') state[id] += 1;
  if(btn.dataset.action === 'dec') state[id] = Math.max(0, state[id] - 1);
  renderMenu();
  renderTicket();
});

completeBtn.addEventListener('click', () => {
  openPaymentModal();
});

// ---- payment modal ----
function openPaymentModal(){
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <button class="close-x" id="closeModal">&times;</button>
      <h2>Enter card details</h2>
      <div class="field">
        <input type="text" id="nameInput" placeholder="Enter your name" autocomplete="off">
      </div>
      <div class="field">
        <input type="text" id="cardInput" placeholder="Enter card number" autocomplete="off" maxlength="19">
      </div>
      <div class="field">
        <input type="text" id="cvvInput" placeholder="Enter CVV" autocomplete="off" maxlength="4">
      </div>
      <button class="cta" id="payBtn" style="background:var(--tomato);width:100%;margin:4px 0 0;">Pay</button>
    </div>
  `;
  document.body.appendChild(overlay);

  const nameInput = overlay.querySelector('#nameInput');
  const cardInput = overlay.querySelector('#cardInput');
  const cvvInput = overlay.querySelector('#cvvInput');

  overlay.querySelector('#closeModal').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if(e.target === overlay) overlay.remove(); });

  overlay.querySelector('#payBtn').addEventListener('click', () => {
    clearFieldErrors(overlay);
    let valid = true;

    if(!nameInput.value.trim()){
      showFieldError(nameInput, "Please fill in this field.");
      valid = false;
    }
    if(!cardInput.value.trim()){
      showFieldError(cardInput, "Please fill in this field.");
      valid = false;
    } else if(cardInput.value.replace(/\s/g, '').length < 12){
      showFieldError(cardInput, "Enter a valid card number.");
      valid = false;
    }
    if(!cvvInput.value.trim()){
      showFieldError(cvvInput, "Please fill in this field.");
      valid = false;
    }
    if(!valid) return;

    customerName = nameInput.value.trim();
    overlay.remove();
    showConfirmation();
  });
}

function showFieldError(inputEl, message){
  inputEl.classList.add('invalid');
  const err = document.createElement('div');
  err.className = 'field-error';
  err.textContent = message;
  inputEl.parentElement.appendChild(err);
}

function clearFieldErrors(overlay){
  overlay.querySelectorAll('.field-error').forEach(el => el.remove());
  overlay.querySelectorAll('input').forEach(el => el.classList.remove('invalid'));
}

function showConfirmation(){
  const panel = document.querySelector('.ticket');
  panel.innerHTML = `
    <div class="confirm">
      <div class="icon">✅</div>
      <p>Thanks, <span class="name-hi">${escapeHtml(customerName)}</span>!<br>Your order is on its way.</p>
      <button class="new-order-btn" id="newOrderBtn">Start a new order</button>
    </div>
  `;
  panel.querySelector('#newOrderBtn').addEventListener('click', resetOrder);
}

function resetOrder(){
  location.reload();
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

renderMenu();
renderTicket();