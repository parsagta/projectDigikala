import './images.js'
import {icon} from './icons.js'
import {renderHome, openStory} from './home.js'
import {renderPayday} from './payday.js'
import {renderCheckout} from './checkout.js'
import {renderBrowse} from './browse.js'
import {mountFooter} from './footer.js'
import {showService} from './services.js'
import {mountHeader} from './header.js'

const $ = s=>document.querySelector(s)
const main=$('#main'), modal=$('#modal')
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const money = value=>Number(value).toLocaleString('fa-IR')
const read=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(('dk:' + new URL('.', import.meta.url).pathname + ':')+key))??defaultValue}catch{return defaultValue}}
const save=(key,value)=>{try{localStorage.setItem(('dk:' + new URL('.', import.meta.url).pathname + ':')+key,JSON.stringify(value))}catch{toast('ذخیره‌سازی در مرورگر امکان‌پذیر نیست.')}}
import {api} from './static-api.js'
let notice, refreshHeader=()=>{}, cleanup=()=>{}, key=0
function toast(message){
  clearTimeout(notice)
  const t=$('#toast')
  t.textContent=message
  t.classList.add('shown')
  notice=setTimeout(()=>t.classList.remove('shown'),3200)
}
function closeDialog(){ if(modal.open)modal.close() }
function dialog(title,html){
  modal.className=''
  modal.innerHTML=`<div class="dialog-heading"><h2 id="dialog-title">${esc(title)}</h2><button type="button" data-dismiss aria-label="بستن">${icon('close')}</button></div><div class="dialog-body">${html}</div>`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  return modal
}
modal.addEventListener('click',e=>{
  if(e.target.closest('[data-dismiss],a[href]'))closeDialog()
  if(e.target===modal){
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()
  }
})
const getCart=()=>read('cart',[]).filter(line=>ctx.byId?.has(line.id))
function setCart(rows){save('cart',rows);refreshHeader()}
const profile=()=>read('profile',null)
const setProfile=user=>{save('profile',user);refreshHeader()}
const getCity=()=>read('city','')
const setCity=city=>{save('city',city);refreshHeader()}
const isFavorite=id=>read('favorites',[]).includes(id)
function favorite(id){
  let list=read('favorites',[])
  const added=!list.includes(id)
  save('favorites',added?[id,...list]:list.filter(n=>n!==id))
  toast(added?'به علاقه‌مندی‌ها اضافه شد':'از علاقه‌مندی‌ها حذف شد')
  return added
}
function addCart(id,color=''){
  const p=ctx.byId.get(id),rows=getCart()
  if(!p||rows.reduce((n,r)=>r.id===id?n+r.quantity:n,0)>=p.stock)return toast('به سقف تعداد مجاز در سبد آزمایشی رسیدید.')
  const line=rows.find(r=>r.id===id&&r.color===color)
  if(line)line.quantity++
  else rows.push({id,quantity:1,color})
  setCart(rows)
  dialog('کالا به سبد خرید اضافه شد',`<div class="added">${icon('check',26)}<img data-art="${p.image}" alt=""><strong>${esc(p.title)}</strong></div><div class="pair"><button data-dismiss class="outline">ادامه خرید</button><a class="primary" href="#/cart">مشاهده سبد خرید ${icon('cart',19)}</a></div>`)
}

function carousel(html,extraClass=''){
  return `<div class="carousel ${extraClass}"><div class="track">${html}</div><button class="circle prev" aria-label="قبلی" data-scroll="1" hidden>${icon('chevronRight')}</button><button class="circle next" aria-label="بعدی" data-scroll="-1" hidden>${icon('chevronLeft')}</button></div>`
}
function updateArrows(track){
  const parent=track.parentElement
  const max=track.scrollWidth-track.clientWidth
  parent.querySelector(':scope > .prev').hidden=Math.abs(track.scrollLeft)<3
  parent.querySelector(':scope > .next').hidden=max-Math.abs(track.scrollLeft)<3
}
function setupCarousels(){
  document.querySelectorAll('.carousel > .track').forEach(track=>{
    updateArrows(track)
    track.onscroll=()=>updateArrows(track)
  })
}
window.addEventListener('resize',setupCarousels)
function timer(){return '<span class="countdown" dir="ltr" aria-label="زمان باقی‌مانده"></span>'}
let last=''
function tick(){
  const now=Date.now(),end=Date.parse(ctx.home?.offersUntil || 0)
  const remain=Math.max(0,Math.floor((end-now)/1000))
  if(!remain){
    document.querySelectorAll('.countdown').forEach(t=>{t.hidden=true})
    return
  }
  last=[Math.floor(remain/3600),Math.floor(remain%3600/60),remain%60].map(n=>'<b>'+String(n).padStart(2,'0').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])+'</b>').join('<i>:</i>')
  document.querySelectorAll('.countdown').forEach(t=>{if(t.innerHTML!==last)t.innerHTML=last})
}
setInterval(tick,1000)
function price(p){
  const off=p.oldPrice>p.price?(p.discountPercent||Math.round(100*(1-p.price/p.oldPrice))):0
  return `<div class="price-row">${off?`<b class="badge">${money(off)}٪</b>`:''}<span>${money(p.price)} <img alt="تومان" src="./toman.svg"></span></div><del>${off?money(p.oldPrice):''}</del>`
}
function card(p){
  return `<a href="#/product/${p.id}" class="product-card"><img class="product-photo" loading="lazy" data-art="${p.image}" alt="${esc(p.title)}"><h3>${esc(p.title)}</h3><div class="rating"><span>${p.shippingLabel?icon('truck',16)+' '+esc(p.shippingLabel):esc(p.brand)}</span>${p.rating?`<b>${money(p.rating)} ${icon('star',15)}</b>`:''}</div>${p.stock?price(p):'<strong class="unavailable">ناموجود</strong>'}</a>`
}
function navigate(path=''){
  const hash='#/'+path.replace(/^#?\/?/,'')
  closeDialog()
  if(location.hash===hash)render()
  else location.hash=hash
}
function service(name){showService(name,ctx)}
const ctx={icon,esc,money,api,read,save,toast,dialog,closeDialog,getCart,setCart,profile,setProfile,getCity,setCity,isFavorite,favorite,addCart,carousel,setupCarousels,price,timer,card,navigate,service}
function savedPage(type){
  const label=type==='favorites'?'علاقه‌مندی‌ها':'بازدیدهای اخیر'
  const list=read(type,[]).map(n=>ctx.byId.get(n)).filter(Boolean)
  main.innerHTML=`<section class="wrap saved"><h1>${label}</h1>${list.length?`<div class="saved-grid">${list.map(p=>card(p)).join('')}</div>`:`<div class="no-items">${icon(type==='favorites'?'heart':'clock',50)}<p>هنوز کالایی در این بخش ندارید.</p><a class="primary" href="#/search">مشاهده کالاها</a></div>`}</section>`
}
function article(index){
  const articles=ctx.home.articles
  const a=articles[index]
  main.innerHTML=`<section class="wrap editorial">${a?`<a class="cyan" href="#/mag">${icon('chevronRight',17)} خواندنی‌ها</a><h1>${esc(a.title)}</h1><img data-art="${a.image}" alt="${esc(a.title)}">${a.body.map(t=>`<p>${esc(t)}</p>`).join('')}<a class="primary" href="#/search?category=${a.category}">مشاهده محصولات مرتبط ${icon('chevronLeft',18)}</a>`:`<h1>خواندنی‌ها</h1><div class="articles">${articles.map((x,i)=>`<a href="#/mag/${i}"><img data-art="${x.image}" alt="">${x.title}</a>`).join('')}</div>`}</section>`
}
function categoriesPage(){
  main.innerHTML=`<section class="wrap all-cats"><h1>دسته‌بندی کالاها</h1><div>${ctx.home.categories.map(c=>`<a href="#/search?category=${c.slug}"><img data-art="${c.image}" alt="">${esc(c.title)}</a>`).join('')}</div></section>`
}
async function render(){
  const run=++key
  cleanup();cleanup=()=>{}
  closeDialog()
  ctx.hidePanels?.()
  const route=location.hash.replace(/^#\/?/,'')
  const [page]=route.split(/[/?]/)
  const isHome=!page
  document.body.dataset.page=page||'home'
  $('#campaign').hidden=!isHome
  $('#floats').hidden=['checkout','cart','product','order'].includes(page)
  scrollTo({top:0,behavior:'instant'})
  refreshHeader()
  const labels={offers:'شگفت‌انگیزها',cart:'سبد خرید',orders:'سفارش‌های من',checkout:'ثبت سفارش',order:'رسید سفارش',search:'جستجوی کالا',categories:'دسته‌بندی‌ها',favorites:'علاقه‌مندی‌ها',recent:'بازدیدهای اخیر',mag:'خواندنی‌ها'}
  const id=Number(route.split('/')[1])
  const p=page==='product'?ctx.byId.get(id):null
  const payday = /^landing\/payday\/?(?:\?|$)/.test(route)
  document.title=(p?.title||(payday?'حراج سرماه قسطی':labels[page])||'فروشگاه اینترنتی دیجی‌کالا')+' | نسخه تمرینی'
  if(p)save('recent',[id,...read('recent',[]).filter(n=>n!==id)].slice(0,25))
  if(isHome) cleanup=renderHome(ctx)
  else if(payday) renderPayday(ctx)
  else if(['search','product','offers'].includes(page))await renderBrowse(route,ctx)
  else if(['cart','checkout','orders','order'].includes(page))await renderCheckout(route,ctx)
  else if(['favorites','recent'].includes(page))savedPage(page)
  else if(page==='mag')article(id)
  else if(page==='categories')categoriesPage()
  else if(['help','account','city','seller'].includes(page)){
    history.replaceState(null,'','#/')
    await render()
    service(page)
    return
  } else main.innerHTML='<div class="no-items"><h1>صفحه پیدا نشد</h1><a class="cyan" href="#/">برگشت به صفحه اصلی</a></div>'
  if(run===key){setupCarousels();tick()}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-scroll],[data-service],[data-story],a[href]')
  if(!button)return
  const {scroll,service:action,story}=button.dataset
  if(scroll){
    const track=button.parentElement.querySelector('.track')
    track.scrollBy({left:Number(scroll)*track.clientWidth*.78,behavior:'smooth'})
  }else if(action){ctx.hidePanels?.();service(action)}
  else if(story!==undefined)openStory(Number(story),ctx)
  else if(button.matches('a[href^="#/"]')){
    ctx.hidePanels?.()
    if(button.hash===location.hash&&!e.ctrlKey&&!e.metaKey){e.preventDefault();render()}
  }
})
window.addEventListener('storage',()=>{refreshHeader();if(document.body.dataset.page==='cart')render()})
async function start(){
  try{
    const [home,catalog]=await Promise.all([api('/api/home'),api('/api/products?limit=500')])
    Object.assign(ctx,{home,products:catalog.items,byId:new Map(catalog.items.map(p=>[p.id,p]))})
    refreshHeader=mountHeader(ctx)
    mountFooter(ctx)
    window.addEventListener('hashchange',render)
    await render()
  }catch(error){
    console.error(error)
    main.innerHTML=`<div class="no-items"><p>بارگذاری فروشگاه انجام نشد. اتصال اینترنت را بررسی کنید.</p><button class="primary">تلاش دوباره</button></div>`
    main.querySelector('button').onclick=()=>location.reload()
  }
}
start()
