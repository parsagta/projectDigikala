const image=(src,alt='')=>`<img loading="lazy" data-art="${src}" alt="${alt}">`
const serviceLink=s=>{
  const body=`${image(s.image)}<span>${s.title}</span>`
  return s.route.startsWith('@')?`<button data-service="${s.route.slice(1)}">${body}</button>`:`<a href="#/${s.route}">${body}</a>`
}
function hero(slides,icon){
  return `<section class="hero" aria-label="جشنواره‌ها" aria-roledescription="اسلایدر">
    <div class="slide-stage">${slides.map((s,i)=>`<a class="slide ${s.mobile?.dark?'dark-banner ':''}${i===0?'active':''}" aria-hidden="${i!==0}" tabindex="${i===0?0:-1}" href="#/${s.route}">
      <picture>${s.mobile?`<source media="(max-width:700px)" data-art-set="${s.mobile.image}">`:''}
      <img data-art="${s.image}" alt="${s.title}" draggable="false" fetchpriority="${i===0?'high':'low'}"></picture>
      ${s.mobile?.title?`<span class="mobile-copy ${s.mobile.dark?'light-ink':''}" aria-hidden="true"><span>${s.mobile.brand}</span><strong>${s.mobile.title}</strong><small>${s.mobile.subtitle}</small><b>مشاهده ${icon('chevronLeft',12)}</b></span>`:''}
    </a>`).join('')}</div>
    <div class="slider-controls"><button class="circle" data-slide="-1" aria-label="بنر قبلی">${icon('chevronRight')}</button><button class="circle" data-slide="1" aria-label="بنر بعدی">${icon('chevronLeft')}</button></div>
    <div class="slide-dots">${slides.map((s,i)=>`<button aria-label="${s.title}" data-go="${i}" aria-current="${i===0}"></button>`).join('')}</div>
  </section>`
}
function setupHero(){
  const box=document.querySelector('.hero')
  const links=box.querySelectorAll('.slide'),dots=box.querySelectorAll('[data-go]')
  let index=0,startX=null,distance=0,handle
  function show(value){
    index=(value+links.length)%links.length
    links.forEach((a,i)=>{
      a.classList.toggle('active',i===index)
      a.setAttribute('aria-hidden',i!==index)
      a.tabIndex=i===index?0:-1
      dots[i].setAttribute('aria-current',i===index)
    })
  }
  function play(){
    clearInterval(handle)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      handle=setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog[open]')&&box.getBoundingClientRect().bottom>0)show(index+1)},5900)
  }
  box.onclick=e=>{
    if(Math.abs(distance)>36&&e.target.closest('.slide')){e.preventDefault();distance=0;return}
    const b=e.target.closest('button')
    if(b){show(b.hasAttribute('data-slide')?index+Number(b.dataset.slide):Number(b.dataset.go));play()}
  }
  box.onpointerdown=e=>{startX=e.clientX;distance=0;clearInterval(handle)}
  box.onpointerup=e=>{
    if(startX!==null){distance=e.clientX-startX;if(Math.abs(distance)>36)show(index+Math.sign(distance))}
    startX=null;play()
  }
  box.onpointercancel=()=>{startX=null;play()}
  box.onmouseenter=()=>clearInterval(handle)
  box.onmouseleave=play
  box.onfocusin=()=>clearInterval(handle)
  box.onfocusout=play
  play()
  return ()=>clearInterval(handle)
}
function ranked(title,ids,ctx){
  const {byId,money,icon,esc,carousel}=ctx
  const groups=[]
  for(let i=0;i<ids.length;i+=3){
    groups.push(`<div class="rank-col">${ids.slice(i,i+3).map((id,j)=>{
      const p=byId.get(id)
      return `<a href="#/product/${p.id}">${image(p.image)}<strong>${money(i+j+1)}</strong><span>${esc(p.title)}</span></a>`
    }).join('')}</div>`)
  }
  return `<section class="panel ranks"><div class="heading"><h2>${icon('fire',25)}${title}</h2><a href="#/search?ids=${ids.join(',')}" class="cyan">مشاهده همه</a></div>${carousel(groups.join(''))}</section>`
}
function suggestions(offset,ctx){
  return `<section class="panel picks">${ctx.home.suggestions.slice(offset,offset+4).map(({title,ids})=>{
    return `<div><h3>${ctx.esc(title)}</h3><p>پیشنهادهای دیجی‌کالا</p><div class="pick-grid">${ids.slice(0,4).map(id=>`<a href="#/product/${id}">${image(ctx.byId.get(id).image,ctx.esc(ctx.byId.get(id).title))}</a>`).join('')}</div><a href="#/search?ids=${ids.join(',')}" class="cyan">مشاهده ${ctx.icon('chevronLeft',16)}</a></div>`
  }).join('')}</section>`
}
function marketBar(ctx){
  const ids=ctx.home.market
  const maxDiscount=Math.max(...ids.map(id=>{const p=ctx.byId.get(id);return Math.round((1-p.price/p.oldPrice)*100)}))
  return `<a class="market-bar" href="#/search?category=market"><div>${image('./img/image-category/basket.png')}${image('./img/image-category/offer.png','شگفت‌انگیز سوپرمارکتی')}<b>تا ${ctx.money(maxDiscount)}٪ تخفیف</b></div><div class="market-thumbs">${ids.map(id=>{
    const p=ctx.byId.get(id),off=Math.round((1-p.price/p.oldPrice)*100)
    return `<span>${image(p.image,ctx.esc(p.title))}${off>0?`<b class="badge">${ctx.money(off)}٪</b>`:''}</span>`
  }).join('')}<strong><span>مشاهده همه کالاها</span> ${ctx.icon('arrowLeft',20)}</strong></div></a>`
}
export function openStory(index,ctx){
  const stories=ctx.home.stories
  const {dialog,icon,home,products}=ctx
  const s=stories[index]
  const cat=home.categories.find(c=>c.slug===s.category)
  const picks=products.filter(p=>p.category===s.category).slice(0,3)
  const modal=dialog(s.title,`<div class="story-preview">
    <div class="story-bg" data-art-bg="${s.image}"></div>
    <div class="story-pic">${image(s.image,s.title)}</div>
    <button class="circle prev" data-story="${(index+stories.length-1)%stories.length}" aria-label="استوری قبلی">${icon('chevronRight')}</button>
    <button class="circle next" data-story="${(index+1)%stories.length}" aria-label="استوری بعدی">${icon('chevronLeft')}</button>
    <a href="#/search?category=${cat.slug}">${cat.title} ${icon('chevronLeft',16)}</a></div><div class="story-links">${picks.map(p=>`<a href="#/product/${p.id}">${image(p.image,ctx.esc(p.title))}<span>${ctx.esc(p.title)}</span></a>`).join('')}</div>`)
  modal.classList.add('story-modal')
}
export function renderHome(ctx){
  const {home:h,icon,byId,esc,price,carousel,card,timer}=ctx
  const promos=(start,end)=>`<div class="promos ${end-start===2?'double':''}">${h.promos.slice(start,end).map(p=>`<a href="#/${p.route}">${image(p.image,ctx.esc(p.title))}</a>`).join('')}</div>`
  const featured=h.amazing.map(id=>{
    const p=byId.get(id)
    return `<a class="deal" href="#/product/${id}">${image(p.image)}<h3>${esc(p.title)}</h3>${price(p)}</a>`
  }).join('')
  const dealTitle=`<a class="deal-title" href="#/offers">${image('./img/incredible/img1.svg','پیشنهاد شگفت‌انگیز')}${timer()}${image('./img/incredible/img2.svg')}<span>مشاهده همه ${icon('chevronLeft',16)}</span></a>`
  const storyList=h.stories.map((s,i)=>`<button class="story" data-story="${i}"><span>${image(s.image)}</span><small>${s.title}</small></button>`).join('')
  const categories=Array.from({length:9},(_,i)=>`<div class="cat-col">${[h.categories[i],h.categories[i+9]].map(c=>`<a href="#/search?category=${c.slug}">${image(c.image)}<span>${c.title}</span></a>`).join('')}</div>`).join('')
  const brands=h.brands.map((b,i)=>`<button data-brand="${i}" aria-label="${b.title}">${image(b.image,b.title)}</button>`).join('')
  const sales=h.sale.map(id=>{const p=byId.get(id);return `<a href="#/product/${p.id}">${image(p.image,ctx.esc(p.title))}${price(p)}</a>`}).join('')
  const groups=[['همه',h.seasonal],...h.seasonTabs.filter(t=>t.ids.length).map(t=>[t.title,t.ids])]
  document.querySelector('#main').innerHTML=`${hero(h.slides,icon)}<div class="wrap home-sections">
    <section class="services" aria-label="خدمات دیجی‌کالا">${h.services.map(serviceLink).join('')}<button id="more-services"><i>${icon('more',19)}</i><span>بیشتر</span></button></section>
    <section class="deals" aria-label="پیشنهاد شگفت‌انگیز">${carousel(dealTitle+featured+`<a href="#/offers" class="all-deals"><span>${icon('arrowLeft',24)}</span>مشاهده همه</a>`)}</section>
    ${promos(0,4)}
    <section class="panel season"><div class="section-line"><h2>${esc(h.seasonTitle)}</h2><a class="cyan" href="#/search?ids=${h.seasonal.join(',')}">مشاهده همه ${icon('chevronLeft',16)}</a></div>
    <div class="season-tabs">${groups.map(([title],i)=>`<button data-season="${i}" aria-pressed="${!i}">${esc(title)}</button>`).join('')}</div><div id="season-grid"></div></section>
    ${marketBar(ctx)}
    <section class="stories" aria-label="استوری‌ها">${carousel(storyList)}</section>
    ${promos(4,8)}
    <section class="cats"><h2>خرید بر اساس دسته‌بندی</h2>${carousel(categories)}</section>
    ${promos(8,10)}
    <section class="panel brands"><h2>${image('./img/brands/iconstar.svg')} محبوب‌ترین برندها</h2>${carousel(brands)}</section>
    ${suggestions(0,ctx)}
    ${ranked('پرفروش‌ترین کالاها',h.best,ctx)}
    ${suggestions(4,ctx)}
    <section class="panel sale-products"><h2>${image('./img/amazing/sale.svg')}منتخب محصولات تخفیف و حراج</h2><div>${sales}</div></section>
    ${ranked('داغ‌ترین کالاها در زمان به‌روزرسانی',h.hot,ctx)}
    <section class="mag"><div class="section-line"><h2>خواندنی‌ها</h2><a class="cyan" href="#/mag">مطالب بیشتر در دیجی‌کالا مگ ${icon('chevronLeft',16)}</a></div>
    <div class="articles">${h.articles.map((a,i)=>`<a href="#/mag/${i}">${image(a.image)}${esc(a.title)}</a>`).join('')}</div></section>
  </div>`
  document.querySelector('#more-services').onclick=()=>{
    ctx.dialog('سرویس‌های دیجی‌کالا',`<div class="extra-services">${[...h.services,...h.more].map(serviceLink).join('')}</div>`)
  }
  function setGroup(index){
    document.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.season)===index))
    document.querySelector('#season-grid').innerHTML=carousel(groups[index][1].map(id=>card(byId.get(id))).join(''))
    ctx.setupCarousels()
  }
  setGroup(0)
  document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>setGroup(Number(b.dataset.season)))
  document.querySelectorAll('[data-brand]').forEach(b=>b.onclick=()=>{
    const brand=h.brands[b.dataset.brand]
    if(ctx.products.some(p=>p.brand===brand.title))ctx.navigate('search?brand='+encodeURIComponent(brand.title))
    else {
      const cat=h.categories.find(c=>c.slug===brand.category)
      ctx.dialog(brand.title,`<div class="no-brand">${image(brand.image,brand.title)}<p>در حال حاضر از این برند کالایی موجود نیست.</p><a href="#/search?category=${cat.slug}" class="cyan">مشاهده کالاهای ${cat.title} ${icon('chevronLeft',18)}</a></div>`)
    }
  })
  return setupHero()
}
