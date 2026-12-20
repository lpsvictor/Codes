{
const THEME = Array.isArray(window.MN_RAW);
const P = (THEME ? fromShop(window.MN_RAW) : window.MN_PRODUCTS.map(p=>({...p,src:'img/'+p.img+'.webp',avail:true}))).map(p => ({...p, slug: slug(p.brand)}));
// converte os produtos da Shopify (Liquid) para o formato do site
function fromShop(raw){
 const BR=['Carolina Herrera','Paco Rabanne','Giorgio Armani','Yves Saint Laurent','Lancôme','Ralph Lauren','Montblanc','Moschino','Versace','Dior'];
 const OV=window.MN_OVERRIDES||{};
 const tc=s=>s.toLowerCase().replace(/(^|\s|-)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
 return raw.filter(r=>r.src).map(r=>{
  const t=r.t, n=norm(t), o=OV[r.h]||{};
  const brand=o.brand||BR.find(b=>n.includes(norm(b)))||(norm(r.vendor)==='montnoir'?'MontNoir':r.vendor);
  const conc=o.conc||(/le parfum/.test(n)?'Le Parfum':/toilette/.test(n)?'Eau de Toilette':/parfum|parum|edp/.test(n)?'Eau de Parfum':'');
  const ml=o.ml!==undefined?o.ml:(+((n.match(/(\d{2,3})\s?ml/)||[])[1])||null);
  const gender=o.gender||(/feminin|woman|femme|girl|\bher\b/.test(n+' '+norm(r.d))?'Feminino':/masculin|homme|\bmen\b|\bman\b|boy/.test(n+' '+norm(r.d))?'Masculino':'Unissex');
  let name=o.name; if(!name){name=t;[brand,'perfume','feminino','masculino','eau de parfum','eau de toilette','eau de parum','le parfum',/\d+\s?ml/i].forEach(x=>{name=name.replace(x instanceof RegExp?x:new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),' ')});name=tc(name.replace(/\s*-\s*/g,' ').replace(/\s+/g,' ').trim())}
  return {h:r.h,src:r.src,brand,name,conc,ml,gender,price:r.price/100,compare:r.compare>r.price?r.compare/100:null,variant:r.var,avail:r.avail,created:r.created,d:(r.d||'').split(/\s*¶\s*|\n+/).map(s=>s.trim()).filter(Boolean)};
 });
}
const byH = Object.fromEntries(P.map(p => [p.h, p]));
const SHOP = THEME ? '' : 'https://montnoir.com.br';
const ASSET = window.MN_ASSET || '';
const LGSRC = s => THEME ? ASSET+'brand-'+s+'.webp' : 'img/brands/'+s+'.webp';
const PIC = h => byH[h]?.src || P[0]?.src || '';
const WA = '5573999807347';
const $ = s => document.querySelector(s);
const app = $('#app');

function slug(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// dinheiro em centavos inteiros
const cents = r => Math.round(r*100);
const fmt = c => (c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const off = p => p.compare && p.compare>p.price ? Math.floor((1-cents(p.price)/cents(p.compare))*100) : 0;
const spec = p => [p.conc, p.ml ? p.ml+' ml' : ''].filter(Boolean).join(' · ');
const NEW = P.reduce((m,p)=>p.created>m?p.created:m,'');
const isNew = p => p.created===NEW;
const MAXOFF = Math.max(...P.map(off));
// logos oficiais (Wikimedia Commons), largura x altura em px
const LOGO = {'carolina-herrera':[720,47],'dior':[302,120],'giorgio-armani':[720,80],'lancome':[497,120],'montblanc':[720,87],'moschino':[445,120],'paco-rabanne':[720,77],'ralph-lauren':[720,52],'versace':[720,94],'yves-saint-laurent':[720,71]};
// altura "óptica": logos largos ficam mais baixos, compactos mais altos, para todos pesarem igual
function logo(s, base=28, alt=''){const d=LOGO[s];if(!d)return '';const r=d[0]/d[1];const h=Math.max(base*.5,Math.min(base*1.35,base*Math.sqrt(4/r)));return `<img class="lg" src="${LGSRC(s)}" alt="${esc(alt)}" width="${Math.round(h*r)}" height="${Math.round(h)}" style="height:${h.toFixed(1)}px">`}

// armazenamento local (pode falhar em alguns navegadores)
const store = {get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cart = THEME ? [] : store.get('mn-cart',[]).filter(i=>P.some(p=>p.variant===i.v));
let favs = new Set(store.get('mn-favs',[]).filter(h=>byH[h]));
let F = {gender:[],brand:[],conc:[],ml:[],price:'',promo:false,sort:'rel'};
let Q = '';

const icon = {
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 l:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 5-7 7 7 7"/></svg>',
 r:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg>',
 truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="10" width="16" height="11"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 filter:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
 wa:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2 2 .9c-.2 1.2-1.2 2-2.4 1.8C11 15 9 13 8.5 9.7 8.3 8.5 9.1 7.5 10.3 7.3l.9 2z"/></svg>'
};

/* ---------- componentes ---------- */
function card(p){
 const o = off(p), fav = favs.has(p.h);
 return `<article class="card">
  <a class="im" href="#p-${p.h}" aria-label="${esc(p.brand+' '+p.name)}">
   <img src="${p.src}" alt="${esc(p.brand+' '+p.name)}" width="640" height="640" loading="lazy">
   ${o?`<span class="badge">-${o}%</span>`:''}
  </a>
  <button class="fav" data-fav="${p.h}" aria-pressed="${fav}" aria-label="${fav?'Remover dos':'Adicionar aos'} favoritos">${icon.heart}</button>
  <div class="br">${esc(p.brand)}</div>
  <a class="nm" href="#p-${p.h}">${esc(p.name)}</a>
  <div class="sp">${esc(spec(p))}</div>
  <div class="cp"><s>${off(p)?fmt(cents(p.compare)):''}</s><b>${fmt(cents(p.price))}</b></div>
  ${p.avail?`<button class="btn add" data-add="${p.h}">Adicionar</button>`:`<button class="btn add" disabled>Esgotado</button>`}
 </article>`;
}
function priceHtml(p){
 const o = off(p);
 return `<div class="price">${o?`<s>${fmt(cents(p.compare))}</s>`:''}<b>${fmt(cents(p.price))}</b>${o?`<span class="off">${o}% off</span>`:''}</div>`;
}
function rail(title, sub, list, link){
 if(!list.length) return '';
 return `<section class="sec wrap rv"><div class="sec-h"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${link?`<a class="more" href="${link}">Ver todos</a>`:''}</div>
 <div class="rail"><button class="rbtn p" aria-label="Anteriores">${icon.l}</button><div class="track">${list.map(card).join('')}</div><button class="rbtn n" aria-label="Próximos">${icon.r}</button></div></section>`;
}
const brands = () => [...new Set(P.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'pt')).map(b=>({b,n:P.filter(p=>p.brand===b).length,s:slug(b)}));
const brandGrid = () => `<div class="brands">${brands().map(b=>`<a href="#marca-${b.s}" aria-label="${esc(b.b)}"><span class="lw">${logo(b.s,30)}</span></a>`).join('')}</div>`;
const minPrice = l => fmt(Math.min(...l.map(p=>cents(p.price))));

/* ---------- home ---------- */
function home(){
 const fem = P.filter(p=>p.gender==='Feminino'), mas = P.filter(p=>p.gender==='Masculino');
 const deals = P.filter(off).sort((a,b)=>off(b)-off(a));
 const slides = [
  {k:'Ofertas', t:`Até ${MAXOFF}% off em <em>perfumes selecionados</em>`, p:'Preços especiais em Carolina Herrera, Lancôme, Dior, Armani e mais.', c:'Ver ofertas', l:'#ofertas', img:'carolina-herrera-212-heroes-forever-young-eau-de-toilette-90ml'},
  {k:'Novidades', t:'Chegaram à <em>MontNoir</em>', p:'Bad Boy Cobalt Électrique, MYSLF Le Parfum, Libre e outros lançamentos.', c:'Ver novidades', l:'#novidades', img:'carolina-herrera-bad-boy-cobalt-eau-de-parfum-electrique-100ml'},
  {k:'Para ela', t:'Fragrâncias que <em>marcam presença</em>', p:'Sì Intense, Very Good Girl, La Vie Est Belle e Joy Intense.', c:'Ver femininos', l:'#femininos', img:'giorgio-armani-si-intense-feminino-eau-de-parfum-100ml'}
 ];
 return `<section class="hero" aria-roledescription="carrossel" aria-label="Destaques">
  <div class="slides" id="slides">${slides.map((s,i)=>`<div class="slide" role="group" aria-roledescription="slide" aria-label="${i+1} de ${slides.length}">
   <div class="tx"><span class="k">${s.k}</span>${i?`<h2>${s.t}</h2>`:`<h1>${s.t}</h1>`}<p>${s.p}</p><div><a class="btn light" href="${s.l}">${s.c}</a></div></div>
   <div class="pic"><img src="${PIC(s.img)}" alt="" width="640" height="640" ${i?'loading="lazy"':'fetchpriority="high"'}></div></div>`).join('')}</div>
  <div class="hctl"><button id="hp" aria-label="Destaque anterior">${icon.l}</button><button id="hn" aria-label="Próximo destaque">${icon.r}</button>
   <div class="dots">${slides.map((s,i)=>`<button data-dot="${i}" aria-label="Ir para destaque ${i+1}"${i?'':' aria-current="true"'}></button>`).join('')}</div></div>
 </section>
 <section class="ben"><ul class="wrap">
  <li>${icon.truck}<span><b>Entregamos em todo o Brasil</b>Frete calculado no checkout</span></li>
  <li>${icon.lock}<span><b>Pagamento seguro</b>Checkout protegido da Shopify</span></li>
  <li>${icon.chat}<span><b>Atendimento pelo WhatsApp</b>(73) 99980-7347</span></li>
 </ul></section>
 <section class="sec wrap rv"><div class="club"><span class="mt" aria-hidden="true"></span><div><h2>Ganhe <em>${window.MN_WELCOME_PCT||5}% off</em> na primeira compra</h2><p>Crie sua conta no Clube MontNoir e receba seu cupom por e-mail e WhatsApp.</p></div><button class="btn" data-sign>Quero meu cupom</button></div></section>
 ${rail('Ofertas especiais', `Descontos de até ${MAXOFF}% sobre o preço de tabela`, deals, '#ofertas')}
 <section class="sec wrap rv"><div class="tiles">
  <a class="tile" href="#femininos"><div class="tt"><h3>Femininos</h3><p>${fem.length} fragrâncias · a partir de ${minPrice(fem)}</p><span class="more">Explorar</span></div><img src="${PIC('perfume-yves-saint-laurent-libre-feminino-eau-de-parfum-100ml')}" alt="" width="640" height="640" loading="lazy"></a>
  <a class="tile" href="#masculinos"><div class="tt"><h3>Masculinos</h3><p>${mas.length} fragrâncias · a partir de ${minPrice(mas)}</p><span class="more">Explorar</span></div><img src="${PIC('perfume-yves-saint-laurent-myslf-le-parfum-masculino-eau-de-parfum-100ml')}" alt="" width="640" height="640" loading="lazy"></a>
 </div></section>
 ${rail('Masculinos', 'Amadeirados, aromáticos e especiados', mas, '#masculinos')}
 ${rail('Femininos', 'Florais, ambarados e gourmands', fem, '#femininos')}
 <section class="sec wrap rv"><div class="sec-h"><div><h2>Presentes por <em>faixa de preço</em></h2><p>Encontre o perfume certo dentro do seu orçamento</p></div></div>
  <div class="chips">${PRICES.map(r=>`<button data-price="${r.k}"><small>${r.s}</small>${r.l}</button>`).join('')}</div></section>
 <section class="sec wrap rv"><div class="sec-h"><div><h2>Compre por <em>marca</em></h2><p>As maisons disponíveis na MontNoir</p></div><a class="more" href="#marcas">Ver todas</a></div>
  ${brandGrid()}</section>
 ${rail('Novidades', 'Os últimos perfumes cadastrados na loja', P.filter(isNew), '#novidades')}
 ${newsletter()}`;
}
const PRICES = [
 {k:'0-600',l:'Até R$ 600',s:'Presentes',min:0,max:600},
 {k:'600-800',l:'R$ 600 a R$ 800',s:'Presentes',min:600.01,max:800},
 {k:'800-1000',l:'R$ 800 a R$ 1.000',s:'Presentes',min:800.01,max:1000},
 {k:'1000-',l:'Acima de R$ 1.000',s:'Especiais',min:1000.01,max:1e9}
];
function newsletter(){
 return `<section class="news rv"><div class="wrap">
  <div class="nt"><span class="mt" aria-hidden="true"></span><h2>Receba lançamentos e <em>ofertas primeiro</em></h2><p>Novidades da MontNoir no seu e-mail, sem excesso de mensagens.</p></div>
  <form id="newsF" novalidate>
   <div class="f"><label class="sr" for="nEmail">E-mail</label><input id="nEmail" type="email" placeholder="Seu melhor e-mail" required autocomplete="email"><button class="btn light">Cadastrar</button></div>
   <label class="c"><input id="nOk" type="checkbox"> Aceito receber e-mails da MontNoir e sei que posso cancelar quando quiser.</label>
   <div class="msg" id="nMsg" role="status"></div>
  </form></div></section>`;
}

/* ---------- catálogo ---------- */
const VIEWS = {
 perfumes:{t:'Todos os perfumes',d:'Catálogo completo da MontNoir'},
 femininos:{t:'Perfumes femininos',d:'Florais, ambarados e gourmands',g:'Feminino'},
 masculinos:{t:'Perfumes masculinos',d:'Amadeirados, aromáticos e especiados',g:'Masculino'},
 ofertas:{t:'Ofertas',d:`Descontos de até ${MAXOFF}% sobre o preço de tabela`,promo:true},
 novidades:{t:'Novidades',d:'Os últimos perfumes cadastrados',nw:true},
 busca:{t:'Busca',d:''}
};
function base(view, b){
 let l = P;
 const v = VIEWS[view];
 if(b) l = l.filter(p=>p.slug===b);
 if(v?.g) l = l.filter(p=>p.gender===v.g);
 if(v?.promo) l = l.filter(off);
 if(v?.nw) l = l.filter(isNew);
 if(view==='busca' && Q){const w = norm(Q).split(/\s+/).filter(Boolean); l = l.filter(p=>{const s = norm(p.brand+' '+p.name+' '+p.conc+' '+p.gender);return w.every(x=>s.includes(x))});}
 return l;
}
function apply(l){
 const pr = PRICES.find(r=>r.k===F.price);
 l = l.filter(p=>(!F.gender.length||F.gender.includes(p.gender))&&(!F.brand.length||F.brand.includes(p.brand))&&(!F.conc.length||F.conc.includes(p.conc))&&(!F.ml.length||F.ml.includes(String(p.ml)))&&(!pr||(p.price>=pr.min&&p.price<=pr.max))&&(!F.promo||off(p)));
 const s = {
  rel:(a,b)=>P.indexOf(a)-P.indexOf(b),
  asc:(a,b)=>a.price-b.price, desc:(a,b)=>b.price-a.price,
  off:(a,b)=>off(b)-off(a), new:(a,b)=>b.created.localeCompare(a.created)
 }[F.sort];
 return [...l].sort(s);
}
function facets(l){
 const cnt = (k,v) => l.filter(p=>String(p[k])===String(v)).length;
 const grp = (title,key,vals,lab=x=>x) => vals.length<2&&!F[key].length ? '' : `<fieldset><legend>${title}</legend>${vals.map(v=>`<label><input type="checkbox" data-f="${key}" value="${esc(v)}"${F[key].includes(String(v))?' checked':''}> ${esc(lab(v))}<span>${cnt(key==='ml'?'ml':key,v)}</span></label>`).join('')}</fieldset>`;
 const uniq = k => [...new Set(l.map(p=>p[k]).filter(Boolean))].sort();
 return `${grp('Gênero','gender',uniq('gender'))}
 ${grp('Marca','brand',uniq('brand'))}
 ${grp('Concentração','conc',uniq('conc'))}
 ${grp('Volume','ml',[...new Set(l.map(p=>p.ml).filter(Boolean))].sort((a,b)=>a-b).map(String),v=>v+' ml')}
 <fieldset><legend>Preço</legend>${PRICES.map(r=>`<label><input type="radio" name="pr" data-f="price" value="${r.k}"${F.price===r.k?' checked':''}> ${r.l}<span>${l.filter(p=>p.price>=r.min&&p.price<=r.max).length}</span></label>`).join('')}${F.price?'<button class="clr" data-clear="price">Limpar preço</button>':''}</fieldset>
 <fieldset><legend>Promoção</legend><label><input type="checkbox" data-f="promo"${F.promo?' checked':''}> Só produtos com desconto<span>${l.filter(off).length}</span></label></fieldset>`;
}
function catalog(view, b){
 const v = VIEWS[view] || {};
 const bName = b && P.find(p=>p.slug===b)?.brand;
 const pool = base(view,b), list = apply(pool);
 const title = view==='busca' ? (Q?`Resultados para “${esc(Q)}”`:'Busca') : bName ? esc(bName) : v.t;
 const chips = [...['gender','brand','conc','ml'].flatMap(k=>F[k].map(x=>({k,x,l:k==='ml'?x+' ml':x}))),...(F.price?[{k:'price',x:F.price,l:PRICES.find(r=>r.k===F.price).l}]:[]),...(F.promo?[{k:'promo',x:'',l:'Com desconto'}]:[])];
 $('#filtBody').innerHTML = `<div class="fl">${facets(pool)}</div>`;
 $('#filtApply').textContent = `Ver ${list.length} ${list.length===1?'resultado':'resultados'}`;
 return `<div class="wrap fade"><nav class="crumb" aria-label="Você está em"><a href="#">Início</a> / ${bName?'<a href="#marcas">Marcas</a> / ':''}${title}</nav>
 ${brandBar(pool, b, view)}
 <div class="cat-h"><div>${bName?`<div class="bl">${logo(b,44,bName)}</div><h1 class="sr">${title}</h1>`:`<h1>${title}</h1>`}<p>${list.length} ${list.length===1?'produto':'produtos'}${v.d&&!bName?' · '+v.d:''}</p></div>
  <div class="tools"><button class="fbtn" id="openF">${icon.filter} Filtrar${chips.length?` (${chips.length})`:''}</button>
  <label class="sr" for="sort">Ordenar por</label><select class="sel" id="sort">
   ${[['rel','Relevância'],['asc','Menor preço'],['desc','Maior preço'],['off','Maior desconto'],['new','Mais recentes']].map(([k,l])=>`<option value="${k}"${F.sort===k?' selected':''}>${l}</option>`).join('')}</select></div></div>
 <div class="cat"><aside class="fl" aria-label="Filtros">${facets(pool)}</aside>
 <div>${chips.length?`<div class="act">${chips.map(c=>`<button data-rm="${c.k}" data-v="${esc(c.x)}" aria-label="Remover filtro ${esc(c.l)}">${esc(c.l)} ✕</button>`).join('')}<button data-clear="all" style="border:0;text-decoration:underline">Limpar tudo</button></div>`:''}
 ${list.length?`<div class="grid">${list.map(card).join('')}</div>`:`<div class="empty"><h2>Nenhum perfume encontrado</h2><p>${view==='busca'&&Q?'Tente buscar pelo nome da marca ou do perfume.':'Remova alguns filtros para ver mais opções.'}</p><a class="btn" href="#perfumes">Ver todos os perfumes</a></div>`}
 </div></div></div>`;
}
function brandBar(pool, b, view){
 // na página de uma marca, a barra navega entre marcas; nas demais, filtra a lista
 const src = b ? P : base(view);
 const list = brands().filter(x=>src.some(p=>p.brand===x.b));
 if(list.length<2) return '';
 const sel = x => b ? x.s===b : F.brand.length===1 && F.brand[0]===x.b;
 const all = b ? `<a class="bb${''}" href="#perfumes">Todas</a>` : `<button class="bb" data-brand="" aria-pressed="${!F.brand.length}">Todas</button>`;
 return `<div class="bbar" role="group" aria-label="Filtrar por marca">${all}${list.map(x=> b
  ? `<a class="bb" href="#marca-${x.s}" aria-current="${sel(x)?'page':'false'}" aria-label="${esc(x.b)}">${logo(x.s,20)}</a>`
  : `<button class="bb" data-brand="${esc(x.b)}" aria-pressed="${sel(x)}" aria-label="${esc(x.b)}">${logo(x.s,20)}</button>`).join('')}</div>`;
}
function brandsPage(){
 return `<div class="wrap fade"><nav class="crumb"><a href="#">Início</a> / Marcas</nav><div class="cat-h"><div><h1>Marcas</h1><p>Escolha uma maison para ver os perfumes</p></div></div>
 ${brandGrid()}</div>`;
}
function favPage(){
 const l = P.filter(p=>favs.has(p.h));
 return `<div class="wrap fade"><nav class="crumb"><a href="#">Início</a> / Favoritos</nav><div class="cat-h"><div><h1>Favoritos</h1><p>${l.length} ${l.length===1?'perfume salvo':'perfumes salvos'} neste navegador</p></div></div>
 ${l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<div class="empty"><h2>Sua lista está vazia</h2><p>Toque no coração de um perfume para guardá-lo aqui.</p><a class="btn" href="#perfumes">Explorar perfumes</a></div>`}</div>`;
}

/* ---------- produto ---------- */
let qty = 1;
function pdp(p){
 qty = 1;
 const o = off(p), fav = favs.has(p.h);
 const rel = P.filter(x=>x!==p&&x.gender===p.gender&&x.brand!==p.brand).slice(0,10);
 const same = P.filter(x=>x!==p&&x.brand===p.brand);
 const msg = encodeURIComponent(`Olá! Tenho uma dúvida sobre o ${p.brand} ${p.name}${p.ml?' '+p.ml+' ml':''}.`);
 const rows = [['Marca',p.brand],['Concentração',p.conc],['Volume',p.ml?p.ml+' ml':''],['Gênero',p.gender]].filter(r=>r[1]);
 return `<div class="wrap fade"><nav class="crumb" aria-label="Você está em"><a href="#">Início</a> / <a href="#${p.gender==='Feminino'?'femininos':'masculinos'}">${p.gender==='Feminino'?'Femininos':'Masculinos'}</a> / ${esc(p.name)}</nav>
 <div class="pdp">
  <div class="gal"><div class="zoom" id="zoom" role="button" tabindex="0" aria-label="Ampliar foto"><img src="${p.src}" alt="${esc(p.brand+' '+p.name)}" width="640" height="640"></div><p class="hint">Passe o mouse para ver de perto · clique para ampliar</p></div>
  <div class="pi">
   <a class="plg" href="#marca-${p.slug}" aria-label="Ver todos de ${esc(p.brand)}">${logo(p.slug,30,p.brand)}</a>
   <h1>${esc(p.name)}</h1>
   <div class="sp">${esc(spec(p))} · ${p.gender}</div>
   ${priceHtml(p)}
   ${o?`<div style="color:var(--sale);font-weight:600;font-size:15px">Você economiza ${fmt(cents(p.compare)-cents(p.price))}</div>`:''}
   ${p.avail?'<div class="stock">Disponível</div>':'<div class="stock" style="color:var(--sale)">Esgotado</div>'}
   <div class="buy" id="buy">
    <div class="qty" role="group" aria-label="Quantidade"><button data-q="-1" aria-label="Diminuir">−</button><output id="qv" aria-live="polite">1</output><button data-q="1" aria-label="Aumentar">+</button></div>
    ${p.avail?`<button class="btn" data-add="${p.h}" data-useqty>Adicionar ao carrinho</button>`:`<button class="btn" disabled>Esgotado</button>`}
    <button class="fv" data-fav="${p.h}" aria-pressed="${fav}" aria-label="${fav?'Remover dos':'Adicionar aos'} favoritos">${icon.heart}</button>
   </div>
   <a class="wa" href="https://wa.me/${WA}?text=${msg}" target="_blank" rel="noopener">${icon.wa} Tirar dúvidas pelo WhatsApp</a>
   <ul class="ship"><li>Entregamos em todo o Brasil; o frete é calculado no checkout.</li><li>Pagamento no checkout seguro da Shopify.</li></ul>
   <div class="desc">
    <details open><summary>Sobre a fragrância</summary><div class="in">${p.d.map(x=>`<p>${esc(x)}</p>`).join('')}</div></details>
    <details><summary>Ficha técnica</summary><div class="in"><table class="spec">${rows.map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td></tr>`).join('')}</table></div></details>
    <details><summary>Entrega e trocas</summary><div class="in"><p>Enviamos para todo o Brasil. Prazo e valor do frete aparecem no checkout, depois de informar o CEP.</p><p>Consulte a <a href="${SHOP}/policies/refund-policy" target="_blank" rel="noopener" style="text-decoration:underline">política de trocas e reembolso</a>.</p></div></details>
   </div>
  </div>
 </div></div>
 ${same.length?rail(`Mais de ${esc(p.brand)}`,'',same,'#marca-'+p.slug):''}
 ${rail('Você também pode gostar', `Outros perfumes ${p.gender==='Feminino'?'femininos':'masculinos'}`, rel, p.gender==='Feminino'?'#femininos':'#masculinos')}
 <div class="sticky-buy" id="sb"><div><b>${fmt(cents(p.price))}</b></div><button class="btn" data-add="${p.h}" data-useqty>Adicionar ao carrinho</button></div>`;
}

/* ---------- carrinho ---------- */
function saveCart(){store.set('mn-cart',cart);drawCart();}
async function cartApi(path,body){const r=await fetch((window.Shopify?.routes?.root||'/')+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','Accept':'application/json'},body:body?JSON.stringify(body):undefined});if(!r.ok){let m='Não foi possível atualizar o carrinho.';try{const j=await r.json();m=j.description||j.message||m}catch(e){}throw new Error(m)}return r.json()}
async function syncCart(){if(!THEME)return;try{const c=await cartApi('cart.js');cart=c.items.map(i=>({v:i.variant_id,q:i.quantity}))}catch(e){}drawCart()}
async function setQty(v,q){if(!THEME){const it=cart.find(x=>x.v==v);if(q<1)cart=cart.filter(x=>x.v!=v);else if(it)it.q=Math.min(q,10);saveCart();return}
 try{await cartApi('cart/change.js',{id:String(v),quantity:Math.max(0,q)})}catch(e){toast(e.message)}await syncCart()}
async function addToCart(h,q=1){
 const p = byH[h]; if(!p) return;
 if(THEME){try{await cartApi('cart/add.js',{items:[{id:p.variant,quantity:q}]})}catch(e){toast(e.message);return}await syncCart()}
 else{const it = cart.find(i=>i.v===p.variant);if(it) it.q = Math.min(it.q+q,10); else cart.push({v:p.variant,q:Math.min(q,10)});saveCart()}
 bump('#cartB');
 toast(`${p.name} foi para o carrinho`, 'Ver carrinho', openCart);
}
function drawCart(){
 const items = cart.map(i=>({...i,p:P.find(p=>p.variant===i.v)})).filter(i=>i.p);
 const n = items.reduce((s,i)=>s+i.q,0);
 $('#cartN').textContent = n||'';
 $('#cartB').setAttribute('aria-label',`Abrir carrinho, ${n} ${n===1?'item':'itens'}`);
 if(!items.length){
  $('#cartBody').innerHTML = `<div class="cempty"><h2 style="font-size:22px">Seu carrinho está vazio</h2><p>Que tal começar pelas ofertas?</p><a class="btn" href="#ofertas" data-close>Ver ofertas</a></div>`;
  $('#cartFoot').innerHTML = ''; return;
 }
 const sub = items.reduce((s,i)=>s+cents(i.p.price)*i.q,0);
 const save = items.reduce((s,i)=>s+(off(i.p)?(cents(i.p.compare)-cents(i.p.price))*i.q:0),0);
 $('#cartBody').innerHTML = items.map(i=>`<div class="li"><a href="#p-${i.p.h}" data-close><img src="${i.p.src}" alt="" width="84" height="84"></a>
  <div><div class="br">${esc(i.p.brand)}</div><a class="nm" href="#p-${i.p.h}" data-close>${esc(i.p.name)}</a><div class="sp" style="font-size:13px;color:var(--muted)">${esc(spec(i.p))}</div>
   <div class="qty" role="group" aria-label="Quantidade de ${esc(i.p.name)}"><button data-cq="${i.v}" data-d="-1" aria-label="Diminuir">−</button><output>${i.q}</output><button data-cq="${i.v}" data-d="1" aria-label="Aumentar"${i.q>=10?' disabled':''}>+</button></div>
   <button class="rm" data-rmv="${i.v}">Remover</button></div>
  <div class="tot">${off(i.p)?`<s>${fmt(cents(i.p.compare)*i.q)}</s>`:''}${fmt(cents(i.p.price)*i.q)}</div></div>`).join('');
 const link = THEME ? (window.Shopify?.routes?.root||'/')+'checkout' : `${SHOP}/cart/${items.map(i=>i.v+':'+i.q).join(',')}`;
 $('#cartFoot').innerHTML = `${save?`<div class="sum sv"><span>Você economiza</span><span>${fmt(save)}</span></div>`:''}
  <div class="sum"><span>Subtotal (${n} ${n===1?'item':'itens'})</span><b>${fmt(sub)}</b></div>
  <small>Frete e forma de pagamento são escolhidos no checkout.</small>
  <a class="btn" href="${link}"${THEME?'':' target="_blank" rel="noopener"'}>Finalizar compra</a>
  <button class="btn ghost" data-close>Continuar comprando</button>`;
}

/* ---------- interface ---------- */
let lastFocus;
function openD(id){lastFocus=document.activeElement;const d=$(id);d.classList.add('on');d.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>d.querySelector('.x')?.focus(),50)}
function closeD(d){d.classList.remove('on');d.setAttribute('aria-hidden','true');if(!document.querySelector('.drawer.on'))document.body.style.overflow='';lastFocus?.focus?.()}
function openCart(){$('#toast').classList.remove('on');drawCart();openD('#cartD')}
let tT;
function toast(msg, act, fn){const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>${act?`<button>${act}</button>`:''}`;if(act)t.querySelector('button').onclick=()=>{t.classList.remove('on');fn()};t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),3800)}
function bump(s){const e=$(s);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
function favCount(){$('#favN').textContent=favs.size||''}
function toggleFav(h){
 favs.has(h)?favs.delete(h):favs.add(h); store.set('mn-favs',[...favs]); favCount(); bump('#favB');
 document.querySelectorAll(`[data-fav="${h}"]`).forEach(b=>{const on=favs.has(h);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Remover dos':'Adicionar aos')+' favoritos')});
 if(location.hash==='#favoritos') render();
}

/* ---------- rotas (hash simples) ---------- */
function render(){
 if(window.MN_STATIC&&!location.hash.slice(1)){wire();return}
 const r = location.hash.slice(1);
 let html, title = 'MontNoir — perfumes importados';
 if(!r) html = home();
 else if(r.startsWith('p-') && byH[r.slice(2)]){const p=byH[r.slice(2)];html=pdp(p);title=`${p.brand} ${p.name} — MontNoir`}
 else if(r.startsWith('marca-')) html = catalog('perfumes', r.slice(6));
 else if(r==='marcas') html = brandsPage();
 else if(r==='favoritos') html = favPage();
 else if(VIEWS[r]) {html = catalog(r); title = (VIEWS[r].t)+' — MontNoir'}
 else html = home();
 app.innerHTML = html; document.title = title;
 document.querySelectorAll('#navL a').forEach(a=>a.toggleAttribute('aria-current',r!==''&&a.getAttribute('href').endsWith('#'+r)));
 wire();
}
let prevRoute = location.hash, keepF = false;
addEventListener('hashchange',()=>{
 const r = location.hash, catChange = !r.startsWith('#p-') && r!==prevRoute;
 if(keepF) keepF=false; else if(catChange && r!=='#busca') F = {gender:[],brand:[],conc:[],ml:[],price:'',promo:false,sort:'rel'};
 prevRoute = r;
 document.querySelectorAll('.drawer.on').forEach(closeD);
 render(); scrollTo({top:0}); app.focus({preventScroll:true});
});

function wire(){
 // carrosséis de produto
 document.querySelectorAll('.rail').forEach(rl=>{
  const t=rl.querySelector('.track'),p=rl.querySelector('.p'),n=rl.querySelector('.n');
  const up=()=>{p.disabled=t.scrollLeft<8;n.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-8};
  p.onclick=()=>t.scrollBy({left:-t.clientWidth*.9,behavior:'smooth'});n.onclick=()=>t.scrollBy({left:t.clientWidth*.9,behavior:'smooth'});
  t.addEventListener('scroll',up,{passive:true});up();
 });
 // hero
 const sl=$('#slides');
 if(sl){
  const dots=[...document.querySelectorAll('[data-dot]')],N=dots.length;let cur=0,timer;
  const go=i=>{cur=(i+N)%N;sl.scrollTo({left:sl.clientWidth*cur,behavior:'smooth'})};
  const mark=()=>{const i=Math.round(sl.scrollLeft/sl.clientWidth);cur=i;dots.forEach((d,k)=>d.toggleAttribute('aria-current',k===i));sl.children[i]?.classList.add('vis')};
  sl.addEventListener('scroll',()=>{clearTimeout(sl._t);sl._t=setTimeout(mark,80)},{passive:true});
  $('#hp').onclick=()=>{stop();go(cur-1)};$('#hn').onclick=()=>{stop();go(cur+1)};
  dots.forEach((d,i)=>d.onclick=()=>{stop();go(i)});
  sl.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){stop();go(cur+1)}if(e.key==='ArrowLeft'){stop();go(cur-1)}});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop=()=>clearInterval(timer);
  if(!reduce){timer=setInterval(()=>{if(!document.hidden&&!sl.matches(':hover'))go(cur+1)},7000);sl.addEventListener('pointerdown',stop,{once:true})}
  mark();
 }
 // zoom na foto do produto
 const z=$('#zoom');
 if(z){
  const img=z.querySelector('img');
  z.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=z.getBoundingClientRect();img.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;z.classList.add('z')});
  z.addEventListener('pointerleave',()=>z.classList.remove('z'));
  const open=()=>{$('#lbImg').src=img.src;$('#lbImg').alt=img.alt;$('#lb').showModal()};
  z.onclick=open;z.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  const sb=$('#sb'),buy=$('#buy');
  if(sb&&'IntersectionObserver'in window){const io=new IntersectionObserver(([en])=>sb.classList.toggle('on',!en.isIntersecting&&en.boundingClientRect.top<0));io.observe(buy)}
 }
 // revelação discreta
 if('IntersectionObserver'in window){const ro=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target)}}),{rootMargin:'0px 0px -60px'});document.querySelectorAll('.rv').forEach(e=>ro.observe(e))}
 else document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));
 // ordenação
 const so=$('#sort'); if(so) so.onchange=()=>{F.sort=so.value;render()};
 const of=$('#openF'); if(of) of.onclick=()=>openD('#filtD');
 // newsletter: nesta prévia não envia nada
 const nf=$('#newsF');
 adopt(nf,'mnNews');
 if(nf) nf.onsubmit=e=>{const m=$('#nMsg'),em=$('#nEmail').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){e.preventDefault();m.textContent='Digite um e-mail válido.';return}
  if(!$('#nOk').checked){e.preventDefault();m.textContent='Marque o consentimento para continuar.';return}
  if(THEME){nf.querySelector('[name="contact[email]"]').value=em;try{sessionStorage.setItem('mn-posted','news')}catch(e){}return}
  e.preventDefault();m.textContent='Prévia: nada foi enviado. No site final este e-mail entra na lista de clientes da Shopify, com o consentimento registrado.';nf.reset()};
}

// no tema, o próprio formulário visível vira o formulário da Shopify (copia action e campos ocultos),
// para o envio passar pela verificação anti-spam (CAPTCHA) da Shopify como num tema comum
function adopt(vis,srcId){const src=document.getElementById(srcId);if(!THEME||!vis||!src||vis.dataset.adopted)return;
 src.querySelectorAll('input').forEach(i=>{const c=i.cloneNode(true);c.type='hidden';vis.appendChild(c)});
 vis.setAttribute('action',src.getAttribute('action')||'/contact');vis.setAttribute('method','post');vis.setAttribute('accept-charset','UTF-8');vis.dataset.adopted='1'}
/* ---------- conta e cupom (prévia) ---------- */
// prévia: guarda o cadastro de demonstração no navegador. No tema: nenhum dado pessoal fica no navegador; só conta como membro
// quem a Shopify confirmou (cliente logado com a tag clube, ou volta do formulário com customer_posted=true)
if(THEME){try{localStorage.removeItem('mn-user')}catch(e){}}
let user = THEME ? (window.MN_CUSTOMER_CLUB ? {name:window.MN_CUSTOMER_NAME||'Cliente'} : store.get('mn-club', null)) : store.get('mn-user', null);
function accUI(){const n=$('#accN'),who=(THEME&&window.MN_CUSTOMER)?{name:window.MN_CUSTOMER.full||window.MN_CUSTOMER.email||'?'}:user;n.textContent=who?who.name.trim()[0].toUpperCase():'';$('#accB').setAttribute('aria-label',who?`Sua conta, ${who.name}`:'Entrar ou criar conta')}
function openSign(){const ok=!!user;$('#signF').hidden=ok;$('#signOk').hidden=!ok;if(ok){$('#okName').textContent=user.name.split(' ')[0]}$('#signD').showModal()}
const phoneFmt=v=>{const d=v.replace(/\D/g,'').slice(0,11);return d.length<3?d:d.length<8?`(${d.slice(0,2)}) ${d.slice(2)}`:`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`};
$('#sPhone').addEventListener('input',e=>{e.target.value=phoneFmt(e.target.value)});
adopt($('#signF'),'mnClub');
$('#signF').onsubmit=e=>{const err=$('#sErr'),fail=t=>{e.preventDefault();err.textContent=t};
 const name=$('#sName').value.trim(),email=$('#sEmail').value.trim(),ph=$('#sPhone').value.replace(/\D/g,'');
 if(name.length<2)return fail('Digite seu nome.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return fail('Digite um e-mail válido.');
 if(!/^\d{2}9\d{8}$/.test(ph))return fail('Digite um WhatsApp com DDD, ex.: (73) 99999-9999.');
 if(!$('#sOkEmail').checked&&!$('#sOkWa').checked)return fail('Escolha pelo menos um canal para receber o cupom.');
 err.textContent='';user={name,email,phone:'+55'+ph,okEmail:$('#sOkEmail').checked,okWa:$('#sOkWa').checked,at:new Date().toISOString()};
 if(THEME){const f=e.target,set=(n,v)=>{f.querySelector(`[name="${n}"]`).value=v};
  set('contact[email]',email);set('contact[first_name]',name);set('contact[phone]',user.phone);
  set('contact[tags]',['clube',user.okEmail?'aceita-email':'',user.okWa?'aceita-whatsapp':''].filter(Boolean).join(','));
  set('contact[accepts_marketing]',user.okEmail?'true':'false');
  try{sessionStorage.setItem('mn-posted','club');sessionStorage.setItem('mn-pending',name.split(' ')[0])}catch(e){}user=null;return}
 e.preventDefault();store.set('mn-user',user);accUI();$('#signF').hidden=true;$('#signOk').hidden=false;$('#okName').textContent=name.split(' ')[0];e.target.reset()};
$('#cupCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('#cupCode').textContent);$('#cupCopy').textContent='Copiado ✓'}catch(e){$('#cupCopy').textContent='Selecione e copie'}};
$('#okGo').onclick=()=>$('#signD').close();
document.querySelector('.sgx').onclick=()=>$('#signD').close();
$('#signD').addEventListener('click',e=>{if(e.target.id==='signD')$('#signD').close()});
// cartão da conta: cliente logado (tema) ou cadastrado na prévia vê "Olá, nome", e-mail, Pedidos e Perfil
function accCard(){let p=$('#accP');
 if(!p){const me=THEME?window.MN_CUSTOMER:{full:user.name,email:user.email},U=window.MN_ACCOUNT||{},esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  p=document.createElement('div');p.id='accP';p.setAttribute('role','dialog');p.setAttribute('aria-label','Sua conta');
  p.innerHTML=`<button class="x" aria-label="Fechar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <h3>Olá, ${esc(me.full||me.name||'cliente')}</h3><p class="em">${esc(me.email)}</p>
  <div class="bt"><a href="${esc(U.orders||'#')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M9 6V4h6v2M4 11h16"/></svg>Pedidos</a>
  <a href="${esc(U.profile||'#')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.3-2 3.2-3 5.5-3s4.2 1 5.5 3"/></svg>Perfil</a></div>
  ${U.logout?`<a class="out" href="${esc(U.logout)}">Sair da conta</a>`:''}`;
  document.body.appendChild(p);
  p.querySelector('.x').onclick=()=>p.classList.remove('on');
  if(!THEME)p.querySelectorAll('.bt a,.out').forEach(x=>x.onclick=e=>{e.preventDefault();toast('Prévia: no site, abre a página da conta na Shopify.')});
  document.addEventListener('click',e=>{if(p.classList.contains('on')&&!p.contains(e.target)&&!$('#accB').contains(e.target))p.classList.remove('on')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')p.classList.remove('on')});
  addEventListener('resize',()=>p.classList.remove('on'))}
 const r=$('#accB').getBoundingClientRect();p.style.top=(r.bottom+12)+'px';const rt=Math.max(12,innerWidth-r.right-12);p.style.right=(innerWidth-rt-p.offsetWidth<12?12:rt)+'px';
 p.classList.toggle('on')}
$('#accB').onclick=()=>{if(THEME?window.MN_CUSTOMER:user)accCard();else openSign()};
accUI();
// pop-up do Clube: aparece após 30 s de navegação somados na sessão, uma vez por sessão, e some por 3 dias se a pessoa fechar
(function(){
 const PCT=window.MN_WELCOME_PCT||5, member=user||window.MN_CUSTOMER_CLUB;
 document.querySelectorAll('[data-pct]').forEach(e=>e.textContent=PCT+'% off');
 if(member) return;
 let t0,shown,dis=0;try{t0=+sessionStorage.getItem('mn-t0')||Date.now();sessionStorage.setItem('mn-t0',t0);shown=sessionStorage.getItem('mn-pop');dis=+localStorage.getItem('mn-pop-off')||0}catch(e){t0=Date.now()}
 if(shown||Date.now()-dis<3*864e5) return;
 const fire=()=>{if(user||document.querySelector('.drawer.on')||$('#signD').open||$('#lb').open)return setTimeout(fire,5000);
  try{sessionStorage.setItem('mn-pop','1')}catch(e){}$('#signD').classList.add('pop');openSign()};
 setTimeout(fire,Math.max(0,30000-(Date.now()-t0)));
 $('#signD').addEventListener('close',()=>{if(!user)try{localStorage.setItem('mn-pop-off',Date.now())}catch(e){}});
})();
// no tema: some com os avisos de prévia e mostra o resultado do cadastro após o envio do formulário
if(THEME){document.querySelectorAll('.demo').forEach(e=>e.remove());
 const code=(window.MN_COUPON||'').trim();
 if(code){$('#cupCode').textContent=code}else{$('.cup')?.remove();const p=document.querySelector('#signOk .lgpd');if(p)p.textContent='Seu cupom de boas-vindas será enviado para o seu e-mail.'}
 let posted='';try{posted=sessionStorage.getItem('mn-posted')||'';sessionStorage.removeItem('mn-posted')}catch(e){}
 if(/customer_posted=true/.test(location.search)){if(posted==='club'){let nm='';try{nm=sessionStorage.getItem('mn-pending')||'';sessionStorage.removeItem('mn-pending')}catch(e){}user={name:nm||'Cliente'};store.set('mn-club',user);accUI();openSign()}else{setTimeout(()=>toast('Cadastro feito! Você vai receber nossas novidades.'),400)}}
 const lg=document.createElement('p');lg.className='lgpd';lg.innerHTML='Já tem conta? <a href="/account/login">Entrar</a>';$('#signF').appendChild(lg);
}

/* ---------- eventos globais ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a,[data-close]'); if(!t) return;
 if(t.hasAttribute('data-sign')){openSign();return}
 if(t.dataset.add!==undefined){e.preventDefault();addToCart(t.dataset.add,t.hasAttribute('data-useqty')?qty:1);
  if(t.classList.contains('add')){t.classList.add('ok');t.textContent='Adicionado ✓';setTimeout(()=>{t.classList.remove('ok');t.textContent='Adicionar'},1600)}return}
 if(t.dataset.fav){e.preventDefault();toggleFav(t.dataset.fav);return}
 if(t.dataset.q){qty=Math.max(1,Math.min(10,qty+ +t.dataset.q));$('#qv').textContent=qty;return}
 if(t.dataset.cq){const i=cart.find(x=>x.v==t.dataset.cq);if(i)setQty(i.v,Math.min(10,i.q+ +t.dataset.d));return}
 if(t.dataset.rmv){setQty(t.dataset.rmv,0);return}
 if(t.dataset.price){F={gender:[],brand:[],conc:[],ml:[],price:t.dataset.price,promo:false,sort:'asc'};if(location.hash==='#perfumes')render();else{keepF=true;location.hash='perfumes'}return}
 if(t.dataset.brand!==undefined){F.brand=t.dataset.brand?[t.dataset.brand]:[];render();return}
 if(t.dataset.rm){const k=t.dataset.rm;if(k==='price')F.price='';else if(k==='promo')F.promo=false;else F[k]=F[k].filter(x=>x!==t.dataset.v);render();return}
 if(t.dataset.clear){if(t.dataset.clear==='price')F.price='';else F={...F,gender:[],brand:[],conc:[],ml:[],price:'',promo:false};render();return}
 if(t.hasAttribute('data-close')||t.closest('[data-close]')){const d=t.closest('.drawer');if(d)closeD(d)}
 if(t.classList.contains('lbx'))$('#lb').close();
});
document.addEventListener('change',e=>{
 const i=e.target; if(!i.dataset.f) return;
 const k=i.dataset.f;
 if(k==='promo')F.promo=i.checked; else if(k==='price')F.price=i.value;
 else F[k]=i.checked?[...F[k],i.value]:F[k].filter(x=>x!==i.value);
 const fd=$('#filtD').classList.contains('on'); render(); if(fd){$('#filtD').classList.add('on')}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=document.querySelector('.drawer.on');if(d)closeD(d)}});
$('#cartB').onclick=openCart;
$('#menuB').onclick=()=>{$('#mnav').innerHTML=[...document.querySelectorAll('#navL a')].map(a=>`<a href="${a.getAttribute('href')}">${a.textContent}<span aria-hidden="true">›</span></a>`).join('')+'<a href="#favoritos">Favoritos<span aria-hidden="true">›</span></a>';openD('#menuD')};
$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')$('#lb').close()});

// cabeçalho compacto ao rolar
const hd=$('#hd'); addEventListener('scroll',()=>hd.classList.toggle('small',scrollY>120),{passive:true});
// barra de avisos
const ANN=['Entregamos em todo o Brasil',`Ofertas com até ${MAXOFF}% de desconto`,'Atendimento pelo WhatsApp (73) 99980-7347'];
let ai=0; if(!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(()=>{const s=$('#ann');s.style.opacity=0;setTimeout(()=>{ai=(ai+1)%ANN.length;s.textContent=ANN[ai];s.style.opacity=1},400)},5000);

// busca com sugestões
const q=$('#q'), sug=$('#sug'); let act=-1;
function suggest(){
 const v=norm(q.value.trim()); act=-1;
 if(!v){sug.classList.remove('on');q.setAttribute('aria-expanded','false');return}
 const w=v.split(/\s+/), l=P.filter(p=>{const s=norm(p.brand+' '+p.name);return w.every(x=>s.includes(x))}).slice(0,6);
 sug.innerHTML=l.length?l.map(p=>`<a href="#p-${p.h}" role="option"><img src="${p.src}" alt=""><span><small>${esc(p.brand)}</small>${esc(p.name)} · ${fmt(cents(p.price))}</span></a>`).join('')+`<a href="#busca" data-all style="justify-content:center;font-weight:700">Ver todos os resultados</a>`:`<div class="none">Nenhum perfume para “${esc(q.value)}”.</div>`;
 sug.classList.add('on');q.setAttribute('aria-expanded','true');
}
q.addEventListener('input',suggest);
q.addEventListener('focus',suggest);
q.addEventListener('keydown',e=>{const a=[...sug.querySelectorAll('a')];if(!a.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('act',i===act))}
 if(e.key==='Enter'&&act>=0){e.preventDefault();a[act].click()}
 if(e.key==='Escape'){sug.classList.remove('on')}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.srch'))sug.classList.remove('on')});
sug.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.hasAttribute('data-all')){e.preventDefault();doSearch()}sug.classList.remove('on')});
$('#srch').onsubmit=e=>{e.preventDefault();doSearch()};
function doSearch(){Q=q.value.trim();F={gender:[],brand:[],conc:[],ml:[],price:'',promo:false,sort:'rel'};sug.classList.remove('on');q.blur();if(location.hash==='#busca'){render();scrollTo({top:0})}else location.hash='busca'}

function routeShop(){
 if(!THEME)return;const t=window.MN_TEMPLATE||'index',path=location.pathname,root=window.Shopify?.routes?.root||'/';
 const go=h=>{history.replaceState(null,'',root+'#'+h)};
 if(t==='product'){const h=path.split('/products/')[1]?.split(/[/?#]/)[0];if(h&&byH[h])go('p-'+h)}
 else if(t==='collection'){const h=path.split('/collections/')[1]?.split(/[/?#]/)[0]||'';go({femininos:'femininos',masculinos:'masculinos',ofertas:'ofertas'}[h]||'perfumes')}
 else if(t==='list-collections')go('marcas');
 else if(t==='search'){Q=new URLSearchParams(location.search).get('q')||'';go('busca')}
 else if(t==='cart'){go('');setTimeout(openCart,300)}
 else if(t!=='index'){window.MN_STATIC=true}
}
// mantém filtros e busca quando a página é atualizada
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({F,Q}));
const start=d=>{if(d?.F)F=d.F;if(d?.Q)Q=d.Q;favCount();drawCart();syncCart();routeShop();render()};
hot?.ready?hot.ready(start):start(hot?.data??{});
}
