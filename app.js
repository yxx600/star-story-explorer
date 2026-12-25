const $ = selector => document.querySelector(selector);
const icons = {
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  scope: '<path d="m3 12 14-9 4 8-16 5Zm13-10 6 10m-9 2 5 7m-6-7-5 7m5-7v7M2 14l-1 1m9-7 3 6"/>',
  library: '<path d="M3 4v16m4-16v16m4-14v14m4-15 5-1 3 15-5 1z"/>',
  left: '<path d="m14 6-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>', external: '<path d="M5 19 19 5M6 5h13v13"/>',
  close: '<path d="M5 5l14 14m0-14L5 19"/>',
  eye: '<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  spark: '<path fill="currentColor" d="M10 3Q10 13 1 14q9 0 9 9 1-9 9-9-8-1-9-11Z"/><path d="M19 1v8m-4-4h8"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m0 16-3-3-3 3M4 10l4-1-1-4m13 9-4 1 1 4M7 19l1-4-4-1m13-9-1 4 4 1"/>',
  leaf: '<path d="M20 3C14 7 4 3 4 13a7 7 0 0 0 11 6q6-4 5-16ZM3 22 15 10"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
};
const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${icons[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(node => node.replaceWith(
  document.createRange().createContextualFragment(icon(node.dataset.icon))
));

function chart(region, small = false) {
  const {points, lines} = region;
  const paths = lines.map(line => '<polyline points="' +
    line.map(i => points[i].slice(0, 2).join(',')).join(' ') + '"/>').join('');
  const stars = points.map(([x,y,r,name,dx,dy]) => {
    const color = name === '参宿四' ? '#ffaa6c' : '#95cbff';
    const size = r * (small ? 1.65 : 1);
    return `<g transform="translate(${x} ${y})">
      <g style="color:${color}" transform="scale(${size})">
        <circle r="3.9" fill="currentColor" opacity=".14"/>
        <circle r="2" fill="currentColor" opacity=".38"/>
        <path d="M0 -5 Q.18 -.18 4 0 Q.18 .18 0 5 Q-.18 .18 -4 0 Q-.18 -.18 0 -5" fill="#fff"/>
        <circle r="1.03" fill="white"/>
      </g>
      ${name && !small ? `<text x="${dx}" y="${dy}" text-anchor="${dx<0?'end':dx?'start':'middle'}">${name}</text>` : ''}
    </g>`;
  }).join('');
  return `<svg class="map" viewBox="0 0 520 400" ${small?'aria-hidden="true"':'role="img" aria-label="'+region.name+'亮星连线示意图"'}>
    <g class="lines">${paths}</g>${stars}</svg>`;
}

let current = 0;
const dialog = $('dialog');
const form = $('#conditions');
const question = $('#question');
const target = $('#target');

function references(region) {
  return `<ul class="refs">${region.refs.map(([name, desc, url]) =>
    `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${url.includes('ianridpath')?'Ian Ridpath · Star Tales':'Constellation Guide'} · ${name} ${icon('external')}</a><br>${desc}</li>`
  ).join('')}</ul>`;
}

regions.forEach((s, i) => {
  target.add(new Option(s.name, i));
  $('#cards').insertAdjacentHTML('beforeend', `<button class="card" style="background-image:url(assets/${s.id}.webp)" data-index="${i}">
    <span class="badge">${icon(s.symbol)}${s.season}</span>
    ${chart(s,true)}
    <span class="card-title">${s.name}<em>${s.latin}</em></span>
    <span class="circle">${icon('arrow')}</span></button>`);
  $('#choices').insertAdjacentHTML('beforeend',`<button data-index="${i}">${s.name}</button>`);
});

function selectRegion(index) {
  current = (index + regions.length) % regions.length;
  const s = regions[current];
  if (target.selectedIndex !== current) clearQuestion();
  target.selectedIndex = current;
  $('#season').textContent = s.season + '星空';
  $('#headline').innerHTML = `<h1>${s.name}<em>${s.latin}</em></h1><p>${s.lead}</p>`;
  $('#number').textContent = '0' + (current+1);
  $('.track').style.setProperty('--position',current);
  $('#chart').innerHTML = chart(s);
  document.querySelectorAll('#choices button').forEach((btn, i) => btn.setAttribute('aria-pressed',i===current));
  $('#comparison').innerHTML = `<section class="panel context">
    <h2>天文事实</h2><p>${s.fact}</p><h2>历史记录</h2><p>${s.history}</p>
    </section>
    <div class="split">
      ${[s.east,s.west].map(([title,story],i) => `<article class="panel tale"><span>${i?'希腊神话':'中国传说与意象'}</span><h2>${title}</h2><p>${story}</p></article>`).join('')}
    </div>
    <div class="compare"><h2>${icon('spark')}一起想一想</h2><p>${s.compare}</p></div>
    <details><summary>本组资料来源</summary>${references(s)}</details>
    <div class="actions"><button data-open="detail">查看星图</button><a href="#plan" class="button primary">制定观星计划 ${icon('arrow')}</a></div>`;
}
function openModal(type) {
  const s = regions[current];
  $('#modal').innerHTML = type === 'sources' ?
    `<h2 id="modal-title">资料来源</h2><p>以下为英文资料，点击标题在新标签页查看原文。故事选取其中一种版本改写，历史部分依据资料中的转述。</p>
    ${regions.map(r=>`<h3>${r.name}</h3>${references(r)}`).join('')}` :
    `<h2 id="modal-title">${s.name} <em>${s.latin}</em></h2>
    <div class="detail-map" style="background-image:url(assets/${s.id}.webp)">${chart(s)}</div>
    <p class="note">${s.season}夜空 · 星图为示意，非实时天空</p>
    <h3>怎么找</h3><p>${s.hint}</p>
    <h3>天文事实</h3><p>${s.fact}</p>
    <details><summary>本组资料来源</summary>${references(s)}</details>
    <div class="actions"><a href="#stories" class="button">中西故事对照</a><a href="#plan" class="button primary">制定观星计划 ${icon('arrow')}</a></div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
document.addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (btn?.dataset.open) openModal(btn.dataset.open);
  if (btn?.dataset.index !== undefined) {
    selectRegion(Number(btn.dataset.index));
    if (btn.classList.contains('card')) window.scrollTo(0,0);
  }
  if (event.target.closest('dialog a[href^="#"], .close') || event.target === dialog) dialog.close();
});
$('#prev').onclick = () => selectRegion(current-1);
$('#next').onclick = () => selectRegion(current+1);
$('#labels').onclick = () => {
  const hidden = $('#chart').classList.toggle('no-labels');
  $('#labels').setAttribute('aria-pressed', !hidden);
  $('#labels span').textContent = hidden ? '显示星名' : '隐藏星名';
};
function route() {
  const page = ['#stories','#plan'].includes(location.hash) ? location.hash : '#explore';
  if (route.current === '#plan' && page !== '#plan') {
    form.reset();
    clearQuestion();
  }
  route.current = page;
  if (dialog.open) dialog.close();
  document.querySelectorAll('main > section').forEach(section => section.hidden = '#' + section.id !== page);
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', route);
function clearQuestion() {
  question.value = '';
  $('#copy').disabled = true;
  $('#feedback').textContent = '';
}
form.addEventListener('input', clearQuestion);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const s = regions[Number(target.value)];
  question.value = [
    '请为我制定一份适合初学者、简明且安全的观星建议。',
    `地点（城市）：${$('#city').value.trim()}`,
    `日期：${$('#date').value}`,
    `预计天气：${$('#weather').value}`,
    `可用时间：${$('#time').value.trim()}`,
    `设备：${$('#gear').value}`,
    `感兴趣的星区：${s.name}`,
    `推荐操作提示：${s.hint}`,
    '请说明大致寻找步骤、肉眼可见的目标、光害与视力保护、安全注意事项，并区分可核实的天文事实和故事传说。如信息不足，请明确说明限制，不要编造实时天气或保证一定可见。'
  ].join('\n');
  $('#copy').disabled = false;
  $('#feedback').textContent = '已整理，可检查内容后复制。';
});
$('#copy').addEventListener('click', async () => {
  if (!question.value) return;
  try {
    await navigator.clipboard.writeText(question.value);
  } catch {
    question.focus(); question.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* 浏览器可能禁止复制 */ }
    if (!copied) {
      $('#feedback').textContent = '浏览器未允许自动复制，请手动复制选中的提问。';
      return;
    }
  }
  $('#feedback').textContent = '提问已复制到剪贴板。';
});
form.addEventListener('reset', () => setTimeout(() => {
  question.value = ''; $('#copy').disabled = true; $('#feedback').textContent = '';
},0));

const shareUrl = window.AGENT_SHARE_URL;
const configured = typeof shareUrl === 'string' && /^https:\/\//i.test(shareUrl.trim());
const agent = $('#agent');
if (configured) {
  agent.href = shareUrl.trim();
  agent.setAttribute('aria-disabled','false');
  $('#state').textContent = (agent.hostname === 'appbuilder.baidu.com'
    ? '百度千帆需要登录后才能提问。' : '') + '可直接打开智能体聊星空，也可复制观测提问后手动粘贴发送。';
} else {
  agent.removeAttribute('href');
  $('#state').innerHTML = `智能体还没有连接。请在 <code>config.js</code> 填入你发布后的 HTTPS 公开分享链接。`;
}
const day = new Date().getMonth();
$('#season').textContent = day < 2 || day > 10 ? '冬季星空' : day < 5 ? '春季星空' : day < 8 ? '夏季星空' : '秋季星空';
selectRegion(0);
route();
