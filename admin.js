const box = document.querySelector('#admin')
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const FIELDS = {
  profiles: ['Profil', 'name headline tagline hero_description about field interests focus project_status photo_url'],
  educations: ['Pendidikan', 'institution level program start_year end_year description sort_order'],
  skills: ['Skills', 'name category description level sort_order'],
  projects: ['Proyek', 'title category description tech features image_url github_url demo_url status sort_order'],
  services: ['Layanan', 'title description features price_from sort_order'],
  blog_posts: ['Blog', 'title category excerpt content image_url published_at status'],
  contacts: ['Kontak', 'whatsapp email instagram github tiktok'],
  settings: ['Buku tamu', 'giscus_repo_id giscus_category giscus_category_id'],
}
const LONG = ['hero_description', 'about', 'description', 'features', 'excerpt', 'content']
const SINGLE = ['profiles', 'contacts', 'settings']
let auth, DATA, tab = 'profiles'

async function api(path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${auth.repo}${path}`, { ...options, cache: 'no-store', headers: { Authorization: `Bearer ${auth.token}` } })
  if (!res.ok) throw new Error({ 401: 'Token salah atau kedaluwarsa.', 403: 'Token butuh izin Contents: Read and write.', 404: 'Repo tidak ditemukan atau token tidak diberi akses.', 409: 'Data baru berubah, coba sekali lagi.' }[res.status] || `GitHub error ${res.status}`)
  return res.json()
}
const b64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
const put = (path, bytes, sha) => api('/contents/' + path, { method: 'PUT', body: JSON.stringify({ message: 'admin: ' + path, content: b64(bytes), sha }) })

async function read() {
  const f = await api('/contents/data.js')
  const text = new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g, '')), (c) => c.charCodeAt(0)))
  return { data: JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), sha: f.sha }
}
async function commit(change) {
  const { data, sha } = await read()
  change((data[tab] ||= []))
  await put('data.js', new TextEncoder().encode(`window.DATA = ${JSON.stringify(data, null, 2)};\n`), sha)
  DATA = data
}

function login(message = '') {
  const guess = location.hostname.endsWith('github.io') ? `${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]}` : ''
  box.innerHTML = `<form class="card"><h2>RI. Admin</h2><input name="repo" placeholder="username/nama-repo" value="${esc(guess)}" required><input name="token" type="password" placeholder="GitHub token" required><button>Masuk</button><p>${esc(message)}</p></form>`
  box.querySelector('form').onsubmit = async (e) => {
    e.preventDefault()
    auth = Object.fromEntries(new FormData(e.target))
    try { DATA = (await read()).data; show() } catch (err) { login(err.message) }
  }
}
const menu = () => `<a href="index.html">Lihat web</a><div>${Object.entries(FIELDS).map(([k, [label]]) => `<button class="${k === tab ? '' : 'ghost'}" data-tab="${k}">${label}</button>`).join('')}</div>`

function show(message = '') {
  const rows = DATA[tab] || []
  if (SINGLE.includes(tab)) return edit(rows[0] || {}, message)
  box.innerHTML = `${menu()}<button data-new>Tambah</button><p>${esc(message)}</p>${rows.map((r, i) => `<div class="row card"><span>${esc(r.title || r.name || r.institution)}</span><button data-edit="${i}">Edit</button><button class="ghost" data-del="${i}">Hapus</button></div>`).join('')}`
}

function edit(row, message = '') {
  const field = (k) => {
    const v = esc(row[k] ?? (k === 'published_at' ? new Date().toISOString().slice(0, 10) : ''))
    if (k === 'status') return `<select name="status"><option>published</option><option ${v === 'draft' ? 'selected' : ''}>draft</option></select>`
    if (LONG.includes(k)) return `<textarea name="${k}" rows="4">${v}</textarea>`
    if (k.endsWith('_url') && /photo|image/.test(k)) return `<input name="${k}" value="${v}"><input type="file" data-up="${k}" accept="image/jpeg,image/png,image/webp">`
    return `<input name="${k}" value="${v}">`
  }
  box.innerHTML = `${menu()}<form class="card">${FIELDS[tab][1].split(' ').map((k) => `<label>${k.replace(/_/g, ' ')}${field(k)}</label>`).join('')}<button>Simpan</button><button type="button" class="ghost" data-tab="${tab}">Batal</button><p id="msg">${esc(message)}</p></form>`
  const form = box.querySelector('form'), say = (t) => (form.querySelector('#msg').textContent = t)
  form.onchange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1048576) return say('Gambar maksimal 1 MB.')
    try {
      say('Mengunggah...')
      const name = `uploads/${Date.now()}.${file.type.split('/')[1]}`
      await put(name, new Uint8Array(await file.arrayBuffer()))
      form.elements[e.target.dataset.up].value = name
      say('Terunggah. Tekan Simpan.')
    } catch (err) { say(err.message) }
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const item = { ...row, ...Object.fromEntries([...new FormData(form)]), id: row.id || crypto.randomUUID() }
    if ('sort_order' in item) item.sort_order = Number(item.sort_order) || 0
    try {
      say('Menyimpan...')
      await commit((all) => {
        const i = all.findIndex((r) => r.id === item.id)
        i < 0 ? all.push(item) : (all[i] = item)
      })
      show('Tersimpan. Web berubah dalam 1 sampai 3 menit.')
    } catch (err) { say(err.message) }
  }
}

box.onclick = async (e) => {
  const d = e.target.dataset
  if (d.tab) { tab = d.tab; show() }
  if ('new' in d) edit({})
  if (d.edit) edit(DATA[tab][d.edit])
  if (d.del && confirm('Hapus data ini?')) {
    const id = DATA[tab][d.del].id
    try {
      await commit((all) => all.splice(all.findIndex((r) => r.id === id), all.some((r) => r.id === id) ? 1 : 0))
      show('Terhapus.')
    } catch (err) { show(err.message) }
  }
}
login()
