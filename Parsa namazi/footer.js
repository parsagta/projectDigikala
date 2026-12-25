const official = 'https://www.digikala.com/'
const faq = id => `${official}faq/question/${id}/`
const contact = `${official}page/contact-us/`
const services = [
  ['امکان تحویل اکسپرس', faq(79)], ['امکان پرداخت در محل', faq(81)], ['۷ روز هفته، ۲۴ ساعته', contact],
  ['هفت روز ضمانت بازگشت کالا', faq(83)], ['ضمانت اصل بودن کالا', faq(82)]
]
const columns = [
  ['با دیجی‌کالا', [
    ['اتاق خبر دیجی‌کالا', 'https://about.digikala.com/newsroom/'],
    ['فروش در دیجی‌کالا', `${official}landings/seller-introduction/`],
    ['فرصت‌های شغلی', 'https://careers.digikala.com/'],
    ['گزارش تخلف در دیجی‌کالا', contact],
    ['تماس با دیجی‌کالا', contact], ['درباره دیجی‌کالا', 'https://about.digikala.com/']
  ]],
  ['خدمات مشتریان', [
    ['پاسخ به پرسش‌های متداول', '#/help'], ['پیگیری سفارش‌ها', '#/orders'],
    ['رویه‌های بازگرداندن کالا', faq(83)], ['شرایط استفاده', `${official}page/terms/`],
    ['حریم خصوصی', `${official}page/privacy/`]
  ]],
  ['راهنمای خرید از دیجی‌کالا', [
    ['نحوه ثبت سفارش', faq(649)], ['رویه ارسال سفارش', faq(79)], ['شیوه‌های پرداخت', faq(81)],
    ['مشاهده سبد خرید', '#/cart']
  ]]
]
const stores = [
  ['coffe-bazzar', 'بازار', 'https://cafebazaar.ir/app/com.digikala'],
  ['myket', 'مایکت', 'https://myket.ir/app/com.digikala'],
  ['sib-app', 'سیب‌اپ', 'https://sibapp.com/applications/digikala']
]
const socials = [
  ['اینستاگرام', 'https://www.instagram.com/digikalacom/', '<g stroke="currentColor" stroke-width="2.2" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/></g><circle cx="18" cy="6.3" r="1.3"/>'],
  ['ایکس', 'https://x.com/Digikalacom', '<path d="M2 2h6.5l5.1 6.9L19.5 2H22l-7.3 8.4L22.8 22h-6.5l-5.7-8L3.7 22H1l8.5-9.7zm3.4 1.9L17.3 20h2L7.4 3.9z" fill-rule="evenodd"/>'],
  ['لینکدین', 'https://www.linkedin.com/company/digikala/', '<rect x="2" y="2" width="20" height="20" rx="2"/><circle cx="6.8" cy="7" r="1.6" fill="white"/><path fill="white" d="M5.4 10h2.8v9H5.4zm4.8 0H13v1.2c.7-1 1.7-1.5 3-1.5 2.6 0 3.3 1.6 3.3 4.1V19h-2.9v-4.9c0-1.3-.3-2-1.5-2s-1.8.8-1.8 2.1V19h-2.9z"/>'],
  ['یوتیوب', 'https://www.youtube.com/@digikala', '<rect x="1" y="4.5" width="22" height="15" rx="4.5"/><path fill="white" d="M10 8.5v7l6-3.5z"/>']
]
const external = 'target="_blank" rel="noopener noreferrer"'
const image = (file, alt = '') => `<img loading="lazy" data-art="./img/footer/${file}" alt="${alt}">`
const link = ([title, url]) => `<a href="${url}" ${url.startsWith('#') ? '' : external}>${title}</a>`

export function mountFooter({ api, icon, toast }) {
  const footer = document.getElementById('footer')
  footer.innerHTML = `<div class="ft-shell" dir="rtl">
    <div class="ft-inner">
      <div class="ft-head">
        <a href="#/"><img width="195" height="34" src="./logo.svg" alt="دیجی‌کالا"></a>
        <button type="button" class="ft-up">بازگشت به بالا ${icon('chevronUp', 19)}</button>
      </div>
      <div class="ft-contact">
        <span>تلفن پشتیبانی دیجی‌کالا <a href="tel:+982161930000" dir="ltr">۰۲۱-۶۱۹۳۰۰۰۰</a></span>
        <a href="tel:+982191000100" dir="ltr">۰۲۱-۹۱۰۰۰۱۰۰</a><span>۷ روز هفته، ۲۴ ساعته</span>
      </div>
      <div class="ft-services">${services.map(([title, url], i) => `<a href="${url}" ${external}>${image(`ft${i + 1}.png`)}${title}</a>`).join('')}</div>
      <div class="ft-columns">
        ${columns.map(([title, links], i) => `<section class="ft-group">
          <h3>${title}</h3><button type="button" aria-expanded="false" aria-controls="ft-list-${i}">${title}${icon('chevronDown', 20)}</button>
          <nav id="ft-list-${i}" aria-label="${title}">${links.map(link).join('')}</nav>
        </section>`).join('')}
        <section class="ft-connect">
          <div><h3>همراه ما باشید!</h3><div class="ft-social">${socials.map(([label, url, shape]) => `<a href="${url}" aria-label="${label}" ${external}><svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${shape}</svg></a>`).join('')}</div></div>
          <form class="ft-form"><label for="ft-email">عضویت در خبرنامه تخفیف‌ها</label>
            <div><input id="ft-email" type="email" required maxlength="254" value="demo@example.org" dir="ltr" readonly autocomplete="off" aria-describedby="ft-hint"><button type="submit">ثبت</button></div>
            <small id="ft-hint">نسخهٔ آزمایشی از ایمیل نمونه استفاده می‌کند و پیامی ارسال نمی‌شود.</small>
          </form>
        </section>
      </div>
      <div class="ft-download">
        <div>${image('footerlogo2.png')}<strong>دانلود اپلیکیشن دیجی‌کالا</strong></div>
        <div class="ft-stores">${stores.map(([file, title, url]) => `<a href="${url}" ${external}>${image(file + '.png', 'دریافت از ' + title)}</a>`).join('')}
          <a href="${official}landings/new-app/" ${external} aria-label="سایر روش‌های دریافت اپلیکیشن">${icon('more', 26)}</a>
        </div>
      </div>
      <div class="ft-about">
        <div><h2>فروشگاه اینترنتی دیجی‌کالا</h2>
          <p>برای خرید گوشی، لپ‌تاپ، وسایل خانه یا مایحتاج روزانه، از دسته‌بندی‌ها شروع کنید یا نام کالا را جست‌وجو کنید. در صفحه هر محصول می‌توانید قیمت، مشخصات و گزینه‌های موجود را بررسی کنید و کالای مورد نظرتان را به سبد خرید اضافه کنید.</p>
          <div id="ft-extra" hidden><p>اگر بین چند مدل مردد هستید، آن‌ها را در فهرست علاقه‌مندی‌ها نگه دارید. با مرتب‌سازی بر اساس قیمت یا تخفیف، گزینه‌های متناسب با بودجه‌تان را پیدا کنید. در مرحله ثبت سفارش، هزینه ارسال و مبلغ نهایی را می‌بینید.</p>
          <p>برای دیدن سوابق سفارش‌های آزمایشی به <a href="#/orders">سفارش‌های من</a> بروید.</p></div>
          <button type="button" class="ft-expand" aria-controls="ft-extra" aria-expanded="false">مشاهده بیشتر ${icon('chevronLeft', 17)}</button>
        </div>
        <div class="ft-badges"><div>${image('kasbokar.png', 'نمونه نشان کسب‌وکارهای مجازی')}${image('sapra.png', 'نمونه نشان ساپرا')}</div><small>نشان‌های سایت مرجع</small></div>
      </div>
      <div class="ft-credit"><strong>این پروژه تمرینی و غیررسمی است. هیچ پرداخت یا ارسال واقعی انجام نمی‌شود. <span class="ft-author">پارسا نمازی</span></strong></div>
    </div>
    <div class="ft-brands" aria-hidden="true"><div>${Array.from({ length: 18 }, (_, i) => `<span>${image(`com${i + 1}.svg`)}</span>`).join('')}</div></div>
  </div>`
  footer.querySelector('.ft-up').onclick = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  for (const button of footer.querySelectorAll('.ft-group button')) {
    button.onclick = () => button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'))
  }
  const more = footer.querySelector('.ft-expand')
  const extra = footer.querySelector('#ft-extra')
  more.onclick = () => {
    extra.hidden = !extra.hidden
    more.setAttribute('aria-expanded', String(!extra.hidden))
    more.innerHTML = extra.hidden ? `مشاهده بیشتر ${icon('chevronLeft', 17)}` : `بستن ${icon('chevronUp', 17)}`
  }
  const form = footer.querySelector('.ft-form')
  const input = form.querySelector('input')
  const submit = form.querySelector('button')
  input.oninput = () => { submit.disabled = !input.value.trim() }
  form.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled) return
    submit.disabled = true
    input.readOnly = true
    try {
      await api('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: input.value.trim() }) })
      form.reset()
      toast('عضویت نمونه در خبرنامه ثبت شد.')
    } catch (error) {
      toast(error.message || 'ثبت ایمیل انجام نشد. دوباره تلاش کنید.')
    } finally {
      input.readOnly = false
      submit.disabled = !input.value.trim()
    }
  }
}

