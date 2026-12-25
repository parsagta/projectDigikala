const mainCities = ['تهران','مشهد','کرج','اصفهان','شیراز','تبریز','قم','اهواز']
const cities = [...mainCities, ...[
  'اراک','اردبیل','ارومیه','ایلام','بجنورد','بندرعباس','بوشهر','بیرجند','خرم‌آباد','رشت','زاهدان','زنجان','ساری','سمنان','سنندج','شهرکرد','قزوین','کرمان','کرمانشاه','گرگان','همدان','یاسوج','یزد','آبادان','آمل','اسلامشهر','اندیشه','بابل','بابلسر','بروجرد','بندر انزلی','بهارستان','پاکدشت','پردیس','تربت حیدریه','چابهار','دزفول','رامسر','رفسنجان','ساوه','سبزوار','شاهرود','شهریار','قائم‌شهر','قشم','کاشان','کیش','لاهیجان','مراغه','ملایر','نجف‌آباد','نیشابور','ورامین'
].sort((a,b) => a.localeCompare(b, 'fa'))]
const tidy = text => text.trim().replace(/\s+/g,' ').replace(/[يى]/g,'ی').replace(/ك/g,'ک')
const key = text => tidy(text).replace(/[آأإ]/g,'ا').replace(/[\s\u200c\u064b-\u065f]/g,'').toLowerCase()
const findBox = (icon,label) => `<label class="sv-find">${icon('search',20)}<input type="search" placeholder="${label}" aria-label="${label}" maxlength="60" autocomplete="off" autofocus></label>`
function chooseCity(ctx) {
  const { icon, esc, getCity } = ctx
  const current = getCity() || ''
  const dialog = ctx.dialog('انتخاب شهر', `<form class="sv-wrap sv-city">
    <p class="sv-note">یک شهر نمونه انتخاب کنید. این انتخاب فقط در مرورگر شما ذخیره می‌شود.</p>
    ${findBox(icon,'جست‌وجو یا نوشتن نام شهر')}
    <div class="sv-list"></div>
    <p class="sv-error" role="alert"></p>
  </form>`)
  const form = dialog.querySelector('.sv-city'), input = form.querySelector('input'), list = form.querySelector('.sv-list')
  const error = form.querySelector('.sv-error')
  const all = current ? [current,...cities.filter(c => key(c) !== key(current))] : cities
  const save = city => {
    if (!/^[\p{L}\p{M} ـ‌-]{2,50}$/u.test(city) || key(city).length < 2) {
      error.textContent='نام شهر را با حروف وارد کنید.'
      input.focus()
      return
    }
    ctx.setCity(city)
    ctx.closeDialog()
    ctx.toast(`شهر مقصد به ${city} تغییر کرد.`)
  }
  const update = () => {
    error.textContent=''
    const query = tidy(input.value), term = key(query)
    const matches = all.filter(city => key(city).includes(term))
    const row = city => `<button type="button" class="sv-row ${city===current?'sv-active':''}" data-sv-city="${esc(city)}">${icon('pin',18)}<span>${esc(city)}</span>${icon(city===current?'check':'chevronLeft',17)}</button>`
    list.innerHTML = term ? matches.map(row).join('') : `${current ? row(current):''}<strong>چند شهر پیشنهادی</strong><div class="sv-chips">${mainCities.filter(c=>c!==current).map(city=>`<button type="button" data-sv-city="${esc(city)}">${esc(city)}</button>`).join('')}</div><strong>سایر شهرها</strong>${cities.slice(mainCities.length).filter(c=>c!==current).map(row).join('')}`
    if (term && !matches.some(c=>key(c)===term)) list.insertAdjacentHTML('beforeend',`<button type="button" class="sv-row sv-active" data-sv-city="${esc(query)}">${icon('plus',18)}<span>انتخاب «${esc(query)}» به‌عنوان شهر مقصد</span></button>`)
    list.scrollTop=0
  }
  list.onclick = e => {const btn=e.target.closest('[data-sv-city]'); if (btn) save(btn.dataset.svCity)}
  input.oninput = update
  form.onsubmit = e => {
    e.preventDefault()
    const query = tidy(input.value), term=key(query)
    const matches=all.filter(c=>key(c).includes(term))
    save(all.find(c=>key(c)===term) || (!e.submitter && matches.length===1 ? matches[0] : query))
  }
  update()
}
function showAccount(ctx) {
  const {icon,esc} = ctx
  const active = Boolean(ctx.profile())
  const link = (name,label,url) => `<a class="sv-row" href="#/${url}">${icon(name,20)}<span>${label}</span>${icon('chevronLeft',16)}</a>`
  const dialog=ctx.dialog('حساب آزمایشی',`<section class="sv-wrap sv-account">
    <div class="sv-id"><span class="sv-avatar">${icon('user',26)}</span><div><b>${active?'کاربر آزمایشی':'مهمان'}</b><p class="sv-note">این حساب فقط در همین مرورگر است و به حساب واقعی دیجی‌کالا متصل نیست.</p></div></div>
    <nav aria-label="دسترسی‌های حساب">${link('box','سفارش‌های آزمایشی من','orders')}${link('heart','علاقه‌مندی‌ها','favorites')}${link('clock','بازدیدهای اخیر','recent')}<button class="sv-row" type="button" data-sv-location>${icon('pin',20)}<span>شهر نمونه</span><small>${esc(ctx.getCity()||'انتخاب شهر')}</small>${icon('chevronLeft',16)}</button></nav>
    <button class="${active?'sv-row sv-logout':'sv-primary'}" type="button" data-sv-switch>${icon('login',20)}${active?'خروج از حساب آزمایشی':'ورود به حساب آزمایشی'}</button>
    <p class="sv-note">${active?'با خروج، سبد خرید، علاقه‌مندی‌ها و فهرست سفارش‌ها در مرورگر می‌مانند.':'برای امتحان کردن فروشگاه به شماره، نام یا رمز عبور نیاز ندارید.'}</p>
  </section>`)
  dialog.querySelector('[data-sv-location]').onclick=()=>{ctx.closeDialog();chooseCity(ctx)}
  dialog.querySelector('[data-sv-switch]').onclick=()=>{
    ctx.setProfile(active?null:{name:'کاربر آزمایشی'})
    ctx.closeDialog()
    ctx.toast(active?'از حساب آزمایشی خارج شدید.':'وارد حساب آزمایشی شدید.')
  }
}
const questions=[
  ['چطور سفارش ثبت کنم؟','در صفحه کالا، رنگ موردنظر را انتخاب کنید و روی «افزودن به سبد خرید» بزنید. در سبد خرید تعداد را بررسی کنید، سپس روش ارسال آزمایشی را انتخاب کنید. اطلاعات شخصی لازم نیست.','cart','مشاهده سبد خرید'],
  ['هزینه ارسال آزمایشی چقدر است؟','ارسال عادی ۴۹٬۰۰۰ تومان است. برای خرید یک میلیون تومان یا بیشتر، ارسال عادی رایگان می‌شود. هزینه ارسال سریع برای هر سفارش ۹۹٬۰۰۰ تومان است.'],
  ['از کجا رسید سفارشم را پیدا کنم؟','در بخش «سفارش‌های من» روی سفارش موردنظر بزنید تا کد، تاریخ، مبلغ و فهرست کالاها را ببینید. سوابق در همین مرورگر در دسترس‌اند.','orders','سفارش‌های من'],
  ['آیا مبلغی از حسابم کم می‌شود؟','خیر. فروشگاه آزمایشی است و به درگاه پرداخت متصل نیست. ثبت سفارش یک رسید نمونه می‌سازد و کالایی ارسال نمی‌شود.'],
  ['چطور شهر نمونه را تغییر دهم؟','از بالای صفحه، «انتخاب شهر» را بزنید. در مرحله تکمیل سفارش نیازی به نشانی گیرنده نیست.'],
  ['چطور کالا را از سبد حذف کنم؟','با علامت منفی تعداد را به یک برسانید و روی سطل زباله بزنید. برای حذف همه واحدهای یک کالا می‌توانید از «حذف» هم استفاده کنید.','cart','رفتن به سبد خرید'],
  ['چطور محصولی را برای بعد نگه دارم؟','روی نماد قلب در صفحه محصول بزنید. برای دیدن کالاهای ذخیره‌شده، از حساب کاربری به علاقه‌مندی‌ها بروید. انتخاب دوباره قلب، آن محصول را از فهرست حذف می‌کند.','favorites','دیدن علاقه‌مندی‌ها'],
  ['آیا می‌توانم سفارش را لغو کنم یا مرجوع کنم؟','در این نسخه پرداخت، ارسال و بازگشت واقعی کالا انجام نمی‌شود. رسید ثبت‌شده برای مرور مراحل خرید نگه داشته می‌شود.'],
  ['اطلاعات من کجا می‌ماند؟','پروفایل، سبد، شهر انتخابی و فهرست‌های شخصی در مرورگر ذخیره می‌شوند. برای خرید آزمایشی نیازی به اطلاعات شخصی نیست. از وارد کردن مشخصات واقعی خودداری کنید.']
]
function help(ctx) {
  const {icon}=ctx
  const dialog=ctx.dialog('پشتیبانی و پرسش‌های پرتکرار',`<section class="sv-wrap sv-faq">${findBox(icon,'جست‌وجو در پرسش‌ها و پاسخ‌ها')}<div class="sv-list">${questions.map(([q,a,url,label])=>`<details><summary><span>${q}</span>${icon('chevronDown',17)}</summary><p>${a}</p>${url?`<a href="#/${url}">${label}${icon('chevronLeft',14)}</a>`:''}</details>`).join('')}<p hidden class="sv-note" role="status">نتیجه‌ای پیدا نشد. عبارت کوتاه‌تری مانند «ارسال» را امتحان کنید.</p></div></section>`)
  const input=dialog.querySelector('.sv-faq input'), rows=[...dialog.querySelectorAll('.sv-faq details')]
  input.oninput=()=>{
    const terms=tidy(input.value).split(' ').map(key)
    for (const row of rows) row.hidden=!terms.every(term=>key(row.textContent).includes(term))
    dialog.querySelector('.sv-faq [role=status]').hidden=rows.some(row=>!row.hidden)
  }
}
const services={
  seller:['فروش در دیجی‌کالا','store','برای عرضه کالا چه چیزهایی لازم است؟','برای هر کالا عکس روشن، عنوان دقیق، مشخصات، موجودی و قیمت فروش آماده کنید. در این پروژه، فهرست کالاها از طریق API فروشگاه نمایش داده می‌شود و ثبت‌نام فروشنده فعال نیست.','مشاهده نمونه کالاها','search'],
  plus:['دیجی‌پلاس','plus','آشنایی با اشتراک پلاس','پلاس برای ارائه مزایای عضویت مثل ارسال رایگان و پیشنهادهای ویژه طراحی شده است. این نسخه اشتراک صادر نمی‌کند. برای دیدن تخفیف‌های نمونه، شگفت‌انگیزها را ببینید.','مشاهده شگفت‌انگیزها','offers'],
  credit:['خرید اعتباری','percent','خرید اقساطی چگونه کار می‌کند؟','در خرید اعتباری، هزینه در چند نوبت پرداخت می‌شود. این فروشگاه آزمایشی اعتبارسنجی یا وام واقعی ندارد. می‌توانید کالاها را بر اساس قیمت مقایسه کنید.','مشاهده کالاهای ارزان‌تر','search?sort=cheap'],
  shipping:['روش‌های ارسال','truck','ارسال آزمایشی عادی یا سریع','هزینه ارسال عادی ۴۹٬۰۰۰ تومان است و برای سفارش‌های یک میلیون تومانی و بیشتر رایگان می‌شود. ارسال سریع ۹۹٬۰۰۰ تومان هزینه دارد. روش دلخواه را هنگام تکمیل سفارش آزمایشی انتخاب کنید.','مشاهده سبد خرید','cart'],
  stores:['فروشگاه‌های حضوری','store','خرید از فروشگاه','در این نسخه امکان رزرو یا تحویل حضوری وجود ندارد. برای بررسی موجودی و مقایسه قیمت‌ها، فهرست محصولات فروشگاه آنلاین را ببینید.','گردش در فروشگاه','search'],
  prize:['جشنواره طلا','gold','طلا و زیورآلات','می‌توانید کالاهای این دسته را در فهرست فروشگاه بررسی کنید. قیمت‌ها به بازار لحظه‌ای متصل نیستند و در این نسخه معامله یا قرعه‌کشی واقعی انجام نمی‌شود.','مشاهده طلا و زیورآلات','search?category=gold'],
  notifications:['اعلان‌ها','bell','پیشنهادهای ویژه فروشگاه','برای مقایسه کالاهای دارای تخفیف، شگفت‌انگیزها را ببینید. در این نسخه خرید و ارسال کالا آزمایشی است.','دیدن پیشنهادها','offers']
}
export function showService(action,ctx) {
  if (action==='city') return chooseCity(ctx)
  if (action==='account') return showAccount(ctx)
  if (action==='help') return help(ctx)
  if (action==='gold') action='prize'
  if (!Object.hasOwn(services,action)) return
  let [title,glyph,heading,body,cta,route]=services[action]
  if(action==='prize'&&!ctx.products.some(p=>p.category==='gold')){
    body='در حال حاضر در این گروه کالایی برای نمایش وجود ندارد. می‌توانید سایر دسته‌ها را مرور کنید.'
    cta='مشاهده کالاها'
    route='search'
  }
  ctx.dialog(title,`<section class="sv-wrap sv-info sv-${action}"><span class="sv-avatar">${ctx.icon(glyph,30)}</span><h3>${heading}</h3><p>${body}</p><a class="sv-primary" href="#/${route}">${cta}${ctx.icon('arrowLeft',17)}</a></section>`)
}

