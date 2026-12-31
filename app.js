const products = [
  {id:1,name:"The Editorial Kit",category:"Templates",type:"template",price:24,creator:"Studio North",rating:"4.9",symbol:"THE ART<br>OF LESS",tag:"BESTSELLER"},
  {id:2,name:"Shape Study Vol. 01",category:"Graphics",type:"graphics",price:12,creator:"Mila Works",rating:"4.8",symbol:"✳",tag:"NEW"},
  {id:3,name:"Flow UI Library",category:"UI Kits",type:"ui",price:32,creator:"Forma Studio",rating:"5.0",symbol:"",tag:"POPULAR"},
  {id:4,name:"Sunday Serif Family",category:"Fonts",type:"font",price:18,creator:"Type Sunday",rating:"4.9",symbol:"Ag",tag:""},
  {id:5,name:"Brand Starter Pack",category:"Templates",type:"template",price:29,creator:"Good Habit",rating:"4.7",symbol:"MAKE<br>IT YOURS",tag:"CREATOR PICK"},
  {id:6,name:"Abstract Objects",category:"Graphics",type:"graphics",price:9,creator:"Mila Works",rating:"4.8",symbol:"◉",tag:""},
  {id:7,name:"Launch Page Blocks",category:"UI Kits",type:"ui",price:21,creator:"Forma Studio",rating:"4.9",symbol:"",tag:""},
  {id:8,name:"Developer Notes",category:"Templates",type:"code",price:15,creator:"Pixel Practice",rating:"4.8",symbol:"{ }",tag:""}
];
let activeCategory = "All";
let cart = [];
const grid = document.querySelector("#product-grid");
const search = document.querySelector("#product-search");
const sort = document.querySelector("#sort-products");
const money = n => "$" + n.toFixed(2);

function renderProducts(){
  const query = search.value.trim().toLowerCase();
  let list = products.filter(p => (activeCategory === "All" || p.category === activeCategory) && (p.name.toLowerCase().includes(query) || p.creator.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)));
  if(sort.value === "low") list.sort((a,b)=>a.price-b.price);
  if(sort.value === "high") list.sort((a,b)=>b.price-a.price);
  grid.innerHTML = list.map(p => `<article class="product-card">
    <div class="product-image" style="background:${p.type==="template"?"#e9e2d7":p.type==="graphics"?"#ded7f0":p.type==="ui"?"#dce8dc":p.type==="font"?"#f0ddd4":"#d8dedb"}">
      ${p.tag?`<span class="tag">${p.tag}</span>`:""}
      <button class="heart" aria-label="Save ${p.name}" data-heart="${p.id}">♡</button>
      <div class="visual type-${p.type}">${p.type==="ui"?"<i></i><i></i><i></i><i></i>":p.symbol}</div>
    </div>
    <div class="product-meta"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div>
    <div class="product-sub"><span>${p.creator}</span><span class="rating">★ ${p.rating}</span></div>
    <button class="add-button" data-add="${p.id}">＋ Add to bag</button>
  </article>`).join("");
  document.querySelector("#empty-state").hidden = list.length !== 0;
}
function renderCart(){
  document.querySelector("#cart-count").textContent = cart.reduce((n,x)=>n+x.qty,0);
  document.querySelector("#cart-heading-count").textContent = "(" + cart.reduce((n,x)=>n+x.qty,0) + ")";
  document.querySelector("#cart-subtotal").textContent = money(cart.reduce((n,x)=>n+x.price*x.qty,0));
  document.querySelector("#cart-items").innerHTML = cart.length ? cart.map(item=>`<div class="cart-row">
    <div class="cart-thumb" style="background:#e5e4d9">${item.type==="font"?"Aa":item.type==="graphics"?"✳":item.type==="code"?"{ }":"▧"}</div>
    <div><h4>${item.name}</h4><small>${money(item.price)} · Qty ${item.qty}</small></div>
    <button class="remove-item" data-remove="${item.id}">Remove</button>
  </div>`).join("") : '<p class="cart-empty">Your bag is taking a little breather. Add something lovely.</p>';
}
function toast(message){
  const el=document.querySelector("#toast");el.textContent=message;el.classList.add("show");
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),1900);
}
function openCart(){
  document.querySelector("#cart-panel").classList.add("open");
  document.querySelector("#cart-backdrop").classList.add("open");
  document.querySelector("#cart-panel").setAttribute("aria-hidden","false");
}
function closeCart(){
  document.querySelector("#cart-panel").classList.remove("open");
  document.querySelector("#cart-backdrop").classList.remove("open");
  document.querySelector("#cart-panel").setAttribute("aria-hidden","true");
}
grid.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");
  const heart=e.target.closest("[data-heart]");
  if(add){const p=products.find(x=>x.id===Number(add.dataset.add));const found=cart.find(x=>x.id===p.id);found?found.qty++:cart.push({...p,qty:1});renderCart();toast(p.name+" added to your bag");}
  if(heart){heart.textContent=heart.textContent==="♡"?"♥":"♡";heart.style.color=heart.textContent==="♥"?"#e05d4a":"";}
});
document.querySelector("#cart-items").addEventListener("click",e=>{
  const btn=e.target.closest("[data-remove]");if(!btn)return;
  cart=cart.filter(x=>x.id!==Number(btn.dataset.remove));renderCart();
});
document.querySelectorAll(".category-chip").forEach(btn=>btn.addEventListener("click",()=>{
  activeCategory=btn.dataset.category;
  document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("selected",x===btn));
  renderProducts();
}));
search.addEventListener("input",renderProducts);
sort.addEventListener("change",renderProducts);
document.querySelector("#cart-open").addEventListener("click",openCart);
document.querySelector("#cart-close").addEventListener("click",closeCart);
document.querySelector("#cart-backdrop").addEventListener("click",closeCart);
document.querySelector("#show-all").addEventListener("click",()=>{
  activeCategory="All";search.value="";document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("selected",x.dataset.category==="All"));renderProducts();
});
document.querySelector(".search-toggle").addEventListener("click",()=>{search.focus();document.querySelector("#featured").scrollIntoView({behavior:"smooth"});});
document.querySelector("#checkout-button").addEventListener("click",()=>toast("Checkout will be available after backend integration."));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});
renderProducts();renderCart();