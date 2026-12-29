const state={products:[],categories:[],cart:new Map(),activeCategory:"Todas",store:null,slots:[]};
try{const saved=JSON.parse(localStorage.getItem("lf_cart")||"[]");if(Array.isArray(saved))state.cart=new Map(saved)}catch{}
const $=s=>document.querySelector(s);const money=n=>new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n);
async function api(path,options={}){const r=await fetch("/api"+path,{headers:{"content-type":"application/json",...(options.headers||{})},...options});const data=await r.json().catch(()=>({error:"Respuesta inválida"}));if(!r.ok)throw new Error(data.error||"No se pudo completar la operación");return data}
function render(){const term=$("#search").value.trim().toLocaleLowerCase("es");const products=state.products.filter(p=>(state.activeCategory==="Todas"||p.category===state.activeCategory)&&(!term||p.name.toLocaleLowerCase("es").includes(term)||String(p.category||"").toLocaleLowerCase("es").includes(term)));$("#product-grid").innerHTML=products.length?products.map(p=>{const q=state.cart.get(p.id)||0;const control=q?'<div class="product-qty" aria-label="Cantidad de '+escapeHtml(p.name)+'"><button type="button" data-card-minus="'+p.id+'" aria-label="Quitar una unidad">−</button><strong aria-live="polite">'+q+'</strong><button type="button" data-card-plus="'+p.id+'" aria-label="Agregar una unidad" '+(q>=p.stock?'disabled':'')+'>+</button></div>':'<button class="add" data-add="'+p.id+'" aria-label="Agregar '+escapeHtml(p.name)+'">+</button>';return '<article class="product-card"><div class="product-image">'+(p.imageUrl?'<img src="'+escapeHtml(p.imageUrl)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:11px">':'✳')+'</div><h3>'+escapeHtml(p.name)+'</h3><p>'+escapeHtml(p.category||"Almacén")+'</p><div class="product-foot"><span class="price">'+money(p.price)+'</span>'+control+'</div></article>'}).join(""):'<div class="loading">Todavía no hay productos publicados. Volvé pronto.</div>';$("#categories").innerHTML=["Todas",...new Set(state.products.map(p=>p.category).filter(Boolean))].map(c=>'<button class="category '+(state.activeCategory===c?"active":"")+'" data-category="'+escapeHtml(c)+'">'+escapeHtml(c)+'</button>').join("");renderCart()}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function total(){return [...state.cart].reduce((n,[id,q])=>n+(state.products.find(p=>p.id===id)?.price||0)*q,0)}
function renderCart(){for(const [id,q] of state.cart){const product=state.products.find(x=>x.id===id);if(!product||product.stock<=0||!Number.isSafeInteger(q)||q<=0)state.cart.delete(id);else if(q>product.stock)state.cart.set(id,product.stock)}try{localStorage.setItem("lf_cart",JSON.stringify([...state.cart]))}catch{}const rows=[...state.cart].map(([id,q])=>({p:state.products.find(p=>p.id===id),q})).filter(x=>x.p);const count=[...state.cart.values()].reduce((a,b)=>a+b,0);$("#cart-total").textContent=money(total());$("#open-cart").hidden=!count;$("#bottom-order-detail").textContent=count+" "+(count===1?"producto":"productos");$("#bottom-order-total").textContent=money(total());$("#checkout").disabled=!rows.length;$("#cart-items").innerHTML=rows.length?rows.map(({p,q})=>'<div class="cart-row"><div><strong>'+escapeHtml(p.name)+'</strong><small>'+money(p.price)+' c/u</small></div><div class="qty"><button data-minus="'+p.id+'">−</button><span>'+q+'</span><button data-plus="'+p.id+'">+</button></div></div>').join(""):'<p class="empty-cart">Todavía no agregaste productos.</p>'}
function drawer(open){$("#cart-drawer").classList.toggle("open",open);$("#cart-drawer").setAttribute("aria-hidden",String(!open));$("#backdrop").hidden=!open}
document.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add){const id=add.dataset.add,p=state.products.find(x=>x.id===id),q=state.cart.get(id)||0;if(p&&q<p.stock){state.cart.set(id,q+1);render()}}const cardPlus=e.target.closest("[data-card-plus]");if(cardPlus){const id=cardPlus.dataset.cardPlus,p=state.products.find(x=>x.id===id),q=state.cart.get(id)||0;if(p&&q<p.stock){state.cart.set(id,q+1);render()}}const cardMinus=e.target.closest("[data-card-minus]");if(cardMinus){const id=cardMinus.dataset.cardMinus,q=(state.cart.get(id)||0)-1;if(q<=0)state.cart.delete(id);else state.cart.set(id,q);render()}const plus=e.target.closest("[data-plus]");if(plus){const id=plus.dataset.plus,p=state.products.find(x=>x.id===id),q=state.cart.get(id)||0;if(p&&q<p.stock){state.cart.set(id,q+1);render()}}const minus=e.target.closest("[data-minus]");if(minus){const id=minus.dataset.minus,q=(state.cart.get(id)||0)-1;if(q<=0)state.cart.delete(id);else state.cart.set(id,q);render()}const cat=e.target.closest("[data-category]");if(cat){state.activeCategory=cat.dataset.category;render()}});
$("#search").addEventListener("input",render);$("#open-cart").onclick=()=>drawer(true);$("#close-cart").onclick=()=>drawer(false);$("#backdrop").onclick=()=>drawer(false);$("#checkout").onclick=()=>{drawer(false);$("#checkout-dialog").showModal()};$("#close-checkout").onclick=()=>$("#checkout-dialog").close();
$("#copy-alias").onclick=async()=>{const button=$("#copy-alias");if(!state.store?.transferAlias)return;try{await navigator.clipboard.writeText(state.store.transferAlias);button.textContent="✓ ¡ALIAS COPIADO!";button.classList.add("copied");setTimeout(()=>{button.innerHTML='<span aria-hidden="true">▢</span> TOCÁ ACÁ PARA COPIAR EL ALIAS';button.classList.remove("copied")},2200)}catch{button.textContent="No se pudo copiar. Mantené presionado el alias.";setTimeout(()=>{button.innerHTML='<span aria-hidden="true">▢</span> TOCÁ ACÁ PARA COPIAR EL ALIAS'},2600)}};
async function init(){try{const data=await api("/storefront");state.products=data.products||[];for(const [id,q] of state.cart){const product=state.products.find(x=>x.id===id);if(!product||product.stock<=0||!Number.isSafeInteger(q)||q<=0)state.cart.delete(id);else if(q>product.stock)state.cart.set(id,product.stock)}state.store=data.store||{};state.slots=data.pickupSlots||[];$("#share-alias").textContent=state.store.transferAlias||"El alias todavía no está configurado.";$("#copy-alias").disabled=!state.store.transferAlias;$("#pickup-slot").innerHTML='<option value="">Elegí un horario disponible</option>'+state.slots.map(s=>'<option value="'+escapeHtml(s)+'">'+escapeHtml(s)+'</option>').join("");render()}catch(e){$("#product-grid").innerHTML='<div class="loading">No pudimos cargar el catálogo en este momento. Intentá nuevamente más tarde.</div>'}}

function orderMessage(order,customerName,pickupSlot){
 const lines=order.items.map(i=>"• "+i.name+" x"+i.quantity).join("\n");
 return "¡Hola! 👋 Quiero confirmar mi pedido N.º "+order.orderNumber+".\n\n👤 Nombre: "+customerName+"\n🕒 Horario de retiro: "+pickupSlot+"\n\n🛒 Productos:\n"+lines+"\n\n💰 Total: "+money(order.total)+"\n\n📎 Les envío el comprobante de pago por acá.\n\n¡Muchas gracias!";
}
let currentOrderShare=null;
$("#close-order-share").onclick=()=>$("#order-share-dialog").close();
$("#send-order-whatsapp").onclick=()=>{
 if(!currentOrderShare)return;
 const phone=String(state.store.whatsappNumber||"").replace(/\D/g,"");
 const help=$("#share-help");
 if(!/^\d{8,16}$/.test(phone)){help.textContent="El WhatsApp del comercio no está configurado correctamente.";return;}
 const message=String(currentOrderShare.message||"").replace(/\\n/g,"\n");
 window.location.href="https://wa.me/"+phone+"?text="+encodeURIComponent(message);
};
$("#checkout-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;$("#checkout-error").textContent="";
 try{
  if(!/^\d{8,16}$/.test(String(state.store.whatsappNumber||"").replace(/\D/g,"")))throw new Error("La tienda todavía no configuró un WhatsApp válido. Avisale al comercio.");
  const f=new FormData(e.currentTarget),customerName=String(f.get("customerName")||""),pickupSlot=String(f.get("pickupSlot")||"");
  const items=[...state.cart].map(([productId,quantity])=>({productId,quantity}));
  const order=await api("/orders",{method:"POST",body:JSON.stringify({customerName,pickupSlot,items})});
  currentOrderShare={order,message:orderMessage(order,customerName,pickupSlot)};
  $("#order-number-preview").textContent="Pedido N.º "+order.orderNumber;
  $("#share-total").textContent=money(order.total);
  $("#share-alias").textContent=state.store.transferAlias||"Alias no configurado";
  $("#copy-alias").disabled=!state.store.transferAlias;
  $("#share-help").textContent="En WhatsApp, enviá el mensaje y adjuntá la foto del comprobante en ese mismo chat.";
  $("#checkout-dialog").close();$("#order-share-dialog").showModal();
  state.cart.clear();renderCart();
 }catch(err){$("#checkout-error").textContent=err.message}finally{btn.disabled=false}
});
init();