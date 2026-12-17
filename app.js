const $ = (s) => document.querySelector(s)
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const url = (v) => (/^(https?:\/\/|uploads\/)/.test(v || '') ? esc(v) : '')
const list = (v, sep = '\n') => String(v || '').split(sep).map((s) => s.trim()).filter(Boolean)
const img = (v, alt) => (url(v) ? `<img src="${url(v)}" alt="${esc(alt)}" loading="lazy">` : '')
const link = (href, text, cls = 'btn ghost') => (href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${text}</a>` : '')

function render(D) {
  const sort = (t) => [...(D[t] || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  const p = D.profiles[0], c = D.contacts[0] || {}, g = D.settings?.[0] || {}
  const projects = sort('projects').filter((x) => x.status !== 'draft')
  const posts = (D.blog_posts || []).filter((x) => x.status === 'published').sort((a, b) => String(b.published_at).localeCompare(a.published_at))
  const wa = c.whatsapp && `https://wa.me/${c.whatsapp.replace(/\D/g, '')}`
  const sec = (id, title, body) => `<section id="${id}"><h2>${title}</h2>${body}</section>`
  const skills = {}
  sort('skills').forEach((s) => (skills[s.category] ||= []).push(s))
  const card = (x, i, kind) => `<article class="card">${img(x.image_url, x.title)}<small>${esc(x.category)}</small><h3>${esc(x.title)}</h3><p class="m">${esc(kind === 'p' ? x.description : x.excerpt)}</p><button data-${kind}="${i}">View Details</button>${link(url(x.github_url), 'Source Code')}${link(url(x.demo_url), 'Live Demo')}</article>`

  $('nav').innerHTML = ['Home', 'About', 'Education', 'Skills', 'Projects', 'Services', 'Blog', 'Contact'].map((n) => `<a href="#${n.toLowerCase()}">${n === 'About' ? 'About Me' : n}</a>`).join('')
  $('main').innerHTML = `
  <section id="home"><div><p class="m">HELLO, I'M</p><h1>${esc(p.name).toUpperCase()}</h1><h3>${esc(p.headline)}</h3><p class="m">${esc(p.hero_description)}</p><p>“${esc(p.tagline)}”</p><a class="btn" href="#projects">Explore My Projects</a><a class="btn ghost" href="#contact">Let's Connect</a></div>
    <div class="hang"><div class="rope"></div><div class="card id"><b>RI.</b>${img(p.photo_url, p.name) || '<div class="ava">RI</div>'}<h3>${esc(p.name)}</h3><p class="m">${esc(p.field)}</p></div></div></section>
  ${sec('about', 'ABOUT ME', `<div class="grid"><div class="card">${img(p.photo_url, p.name)}${[['Nama', p.name], ['Bidang', p.field], ['Minat', p.interests], ['Fokus', p.focus], ['Status proyek', p.project_status]].map(([k, v]) => `<p><small class="m">${k}</small><br>${esc(v)}</p>`).join('')}</div><p class="m">${esc(p.about)}</p></div>`)}
  ${sec('education', 'EDUCATION JOURNEY', `<div class="time">${sort('educations').map((e) => `<article class="card"><small>${esc(e.start_year)} sampai ${esc(e.end_year || 'sekarang')}</small><h3>${esc(e.institution)}</h3><p>${esc(e.level)}, ${esc(e.program)}</p><p class="m">${esc(e.description)}</p></article>`).join('')}</div>`)}
  ${sec('skills', 'MY TECHNICAL SKILLS', Object.entries(skills).map(([k, v]) => `<h3>${esc(k)}</h3><div class="grid">${v.map((s) => `<div class="card"><b>${esc(s.name)}</b><p class="m">${esc(s.description)}</p><small>${esc(s.level)}</small></div>`).join('')}</div><br>`).join(''))}
  ${sec('projects', 'FEATURED PROJECTS', `<div class="grid">${projects.map((x, i) => card(x, i, 'p')).join('')}</div>`)}
  ${sec('services', 'WHAT I CAN BUILD', `<div class="grid">${sort('services').map((s) => `<article class="card"><h3>${esc(s.title)}</h3><p class="m">${esc(s.description)}</p><ul>${list(s.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${s.price_from ? `<p>Mulai dari ${esc(s.price_from)}</p>` : ''}${wa ? link(`${wa}?text=${encodeURIComponent('Halo, saya mau konsultasi ' + s.title)}`, 'Konsultasi', 'btn') : '<a class="btn" href="#contact">Konsultasi</a>'}</article>`).join('')}</div>`)}
  ${sec('blog', 'TECHNOLOGY INSIGHTS', `<input id="q" type="search" placeholder="Cari judul atau kategori"><div class="grid" id="posts">${posts.map((x, i) => card(x, i, 'b')).join('') || '<p class="m">Belum ada artikel.</p>'}</div>`)}
  ${sec('contact', "LET'S WORK TOGETHER", `<p class="m">Have an idea or technology project? Let's discuss and build something meaningful together.</p>${link(wa, 'WhatsApp')}${link(c.email && 'mailto:' + c.email, 'Email')}${link(url(c.instagram), 'Instagram')}${link(url(c.github), 'GitHub')}${link(url(c.tiktok), 'TikTok')}
    <form class="card"><input name="nama" placeholder="Nama" required><input name="email" type="email" placeholder="Email" required><input name="subjek" placeholder="Subjek" required><textarea name="pesan" rows="5" placeholder="Pesan" required></textarea>${wa ? '<button value="wa">Kirim via WhatsApp</button>' : ''}${c.email ? '<button value="mail">Kirim via Email</button>' : ''}${wa || c.email ? '' : '<p class="m">Formulir aktif setelah WhatsApp atau email diisi di admin.</p>'}</form>`)}
  ${sec('guestbook', "LET'S START A CONVERSATION", '<div class="card" id="talk"><p class="m">Buku tamu belum diaktifkan.</p></div>')}`

  $('main').onclick = (e) => {
    const { p: a, b } = e.target.dataset
    const x = a ? projects[a] : b ? posts[b] : null
    if (!x) return
    $('dialog').innerHTML = `${img(x.image_url, x.title)}<h2>${esc(x.title)}</h2><p>${esc(a ? x.description : x.content)}</p>${a ? `<ul>${list(x.features).map((f) => `<li>${esc(f)}</li>`).join('')}</ul><p class="m">${esc(x.tech)}</p>` : ''}<form method="dialog"><button>Tutup</button></form>`
    $('dialog').showModal()
  }
  $('#q').oninput = (e) => document.querySelectorAll('#posts .card').forEach((el) => (el.hidden = !el.textContent.toLowerCase().includes(e.target.value.toLowerCase())))
  $('#contact form').onsubmit = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const text = `Saya ${f.nama} (${f.email}).\n${f.pesan}`
    if (e.submitter.value === 'mail') location.href = `mailto:${c.email}?subject=${encodeURIComponent(f.subjek)}&body=${encodeURIComponent(text)}`
    else window.open(`${wa}?text=${encodeURIComponent(f.subjek + '\n' + text)}`, '_blank', 'noopener')
  }

  // Buku tamu (giscus), repo ditebak dari alamat GitHub Pages
  const repo = `${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]}`
  if (g.giscus_repo_id && location.hostname.endsWith('github.io')) {
    const s = document.createElement('script')
    s.src = 'https://giscus.app/client.js'
    Object.entries({ repo, 'repo-id': g.giscus_repo_id, category: g.giscus_category, 'category-id': g.giscus_category_id, mapping: 'specific', term: 'Buku Tamu', theme: 'transparent_dark', lang: 'id' }).forEach(([k, v]) => s.setAttribute('data-' + k, v))
    $('#talk').replaceChildren(s)
  }

  document.documentElement.classList.add('js')
  const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('show')))
  document.querySelectorAll('section').forEach((s) => seen.observe(s))
  onscroll = () => {
    $('#bar').style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + '%'
    const now = [...document.querySelectorAll('section')].filter((s) => s.getBoundingClientRect().top < 120).pop()?.id
    document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.hash === '#' + now))
  }
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
}

$('#menu').onclick = () => $('nav').classList.toggle('open')
$('nav').onclick = () => $('nav').classList.remove('open')
const data = document.createElement('script')
data.src = 'data.js?t=' + Date.now()
data.onload = () => render(window.DATA)
data.onerror = () => ($('main').innerHTML = '<section class="show">Data gagal dimuat. Muat ulang halaman.</section>')
document.head.append(data)
