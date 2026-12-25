const art = './img/payday/'
const collections = [
  ['perfume','عطر زمستونی','beauty',/پرفیوم|ادکلن|تویلت|ادوکلن/],
  ['skin','مراقبت از پوست تو زمستون','beauty',/مرطوب|آبرسان|ضدآفتاب|پوست|میسلار/],
  ['boots','کیف و کفش زمستونی','fashion',/کیف|کفش|بوت/],
  ['accessories','تکمیل‌کننده استایل','fashion',/ساعت|کراوات|کمربند|جاکلیدی/],
  ['beauty','آرایش زمستونی','beauty',/ریمل|لیپ|آرایش|سشوار|فر کننده|موس مو/],
  ['clothes','پوشاک زمستونی','fashion',/پالتو|کاپشن|بافت|کلاه|دورس|پلیور|هودی/],
  ['jewelry','زیورآلات طلا و نقره','gold',/گوشواره|زنجیر|انگشتر|گردنبند|دستبند/]
]
const departments = [
  ['خانه و آشپزخانه','home',/فرش|لوستر|نظم دهنده|سبد|رگال|ساعت|تابلو|میز|جاکفشی|حوله/],
  ['لوازم خانگی برقی','electric',/تصفیه|هواپز|جارو|چای ساز|فر |شوفاژ|توستر|سرخ‌کن|یخچال/],
  ['موبایل','mobile'], ['کالای دیجیتال','digital'], ['لوازم خودرو','car'], ['ابزارآلات','tools']
]
export function paydayGroups(products) {
  const pick = ([title, category, match]) => {
    const all = products.filter(p=>p.category===category && p.stock>0)
    const selected = match ? all.filter(p=>match.test(p.title)) : all
    const list = selected.length ? selected : all
    return {title, list, url:'#/search?ids='+list.map(p=>p.id).join(',')}
  }
  return {
    style:collections.map(([name,...spec])=>({...pick(spec),name})).filter(g=>g.list.length),
    home:departments.map(pick).filter(g=>g.list.length)
  }
}
const picture=(name,title)=>`<picture><source media="(max-width:700px)" data-art-set="${art}${name}-small.webp"><img data-art="${art}${name}.webp" alt="${title}"></picture>`

export function renderPayday(ctx){
  const {products,carousel,card,icon,setupCarousels}=ctx
  const groups=paydayGroups(products)
  const prizeRules=[['user','اولین خرید در یک سال گذشته'],['grid','خرید از دو گروه کالایی'],['cart','خرید قسطی'],['basket','خرید بالای ۱۰ میلیون تومان'],['star','خرید با اشتراک فعال پلاس']]
  const main=document.getElementById('main')
  main.innerHTML=`<article class="payday">
    <h1>${picture('landing','حراج سرماه با خرید قسطی')}</h1>
    <div class="wrap pay-content">
      <h2 class="pay-title">${picture('style','استایل زمستونت رو سر ماه بخر')}</h2>
      <nav class="pay-tiles" aria-label="خرید برای زمستان">${groups.style.map(g=>`<a href="${g.url}"><img data-art="${art}${g.name}.webp" alt=""><span>${g.title}</span></a>`).join('')}</nav>
      <section class="panel season pay-shop" data-pay-group="style"></section>
      <details class="pay-prize"><summary>${icon('gold',25)}<span>شانس برنده شدن شمش طلای ۳۰ گرمی<small>شرایط قرعه‌کشی دیجی‌کالا</small></span>${icon('chevronDown',20)}</summary>
        <div class="pay-rules">${prizeRules.map(([symbol,label])=>`<div>${icon(symbol,24)}<b>${label}</b><span>۱ شانس بیشتر</span></div>`).join('')}</div>
        <p>برای شرکت در قرعه‌کشی، حداقل دو خرید در دیجی‌کالا لازم است. سفارش‌های تمرینی این سایت در قرعه‌کشی شرکت داده نمی‌شوند.</p>
      </details>
      <h2 class="pay-title pay-house"><img loading="lazy" data-art="${art}second.webp" alt="خونه زمستونیت رو سرماه آماده کن"></h2>
      <section class="panel season pay-shop" data-pay-group="home"></section>
      <a class="cyan pay-back" href="#/">بازگشت به صفحه اصلی ${icon('arrowLeft',18)}</a>
    </div></article>`
  for (const section of main.querySelectorAll('[data-pay-group]')) {
    const key=section.dataset.payGroup, tabs=groups[key]
    const all=tabs.flatMap(g=>g.list).filter((p,i,list)=>list.findIndex(q=>q.id===p.id)===i)
    // Rotate across categories, so a single assortment never fills the first row.
    const picks=[]
    for (let i=0;i<all.length && picks.length<14;i++) {
      for (const {list} of tabs) if (list[i] && !picks.includes(list[i])) picks.push(list[i])
    }
    const choices=[{title:'همه',list:picks,url:'#/search?ids='+all.map(p=>p.id).join(',')},...tabs]
    section.innerHTML=`<div class="section-line"><h2>${key==='style'?'پیشنهادهای زمستانی':'خرید سرماه'}</h2><a class="cyan">مشاهده همه ${icon('chevronLeft',16)}</a></div>
      <div class="season-tabs">${choices.map((g,i)=>`<button type="button" data-pick="${i}">${g.title}</button>`).join('')}</div><div class="pay-row"></div>`
    const show=index=>{
      const group=choices[index]
      section.querySelector('.section-line a').href=group.url
      section.querySelectorAll('[data-pick]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
      section.querySelector('.pay-row').innerHTML=carousel(group.list.slice(0,14).map(card).join(''))
      setupCarousels()
    }
    section.querySelector('.season-tabs').onclick=event=>{
      const button=event.target.closest('[data-pick]')
      if(button)show(Number(button.dataset.pick))
    }
    show(0)
  }
}
