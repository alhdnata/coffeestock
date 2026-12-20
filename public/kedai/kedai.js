(() => {
'use strict';
const S = window.kedai, u = S.url;
let A = S.me.role === 'admin';
const $ = (q, el=document) => el.querySelector(q);
const app = $('#app'), modal = $('#dialog');
const esc = str => String(str ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => Number(n).toLocaleString('id-ID',{maximumFractionDigits:2});
const date = (iso, options={day:'numeric',month:'short',year:'numeric'}) =>
  new Date(iso+'T12:00:00').toLocaleDateString('id-ID',options);
const find = (list,id) => list.find(i=>String(i.id)===String(id));
const cat = p=> find(S.categories,p.category_id)?.name || 'Lainnya';
const grade = p=> +p.current_stock<=0 ? 'Habis' : +p.current_stock<=+p.minimum_stock ? 'Menipis' : 'Aman';
const levels = ['Habis','Menipis','Aman'];
const tag = p => '<span class="level l'+levels.indexOf(grade(p))+'">'+grade(p)+'</span>';
const link = (key, text, cls='')=>`<a href="${esc(u[key])}" class="${cls}">${text}</a>`;
const btn = (cmd,label,cls='',id='')=>`<button type="button" data-cmd="${cmd}" data-id="${esc(id)}" class="${cls}">${label}</button>`;
const title = {ringkas:'Ringkasan stok', bahan:'Bahan baku', transaksi:'Riwayat transaksi', laporan:'Laporan stok', kategori:'Kategori', pemasok:'Pemasok', pengguna:'Pengguna'};
const labels = {...title,ringkas:'Ringkasan',transaksi:'Transaksi',laporan:'Laporan'};
let page, filter, index, range, mode, text, category;
let logoutForm;
let toastSequence=0;
const perPage=8;
const csrf = ()=>`<input type="hidden" name="_token" value="${esc(S.csrf)}">`;
const options = (list,key)=> list.map(o=>`<option value="${esc(o.id)}" ${String(key)===String(o.id)?'selected':''}>${esc(o.name)}</option>`).join('');
const arrow = type=>`<span class="dir ${type==='masuk'?'in':'out'}">${ikon(type==='masuk'?'masuk':'keluar',17)}</span>`;
const directions = ()=>btn('masuk',ikon('masuk')+'Stok masuk','primary')+btn('keluar',ikon('keluar')+'Stok keluar','secondary');
const plus = key=>btn(key,ikon('tambah')+'Tambah '+(key==='bahan'?'bahan':key),'primary');
const printBtn = ()=>btn('print',ikon('cetak')+'Cetak laporan','primary');
const empty = (heading,n=8,description='Belum ada data untuk ditampilkan.',action='',icon='kopi')=>`<tr><td colspan="${n}" class="empty"><div class="emptyState"><span class="emptyIcon">${ikon(icon,30)}</span><strong>${heading}</strong><p>${description}</p>${action?'<div class="emptyAction">'+action+'</div>':''}</div></td></tr>`;
function statistics(){
 const count=state=>S.items.filter(item=>grade(item)===state).length;
 const cards=[
  ['total','Total bahan baku',S.items.length,'Item terdaftar','total'],
  ['safe','Stok aman',count('Aman'),'Di atas stok minimum','aman'],
  ['low','Stok menipis',count('Menipis'),'Perlu dipantau','menipis'],
  ['out','Stok habis',count('Habis'),'Perlu segera diisi','habis'],
 ];
 return '<section class="statCards" aria-label="Statistik stok">'+cards.map(([tone,label,value,note,icon])=>
  `<article class="statCard ${tone}"><span class="statIcon">${ikon(icon,21)}</span><div class="statInfo"><span>${label}</span><strong data-count-target="${value}">${num(value)}</strong><small>${note}</small></div></article>`
 ).join('')+'</section>';
}
function nav(keys){
  return keys.map(k=>`<a href="${esc(u[k])}" title="${labels[k]}" aria-label="${labels[k]}" ${page===k?'aria-current="page"':''}>${ikon(k)}${labels[k]}</a>`).join('');
}
function init(){
  page=S.demo?(location.hash.slice(1)||'ringkas'):S.page;
  if(!Object.hasOwn(title,page)||(!A&&['kategori','pemasok','pengguna'].includes(page))) page='ringkas';
  filter='Semua'; index=0; text=''; category=''; range=['','']; mode='';
  if(modal.open)modal.close();
  document.title=title[page]+' | CoffeeStock';
  const brand=`<img src="${esc(S.cup)}" alt=""><span>CoffeeStock</span>`;
  const actions = ['ringkas','transaksi'].includes(page) ? directions() :
      page==='laporan' ? printBtn() : A&&['bahan','pemasok','kategori'].includes(page)?plus(page):'';
  app.innerHTML=`
  <div class="mobile topbar">
    <button class="topToggle" aria-label="Buka atau tutup menu" data-cmd="nav" aria-expanded="false" aria-controls="sidebar">${ikon('menu',22)}</button>
    <div class="breadcrumb"><span>Dashboard</span><i>/</i><strong>${title[page]}</strong></div>
    <div class="topProfile"><span class="avatar">${esc(S.me.name.slice(0,1).toUpperCase())}</span><span><strong>${esc(S.me.name)}</strong><small>${A?'Admin':'Petugas'}</small></span>
      ${S.demo?'<button class="roleSwitch" data-cmd="switch" title="Ganti peran demo" aria-label="Ganti peran demo">'+ikon('transaksi')+'</button>':''}
    </div>
  </div>
  <button class="shade" aria-label="Tutup menu" data-cmd="nav"></button>
  <aside id="sidebar" aria-label="Navigasi utama">${link('ringkas',brand,'brand').replace('class="brand"','class="brand" title="CoffeeStock"')}
    <nav>${nav(['ringkas','bahan','transaksi','laporan'])}
    ${A?'<div class="sub">Pengelolaan</div>'+nav(['kategori','pemasok','pengguna']):''}
    </nav>
    <div class="plant"></div>
    ${S.demo?'':'<footer><form action="'+esc(u.logout)+'" method="post">'+csrf()+'<button aria-label="Keluar" title="Keluar">Keluar</button></form></footer>'}
  </aside>
  <main>
    <header><div><div class="date">${ikon('tanggal',16)}${date(S.today,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${S.demo?' &nbsp; &middot; &nbsp; Demo':''}</div>
    <h1>${title[page]}</h1></div><div class="actions">${actions}</div></header>
    <div id="message" role="status"></div>
    <div id="content"></div>
  </main>`;
  document.body.classList.remove('open','sidebar-collapsed');
  const content=$('#content');
  if(['ringkas','bahan','laporan'].includes(page)){
    content.innerHTML=`${page==='ringkas'?statistics():''}<div class="${page==='ringkas'?'overview':''}">
       <section class="stock">
       ${page==='ringkas'?'<div class="caption"><h2>Bahan baku</h2>'+link('bahan','Lihat semua '+ikon('panah',16),'more')+'</div>':''}
       <div class="tools"><label class="search">${ikon('cari',18)}<input id="q" type="search" placeholder="Cari bahan atau kode" aria-label="Cari bahan atau kode"></label>
       <label class="category">${ikon('filter',17)}<select id="category" aria-label="Kategori"><option value="">Semua kategori</option>${options(S.categories,'')}</select></label></div>
       <div id="tabs"></div><div id="result"></div></section>
       ${page==='ringkas'?'<div class="activity">'+chart()+latest()+'</div>':''}</div>`;
    $('#category').onchange=e=>{category=e.target.value;index=0;filter='Semua';stocks()};
    $('#q').oninput=e=>{text=e.target.value.toLowerCase().trim();index=0;stocks()};
    stocks();
  }else if(page==='transaksi') historyPage();
  else directory();
  if(S.flash) { message(S.flash);S.flash='' }
  if(S.error) {
    const old=S.old || {};
    if(['masuk','keluar'].includes(old._form)){transaction(old._form,old.product_id,old);fail(S.error)}
    else if(A&&['bahan','kategori','pemasok'].includes(old._form)){editor(old._form,old._id,old);fail(S.error)}
    else message(S.error,true);
    S.error='';
  }
}
function message(s,bad=false,kind=bad?'error':'success'){
 const region=$('#toastRegion');
 if(!region||!s)return;
 const type=['success','error','warning'].includes(kind)?kind:(bad?'error':'success');
 const toast=document.createElement('div');
 toast.className='toast '+type;
 toast.id='toast-'+(++toastSequence);
 toast.setAttribute('role',type==='error'?'alert':'status');
 const icon=type==='error'?'error':type==='warning'?'warning':'success';
 const mark=document.createElement('span');mark.className='toastIcon';mark.innerHTML=ikon(icon,19);
 const textNode=document.createElement('span');textNode.className='toastText';textNode.textContent=s;
 const close=document.createElement('button');close.type='button';close.className='toastClose';close.setAttribute('aria-label','Tutup notifikasi');close.innerHTML=ikon('tutup',17);
 toast.append(mark,textNode,close);region.append(toast);
 const dismiss=()=>{toast.classList.add('leaving');toast.addEventListener('transitionend',()=>toast.remove(),{once:true});setTimeout(()=>toast.remove(),320)};
 close.addEventListener('click',dismiss);
 setTimeout(dismiss,5200);
}
function fail(s){
  const el=$('#error',modal);
 if(el)el.textContent=s;
 message(s,true);
}
function showFieldError(field,text){
 const label=field.closest('label');
 if(!label)return;
 let error=label.querySelector('.fieldError');
 if(!error){
  error=document.createElement('span');error.className='fieldError';error.id='field-error-'+(++toastSequence);error.setAttribute('role','alert');
  label.append(error);
 }
 error.textContent=text;
 field.setAttribute('aria-invalid','true');
 const described=field.getAttribute('aria-describedby');
 if(!described?.split(/\s+/).includes(error.id))field.setAttribute('aria-describedby',[described,error.id].filter(Boolean).join(' '));
}
function clearFieldError(field){
 if(!field.validity.valid)return;
 const label=field.closest('label'),error=label?.querySelector('.fieldError');
 if(!error)return;
 const ids=(field.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==error.id);
 if(ids.length)field.setAttribute('aria-describedby',ids.join(' '));else field.removeAttribute('aria-describedby');
 field.removeAttribute('aria-invalid');error.remove();
}
function restoreSubmit(form){
 const submit=$('button[type="submit"]',form);
 if(!submit)return;
 submit.disabled=false;submit.removeAttribute('aria-busy');
 if(submit.dataset.originalContent){submit.innerHTML=submit.dataset.originalContent;delete submit.dataset.originalContent}
}
function pager(n){
 const pages=Math.ceil(n/perPage);
 return pages<2||page==='laporan'?'':`<div class="pager"><span>${index*perPage+1}&ndash;${Math.min(n,(index+1)*perPage)} dari ${n}</span>
 <button aria-label="Sebelumnya" data-cmd="prev" ${index===0?'disabled':''}>${ikon('kiri',16)}</button>
 <button aria-label="Berikutnya" data-cmd="next" ${index+1>=pages?'disabled':''}>${ikon('kanan',16)}</button></div>`;
}
function tools(key,id){
 return `<div class="rowTools"><button aria-label="Ubah" title="Ubah" data-cmd="${key}" data-id="${id}">${ikon('ubah',17)}</button>
 <button aria-label="Hapus" title="Hapus" data-cmd="remove" data-id="${id}">${ikon('hapus',17)}</button></div>`;
}
function stocks(){
 const full=page!=='ringkas', edit=page==='bahan'&&A;
 const list=S.items.filter(p=>(!category||String(p.category_id)===category)&&[p.code,p.name].join(' ').toLowerCase().includes(text));
 $('#tabs').innerHTML=['Semua','Menipis','Habis','Aman'].map(k=>
   `<button data-cmd="tab" aria-pressed="${filter===k}" data-id="${k}">${k} <span>${k==='Semua'?list.length:list.filter(p=>grade(p)===k).length}</span></button>`).join('');
 const matches=list.filter(p=>filter==='Semua'||grade(p)===filter)
    .sort((a,b)=>levels.indexOf(grade(a))-levels.indexOf(grade(b))||a.name.localeCompare(b.name,'id'));
 const rows=page==='laporan'?matches:matches.slice(index*perPage,(index+1)*perPage);
 const colSpan=5+(full&&A?1:0)+(edit?1:0)-(full?0:1);
 const emptyRow=S.items.length
  ?empty('Tidak ada bahan yang cocok',colSpan,'Coba ubah kata pencarian, kategori, atau filter stok.','','bahan')
  :!S.categories.length&&A
  ?empty('Belum ada bahan baku',colSpan,'Buat kategori untuk mulai menambahkan bahan baku.',btn('kategori','Buat kategori','primary'),'kategori')
  :A
   ?empty('Belum ada bahan baku',colSpan,'Tambahkan bahan pertama untuk mulai memantau persediaan.',btn('bahan','Tambah bahan baku','primary'),'bahan')
   :empty('Belum ada bahan baku',colSpan,'Minta Admin menambahkan bahan agar stok dapat dipantau.','','bahan');
 $('#result').innerHTML=`<p class="paper">CoffeeStock &middot; ${esc(find(S.categories,category)?.name||'Semua kategori')} &middot; ${filter} &middot; ${matches.length} bahan ${text?' &middot; '+esc(text):''}</p>
 <div class="scroll"><table class="goods ${S.items.length?'':'is-empty'}"><thead><tr><th>Nama bahan</th>${full?'<th>Kategori</th>':''}<th class="amount">Stok</th><th class="amount">Minimum</th><th>Status</th>
 ${full&&A?'<th class="amount">Harga beli</th>':''}${edit?'<th>Aksi</th>':''}</tr></thead>
 <tbody>${rows.map(p=>`<tr><td><button class="ingredient" data-cmd="detail" data-id="${p.id}">
 ${gambarBahan(p.name+' '+cat(p))}<span>${esc(p.name)}<small>${esc(p.code)}</small></span></button></td>
 ${full?'<td>'+esc(cat(p))+'</td>':''}
 <td class="amount"><b>${num(p.current_stock)}</b> ${esc(p.unit)}</td>
 <td class="amount muted">${num(p.minimum_stock)} ${esc(p.unit)}</td>
 <td>${tag(p)}</td>${full&&A?'<td class="amount">Rp'+num(p.purchase_price)+'</td>':''}
 ${edit?'<td>'+tools('bahan',p.id)+'</td>':''}</tr>`).join('')||emptyRow}</tbody></table></div>
 ${pager(matches.length)}`;
}
function chart(){
 const days=[];
 for(let i=6;i>=0;i--){
  const d=new Date(S.today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-i);
  const iso=d.toISOString().slice(0,10);
  const log=S.log.filter(row=>row.transaction_date===iso);
  const records=[...new Map(log.map(row=>[row.transaction_code,row])).values()];
  days.push({iso,in:records.filter(x=>x.type==='masuk').length,out:records.filter(x=>x.type==='keluar').length});
 }
 if(!days.some(day=>day.in||day.out)){
  return `<section class="plot"><h2>Transaksi 7 hari</h2><div class="chartEmpty"><span class="emptyIcon">${ikon('grafik',30)}</span><strong>Belum ada transaksi minggu ini</strong><p>Grafik akan terisi setelah ada stok masuk atau keluar.</p></div></section>`;
 }
 const step=Math.max(1,Math.ceil(Math.max(...days.map(d=>Math.max(d.in,d.out)))/3));
 return `<section class="plot"><h2>Transaksi 7 hari</h2><div class="legend"><span>Masuk</span><span>Keluar</span></div>
 <div class="graph">${[0,1,2,3].map(n=>`<div class="rule" style="bottom:${n/3*100}%"><span>${step*n}</span></div>`).join('')}
 ${days.map(d=>`<div class="bar" tabindex="0" aria-label="${date(d.iso)}, ${d.in} masuk, ${d.out} keluar"><i style="height:${100*d.in/(3*step)}%"></i><i style="height:${100*d.out/(3*step)}%"></i><span>${date(d.iso,{weekday:'short'})}</span><small>${d.in} masuk &middot; ${d.out} keluar</small></div>`).join('')}</div></section>`;
}
function latest(){
 return `<section class="latest"><div class="caption"><h2>Aktivitas terakhir</h2>${link('transaksi','Riwayat '+ikon('panah',16),'more')}</div>`+
 (S.log.slice(0,5).map(r=>`<button class="movement" data-cmd="record" data-id="${r.id}">${arrow(r.type)}
 <span><strong>${esc(r.name)}</strong><small>${r.transaction_date===S.today?'Hari ini':date(r.transaction_date,{day:'numeric',month:'short'})} &middot; ${esc(r.time)}</small></span>
 <b class="${r.type==='masuk'?'pos':'neg'}">${r.type==='masuk'?'+':'&minus;'}${num(r.quantity)} ${esc(r.unit)}</b></button>`).join('')||'<div class="emptyInline"><span class="emptyIcon">'+ikon('transaksi',30)+'</span><strong>Belum ada aktivitas</strong><p>Aktivitas stok terbaru akan tampil di sini.</p></div>')+'</section>';
}
function historyPage(){
 $('#content').innerHTML=`<div class="tools journal"><label class="search">${ikon('cari',18)}<input id="q" type="search" placeholder="Cari bahan atau transaksi" aria-label="Cari transaksi"></label>
 <select id="mode" aria-label="Jenis transaksi"><option value="">Semua transaksi</option><option value="masuk">Masuk</option><option value="keluar">Keluar</option></select>
 <label>Dari <input type="date" id="from"></label><label>Sampai <input type="date" id="to"></label>${btn('reset','Reset','more')}</div><div id="result"></div>`;
 $('.journal').oninput=()=>{index=0;mode=$('#mode').value;text=$('#q').value.toLowerCase().trim();range=[$('#from').value,$('#to').value];records()};
 records();
}
function records(){
 const rows=S.log.filter(r=>(!mode||r.type===mode)&&(!range[0]||r.transaction_date>=range[0])&&(!range[1]||r.transaction_date<=range[1])&&[r.name,r.transaction_code,r.supplier,r.user,r.notes].join(' ').toLowerCase().includes(text));
 const visible=rows.slice(index*perPage,(index+1)*perPage);
 const emptyRow=S.log.length
  ?empty('Tidak ada transaksi yang cocok',7,'Coba ubah pencarian atau filter tanggal.',btn('reset','Reset filter','secondary'),'transaksi')
  :S.items.length
   ?empty('Belum ada transaksi',7,'Catat stok masuk atau keluar untuk mulai mengisi riwayat.',btn('masuk',ikon('masuk')+' Catat stok masuk','primary'),'transaksi')
   :empty('Belum ada transaksi',7,'Tambahkan bahan baku terlebih dahulu sebelum mencatat pergerakan stok.',A?btn('bahan','Tambah bahan baku','primary'):'','bahan');
 $('#result').innerHTML=`<div class="scroll"><table class="${S.log.length?'':'is-empty'}"><thead><tr><th>Waktu (WIB)</th><th>Bahan</th><th>Jenis</th><th class="amount">Jumlah</th><th>Pencatat</th><th>Pemasok</th><th></th></tr></thead><tbody>
 ${visible.map(r=>`<tr><td>${date(r.transaction_date)}<small>${esc(r.time)}</small></td><td><b>${esc(r.name)}</b></td><td><span class="kind">${arrow(r.type)} ${r.type==='masuk'?'Masuk':'Keluar'}</span></td><td class="amount">${num(r.quantity)} ${esc(r.unit)}</td><td>${esc(r.user)}</td><td>${esc(r.supplier||'-')}</td><td>${btn('record','Detail','more',r.id)}</td></tr>`).join('')||emptyRow}
 </tbody></table></div>${pager(rows.length)}`;
}
const group=key=>({bahan:S.items,pemasok:S.suppliers,kategori:S.categories,pengguna:S.users})[key];
function directory(){
 const list=group(page);
 let columns={pengguna:['Nama','Email','Peran'],kategori:['Nama kategori','Deskripsi','Jumlah bahan','Aksi'],pemasok:['Nama pemasok','Telepon','Alamat','Aksi']}[page];
 const emptyLabels={kategori:['Belum ada kategori','Buat kategori untuk mengelompokkan bahan baku.','kategori'],pemasok:['Belum ada pemasok','Simpan pemasok untuk pencatatan stok masuk.','pemasok'],pengguna:['Belum ada pengguna','Data pengguna yang tersedia akan tampil di sini.','pengguna']};
 const [emptyTitle,emptyDescription,emptyIcon]=emptyLabels[page];
 const emptyAction=A&&['kategori','pemasok'].includes(page)?plus(page):'';
 $('#content').innerHTML=`<div class="scroll"><table class="${list.length?'':'is-empty'}"><thead><tr>${columns.map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody>${list.map(row=>{
 const data=page==='pengguna'?[row.name,row.email,row.role]:page==='kategori'?[row.name,row.description,S.items.filter(i=>i.category_id==row.id).length]:[row.name,row.phone,row.address];
 return '<tr>'+data.map(x=>'<td>'+esc(x??'-')+'</td>').join('')+(page==='pengguna'?'':'<td>'+tools(page,row.id)+'</td>')+'</tr>';
 }).join('')||empty(emptyTitle,columns.length,emptyDescription,emptyAction,emptyIcon)}</tbody></table></div>`;
}
function show(heading,body){
 modal.innerHTML=`<div class="caption"><h2 id="dialogTitle">${esc(heading)}</h2><button aria-label="Tutup" data-cmd="close">${ikon('tutup',22)}</button></div><div class="dialogBody"><div id="error" role="alert" class="bad"></div>${body}</div>`;
 if(!modal.open)modal.showModal();
 $('select,input:not([type="hidden"])',modal)?.focus();
}
function form(key,body,id='',del=false,label='Simpan'){
 const tr=['masuk','keluar'].includes(key);
 const target=u[tr?'transaksi':key]+(id?'/'+encodeURIComponent(id):'');
 return `<form action="${esc(target)}" method="post" data-form="${key}">${csrf()}
 <input type="hidden" name="_form" value="${del?'remove':key}">
 <input type="hidden" name="_id" value="${esc(id)}">
 ${id?'<input type="hidden" name="_method" value="'+(del?'DELETE':'PUT')+'">':''}
 ${body}<div class="bottom">${btn('close','Batal','secondary')}<button type="submit" class="${del?'danger':'primary'}">${esc(label)}</button></div></form>`;
}
function info(p){
 const fields=[['Kategori',cat(p)],['Stok',num(p.current_stock)+' '+p.unit],['Minimum',num(p.minimum_stock)+' '+p.unit],['Status',grade(p)]];
 if(A)fields.push(['Harga beli','Rp'+num(p.purchase_price)]);
 show(p.name,details(fields)+`<div class="bottom">${btn('masuk',ikon('masuk')+'Stok masuk','primary',p.id)}${btn('keluar',ikon('keluar')+'Stok keluar','secondary',p.id)}</div>`);
}
function details(fields){
 return '<dl>'+fields.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v??'-')+'</dd>').join('')+'</dl>';
}
function transaction(key,id,old={}){
 if(!S.items.length) {
   show('Belum ada bahan',A?(S.categories.length?btn('bahan','Tambah bahan','primary'):btn('kategori','Tambah kategori','primary')):'Minta Admin menambahkan bahan terlebih dahulu.');
   return;
 }
 const masuk=key==='masuk';
 const token=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 const choices=S.items.map(p=>({id:p.id,name:p.name+' ('+p.code+')'}));
 show(masuk?'Stok masuk':'Stok keluar',form(key,`
 <input type="hidden" name="type" value="${key}"><input type="hidden" name="ref" value="${token}">
 <input type="hidden" name="unit" id="unit">
 <label>Bahan baku<select name="product_id" required><option value="">Pilih bahan</option>${options(choices,id)}</select></label>
 <label>Jumlah <span id="qtyUnit"></span><input inputmode="decimal" autocomplete="off" name="quantity" required maxlength="13" placeholder="0" value="${esc(old.quantity)}"></label>
 <div id="balance" aria-live="polite"></div>
 ${masuk?'<label>Pemasok (opsional)<select name="supplier_id"><option value="">Tanpa pemasok</option>'+options(S.suppliers,old.supplier_id)+'</select></label>':''}
 <label>Catatan (opsional)<input name="notes" maxlength="500" placeholder="${masuk?'Contoh: Kiriman pagi':'Contoh: Pemakaian bar'}" value="${esc(old.notes)}"></label>
 `,'',false,'Simpan transaksi'));
 const f=$('form',modal);
 const refresh=()=>{
  const p=find(S.items,f.elements.product_id.value),input=f.elements.quantity;
  const x=input.value.trim().replace(',','.');
  const q=Math.round(Number(x)*100);
  const after=p?Math.round(Number(p.current_stock)*100)+(masuk?q:-q):0;
  $('#unit').value=p?.unit||'';
  $('#qtyUnit').textContent=p?'('+p.unit+')':'';
  const err=!/^[0-9]{1,10}([.][0-9]{1,2})?$/.test(x)||q<=0?'Masukkan jumlah positif, maksimal dua angka desimal.':
        after<0?'Jumlah keluar melebihi stok yang tersedia.':after>999999999999?'Jumlah stok terlalu besar.':'';
  input.setCustomValidity(err);
  $('#balance').textContent=p?'Stok '+num(p.current_stock)+' '+p.unit+(err?(x?' — '+err:''):' → '+num(after/100)+' '+p.unit):'';
 };
 f.oninput=refresh;refresh();
}
function editor(key,id,old={}){
 if(!A)return;
 if(key==='bahan'&&!S.categories.length){
   show('Buat kategori dulu',btn('kategori','Tambah kategori','primary'));return;
 }
 const obj={...(find(group(key),id)||{}),...old};
 const field=(n,l,len,required=true,number=false)=>`<label>${l}<input name="${n}" maxlength="${len}" ${required?'required':''} value="${esc(obj[n]??(number?0:''))}" ${number?'type="number" min="0" max="9999999999.99" step="0.01"':''}></label>`;
 const name=field('name','Nama '+key,key==='kategori'?100:120);
 let body=key==='bahan'?
  name+'<div class="pair">'+field('code','Kode bahan',40)+'<label>Kategori<select name="category_id" required><option value="">Pilih kategori</option>'+options(S.categories,obj.category_id)+'</select></label></div><div class="pair">'+field('unit','Satuan',25)+field('minimum_stock','Stok minimum',13,true,true)+'</div>'+field('purchase_price','Harga beli per satuan (Rp)',13,true,true)+(id?'':'<p>Stok awal nol. Catat persediaan awal lewat Stok masuk.</p>'):
  key==='kategori'?name+field('description','Deskripsi (opsional)',500,false):
  name+field('phone','Telepon (opsional)',32,false)+field('address','Alamat (opsional)',500,false);
 show((id?'Ubah ':'Tambah ')+key,form(key,body,id));
}
function toggle(){
 const trigger=$('.topToggle');
 const mobile=matchMedia('(max-width:1000px)').matches;
 const state=document.body.classList.toggle(mobile?'open':'sidebar-collapsed');
 trigger.setAttribute('aria-expanded',String(mobile?state:!state));
 if(mobile){if(state)$('nav a').focus();else trigger.focus()}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(document.body.classList.contains('open')||document.body.classList.contains('sidebar-collapsed')))toggle()});
document.addEventListener('invalid',e=>{
 const field=e.target;
 if(!(field instanceof HTMLInputElement||field instanceof HTMLSelectElement||field instanceof HTMLTextAreaElement)||!field.willValidate)return;
 const validity=field.validity;
 const text=validity.valueMissing?'Kolom ini wajib diisi.':validity.typeMismatch?'Masukkan format yang valid.':validity.rangeUnderflow?'Nilai terlalu kecil.':validity.rangeOverflow?'Nilai melebihi batas.':validity.stepMismatch?'Sesuaikan nilai dengan interval yang diizinkan.':field.validationMessage;
 showFieldError(field,text||'Periksa kembali nilai ini.');
},true);
document.addEventListener('input',e=>{if(e.target.matches('#dialog input, #dialog select, #dialog textarea'))clearFieldError(e.target)});
document.addEventListener('change',e=>{if(e.target.matches('#dialog input, #dialog select, #dialog textarea'))clearFieldError(e.target)});
document.addEventListener('submit',e=>{
 const form=e.target;
 if(!(form instanceof HTMLFormElement)||!form.closest('aside')||form.getAttribute('action')!==u.logout)return;
 e.preventDefault();logoutForm=form;
 show('Keluar dari CoffeeStock?',`<p>Anda yakin ingin mengakhiri sesi ini?</p><div class="bottom dialogActions"><button type="button" class="secondary" data-cmd="close">Batal</button><button type="button" class="primary" data-cmd="confirmLogout">Keluar</button></div>`);
},true);
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-cmd]');
 if(!el){if(e.target.closest('nav a')&&document.body.classList.contains('open'))toggle();return}
 const {cmd,id}=el.dataset;
 if(cmd==='nav')toggle();
 if(cmd==='switch'&&S.demo){A=!A;S.me=S.users.find(user=>user.role===(A?'admin':'petugas'));init();return}
 if(cmd==='tab'){filter=id;index=0;stocks()}
 if(cmd==='next'||cmd==='prev'){index+=cmd==='next'?1:-1;page==='transaksi'?records():stocks()}
 if(cmd==='reset')init();
 if(cmd==='close')modal.close();
 if(cmd==='confirmLogout'&&logoutForm){const form=logoutForm;logoutForm=null;form.submit()}
 if(cmd==='print')window.print();
 if(cmd==='detail')info(find(S.items,id));
 if(cmd==='record'){
  const r=find(S.log,id);
  show(r.type==='masuk'?'Stok masuk':'Stok keluar',details([['Bahan',r.name],['Jumlah',num(r.quantity)+' '+r.unit],['Waktu',date(r.transaction_date)+' · '+r.time+' WIB'],['Pencatat',r.user],['Pemasok',r.supplier],['Catatan',r.notes],['Kode transaksi',r.transaction_code]]));
 }
 if(['bahan','pemasok','kategori'].includes(cmd))editor(cmd,id);
 if(cmd==='masuk'||cmd==='keluar')transaction(cmd,id);
 if(cmd==='remove'&&A){
   const row=find(group(page),id);
   show('Hapus '+page+'?',form(page,'<p>'+esc(row.name)+' akan dihapus.</p>',id,true,'Hapus'));
 }
});
modal.addEventListener('submit',e=>{
 const form=e.target;
 if(form.dataset.submitting==='true'){e.preventDefault();return}
 if(S.demo){
   e.preventDefault();
   try{
     S.save(form.dataset.form,Object.fromEntries(new FormData(form)));
     const action=new FormData(form).get('_form');
     modal.close();message(action==='remove'?'Data berhasil dihapus.':'Perubahan berhasil disimpan.');init();
   }catch(err){form.dataset.submitting='false';restoreSubmit(form);fail(err.message)}
   return;
 }
 form.dataset.submitting='true';
 const submit=$('button[type="submit"]',form);
 if(submit){submit.disabled=true;submit.setAttribute('aria-busy','true');submit.dataset.originalContent=submit.innerHTML;submit.innerHTML='<span class="buttonSpinner" aria-hidden="true"></span><span>Memproses...</span>'}
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!S.demo)location.reload()});
if(S.demo)window.addEventListener('hashchange',()=>{init();window.scrollTo(0,0)});
init();
})();
