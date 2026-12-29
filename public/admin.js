const $=s=>document.querySelector(s);let products=[];async function api(path,opt={}){const r=await fetch('/api/admin'+path,{...opt,headers:{'content-type':'application/json',...(opt.headers||{})}});const d=await r.json().catch(()=>({error:'Respuesta inválida'}));if(r.status===401&&!['/login','/me'].includes(path)){ $('#app-view').hidden=true;$('#login-view').hidden=false;$('#login-error').textContent='Tu sesión venció. Ingresá nuevamente.';}if(!r.ok)throw Error(d.error||'No se pudo completar');return d}function money(n){return new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n)}function showApp(){ $('#login-view').hidden=true;$('#app-view').hidden=false;loadAll();startOrderPolling()}async function check(){try{await api('/me');showApp()}catch{$('#login-view').hidden=false;$('#app-view').hidden=true}}$('#login-form').onsubmit=async e=>{e.preventDefault();try{await api('/login',{method:'POST',body:JSON.stringify({password:new FormData(e.currentTarget).get('password')})});showApp()}catch(x){$('#login-error').textContent=x.message}};$('#logout').onclick=async()=>{await api('/logout',{method:'POST'}).catch(()=>{});location.reload()};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tab').forEach(x=>x.hidden=x.id!=='tab-'+b.dataset.tab);if(b.dataset.tab==='orders')loadOrders();if(b.dataset.tab==='stock')loadInventory()});function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function inventoryGroup(p){const available=p.stock-p.reservedStock;return available<=0?'out':available<=p.lowStockThreshold?'low':'normal'}function renderInventory(){const published=products.filter(p=>p.active),available=published.reduce((n,p)=>n+Math.max(0,p.stock-p.reservedStock),0),reserved=published.reduce((n,p)=>n+p.reservedStock,0),low=published.filter(p=>inventoryGroup(p)!=='normal').length;$('#inv-products').textContent=published.length;$('#inv-available').textContent=available;$('#inv-low').textContent=low;$('#inv-reserved').textContent=reserved;const term=($('#inventory-search')?.value||'').trim().toLocaleLowerCase('es'),filter=$('#inventory-filter')?.value||'all';const visible=products.filter(p=>(!term||p.name.toLocaleLowerCase('es').includes(term)||p.category.toLocaleLowerCase('es').includes(term))&&(filter==='all'||filter==='low'&&inventoryGroup(p)!=='normal'||filter==='out'&&inventoryGroup(p)==='out'));$('#stock-list').innerHTML=visible.map(p=>{const available=p.stock-p.reservedStock,group=inventoryGroup(p),status=group==='out'?'Sin disponibilidad':group==='low'?'Poco stock':'Stock normal';return '<article class="row inventory-row"><div><strong>'+esc(p.name)+'</strong><small>Físico: '+p.stock+' · Reservado: '+p.reservedStock+' · Disponible: '+available+'</small><span class="status '+(group==='out'?'status-out':group==='low'?'status-low':'')+'">'+status+' · Mínimo: '+p.lowStockThreshold+'</span></div><div class="row-actions"><button data-move="'+p.id+'">Registrar movimiento</button><button class="secondary" data-count="'+p.id+'">Controlar inventario</button></div></article>'}).join('')||'<p class="empty">No hay productos que coincidan con este filtro.</p>'}async function loadProducts(){const d=await api('/products');products=d.products;$('#product-empty').hidden=products.length>0;$('#product-list').innerHTML=products.map(p=>'<article class="row"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category)+' · '+money(p.price)+' · Stock '+p.stock+' · Reservado '+p.reservedStock+'</small><span class="status">'+(p.active?'Publicado':'Oculto')+(p.stock-p.reservedStock<=p.lowStockThreshold?' · Poco stock':'')+'</span></div><div class="row-actions"><button class="secondary" data-edit="'+p.id+'">Editar</button><button data-move="'+p.id+'">Movimiento</button></div></article>').join('')||'';renderInventory()}let movementOffset=0,movementHasMore=false;
async function loadMovements(reset=true){
 try{
  if(reset){movementOffset=0;$('#movement-list').innerHTML='';}
  const d=await api('/stock-movements?limit=50&offset='+movementOffset);
  const labels={sale:'Salida',replenish:'Entrada',adjust:'Ajuste / conteo',online_paid:'Pedido online pagado'};
  const html=d.movements.map(m=>{const delta=Number(m.quantityDelta),change=delta>0?'+'+delta:String(delta),snapshot=m.stockBefore===null||m.stockAfter===null?'':' · Stock '+m.stockBefore+' → '+m.stockAfter;return '<article class="row movement-row"><div><strong>'+esc(m.productName)+' · '+esc(labels[m.reason]||m.reason)+' ('+change+')</strong><small>'+esc(m.createdAt||'Fecha no disponible')+snapshot+'</small><small>'+esc(m.note||'Movimiento anterior sin observación')+'</small></div></article>'}).join('');
  $('#movement-list').insertAdjacentHTML('beforeend',html);
  movementOffset+=d.movements.length;movementHasMore=!!d.hasMore;
  if(reset&&!d.movements.length)$('#movement-list').innerHTML='<p class="empty">Todavía no hay movimientos registrados.</p>';
  $('#load-more-movements').hidden=!movementHasMore;
 }catch(e){$('#movement-list').textContent=e.message;$('#load-more-movements').hidden=true}
}
$('#load-more-movements').onclick=()=>loadMovements(false);async function loadInventory(){await loadProducts();await loadMovements()}$('#product-search').oninput=e=>{const term=e.target.value.trim().toLocaleLowerCase('es');document.querySelectorAll('#product-list .row').forEach(row=>row.hidden=!row.textContent.toLocaleLowerCase('es').includes(term))};$('#inventory-search').oninput=renderInventory;$('#inventory-filter').onchange=renderInventory;$('#refresh-inventory').onclick=loadInventory;$('#refresh-movements').onclick=loadMovements;function openProduct(p){const f=$('#product-form');f.reset();f.elements.id.value=p?.id||'';f.elements.name.value=p?.name||'';f.elements.barcode.value=p?.barcode||'';f.elements.category.value=p?.category||'Almacén';f.elements.price.value=p?.price??'';f.elements.stock.value=p?.stock??0;f.elements.lowStockThreshold.value=p?.lowStockThreshold??5;f.elements.imageUrl.value=p?.imageUrl||'';$('#product-image-file').value='';showImagePreview(p?.imageUrl||'');f.elements.active.checked=p?p.active:true;$('#product-dialog-title').textContent=p?'Editar producto':'Nuevo producto';$('#product-error').textContent='';$('#product-dialog').showModal()}$('#new-product').onclick=()=>openProduct();$('#close-product').onclick=()=>$('#product-dialog').close();$('#product-list').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)openProduct(products.find(p=>p.id===b.dataset.edit))};function openMove(id,countMode=false){const p=products.find(x=>x.id===id);if(!p)return;const f=$('#stock-form');f.reset();f.elements.id.value=id;f.elements.type.value=countMode?'adjust':'';f.elements.quantity.value=countMode?p.stock:'';f.elements.note.value=countMode?'Conteo físico de inventario':'';$('#stock-product-name').textContent=p.name+' · Físico: '+p.stock+' · Reservado: '+p.reservedStock+' · Disponible: '+(p.stock-p.reservedStock);$('#stock-quantity-label').firstChild.textContent=f.elements.type.value==='adjust'?'Stock físico contado':'Cantidad';$('#stock-error').textContent='';$('#stock-dialog').showModal()}document.addEventListener('click',e=>{const b=e.target.closest('[data-move]');if(b)openMove(b.dataset.move);const count=e.target.closest('[data-count]');if(count)openMove(count.dataset.count,true)});$('#close-stock').onclick=()=>$('#stock-dialog').close();function showImagePreview(src){const box=$('#product-image-preview');box.hidden=!src;$('#product-image-preview-img').src=src||''}
async function compressExistingImage(src){
 if(!src||!src.startsWith('data:image/'))return src;
 const image=new Image();image.src=src;await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject});
 for(const maxSide of [640,520,420,320]){
  const scale=Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  for(const quality of [.55,.42,.32,.25]){const data=canvas.toDataURL('image/webp',quality);if(data.startsWith('data:image/webp')&&data.length<=80000)return data}
 }
 throw Error('No se pudo reducir la foto guardada. Quitala y volvé a cargarla.');
}$('#product-image-file').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(!file.type.startsWith('image/')){alert('Elegí una imagen válida.');e.target.value='';return}
 let bitmap;
 try{
  bitmap=await createImageBitmap(file);
  let best='';
  for(const maxSide of [640,520,420,320]){
   const scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.55,.42,.32,.25]){
    const data=canvas.toDataURL('image/webp',quality);
    if(data.startsWith('data:image/webp')&&data.length<=80000){best=data;break}
    if(data.startsWith('data:image/webp')&&(!best||data.length<best.length))best=data;
   }
   if(best&&best.length<=120000)break;
  }
  if(!best||best.length>140000)throw Error('La foto sigue siendo demasiado pesada. Elegí otra imagen.');
  $('#product-form').elements.imageUrl.value=best;showImagePreview(best);
  const kb=Math.round(best.length*3/4/1024);
  $('#product-error').textContent='Foto optimizada: aproximadamente '+kb+' KB.';
 }catch(err){
  alert(err.message||'No se pudo comprimir la imagen. Probá con otra foto.');
  e.target.value='';$('#product-form').elements.imageUrl.value='';showImagePreview('');
 }finally{if(bitmap)bitmap.close()}
};$('#remove-product-image').onclick=()=>{$('#product-form').elements.imageUrl.value='';$('#product-image-file').value='';showImagePreview('')};$('#product-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,save=f.querySelector('button[type=submit],button:not([type])');if(save)save.disabled=true;const d=Object.fromEntries(new FormData(f));d.active=f.elements.active.checked;for(const k of ['price','stock','lowStockThreshold'])d[k]=Number(d[k]);d.barcode=String(d.barcode||'').trim();try{if(d.imageUrl?.startsWith('data:image/')&&(!d.imageUrl.startsWith('data:image/webp;')||d.imageUrl.length>140000)){d.imageUrl=await compressExistingImage(d.imageUrl);f.elements.imageUrl.value=d.imageUrl;showImagePreview(d.imageUrl)}await api('/products',{method:'POST',body:JSON.stringify(d)});$('#product-dialog').close();await loadProducts()}catch(x){$('#product-error').textContent=x.message}finally{if(save)save.disabled=false}};$('#stock-form').elements.type.onchange=()=>{$('#stock-quantity-label').firstChild.textContent=$('#stock-form').elements.type.value==='adjust'?'Stock físico contado':'Cantidad'};$('#stock-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));d.quantity=Number(d.quantity);try{await api('/stock',{method:'POST',body:JSON.stringify(d)});$('#stock-dialog').close();await loadInventory()}catch(x){$('#stock-error').textContent=x.message}};let allOrders=[],activeOrderFilter='pending',ordersOffset=0,ordersHasMore=false,ordersLoading=false;function orderGroup(status){if(status==='awaiting_receipt')return'pending';if(status==='paid'||status==='ready')return'preparing';if(status==='delivered')return'delivered';if(status==='cancelled')return'cancelled';return'other'}function renderOrders(){const counts={pending:0,preparing:0,delivered:0,cancelled:0};allOrders.forEach(o=>{const group=orderGroup(o.status);if(counts[group]!==undefined)counts[group]++});Object.entries(counts).forEach(([key,value])=>{const el=document.querySelector('[data-order-count="'+key+'"]');if(el)el.textContent=value});document.querySelectorAll('[data-order-filter]').forEach(b=>b.classList.toggle('active',b.dataset.orderFilter===activeOrderFilter));const term=($('#order-search')?.value||'').trim().toLocaleLowerCase('es');const visible=allOrders.filter(o=>orderGroup(o.status)===activeOrderFilter&&(!term||[o.orderNumber,o.customerName,o.pickupSlot,...o.items.map(i=>i.productName)].join(' ').toLocaleLowerCase('es').includes(term)));$('#order-list').innerHTML=visible.map(o=>{const actions=o.status==='awaiting_receipt'?'<button data-status="'+o.id+'" data-next="paid">Pago verificado</button><button class="secondary" data-status="'+o.id+'" data-next="cancelled">Cancelar</button>':o.status==='paid'?'<button data-status="'+o.id+'" data-next="ready">Listo para retirar</button>':o.status==='ready'?'<button data-status="'+o.id+'" data-next="delivered">Entregado</button>':'';return '<article class="row"><div><strong>'+esc(o.orderNumber)+' · '+esc(o.customerName)+'</strong><small>Retiro: '+esc(o.pickupSlot)+' · '+money(o.total)+'</small><span class="status">'+esc(o.status)+'</span><small>'+o.items.map(i=>esc(i.productName)+' × '+i.quantity).join(' · ')+'</small></div><div class="row-actions">'+actions+'</div></article>'}).join('')||'<p class="empty">'+({pending:'No hay pedidos pendientes de pago.',preparing:'No hay pedidos pagados o en preparación.',delivered:'Todavía no hay pedidos entregados.',cancelled:'No hay pedidos cancelados.'}[activeOrderFilter])+'</p>'}async function loadOrders(reset=true){if(ordersLoading)return;ordersLoading=true;try{if(reset){ordersOffset=0;allOrders=[]}const d=await api('/orders?limit=50&offset='+ordersOffset);allOrders=reset?d.orders:[...allOrders,...d.orders];ordersOffset+=d.orders.length;ordersHasMore=!!d.hasMore;$('#load-more-orders').hidden=!ordersHasMore;renderOrders()}catch(e){$('#order-list').textContent=e.message}finally{ordersLoading=false}}document.querySelectorAll('[data-order-filter]').forEach(b=>b.onclick=()=>{activeOrderFilter=b.dataset.orderFilter;renderOrders()});$('#order-search').oninput=renderOrders;$('#order-list').onclick=async e=>{const b=e.target.closest('[data-status]');if(!b)return;if(b.dataset.next==='paid'&&!confirm('¿Verificaste que el dinero esté acreditado en la cuenta?'))return;b.disabled=true;try{await api('/orders/'+b.dataset.status,{method:'PATCH',body:JSON.stringify({status:b.dataset.next})});await loadOrders()}catch(x){b.disabled=false;alert(x.message)}};$('#load-more-orders').onclick=()=>loadOrders(false);$('#refresh-orders').onclick=loadOrders;
let orderAlertEnabled=false,knownOrderIds=new Set(),orderPollingStarted=false,orderBaselineReady=false,audioContext=null;
function playNewOrderAlert(){
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  audioContext=audioContext||new Ctx();
  const schedule=()=>{
   const now=audioContext.currentTime;
   // Alerta brillante y potente: dos repeticiones de una secuencia ascendente.
   const notes=[1046.5,1318.5,1568,1318.5,1568,1760,1568];
   notes.forEach((frequency,index)=>{
    const start=now+index*.17;
    [[ 'triangle',.34 ],[ 'sine',.22 ]].forEach(([type,volume])=>{
     const osc=audioContext.createOscillator(),gain=audioContext.createGain();
     osc.type=type;osc.frequency.setValueAtTime(frequency,start);
     gain.gain.setValueAtTime(.0001,start);
     gain.gain.exponentialRampToValueAtTime(volume,start+.018);
     gain.gain.setValueAtTime(volume,start+.105);
     gain.gain.exponentialRampToValueAtTime(.0001,start+.155);
     osc.connect(gain);gain.connect(audioContext.destination);
     osc.start(start);osc.stop(start+.16);
    });
   });
   const second=now+1.38;
   notes.forEach((frequency,index)=>{
    const start=second+index*.17;
    [[ 'triangle',.34 ],[ 'sine',.22 ]].forEach(([type,volume])=>{
     const osc=audioContext.createOscillator(),gain=audioContext.createGain();
     osc.type=type;osc.frequency.setValueAtTime(frequency,start);
     gain.gain.setValueAtTime(.0001,start);
     gain.gain.exponentialRampToValueAtTime(volume,start+.018);
     gain.gain.setValueAtTime(volume,start+.105);
     gain.gain.exponentialRampToValueAtTime(.0001,start+.155);
     osc.connect(gain);gain.connect(audioContext.destination);
     osc.start(start);osc.stop(start+.16);
    });
   });
  };
  if(audioContext.state==='suspended')audioContext.resume().then(schedule);else schedule();
 }catch(e){console.warn('No se pudo reproducir el aviso sonoro',e)}
}
async function pollNewOrders(){
 try{
  const d=await api('/orders?limit=100&offset=0'),orders=d.orders||[];
  if(orderBaselineReady){
   const fresh=orders.filter(o=>!knownOrderIds.has(o.id)&&o.status==='awaiting_receipt');
   if(fresh.length&&orderAlertEnabled)playNewOrderAlert();
  }
  orders.forEach(o=>knownOrderIds.add(o.id));orderBaselineReady=true;
  if(orders.length&&$('#tab-orders')&&!$('#tab-orders').hidden)loadOrders();
 }catch(e){console.warn('No se pudieron consultar nuevos pedidos',e)}
}
async function startOrderPolling(){
 if(orderPollingStarted)return;orderPollingStarted=true;
 await pollNewOrders();
 setInterval(pollNewOrders,15000);
}
$('#toggle-order-sound').onclick=async()=>{
 orderAlertEnabled=!orderAlertEnabled;
 const b=$('#toggle-order-sound');
 if(orderAlertEnabled){
  try{const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){audioContext=audioContext||new Ctx();await audioContext.resume()}}catch{}
  b.textContent='Aviso sonoro activado';
  b.setAttribute('aria-pressed','true');
  playNewOrderAlert();
 }else{
  b.textContent='Activar aviso sonoro';
  b.setAttribute('aria-pressed','false');
 }
};
async function loadSettings(){const d=await api('/settings');const f=$('#settings-form');for(const k of ['name','whatsappNumber','transferAlias'])f.elements[k].value=d.store[k]||'';$('#slots').value=d.pickupSlots.join('\n')}$('#settings-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{await api('/settings',{method:'POST',body:JSON.stringify(d)});$('#settings-message').textContent='Configuración guardada.'}catch(x){$('#settings-message').textContent=x.message}};$('#save-slots').onclick=async()=>{const slots=$('#slots').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!slots.length){$('#slots-message').textContent='Tenés que dejar al menos un horario disponible.';return}try{await api('/slots',{method:'POST',body:JSON.stringify({slots})});$('#slots-message').textContent='Horarios guardados.'}catch(x){$('#slots-message').textContent=x.message}};async function loadAll(){try{await loadProducts();await loadSettings();await loadOrders();await loadMovements()}catch(e){alert(e.message)}}
let barcodeScanner=null,scannerRunning=false,lastCode='',lastCodeAt=0,scanCart=new Map();
function scanStatus(t){$('#scanner-status').textContent=t}
function drawScanCart(){const mode=$('#scanner-mode').value,items=[...scanCart.values()];$('#scanner-cart-wrap').hidden=!items.length;$('#scanner-cart-title').textContent=mode==='sale'?'Venta presencial':'Entrada de mercadería';$('#scanner-cart').innerHTML=items.map(p=>'<article class="row"><div><strong>'+esc(p.name)+'</strong><small>'+p.quantity+' unidad(es)'+(mode==='sale'?' · '+money(p.price*p.quantity):'')+'</small></div><div class="row-actions"><button class="secondary" data-minus="'+p.id+'" type="button">−</button><button data-plus="'+p.id+'" type="button">+</button><button class="secondary" data-remove="'+p.id+'" type="button">Quitar</button></div></article>').join('');$('#scanner-total').textContent=mode==='sale'?'Total: '+money(items.reduce((n,p)=>n+p.price*p.quantity,0)):'Unidades: '+items.reduce((n,p)=>n+p.quantity,0)}
async function stopBarcodeScanner(){if(barcodeScanner&&scannerRunning){try{await barcodeScanner.stop();barcodeScanner.clear()}catch{}}scannerRunning=false;$('#scanner-start').disabled=false;$('#scanner-stop').disabled=true}
async function onBarcode(code){const t=Date.now();if(code===lastCode&&t-lastCodeAt<1800)return;lastCode=code;lastCodeAt=t;const mode=$('#scanner-mode').value;scanStatus('Código '+code+' leído.');if(mode==='register'){try{const r=await api('/barcode?code='+encodeURIComponent(code));scanStatus('Ese código ya está asignado a '+r.product.name+'.');return}catch(e){if(!e.message.includes('No hay un producto registrado')){scanStatus(e.message);return}}await stopBarcodeScanner();openProduct(null);$('#product-form').elements.barcode.value=code;scanStatus('Código cargado. Completá los datos y guardá el producto.');return}try{const r=await api('/barcode?code='+encodeURIComponent(code)),p=r.product;if(mode==='sale'&&p.stock-p.reservedStock<=0){scanStatus('Sin stock disponible de '+p.name+'.');return}const old=scanCart.get(p.id);if(old){if(mode==='sale'&&old.quantity>=p.stock-p.reservedStock){scanStatus('No hay más unidades disponibles de '+p.name+'.');return}if(old.quantity>=999){scanStatus('Límite de 999 unidades por producto.');return}old.quantity++}else scanCart.set(p.id,{...p,quantity:1});drawScanCart();scanStatus(p.name+' agregado.')}catch(e){scanStatus(e.message+' Registralo primero en el modo Registrar producto.')}}
async function startBarcodeScanner(){if(scannerRunning)return;if(!window.Html5Qrcode){scanStatus('No cargó la biblioteca del escáner. Revisá la conexión.');return}try{barcodeScanner=new Html5Qrcode('barcode-reader',{formatsToSupport:[Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A],verbose:false});await barcodeScanner.start({facingMode:'environment'},{fps:10,qrbox:{width:280,height:130},aspectRatio:1.8},onBarcode,()=>{});scannerRunning=true;$('#scanner-start').disabled=true;$('#scanner-stop').disabled=false;scanStatus('Cámara activa. Apuntá al código de barras.')}catch(e){scanStatus('No se pudo abrir la cámara: '+e.message+'. Permití el acceso y usá HTTPS.');barcodeScanner=null}}
$('#scanner-start').onclick=startBarcodeScanner;$('#scanner-stop').onclick=stopBarcodeScanner;
$('#scanner-mode').onchange=()=>{scanCart.clear();drawScanCart();scanStatus('Modo cambiado. Abrí la cámara para empezar.');lastCode=''};
$('#scanner-cart').onclick=e=>{const b=e.target.closest('[data-plus],[data-minus],[data-remove]');if(!b)return;const id=b.dataset.plus||b.dataset.minus||b.dataset.remove,p=scanCart.get(id);if(!p)return;if(b.dataset.remove||(b.dataset.minus&&p.quantity===1))scanCart.delete(id);else if(b.dataset.plus){const max=Number(p.stock-p.reservedStock);if($('#scanner-mode').value==='sale'&&p.quantity>=max){scanStatus('No hay más unidades disponibles de '+p.name+'.');return}if(p.quantity>=999){scanStatus('Límite de 999 unidades por producto.');return}p.quantity++}else p.quantity--;drawScanCart()};
$('#scanner-clear').onclick=()=>{scanCart.clear();drawScanCart();scanStatus('Lista vaciada.')};
$('#scanner-confirm').onclick=async()=>{const mode=$('#scanner-mode').value;for(const p of scanCart.values()){if(mode==='sale'&&p.quantity>p.stock-p.reservedStock){scanStatus('Stock insuficiente de '+p.name+'.');return}if(!Number.isSafeInteger(p.quantity)||p.quantity<1||p.quantity>999){scanStatus('Cantidad inválida para '+p.name+'.');return}}const items=[...scanCart.values()].map(p=>({productId:p.id,quantity:p.quantity}));if(!items.length)return;const b=$('#scanner-confirm');b.disabled=true;try{const d=await api(mode==='sale'?'/pos-sale':'/pos-replenish',{method:'POST',body:JSON.stringify({items})});scanCart.clear();drawScanCart();await loadProducts();await loadMovements();scanStatus(mode==='sale'?'Venta confirmada. Stock descontado. Total: '+money(d.total):'Entrada confirmada. Stock actualizado.')}catch(e){scanStatus(e.message+' La lista se conservó para revisar.')}finally{b.disabled=false}};
window.addEventListener('pagehide',()=>{if(barcodeScanner&&scannerRunning)barcodeScanner.stop().catch(()=>{})});
check();