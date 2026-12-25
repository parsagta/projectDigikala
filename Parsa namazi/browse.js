const sorts = {popular:'پرفروش‌ترین',cheap:'ارزان‌ترین',expensive:'گران‌ترین',discount:'بیشترین تخفیف'}
const colorMap = {'سفید':'#fff','مشکی':'#202124','نقره‌ای':'#d6d7dc','خاکستری':'#808694','بنفش':'#894fa8','صورتی':'#f39daf','سبز':'#1aa075','زرد':'#ffc527','قرمز':'#e9384e','آبی':'#3278d6','سرمه‌ای':'#263258','قهوه‌ای':'#84563e','طلایی':'#dbb564','نارنجی':'#ff8824','فیروزه‌ای':'#20bcb8','کرم':'#ecdfc4','شفاف':'#f0fbfe','طوسی':'#aaaeb3'}
const priced = p => Number.isFinite(p.price) && p.price>0
const buyable = p => priced(p) && p.stock>0
const discount = p => priced(p) && Number.isFinite(p.oldPrice) && p.oldPrice > p.price ? (p.discountPercent||Math.round((1 - p.price/p.oldPrice)*100)) : 0
const digits = v => String(v).replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)&15).replace(/[,٬\s]/g,'')
const url = (page,params) => page + (params.size?'?'+params.toString():'')
const link = (path,values={}) => '#/'+url(path,new URLSearchParams(values))
const readReviews = key => {
  try {
    const value = JSON.parse(localStorage.getItem(key)||'[]')
    return Array.isArray(value)?value.filter(r=>r && typeof r.body==='string' && r.rating>=1 && r.rating<=5):[]
  } catch { return [] }
}

export async function renderBrowse(route,ctx) {
  const [path,query=''] = route.split('?')
  const root = document.createElement('div')
  root.className = 'br-wrap'
  const main = document.querySelector('#main')
  main.replaceChildren(root)
  root.innerHTML = '<div class="br-loading" role="status">در حال دریافت کالاها…</div>'
  try {
    if(path.startsWith('product/')) return await productView(path.slice(8),ctx,root)
    return await listing(path,new URLSearchParams(query),ctx,root)
  } catch (err) {
    if(!root.isConnected) return
    root.innerHTML = `<div class="br-empty"><h2>${ctx.esc(err.message || 'دریافت اطلاعات ممکن نشد.')}</h2><button class="br-action">تلاش دوباره</button><a href="#/">بازگشت به فروشگاه</a></div>`
    root.querySelector('button').onclick = () => renderBrowse(route,ctx)
  }
}

function offerRows(ctx,params) {
  const {card,products,carousel,icon,home,esc} = ctx
  const deals = products.filter(p=>buyable(p) && discount(p)>0)
  const category = params.get('category')
  const cats = home.categories.filter(c=>deals.some(p=>p.category===c.slug))
  const categories = `<div class="br-categories">${carousel(`<a class="br-category ${!category?'br-on':''}" href="#/offers"><span>${icon('percent',34)}</span>همه دسته‌ها</a>` + cats.map(c=>`<a class="br-category ${category===c.slug?'br-on':''}" href="${link('offers',{category:c.slug})}"><img alt="" data-art="${esc(c.image)}">${esc(c.title)}</a>`).join(''),'br-cat-slider')}</div>`
  const head = `<div class="br-hero"><h1>${icon('percent',30)} پیشنهادهای شگفت‌انگیز</h1></div>`
  if([...params.keys()].some(k=>k!=='offer' && k!=='limit')) return head+categories
  if (!deals.length) return head
  const special = deals.slice(0,10)
  const more = deals.slice(10).sort((a,b)=>discount(b)-discount(a)).slice(0,10)
  return `${head}<section class="br-offer"><div class="br-offer-title"><div><img data-art="./img/incredible/img2.svg" alt=""><h2>منتخب تخفیف‌ها</h2></div></div>${carousel(special.map(p=>card(p)).join(''),'br-shelf')}</section>${categories}${more.length?`<section class="br-related br-soon"><h2>${icon('percent',23)} تخفیف‌های بیشتر</h2>${carousel(more.map(p=>card(p)).join(''),'br-shelf')}</section>`:''}`
}

async function listing(path,params,ctx,root) {
  const {home,api,products,esc,icon,card,money,navigate} = ctx
  const offers = path==='offers'
  if(offers) params.set('offer','1')
  const get = key=>params.get(key)||''
  const pageSize = 20
  const page = Math.max(1,Math.floor(Number(get('page'))||1))
  const options = new URLSearchParams(params)
  options.set('limit',String(pageSize))
  options.set('page',String(page))
  const data = await api('/api/products?'+options.toString())
  if(!root.isConnected) return
  const pages = Math.ceil(data.total/pageSize)
  const routeFor = updates => {
    const next = new URLSearchParams(params)
    next.delete('page')
    for (const [key,value] of Object.entries(updates)) {
      if(value) next.set(key,value)
      else next.delete(key)
    }
    return url(path,next)
  }
  const cat = home.categories.find(c=>c.slug===get('category'))
  const selectedBrands = params.getAll('brand').flatMap(v=>v.split(',')).filter(Boolean)
  const brands = [...new Set([...selectedBrands,...products.filter(p=>(!cat||p.category===cat.slug)&&(!offers||discount(p))).map(p=>p.brand).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'fa'))
  const title = get('q')?`نتایج جست‌وجوی «${esc(get('q'))}»`:cat?esc(cat.title):get('brand')?`محصولات ${esc(selectedBrands.join('، '))}`:offers?'همه شگفت‌انگیزها':get('ids')?'کالاهای منتخب':'همه کالاها'
  const reset = new URLSearchParams()
  for(const key of ['q','ids']) if(params.has(key)) reset.set(key,get(key))
  const check = (key,label) => `<label class="br-check">${label}<input name="${key}" type="checkbox" value="1" ${get(key)==='1'?'checked':''}></label>`
  const filterCount = ['category','brand','min','max','available',...(offers?[]:['offer'])].filter(get).length
  const filters = `<aside class="br-filters"><div class="br-split"><strong>فیلترها</strong><a class="br-link" href="#/${url(path,reset)}">حذف فیلترها</a></div><form>
    <label class="br-field">دسته‌بندی<select name="category"><option value="">همه دسته‌ها</option>${home.categories.filter(c=>products.some(p=>p.category===c.slug && (!offers||discount(p)>0))).map(c=>`<option value="${esc(c.slug)}" ${c.slug===cat?.slug?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
    <details ${selectedBrands.length || brands.length<=6?'open':''}><summary>برند ${selectedBrands.length?'('+money(selectedBrands.length)+')':''}${icon('chevronDown',17)}</summary><div class="br-brands">${brands.map(b=>`<label><input name="brand" type="checkbox" value="${esc(b)}" ${selectedBrands.includes(b)?'checked':''}>${esc(b)}</label>`).join('')}</div></details>
    <div class="br-range"><strong>محدوده قیمت <small>تومان</small></strong>${[['min','از'],['max','تا']].map(([key,label])=>`<label>${label}<input inputmode="numeric" dir="ltr" placeholder="${key==='min'?'۰':'بدون سقف'}" value="${esc(get(key))}" name="${key}"></label>`).join('')}</div>
    ${check('available','قابل افزودن به سبد')}${offers?'':check('offer','فقط کالاهای تخفیف‌دار')}
    <p class="br-error" role="alert"></p><button class="br-action" type="submit">اعمال فیلترها</button></form></aside>`
  const sort = `<div class="br-sort">${icon('sort',19)}<label for="br-sort">مرتب‌سازی</label><select id="br-sort"><option value="">پیشنهاد فروشگاه</option>${Object.entries(sorts).map(([value,label])=>`<option value="${value}" ${get('sort')===value?'selected':''}>${label}</option>`).join('')}</select></div>`
  const pageLink = (num,label) => `<a href="#/${routeFor({page:num===1?'':num})}" ${num===page?'aria-current="page"':''}>${label}</a>`
  const visiblePages = Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-page)<=2)
  const pagination = pages>1?`<nav class="br-pages" aria-label="صفحات کالاها">${page>1?pageLink(page-1,icon('chevronRight',19)):''}${visiblePages.map((n,i)=>(i&&n-visiblePages[i-1]>1?'<span>…</span>':'')+pageLink(n,money(n))).join('')}${page<pages?pageLink(page+1,icon('chevronLeft',19)):''}</nav>`:''
  const empty = offers && !products.some(p=>buyable(p)&&discount(p)>0) ? `<div class="br-empty">${icon('percent',44)}<h2>در این فهرست تخفیفی ثبت نشده است</h2><a class="br-link" href="#/search">مشاهده همه کالاها</a></div>` : `<div class="br-empty">${icon('search',44)}<h2>کالایی پیدا نشد</h2><p>عبارت جست‌وجو یا فیلترهای انتخاب‌شده را تغییر دهید.</p><a class="br-link" href="#/${path}">مشاهده همه کالاها</a></div>`
  root.innerHTML = `${offers?offerRows(ctx,params):`<div class="br-crumb"><a href="#/">دیجی‌کالا</a> / <a href="#/search">همه کالاها</a>${cat?' / '+esc(cat.title):''}</div>`}
    <div class="br-split br-heading"><h2>${title}</h2><span>${money(data.total)} کالا</span></div>
    <div class="br-layout"><button class="br-toggle" aria-expanded="false">${icon('filter',17)} فیلترها ${filterCount?'('+money(filterCount)+')':''}</button>${filters}<section class="br-results">${sort}${data.items.length?`<div class="br-grid">${data.items.map(p=>card(p)).join('')}</div>${pagination}`:empty}</section></div>`
  const toggle = root.querySelector('.br-toggle')
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
  root.querySelector('#br-sort').onchange = event => navigate(routeFor({sort:event.target.value}))
  const form = root.querySelector('form')
  form.onsubmit = event => {
    event.preventDefault()
    const fields = new FormData(form)
    const min = digits(fields.get('min')), max = digits(fields.get('max'))
    if(!/^\d*$/.test(min)||!/^\d*$/.test(max)||!Number.isSafeInteger(+min)||!Number.isSafeInteger(+max)||(max&&+min>+max)) {
      form.querySelector('.br-error').textContent='حداقل و حداکثر قیمت را درست وارد کنید.'
      return
    }
    const next = routeFor({category:fields.get('category'),brand:fields.getAll('brand').join(','),available:fields.get('available'),offer:offers?'1':fields.get('offer'),min,max})
    if(url(path,params)===next) toggle.setAttribute('aria-expanded','false')
    else navigate(next)
  }
}

async function productView(id,ctx,root) {
  const {api,esc,money,home,icon,products,card,carousel,dialog,toast} = ctx
  if(!/^\d+$/.test(id)) throw new Error('کالای مورد نظر پیدا نشد.')
  const p = await api('/api/products/'+id)
  if(!root.isConnected) return
  const cat = home.categories.find(c=>c.slug===p.category)
  const categoryLink = `<a href="${link('search',{category:p.category})}">${esc(cat?.title||p.category)}</a>`
  const brandLink = p.brand?`<a class="br-link" href="${link('search',{brand:p.brand})}">${esc(p.brand)}</a>`:''
  const colors = Array.isArray(p.colors) ? [...new Set([p.defaultColor,...p.colors].filter(c=>typeof c==='string' && c.trim()))] : []
  let source = ''
  try {
    const u = new URL(p.sourceUrl)
    if (u.protocol==='https:' && !u.username && !u.password) source=u.href
  } catch { /* A source URL is optional for imported products. */ }
  const sourceAnchor = source ? `<a href="${esc(source)}" class="br-link" target="_blank" rel="noopener noreferrer">قیمت روز در دیجی‌کالا ${icon('arrowLeft',15)}</a>` : ''
  const available = buyable(p)
  const off = discount(p)
  const related = products.filter(other=>other.id!==p.id && other.category===p.category)
  if (!related.length) related.push(...products.filter(other=>other.id!==p.id && other.stock && discount(other)>0).slice(0,8))
  const reviewsKey = ('dk:' + new URL('.', import.meta.url).pathname + ':reviews-')+p.id
  const reviews = readReviews(reviewsKey)
  const specs = [
    ...(brandLink?[['برند',brandLink]]:[]), ['دسته‌بندی',categoryLink],
    ['شناسه کالا',`<bdi>${esc(p.dkp||p.id)}</bdi>`],
    ...(colors.length?[['رنگ‌ها',esc(colors.join('، '))]]:[]),
    ...(p.seller?[['فروشنده',esc(p.seller)]]:[]),
    ...(p.warranty?[['گارانتی یا ضمانت',esc(p.warranty)]]:[]),
    ...(p.defaultColor?[['رنگ مرتبط با قیمت',esc(p.defaultColor)]]:[]),
    ...(p.variantId?[['شناسه تنوع کالا',esc(p.variantId)]]:[]),
    ...(sourceAnchor?[['منبع اطلاعات',sourceAnchor]]:[])
  ]
  const colorForm = colors.length?`<fieldset class="br-colors"><legend>رنگ <b>${esc(colors[0])}</b></legend>${colors.map((color,i)=>`<label title="${esc(color)}"><input type="radio" name="br-color" value="${esc(color)}" ${i===0?'checked':''} aria-label="${esc(color)}"><span style="--swatch:${colorMap[color]||'#eee'}">${icon('check',17)}</span></label>`).join('')}</fieldset>`:''
  root.innerHTML = `<div class="br-crumb"><a href="#/">دیجی‌کالا</a> / ${categoryLink}${brandLink?` / ${brandLink}`:''}</div>
    <div class="br-detail">
      <section class="br-gallery"><div class="br-tools"><button aria-label="افزودن به علاقه‌مندی‌ها" title="علاقه‌مندی‌ها" aria-pressed="${ctx.isFavorite(p.id)}" data-br-fav>${icon('heart',25)}</button><button title="اشتراک‌گذاری" aria-label="اشتراک‌گذاری" data-br-share>${icon('share',23)}</button></div>
        <button class="br-picture" aria-label="نمایش تصویر بزرگ"><img data-art="${esc(p.image)}" alt="${esc(p.title)}"><span>${icon('zoom',22)}</span></button>
      </section>
      <section class="br-details">${off?`<strong class="br-deal">${icon('percent',18)} پیشنهاد شگفت‌انگیز</strong>`:''}<h1>${esc(p.title)}</h1>
        <div class="br-rating">${source && Number.isFinite(p.rating) && p.rating>0 && p.rating<=5?`${icon('star',17)} ${money(p.rating)} <small>${p.ratingCount>0?`(${money(p.ratingCount)} امتیاز)`:'از ۵'}</small>`:''}<button class="br-link" data-br-comments>دیدگاه‌ها</button></div>
        ${colorForm}<h2>ویژگی‌ها</h2><div class="br-facts">${specs.slice(0,3).map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div><button class="br-see" data-br-specs>مشاهده مشخصات ${icon('chevronLeft',17)}</button>
      </section>
      <aside class="br-seller"><h2>${p.seller?'فروشنده':'خرید کالا'}</h2>
        ${p.seller?`<div class="br-merchant">${icon('store',22)}<strong>${esc(p.seller.trim())}</strong></div>`:''}
        ${p.warranty?`<div class="br-guarantee">${icon('shield',21)}<span>${esc(p.warranty.trim().replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]))}</span></div>`:''}
        ${!p.seller?`<div class="br-merchant">${icon('box',22)}${p.brand?`<span>برند <strong>${esc(p.brand)}</strong></span>`:categoryLink}</div>`:''}
        ${sourceAnchor?`<div class="br-stock">${icon('trend',20)}${sourceAnchor}</div>`:''}
        <div class="br-purchase"><div>${priced(p)?`${off?`<div class="br-was"><del>${money(p.oldPrice)}</del><b>${money(off)}٪</b></div>`:''}<strong>${money(p.price)} <small>تومان</small></strong>`:'قیمت ثبت نشده'}</div>
          <button class="br-action" data-br-buy ${available?'':'disabled'}>${available?'افزودن به سبد خرید':'ناموجود'}</button></div>
      </aside>
    </div>
    ${p.description && source && p.description!==p.title?`<section class="br-content"><h2>معرفی</h2><p>${esc(p.description)}</p></section>`:''}
    <section class="br-content" data-br-target="specs"><h2>مشخصات کالا</h2><dl>${specs.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></section>
    <section class="br-content" data-br-target="comments"><h2>دیدگاه‌های شخصی این مرورگر</h2><div class="br-opinions"><form class="br-review"><label>امتیاز شما<select name="rating">${[5,4,3,2,1].map(n=>`<option value="${n}">${money(n)} از ۵</option>`).join('')}</select></label><label>دیدگاه شما<textarea name="body" maxlength="1200" minlength="3" rows="3" required placeholder="تجربه‌تان از این کالا را بنویسید"></textarea></label><small>دیدگاه فقط در این مرورگر ذخیره می‌شود.</small><button class="br-see" type="submit">ثبت دیدگاه</button></form><div class="br-reviews" aria-live="polite"></div></div></section>
    ${related.length?`<section class="br-related"><h2>${related[0].category===p.category?'کالاهای مشابه':'پیشنهادهای دیگر'}</h2>${carousel(related.slice(0,14).map(item=>card(item)).join(''),'br-shelf')}</section>`:''}`
  const find = s=>root.querySelector(s)
  find('[data-br-fav]').onclick = event => event.currentTarget.setAttribute('aria-pressed',String(ctx.favorite(p.id)))
  find('[data-br-share]').onclick = async () => {
    const address=location.href
    try { await navigator.clipboard.writeText(address); toast('پیوند کالا کپی شد') }
    catch { dialog('اشتراک‌گذاری کالا',`<input class="br-copy" type="text" dir="ltr" readonly aria-label="پیوند کالا" value="${esc(address)}">`) }
  }
  find('.br-picture').onclick=()=>dialog(p.title,`<img class="br-enlarged" data-art="${esc(p.image)}" alt="${esc(p.title)}">`)
  find('[data-br-buy]').onclick=()=>ctx.addCart(p.id,find('[name=br-color]:checked')?.value||'')
  if(colors.length) find('.br-colors').onchange = event => find('.br-colors b').textContent = event.target.value
  for(const target of ['comments','specs']) find(`[data-br-${target}]`).onclick=()=>find(`[data-br-target="${target}"]`).scrollIntoView({behavior:'smooth'})
  const paintReviews = () => {
    find('[data-br-comments]').textContent=reviews.length?money(reviews.length)+' دیدگاه شخصی':'دیدگاه‌ها'
    find('.br-reviews').innerHTML = reviews.length?reviews.map(r=>`<article><header>${icon('user',18)} ${esc(r.name || 'کاربر فروشگاه')}<small>${esc(r.date || '')}</small><span>${icon('star',16)} ${money(r.rating)}</span></header><p>${esc(r.body)}</p></article>`).join(''):'<p>هنوز برای این کالا یادداشتی در این مرورگر ثبت نکرده‌اید.</p>'
  }
  paintReviews()
  find('.br-review').onsubmit = event => {
    event.preventDefault()
    const form = event.currentTarget
    const body = form.elements.body.value.trim()
    if(body.length<3) { toast('متن دیدگاه را کامل کنید');return }
    reviews.unshift({name:'دیدگاه من',rating:+form.elements.rating.value,body,date:new Date().toLocaleDateString('fa-IR')})
    try { localStorage.setItem(reviewsKey,JSON.stringify(reviews)) }
    catch { reviews.shift();toast('ذخیره دیدگاه در مرورگر ممکن نشد');return }
    paintReviews()
    form.reset()
    toast('دیدگاه شما ثبت شد')
  }
}

