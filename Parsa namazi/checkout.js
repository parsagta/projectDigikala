const validId = id => /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)
function orderIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(('dk:' + new URL('.', import.meta.url).pathname + ':orders')) || '[]')
    return Array.isArray(ids) ? [...new Set(ids.filter(validId))] : []
  } catch { return [] }
}
const dateText = iso => new Date(iso).toLocaleDateString('fa-IR', { day:'numeric', month:'long', year:'numeric' })
const units = rows => rows.reduce((n, row) => n + row.quantity, 0)
const stockUsed = (rows, id) => units(rows.filter(row => row.id === id))
const shippingCost = (subtotal, method) => method === 'express' ? 99000 : subtotal >= 1000000 ? 0 : 49000

export async function renderCheckout(route, ctx) {
  const { icon, money, esc, api, getCart, setCart, navigate, toast, products } = ctx
  const main = document.querySelector('#main')
  const root = document.createElement('div')
  root.className = 'co-wrap'
  main.replaceChildren(root)
  const price = n => `<span class="co-price">${money(n)} <small>تومان</small></span>`
  const fee = n => n ? price(n) : '<span class="co-green">رایگان</span>'
  const link = (href,label) => `<a class="co-link" href="#/${href}">${label} ${icon('chevronLeft',16)}</a>`
  const empty = (type, title, text) => `<div class="co-panel co-empty"><span class="co-state">${icon(type,50)}</span><h2>${title}</h2><p>${text}</p><a class="co-button" href="#/">بازگشت به فروشگاه</a></div>`
  const photo = (item,size = 76) => `<a class="co-photo" href="#/product/${item.id}"><img width="${size}" height="${size}" data-art="${esc(item.image)}" alt="${esc(item.title)}"></a>`
  const itemLine = item => `<div class="co-line">${photo(item)}<div><a href="#/product/${item.id}">${esc(item.title)}</a><p>${money(item.quantity)} عدد ${item.color ? ` · ${esc(item.color)}` : ''}</p></div>${price(item.price*item.quantity)}</div>`
  const heading = (title, back = '', label = 'فروشگاه') => `<div class="co-head"><h1>${title}</h1>${link(back,label)}</div>`
  const orderCode = order => `<bdi dir="ltr">${esc(order.id.slice(0,8).toUpperCase())}</bdi>`
  const loading = '<p class="co-muted" role="status">در حال دریافت اطلاعات سفارش…</p>'
  if (route === 'orders') {
    const ids = orderIds()
    root.innerHTML = heading('سفارش‌های آزمایشی من') + (ids.length ? `<div class="co-orders">${loading}</div>` : empty('box','هنوز سفارشی ندارید','سفارش‌هایی که در این مرورگر ثبت کنید، اینجا نمایش داده می‌شوند.'))
    if (!ids.length) return
    const list = root.querySelector('.co-orders')
    const page = async start => {
      const results = await Promise.allSettled(ids.slice(start,start+8).map(id => api('/api/orders/'+id)))
      if (!root.isConnected) return
      list.querySelector('[role=status]')?.remove()
      results.forEach((result,i) => {
        const id = ids[start+i]
        if (result.status === 'rejected') {
          if(result.reason?.status===404) return
          list.insertAdjacentHTML('beforeend',`<div class="co-panel co-head"><p>اطلاعات سفارش ${orderCode({id})} در دسترس نیست.</p>${link('order/'+id,'بررسی دوباره')}</div>`)
          return
        }
        const order = result.value
        list.insertAdjacentHTML('beforeend',`<article class="co-panel"><div class="co-head"><strong class="co-green">${icon('check',19)} ثبت آزمایشی</strong>${link('order/'+id,'مشاهده رسید')}</div><div class="co-meta"><span>${dateText(order.createdAt)}</span><span>کد سفارش ${orderCode(order)}</span><span>${money(units(order.items))} کالا</span><b>${price(order.total)}</b></div><div class="co-photos">${order.items.map(item => photo(item)).join('')}</div></article>`)
      })
      if(!list.children.length && ids.length<=start+8) list.innerHTML=empty('box','هنوز سفارشی ندارید','در این فروشگاه سفارشی برای مرورگر فعلی پیدا نشد.')
      if (ids.length>start+8) {
        const btn = document.createElement('button')
        btn.className = 'co-link'
        btn.textContent = 'سفارش‌های بیشتر'
        btn.onclick = () => { btn.remove(); list.insertAdjacentHTML('beforeend',loading); page(start+8) }
        list.append(btn)
      }
    }
    return page(0)
  }
  if (route.startsWith('order/')) {
    const id = route.slice(6)
    root.innerHTML = loading
    try {
      if (!validId(id)) throw new Error()
      const order = await api('/api/orders/'+id)
      if (!root.isConnected) return
      root.innerHTML = `<div class="co-receipt">${heading('رسید سفارش','orders','همه سفارش‌ها')}<div class="co-panel"><div class="co-success"><span class="co-state">${icon('check',34)}</span><div><h2>سفارش آزمایشی شما ثبت شد</h2><p>هیچ وجهی پرداخت نشده و کالایی ارسال نمی‌شود.</p></div></div><div class="co-meta"><span>کد سفارش ${orderCode(order)}</span><span>${dateText(order.createdAt)}</span><span>ارسال ${order.method === 'express' ? 'سریع' : 'عادی'}</span></div>${order.items.map(itemLine).join('')}<div class="co-totals"><div>مبلغ کالاها ${price(order.subtotal)}</div><div>هزینه ارسال ${fee(order.shipping)}</div><div><b>جمع کل</b><b>${price(order.total)}</b></div></div><a class="co-button" href="#/">ادامه خرید</a></div></div>`
    } catch {
      root.innerHTML = heading('رسید سفارش','orders','همه سفارش‌ها')+empty('info','رسید پیدا نشد','شناسه سفارش را بررسی کنید یا بعداً دوباره تلاش کنید.')
    }
    return
  }
  const checkout = route === 'checkout'
  const saved = getCart()
  const items = saved.map(item => ({...item,product:products.find(p=>p.id===item.id)}))
    .filter(({product,quantity})=>product && product.stock>0 && Number.isFinite(product.price) && product.price>0 && Number.isSafeInteger(quantity) && quantity>0)
  if (items.length!==saved.length) {
    setCart(items.map(({id,quantity,color})=>({id,quantity,color})))
    toast('کالاهای خارج از فهرست خرید از سبد حذف شدند.')
  }
  const totalUnits = units(items)
  const subtotal = items.reduce((sum,{product,quantity})=>sum+product.price*quantity,0)
  const savings = items.reduce((sum,{product,quantity})=>sum+Math.max(0,(product.oldPrice || 0)-product.price)*quantity,0)
  const invalidStock = items.some(({product}) => stockUsed(items, product.id)>product.stock)
  const standard = shippingCost(subtotal,'standard')
  const title = heading(checkout?'تکمیل سفارش آزمایشی':'سبد خرید آزمایشی',checkout?'cart':'',checkout?'ویرایش سبد خرید':'ادامه خرید')
  if (!items.length) {
    root.innerHTML = title + empty('cart','سبد خرید شما خالی است!','برای شروع خرید، کالاهای دلخواهتان را به سبد اضافه کنید.')
    return
  }
  const steps = `<div class="co-steps"><a href="#/cart" ${checkout?'':'aria-current="step"'}>${icon(checkout?'check':'cart',20)} سبد خرید <span>${money(totalUnits)}</span></a>${icon('chevronLeft',16)}<span ${checkout?'aria-current="step"':''}>${icon('truck',20)} روش ارسال</span>${icon('chevronLeft',16)}<span>${icon('box',20)} ثبت سفارش</span></div>`
  const summary = `<aside class="co-summary"><div class="co-panel"><h2>خلاصه خرید</h2><div class="co-totals"><div>قیمت کالاها (${money(totalUnits)}) ${price(subtotal+savings)}</div>${savings ? `<div class="co-saving">تخفیف کالاها ${price(savings)}</div>` : ''}<div>هزینه ارسال آزمایشی${checkout?'':' عادی'} <span data-fee>${fee(standard)}</span></div><div><b>مبلغ نهایی</b><b data-total>${price(subtotal+standard)}</b></div></div>${invalidStock?'<p class="co-saving">تعداد کالاها را با توجه به محدودیت خرید آزمایشی اصلاح کنید.</p>': checkout ? '<button class="co-button" type="submit" form="co-form">ثبت سفارش آزمایشی</button><p class="co-error" role="alert"></p>' : '<a class="co-button" href="#/checkout">ادامه خرید آزمایشی</a>'}${savings?`<div class="co-profit">سود شما از خرید ${price(savings)}</div>`:''}</div><p class="co-note">${icon('info',17)}<span>${checkout?'این رسید برای تمرین خرید است. پرداخت و ارسال واقعی انجام نمی‌شود.':'هزینه ارسال در این تمرین با توجه به روش انتخابی تغییر می‌کند. کالایی ارسال نمی‌شود.'}</span></p></aside>`
  if (!checkout) {
    const card = ({product:p,quantity,color},i) => {
      const off = (p.oldPrice-p.price)*quantity
      const limit = stockUsed(items,p.id)>=p.stock
      return `<article class="co-item">${photo(p,127)}<div class="co-detail"><a href="#/product/${p.id}">${esc(p.title)}</a>${color?`<p>${esc(color)}</p>`:''}${p.brand?`<p>${icon('store',17)} ${esc(p.brand)}</p>`:''}<p>${icon('box',17)} خرید آزمایشی</p>${limit?`<p class="co-saving">سقف خرید آزمایشی برای این کالا ${money(p.stock)} عدد است.</p>`:''}</div><div class="co-count"><button type="button" data-change="1" data-row="${i}" ${limit?'disabled':''} aria-label="افزایش تعداد">${icon('plus',17)}</button><strong>${money(quantity)}</strong><button type="button" data-change="-1" data-row="${i}" aria-label="${quantity===1?'حذف از سبد':'کاهش تعداد'}">${icon(quantity===1?'trash':'minus',17)}</button></div><div class="co-itemcost"><div>${off>0?`<small class="co-saving">${money(off)} تومان تخفیف</small>`:''}<b>${price(p.price*quantity)}</b></div>${quantity>1?`<button type="button" class="co-remove" data-change="0" data-row="${i}">${icon('trash',16)} حذف</button>`:''}</div></article>`
    }
    root.innerHTML = title + steps + `<div class="co-layout"><section class="co-panel"><div class="co-head"><h2>کالاهای سبد</h2><span class="co-muted">${money(totalUnits)} کالا</span></div>${items.map(card).join('')}</section>${summary}</div>`
    root.querySelectorAll('[data-change]').forEach(btn=>btn.onclick=()=>{
      const i = +btn.dataset.row, change = +btn.dataset.change
      const next = items.map(({id,quantity,color})=>({id, quantity, color}))
      if (change>0 && stockUsed(next,next[i].id)>=items[i].product.stock) return
      if (!change || (next[i].quantity+=change) < 1) {
        next.splice(i,1)
        toast('کالا از سبد خرید حذف شد')
      }
      setCart(next)
      renderCheckout('cart',ctx)
    })
    return
  }
  const choice = (method,label,info,amount) => `<label class="co-choice"><input type="radio" name="shipping" value="${method}" ${method==='standard'?'checked':''}><span><b>${label}</b><small>${info}</small></span>${fee(amount)}</label>`
  root.innerHTML = title + steps + `<div class="co-layout"><form id="co-form" autocomplete="off"><section class="co-panel"><h2>${icon('info',20)} سفارش آزمایشی</h2><p>برای مرور مراحل خرید، روش ارسال را انتخاب کنید. گیرنده و نشانی نمونه از قبل تنظیم شده‌اند. هیچ اطلاعات شخصی یا بانکی وارد نکنید.</p></section><section class="co-panel"><h2>${icon('truck',20)} روش ارسال</h2>${choice('standard','ارسال عادی','تعرفه نمونه برای ارسال عادی',standard)}${choice('express','ارسال سریع','تعرفه نمونه برای ارسال سریع',99000)}</section><section class="co-panel"><div class="co-head"><h2>${icon('box',20)} مرسوله شما</h2>${link('cart','ویرایش')}</div>${items.map(({product,quantity,color})=>itemLine({...product,quantity,color})).join('')}</section></form>${summary}</div>`
  const form = root.querySelector('#co-form')
  const getField = name => form.elements.namedItem(name)
  const error = root.querySelector('.co-error')
  const submit = root.querySelector('[type=submit]')
  form.onchange = () => {
    const cost = shippingCost(subtotal,getField('shipping').value)
    root.querySelector('[data-fee]').innerHTML = fee(cost)
    root.querySelector('[data-total]').innerHTML = price(subtotal+cost)
  }
  form.onsubmit = async ev => {
    ev.preventDefault()
    if (!submit || submit.disabled || invalidStock) return
    // Fixed placeholders satisfy the local demo API. Never send profile or address data.
    const data = {demo:true, name:'کاربر آزمایشی', phone:'09000000000', city:'شهر نمونه', address:'نشانی آزمایشی', shipping:getField('shipping').value}
    data.items = items.map(({id,quantity,color})=>({id,quantity,color}))
    submit.disabled = true
    submit.textContent = 'در حال ثبت سفارش…'
    error.textContent = ''
    let receipt
    try {
      receipt = await api('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    } catch (err) {
      error.textContent = err.message || 'ارتباط با فروشگاه برقرار نشد. دوباره تلاش کنید.'
      submit.disabled = false
      submit.textContent = 'ثبت سفارش آزمایشی'
      return
    }
    try { localStorage.setItem(('dk:' + new URL('.', import.meta.url).pathname + ':orders'),JSON.stringify([receipt.id,...orderIds()])) } catch { toast('مرورگر اجازه ذخیره شماره سفارش را نداد.') }
    setCart([])
    navigate('order/'+receipt.id)
  }
}
