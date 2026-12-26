const state={products:[],categories:[],cart:new Map(),activeCategory:"Todas",store:null,slots:[]};
const $=s=>document.querySelector(s);const money=n=>new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n);
async function api(path,options={}){const r=await fetch("/api"+path,{headers:{"content-type":"application/json",...(options.headers||{})},...options});const data=await r.json().catch(()=>({error:"Respuesta inválida"}));if(!r.ok)throw new Error(data.error||"No se pudo completar la operación");return data}
function render(){const term=$("#search").value.trim().toLocaleLowerCase("es");const products=state.products.filter(p=>(state.activeCategory==="Todas"||p.category===state.activeCategory)&&(!term||p.name.toLocaleLowerCase("es").includes(term)));$("#product-grid").innerHTML=products.length?products.map(p=>'<article class="product-card"><div class="product-image">'+(p.imageUrl?'<img src="'+escapeHtml(p.imageUrl)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:11px">':'✳')+'</div><h3>'+escapeHtml(p.name)+'</h3><p>'+escapeHtml(p.category||"Almacén")+'</p><div class="product-foot"><span class="price">'+money(p.price)+'</span><button class="add" data-add="'+p.id+'" aria-label="Agregar '+escapeHtml(p.name)+'">+</button></div></article>').join(""):'<div class="loading">Todavía no hay productos publicados. Volvé pronto.</div>';$("#categories").innerHTML=["Todas",...new Set(state.products.map(p=>p.category).filter(Boolean))].map(c=>'<button class="category '+(state.activeCategory===c?"active":"")+'" data-category="'+escapeHtml(c)+'">'+escapeHtml(c)+'</button>').join("");renderCart()}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function total(){return [...state.cart].reduce((n,[id,q])=>n+(state.products.find(p=>p.id===id)?.price||0)*q,0)}
function renderCart(){for(const [id,q] of state.cart){const p=state.products.find(x=>x.id===id);if(!p||p.stock<=0)state.cart.delete(id);else if(q>p.stock)state.cart.set(id,p.stock)}const rows=[...state.cart].map(([id,q])=>({p:state.products.find(p=>p.id===id),q})).filter(x=>x.p);const count=[...state.cart.values()].reduce((a,b)=>a+b,0);$("#cart-total").textContent=money(total());$("#open-cart").hidden=!count;$("#bottom-order-detail").textContent=count+" "+(count===1?"producto":"productos");$("#bottom-order-total").textContent=money(total());$("#checkout").disabled=!rows.length;$("#cart-items").innerHTML=rows.length?rows.map(({p,q})=>'<div class="cart-row"><div><strong>'+escapeHtml(p.name)+'</strong><small>'+money(p.price)+' c/u</small></div><div class="qty"><button data-minus="'+p.id+'">−</button><span>'+q+'</span><button data-plus="'+p.id+'">+</button></div></div>').join(""):'<p class="empty-cart">Todavía no agregaste productos.</p>'}
function drawer(open){$("#cart-drawer").classList.toggle("open",open);$("#cart-drawer").setAttribute("aria-hidden",String(!open));$("#backdrop").hidden=!open}
document.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add){const id=add.dataset.add,p=state.products.find(x=>x.id===id),q=state.cart.get(id)||0;if(p&&q<p.stock){state.cart.set(id,q+1);renderCart()}}const plus=e.target.closest("[data-plus]");if(plus){const id=plus.dataset.plus,p=state.products.find(x=>x.id===id),q=state.cart.get(id)||0;if(p&&q<p.stock){state.cart.set(id,q+1);renderCart()}}const minus=e.target.closest("[data-minus]");if(minus){const id=minus.dataset.minus,q=(state.cart.get(id)||0)-1;if(q<=0)state.cart.delete(id);else state.cart.set(id,q);renderCart()}const cat=e.target.closest("[data-category]");if(cat){state.activeCategory=cat.dataset.category;render()}});
$("#search").addEventListener("input",render);$("#open-cart").onclick=()=>drawer(true);$("#close-cart").onclick=()=>drawer(false);$("#backdrop").onclick=()=>drawer(false);$("#checkout").onclick=()=>{drawer(false);$("#checkout-dialog").showModal()};$("#close-checkout").onclick=()=>$("#checkout-dialog").close();
$("#copy-alias").onclick=async()=>{const button=$("#copy-alias");if(!state.store?.transferAlias)return;try{await navigator.clipboard.writeText(state.store.transferAlias);button.textContent="✓ ¡ALIAS COPIADO!";button.classList.add("copied");setTimeout(()=>{button.innerHTML='<span aria-hidden="true">▢</span> TOCÁ ACÁ PARA COPIAR EL ALIAS';button.classList.remove("copied")},2200)}catch{button.textContent="No se pudo copiar. Mantené presionado el alias.";setTimeout(()=>{button.innerHTML='<span aria-hidden="true">▢</span> TOCÁ ACÁ PARA COPIAR EL ALIAS'},2600)}};
async function init(){try{const data=await api("/storefront");state.products=data.products||[];state.store=data.store||{};state.slots=data.pickupSlots||[];$("#alias").textContent=state.store.transferAlias||"El alias de pago se informará al habilitar la tienda.";$("#copy-alias").disabled=!state.store.transferAlias;$("#pickup-slot").innerHTML='<option value="">Elegí un horario disponible</option>'+state.slots.map(s=>'<option value="'+escapeHtml(s)+'">'+escapeHtml(s)+'</option>').join("");render()}catch(e){$("#product-grid").innerHTML='<div class="loading">No pudimos cargar el catálogo en este momento. Intentá nuevamente más tarde.</div>'}}

function makeOrderImage(order,customerName,pickupSlot){
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#f7f5ed";ctx.fillRect(0,0,1080,1350);
 ctx.fillStyle="#163b2b";ctx.fillRect(0,0,1080,250);
 ctx.fillStyle="#d8ed9a";ctx.font="800 34px Arial";ctx.fillText("ALMACÉN · PEDIDOS ONLINE",72,78);
 ctx.fillStyle="#ffffff";ctx.font="800 76px Arial";ctx.fillText("LA FAMILIA",72,165);
 ctx.fillStyle="#163b2b";ctx.font="800 42px Arial";ctx.fillText("COMPROBANTE DE PEDIDO",72,330);
 ctx.fillStyle="#28563e";ctx.font="700 34px Arial";ctx.fillText("PEDIDO N.º "+order.orderNumber,72,405);
 ctx.fillStyle="#1d2b22";ctx.font="500 30px Arial";ctx.fillText("Cliente: "+customerName,72,480);
 ctx.fillText("Retiro: "+pickupSlot,72,530);
 ctx.strokeStyle="#d8ded2";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(72,580);ctx.lineTo(1008,580);ctx.stroke();
 let y=650;ctx.font="700 27px Arial";ctx.fillStyle="#28563e";ctx.fillText("PRODUCTOS",72,y);y+=62;
 ctx.fillStyle="#1d2b22";ctx.font="500 27px Arial";
 order.items.forEach(item=>{
  const label=item.name+"  x"+item.quantity;
  ctx.fillText(label,72,y);
  const price=money(item.unitPrice*item.quantity);
  ctx.textAlign="right";ctx.fillText(price,1008,y);ctx.textAlign="left";
  y+=55;
 });
 y=Math.max(y+30,950);ctx.strokeStyle="#d8ded2";ctx.beginPath();ctx.moveTo(72,y-35);ctx.lineTo(1008,y-35);ctx.stroke();
 ctx.fillStyle="#163b2b";ctx.font="800 38px Arial";ctx.fillText("TOTAL A PAGAR",72,y+30);
 ctx.textAlign="right";ctx.font="800 52px Arial";ctx.fillText(money(order.total),1008,y+35);ctx.textAlign="left";
 ctx.fillStyle="#28563e";ctx.font="600 25px Arial";ctx.fillText("Alias: "+(state.store.transferAlias||"A confirmar"),72,y+115);
 ctx.fillStyle="#737d72";ctx.font="500 23px Arial";ctx.fillText("Este pedido fue registrado en el sistema de LA FAMILIA.",72,1260);
 ctx.fillText("El importe válido es el que figura en el pedido registrado.",72,1300);
 return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
}
function orderMessage(order,customerName,pickupSlot){
 const lines=order.items.map(i=>"• "+i.name+" x"+i.quantity+" — "+money(i.unitPrice*i.quantity)).join("\n");
 return "¡Hola! Quiero enviar el comprobante de mi pedido en LA FAMILIA.\n\n*PEDIDO N.º "+order.orderNumber+"*\n*Cliente:* "+customerName+"\n*Total registrado:* "+money(order.total)+"\n*Retiro:* "+pickupSlot+"\n\nAdjunto la imagen del pedido y el comprobante de transferencia.";
}
let currentOrderShare=null;
$("#close-order-share").onclick=()=>$("#order-share-dialog").close();
async function shareImageToWhatsApp({blob,phone,message,fileName}){
 const file=new File([blob],fileName,{type:"image/png"});
 const chatUrl="https://wa.me/"+phone+"?text="+encodeURIComponent(message);
 const help=$("#share-help");
 // First choice: copy the PNG, then open the exact store chat. The customer pastes once.
 try{
  if(navigator.clipboard?.write&&window.ClipboardItem){
   await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
   help.textContent="Ticket copiado. En WhatsApp, mantené presionado el campo de mensaje, tocá Pegar y enviá la imagen. Después adjuntá el comprobante.";
   window.location.href=chatUrl;
   return "clipboard";
  }
 }catch(err){/* Continue to native file sharing when image clipboard is unavailable. */}
 // Second choice: native share sheet; WhatsApp and the contact are selected by the customer.
 try{
  if(navigator.share&&navigator.canShare?.({files:[file]})){
   help.textContent="Elegí WhatsApp y después el chat de LA FAMILIA para enviar el ticket.";
   await navigator.share({files:[file],title:"Pedido LA FAMILIA",text:message});
   return "native-share";
  }
 }catch(err){if(err.name==="AbortError")return "cancelled";}
 // Last fallback: download the ticket and open the merchant chat.
 const imageUrl=URL.createObjectURL(blob);
 const link=document.createElement("a");link.href=imageUrl;link.download=fileName;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(imageUrl),30000);
 help.textContent="Tu navegador no permite copiar ni compartir la imagen directamente. Se descargó el ticket; adjuntalo en el chat que se abrió.";
 window.location.href=chatUrl;
 return "download";
}
$("#send-order-whatsapp").onclick=async()=>{
 if(!currentOrderShare)return;
 const {blob,order,message}=currentOrderShare;
 const phone=String(state.store.whatsappNumber||"").replace(/\D/g,"");
 const help=$("#share-help");
 if(!/^\d{8,16}$/.test(phone)){help.textContent="El WhatsApp del comercio no está configurado correctamente.";return;}
 const button=$("#send-order-whatsapp");button.disabled=true;
 try{await shareImageToWhatsApp({blob,phone,message,fileName:"pedido-la-familia-"+order.orderNumber+".png"});}
 catch(err){help.textContent="No se pudo preparar el ticket: "+(err.message||"intentá nuevamente.");}
 finally{button.disabled=false;}
};
$("#checkout-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;$("#checkout-error").textContent="";
 try{
  if(!/^\d{8,16}$/.test(String(state.store.whatsappNumber||"").replace(/\D/g,"")))throw new Error("La tienda todavía no configuró un WhatsApp válido. Avisale al comercio.");
  const f=new FormData(e.currentTarget),customerName=String(f.get("customerName")||""),pickupSlot=String(f.get("pickupSlot")||"");
  const items=[...state.cart].map(([productId,quantity])=>({productId,quantity}));
  const order=await api("/orders",{method:"POST",body:JSON.stringify({customerName,pickupSlot,items})});
  const blob=await makeOrderImage(order,customerName,pickupSlot);
  if(!blob)throw new Error("El pedido quedó registrado, pero no se pudo generar la imagen. Avisale al comercio con el número "+order.orderNumber+".");
  currentOrderShare={blob,order,customerName,pickupSlot,message:orderMessage(order,customerName,pickupSlot)};
  $("#order-image-preview").src=URL.createObjectURL(blob);
  $("#order-number-preview").textContent="Pedido N.º "+order.orderNumber;
  $("#checkout-dialog").close();$("#order-share-dialog").showModal();
  state.cart.clear();renderCart();
 }catch(err){$("#checkout-error").textContent=err.message}finally{btn.disabled=false}
});
init();