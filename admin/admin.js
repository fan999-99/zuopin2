const CAT = { poster: '海报', illust: '插画', ecom: 'AI电商产品', interactive: '网站' };
const $ = (id) => document.getElementById(id);
let works = [];
let current = null;

function say(el, text, ok) {
  el.textContent = text || '';
  el.classList.toggle('ok', !!ok);
}

async function api(url, opts = {}) {
  const options = { method: opts.method || 'GET', credentials: 'same-origin' };
  if (opts.body instanceof FormData) options.body = opts.body;
  else if (opts.body !== undefined) {
    options.headers = { 'content-type': 'application/json' };
    options.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, options);
  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { error: text }; }
  }
  if (!res.ok) throw new Error((data && data.error) || '没有成功');
  return data;
}

function showLogin() {
  $('loginView').hidden = false;
  $('appView').hidden = true;
}
function showApp() {
  $('loginView').hidden = true;
  $('appView').hidden = false;
  showList();
}

function showList() {
  current = null;
  $('listView').hidden = false;
  $('editView').hidden = true;
  renderList();
}

function renderList() {
  const list = $('list');
  list.replaceChildren();
  if (!works.length) {
    const empty = document.createElement('p');
    empty.className = 'lead';
    empty.textContent = '还没有作品。点「新作品」添加第一件。';
    list.appendChild(empty);
    return;
  }
  works.forEach((work, index) => {
    const li = document.createElement('li');
    li.className = 'row';
    li.draggable = true;
    li.addEventListener('dragstart', () => { li.dataset.drag = work.id; });
    li.addEventListener('dragover', (event) => { event.preventDefault(); li.classList.add('over'); });
    li.addEventListener('dragleave', () => li.classList.remove('over'));
    li.addEventListener('drop', async (event) => {
      event.preventDefault();
      li.classList.remove('over');
      const fromId = document.querySelector('[data-drag]')?.dataset.drag || event.dataTransfer.getData('text/plain');
      document.querySelectorAll('[data-drag]').forEach((el) => el.removeAttribute('data-drag'));
      if (!fromId || fromId === work.id) return;
      const ids = works.map((item) => item.id);
      const from = ids.indexOf(fromId);
      ids.splice(from, 1);
      ids.splice(ids.indexOf(work.id), 0, fromId);
      await saveOrder(ids);
    });
    li.addEventListener('dragstart', (event) => event.dataTransfer.setData('text/plain', work.id));

    const img = document.createElement(work.images[0] ? 'img' : 'div');
    img.className = 'thumb' + (work.images[0] ? '' : ' empty');
    if (work.images[0]) { img.src = work.images[0].thumb || work.images[0].url; img.alt = ''; }
    else img.textContent = '无图';

    const text = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = work.title;
    const meta = document.createElement('div');
    meta.className = 'meta';
    const pill = document.createElement('span');
    pill.className = 'pill' + (work.published ? ' on' : '');
    pill.textContent = work.published ? '已发布' : '草稿';
    meta.append(pill, ' ', `${CAT[work.category] || work.category} · ${work.type || '未填类型'} · ${work.year || '未填年份'}`);
    text.append(title, meta);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const up = button('上移', () => move(work.id, -1));
    const down = button('下移', () => move(work.id, 1));
    up.disabled = index === 0;
    down.disabled = index === works.length - 1;
    const pub = button(work.published ? '改为草稿' : '发布', () => toggle(work));
    const edit = button('编辑', () => openEditor(work.id));
    const del = button('删除', () => removeWork(work));
    del.classList.add('danger');
    actions.append(up, down, pub, edit, del);
    li.append(img, text, actions);
    list.appendChild(li);
  });
}

function button(label, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'btn';
  el.textContent = label;
  el.addEventListener('click', () => onClick().catch((err) => say($('listMsg'), err.message)));
  return el;
}

async function loadWorks() {
  works = await api('/api/admin/works');
  if (!current) renderList();
}

async function saveOrder(ids) {
  say($('listMsg'), '正在保存顺序…');
  await api('/api/admin/works/reorder', { method: 'POST', body: { ids } });
  await loadWorks();
  say($('listMsg'), '顺序已保存', true);
}

async function move(id, dir) {
  const ids = works.map((work) => work.id);
  const index = ids.indexOf(id);
  const next = index + dir;
  if (next < 0 || next >= ids.length) return;
  ids.splice(index, 1);
  ids.splice(next, 0, id);
  await saveOrder(ids);
}

async function toggle(work) {
  await api('/api/admin/works/' + work.id, { method: 'PATCH', body: { published: !work.published } });
  await loadWorks();
  say($('listMsg'), work.published ? '已改成草稿' : '已发布', true);
}

async function removeWork(work) {
  if (!confirm(`确定删掉「${work.title}」？网站上也会一起消失。`)) return;
  await api('/api/admin/works/' + work.id, { method: 'DELETE' });
  await loadWorks();
  say($('listMsg'), '已删除', true);
}

function fillForm(work) {
  const form = $('editView');
  form.elements.title.value = work.title || '';
  form.elements.category.value = work.category || 'poster';
  form.elements.type.value = work.type || '';
  form.elements.year.value = work.year || '';
  form.elements.description.value = work.description || '';
  form.elements.tags.value = (work.tags || []).join('，');
  form.elements.externalUrl.value = work.externalUrl || '';
  form.elements.playUrl.value = work.playUrl || '';
  form.elements.videoPath.value = work.videoPath || '';
  form.elements.cut.checked = !!work.cut;
  form.elements.published.checked = !!work.published;
  form.elements.cover.value = '';
  form.elements.gallery.value = '';
  $('editTitle').textContent = work.id ? '编辑作品' : '新作品';
  $('extraNote').hidden = !work.hasExtra;
  renderImages(work);
}

function renderImages(work) {
  const box = $('imageList');
  box.replaceChildren();
  if (!work.id) {
    const tip = document.createElement('p');
    tip.className = 'lead';
    tip.textContent = '先点保存，这件作品建好之后就可以上传图片。';
    box.appendChild(tip);
    return;
  }
  if (!work.images.length) {
    const tip = document.createElement('p');
    tip.className = 'lead';
    tip.textContent = '还没有图片。选择封面或更多画面，再点保存。';
    box.appendChild(tip);
    return;
  }
  work.images.forEach((image, index) => {
    const row = document.createElement('div');
    row.className = 'pic';
    const img = document.createElement('img');
    img.src = image.thumb || image.url;
    img.alt = '';
    const fields = document.createElement('label');
    fields.textContent = image.role === 'cover' ? '封面说明' : `画面 ${index} 说明`;
    const input = document.createElement('input');
    input.value = image.caption || '';
    input.placeholder = '选填，例如：鲜榴莲';
    input.addEventListener('change', () => {
      api('/api/admin/images/' + image.id, { method: 'PATCH', body: { caption: input.value } })
        .then(() => say($('editMsg'), '图片说明已保存', true))
        .catch((err) => say($('editMsg'), err.message));
    });
    fields.appendChild(input);
    const actions = document.createElement('div');
    actions.className = 'pic-actions';
    if (image.role === 'gallery') {
      const gallery = work.images.filter((item) => item.role === 'gallery');
      const at = gallery.findIndex((item) => item.id === image.id);
      const up = document.createElement('button');
      up.type = 'button'; up.className = 'btn'; up.textContent = '上移';
      up.disabled = at <= 0;
      up.addEventListener('click', () => moveImage(work, image.id, -1));
      const down = document.createElement('button');
      down.type = 'button'; down.className = 'btn'; down.textContent = '下移';
      down.disabled = at === gallery.length - 1;
      down.addEventListener('click', () => moveImage(work, image.id, 1));
      actions.append(up, down);
    }
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = '删除这张';
    del.addEventListener('click', () => deleteImage(work, image));
    actions.appendChild(del);
    row.append(img, fields, actions);
    box.appendChild(row);
  });
}

async function moveImage(work, imageId, dir) {
  const ids = work.images.filter((image) => image.role === 'gallery').map((image) => image.id);
  const index = ids.indexOf(imageId);
  const next = index + dir;
  if (next < 0 || next >= ids.length) return;
  ids.splice(index, 1);
  ids.splice(next, 0, imageId);
  current = await api('/api/admin/works/' + work.id + '/images/reorder', { method: 'POST', body: { ids } });
  fillForm(current);
  say($('editMsg'), '画面顺序已保存', true);
}

async function deleteImage(work, image) {
  if (!confirm('删掉这张图？')) return;
  await api('/api/admin/images/' + image.id, { method: 'DELETE' });
  current = await api('/api/admin/works/' + work.id);
  fillForm(current);
  say($('editMsg'), '已删掉这张图', true);
}

async function openEditor(id) {
  say($('editMsg'), '');
  current = id ? await api('/api/admin/works/' + id) : {
    id: null, title: '', category: 'poster', type: '', year: String(new Date().getFullYear()),
    description: '', tags: [], externalUrl: '', playUrl: '', videoPath: '',
    cut: false, published: false, images: [], hasExtra: false
  };
  fillForm(current);
  $('listView').hidden = true;
  $('editView').hidden = false;
  $('editView').elements.title.focus();
}

function readForm() {
  const form = $('editView');
  return {
    title: form.elements.title.value.trim(),
    category: form.elements.category.value,
    type: form.elements.type.value.trim(),
    year: form.elements.year.value.trim(),
    description: form.elements.description.value.trim(),
    tags: form.elements.tags.value.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean),
    externalUrl: form.elements.externalUrl.value.trim(),
    playUrl: form.elements.playUrl.value.trim(),
    videoPath: form.elements.videoPath.value.trim(),
    cut: form.elements.cut.checked,
    published: form.elements.published.checked
  };
}

async function uploadOne(id, file, role) {
  if (file.size > 8 * 1024 * 1024) throw new Error(`「${file.name}」超过 8MB`);
  const body = new FormData();
  body.append('role', role);
  body.append('file', file);
  await api('/api/admin/works/' + id + '/images', { method: 'POST', body });
}

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  say($('loginMsg'), '正在登录…');
  try {
    await api('/api/admin/login', { method: 'POST', body: { password: $('password').value } });
    $('password').value = '';
    say($('loginMsg'), '');
    showApp();
    await loadWorks();
  } catch (err) {
    say($('loginMsg'), err.message);
  }
});

$('logout').addEventListener('click', async () => {
  await api('/api/admin/logout', { method: 'POST', body: {} });
  works = [];
  showLogin();
});

$('create').addEventListener('click', () => openEditor(null).catch((err) => say($('listMsg'), err.message)));
$('back').addEventListener('click', async () => {
  showList();
  await loadWorks();
});

$('editView').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = $('editView');
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  say($('editMsg'), '正在保存…');
  try {
    const body = readForm();
    if (!body.title) throw new Error('请填写标题');
    let saved;
    if (!current || !current.id) saved = await api('/api/admin/works', { method: 'POST', body });
    else saved = await api('/api/admin/works/' + current.id, { method: 'PATCH', body });
    const cover = form.elements.cover.files[0];
    const gallery = [...form.elements.gallery.files];
    if (cover) {
      say($('editMsg'), '正在上传封面…');
      await uploadOne(saved.id, cover, 'cover');
    }
    for (let i = 0; i < gallery.length; i++) {
      say($('editMsg'), `正在上传画面 ${i + 1} / ${gallery.length}…`);
      await uploadOne(saved.id, gallery[i], 'gallery');
    }
    current = await api('/api/admin/works/' + saved.id);
    fillForm(current);
    say($('editMsg'), '已保存', true);
    await loadWorks();
  } catch (err) {
    say($('editMsg'), err.message);
  } finally {
    submit.disabled = false;
  }
});

api('/api/admin/me').then(async () => {
  showApp();
  await loadWorks();
}).catch(() => showLogin());
