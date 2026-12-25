export function mountHeader(ctx){
  const {icon,home,products,esc,api,read,save,profile,getCity,getCart,navigate,service}=ctx
  const $=s=>document.querySelector(s)
  const header=$('#header'),shade=$('#shade'),mobile=$('#mobile-nav')
  const categories=home.categories.filter(c=>products.some(p=>p.category===c.slug))
  const hasCategory=slug=>categories.some(c=>c.slug===slug)
  const navItems=[['percent','شگفت‌انگیزها','offers'],['basket','سوپرمارکت','search?category=market','market'],['gold','طلا و نقره','search?category=gold','gold'],['fire','پرفروش‌ترین‌ها','search?ids='+home.best.join(',')],['shirt','دیجی‌استایل','search?category=fashion','fashion']].filter(([, , ,slug])=>!slug||hasCategory(slug))
  const suggestionsList=[...new Set([...categories.slice(0,4).map(c=>c.title),...products.map(p=>p.brand).filter(b=>b&&b!=='متفرقه')])].slice(0,6)
  const logo='<img class="logo" src="./logo.svg" alt="دیجی‌کالا">'
  header.innerHTML=`<div class="header-row wide">
    <a class="logo-link" href="#/">${logo}</a>
    <div class="search-wrap">
      <form id="search" role="search"><button class="search-icon" aria-label="جستجو">${icon('search',21)}</button>
        <input type="search" placeholder="جستجو" aria-label="جستجو" autocomplete="off" maxlength="100" enterkeyhint="search">
        <kbd dir="ltr">Ctrl + K</kbd><button type="button" class="search-back" aria-label="بستن جستجو">${icon('close',20)}</button>
      </form>
      <div id="suggest" hidden></div>
    </div>
    <div class="tools">
      <button class="bell" data-service="notifications" aria-label="اعلان‌ها">${icon('bell')}</button>
      <button class="login" data-service="account"></button><i class="separator"></i>
      <a class="cart-link" aria-label="سبد خرید" href="#/cart">${icon('cart',24)}<span class="cart-count"></span></a>
    </div>
  </div>
  <div class="nav-row wide"><nav aria-label="منوی اصلی">
    <button class="departments" aria-expanded="false">${icon('menu',19)} دسته‌بندی کالاها</button><i class="separator"></i>
    ${navItems.map(([glyph,title,route])=>`<a href="#/${route}">${icon(glyph,17)}${title}</a>`).join('')}
    <i class="separator"></i><button data-service="seller">راهنمای فروش</button>
  </nav>
  <button class="city" data-service="city"></button></div>
  <div id="mega" hidden><div class="depart-list">${categories.map(c=>`<a data-cat="${esc(c.slug)}" href="#/search?category=${encodeURIComponent(c.slug)}"><img data-art="${esc(c.image)}" alt="">${esc(c.title)}</a>`).join('')}</div><div id="mega-detail"></div></div>`
  mobile.innerHTML=`<a href="#/" data-tab="home">${icon('home')}خانه</a><a href="#/categories" data-tab="categories">${icon('grid')}دسته‌بندی</a><a href="#/cart" data-tab="cart">${icon('cart')}<span class="cart-count"></span>سبد خرید</a><a href="#/offers" data-tab="offers">${icon('percent')}شگفت‌انگیز</a><button data-service="account">${icon('user')}حساب آزمایشی</button>`
  $('#floats').innerHTML=`<button class="support" data-service="help">${icon('support',22)} پشتیبانی</button>${hasCategory('market')?`<a class="groceries" href="#/search?category=market">${icon('basket',22)} سوپرمارکت</a>`:''}`
  const dept=$('.departments'),mega=$('#mega'),suggest=$('#suggest'),input=$('#search input'),form=$('#search')
  let request=0,overTimer,leaveTimer,typeTimer
  function hidePanels(){
    clearTimeout(overTimer);clearTimeout(leaveTimer);clearTimeout(typeTimer);request++
    mega.hidden=suggest.hidden=shade.hidden=true
    header.classList.remove('searching')
    dept.setAttribute('aria-expanded','false')
    if(document.activeElement===input)input.blur()
  }
  ctx.hidePanels=hidePanels
  function preview(slug){
    const c=categories.find(g=>g.slug===slug)
    const list=products.filter(p=>p.category===slug)
    const brands=[...new Set(list.map(p=>p.brand))].filter(b=>b&&b!=='متفرقه')
    const link='search?category='+encodeURIComponent(slug)
    mega.querySelectorAll('[data-cat]').forEach(a=>a.classList.toggle('active',a.dataset.cat===slug))
    $('#mega-detail').innerHTML=`<a href="#/${link}" class="cyan">همه محصولات ${esc(c.title)} ${icon('chevronLeft',17)}</a>
      <div class="mega-cols"><div><h3>گزیده کالاها ${icon('chevronLeft',16)}</h3>${list.slice(0,7).map(p=>`<a href="#/product/${p.id}">${esc(p.title)}</a>`).join('')}</div>
      <div><h3>برندها ${icon('chevronLeft',16)}</h3>${brands.slice(0,7).map(b=>`<a href="#/${link}&brand=${encodeURIComponent(b)}">${esc(b)}</a>`).join('')||`<a href="#/${link}">همه برندها</a>`}</div>
      <div><h3>راهنمای انتخاب ${icon('chevronLeft',16)}</h3>${[['ارزان‌ترین‌ها','cheap'],['بیشترین تخفیف','discount'],['گران‌ترین‌ها','expensive']].map(([t,s])=>`<a href="#/${link}&sort=${s}">${t}</a>`).join('')}<a href="#/${link}"><img data-art="${esc(c.image)}" alt="${esc(c.title)}"></a></div></div>`
  }
  function openMenu(){
    if(!mega.hidden)return
    if(!categories.length)return navigate('search')
    hidePanels();preview(categories[0].slug)
    mega.hidden=shade.hidden=false;dept.setAttribute('aria-expanded','true')
  }
  const delayClose=()=>{clearTimeout(overTimer);leaveTimer=setTimeout(()=>{if(!mega.hidden)hidePanels()},150)}
  dept.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){clearTimeout(leaveTimer);overTimer=setTimeout(openMenu,140)}}
  dept.onmouseleave=delayClose
  dept.onclick=e=>{if(mega.hidden)openMenu();else if(!e.detail||!matchMedia('(hover:hover)').matches)hidePanels()}
  mega.onmouseenter=()=>clearTimeout(leaveTimer)
  mega.onmouseleave=delayClose
  mega.querySelectorAll('[data-cat]').forEach(a=>{a.onmouseenter=a.onfocus=()=>preview(a.dataset.cat)})
  function remember(term){
    if(term)save('terms',[term,...read('terms',[]).filter(t=>t!==term)].slice(0,7))
  }
  function search(term){
    remember(term)
    hidePanels();navigate('search'+(term?'?q='+encodeURIComponent(term):''))
  }
  const chips=values=>`<div class="chips">${values.map(value=>`<button data-term="${esc(value)}">${esc(value)} ${icon('chevronLeft',16)}</button>`).join('')}</div>`
  function suggestions(){
    const q=input.value.trim()
    const id=++request
    clearTimeout(typeTimer)
    if(!q){
      const history=read('terms',[])
      suggest.innerHTML=`${history.length?`<div class="suggest-title">${icon('clock',19)} آخرین جستجوهای شما <button data-clear aria-label="پاک کردن سابقه">${icon('trash',18)}</button></div>${chips(history)}`:''}<div class="suggest-title">${icon('trend',19)} پیشنهادهای جستجو</div>${chips(suggestionsList)}`
      return
    }
    suggest.innerHTML='<div class="search-wait">در حال جستجو…</div>'
    typeTimer=setTimeout(async()=>{
      try{
        const data=await api('/api/products?limit=5&q='+encodeURIComponent(q))
        if(request!==id)return
        suggest.innerHTML=`<button class="search-all" data-term="${esc(q)}">${icon('search',20)} جستجوی «${esc(q)}» در همه کالاها ${icon('chevronLeft',16)}</button>${data.items.map(p=>`<a href="#/product/${p.id}"><img data-art="${esc(p.image)}" alt="">${esc(p.title)}${icon('chevronLeft',18)}</a>`).join('')||'<p class="search-wait">کالایی پیدا نشد. عبارت کوتاه‌تری را امتحان کنید.</p>'}`
      }catch{if(request===id)suggest.textContent='دسترسی به فروشگاه برقرار نشد.'}
    },140)
  }
  const openSearch=()=>{
    if(!suggest.hidden)return
    if(!mega.hidden)hidePanels()
    clearTimeout(overTimer)
    header.classList.add('searching')
    suggest.hidden=shade.hidden=false
    suggestions()
  }
  input.onfocus=openSearch;input.oninput=suggestions
  form.onsubmit=e=>{e.preventDefault();if(!input.value.trim()&&suggest.hidden)input.focus();else search(input.value.trim())}
  $('.search-back').onclick=hidePanels
  suggest.onclick=e=>{
    const btn=e.target.closest('button')
    if(btn?.hasAttribute('data-clear')){save('terms',[]);suggestions()}
    else if(btn?.dataset.term)search(btn.dataset.term)
    else if(e.target.closest('a'))remember(input.value.trim())
  }
  document.addEventListener('pointerdown',e=>{
    if(!shade.hidden&&!e.target.closest('.search-wrap,#mega,.departments'))hidePanels()
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')hidePanels()
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&!$('#modal').open){e.preventDefault();hidePanels();input.focus();input.select()}
  })
  let lastScroll=0
  window.addEventListener('scroll',()=>{
    const y=window.scrollY
    if(Math.abs(y-lastScroll)<5)return
    header.classList.toggle('compact',y>180&&y>lastScroll&&shade.hidden)
    $('#floats').classList.toggle('scrolled',y>420)
    lastScroll=y
  },{passive:true})
  return ()=>{
    const city=getCity(),user=profile()
    $('.city').innerHTML=`${icon('pin',18)}<span>${esc(city?'شهر '+city:'انتخاب شهر')}</span>${icon('chevronLeft',16)}`
    $('.login').innerHTML=user?`${icon('user',21)}<span>کاربر آزمایشی</span>${icon('chevronDown',16)}`:`${icon('login',22)}<span>حساب آزمایشی</span>`
    const count=getCart().reduce((n,p)=>n+p.quantity,0)
    document.querySelectorAll('.cart-count').forEach(b=>{b.hidden=!count;b.textContent=ctx.money(count)})
    mobile.querySelectorAll('a').forEach(a=>a.classList.toggle('current',a.dataset.tab===document.body.dataset.page))
    if(document.activeElement!==input)input.value=new URLSearchParams(location.hash.split('?')[1]).get('q')||''
    if(scrollY<150)header.classList.remove('compact')
  }
}
