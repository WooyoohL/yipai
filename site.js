const nav = document.querySelector('.nav');
const menu = document.getElementById('menu');
const toggle = document.querySelector('.menu-toggle');
const scan = document.getElementById('scan');
const manual = document.getElementById('manual-copy');
const statusLine = document.querySelector('.status');
const website = document.querySelector('link[rel="canonical"]').href;
const notice = document.querySelector('.wechat');
const inWeChat = /MicroMessenger/i.test(navigator.userAgent);

function openMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  toggle.querySelector('path').setAttribute('d', open ? 'M5 5l14 14M19 5 5 19' : 'M3 8h18M3 16h18');
  menu.classList.toggle('open', open);
}

nav.classList.add('has-menu');
toggle.hidden = false;
toggle.addEventListener('click', () => {
  const opening = !menu.classList.contains('open');
  openMenu(opening);
  if (opening) menu.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target) && menu.classList.contains('open')) openMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    openMenu(false);
    toggle.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) openMenu(false);
});

let statusTimeout;
function showStatus(message) {
  clearTimeout(statusTimeout);
  statusLine.textContent = message;
  statusTimeout = setTimeout(() => { statusLine.textContent = ''; }, 2500);
}

notice.hidden = !inWeChat;
document.querySelectorAll('[data-copy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const direct = scan.contains(button);
    const link = direct ? scan.querySelector('input').value : website;
    try {
      await navigator.clipboard.writeText(link);
      if (direct) scan.close();
      showStatus(direct ? '下载链接已复制' : '官网链接已复制');
    } catch {
      const field = (direct ? scan : manual).querySelector('input');
      if (!direct && typeof manual.showModal === 'function') manual.showModal();
      if (typeof manual.showModal !== 'function') {
        window.prompt('请复制链接', link);
        return;
      }
      field.hidden = false;
      field.focus();
      field.select();
    }
  });
});

document.querySelectorAll('.scan').forEach(button => {
  const format = button.dataset.format;
  const file = button.closest('.format').querySelector('a');
  if (typeof scan.showModal !== 'function') return;
  button.hidden = false;
  button.addEventListener('click', () => {
    const label = '扫码下载 ' + format.toUpperCase();
    document.getElementById('scan-title').textContent = label;
    const image = document.getElementById('qr');
    image.alt = label;
    image.src = './media/qr-' + format + '.svg';
    const input = scan.querySelector('input');
    input.hidden = true;
    input.value = file.href;
    document.getElementById('scan-hint').textContent = format === 'apk'
      ? '用手机浏览器扫码，下载后打开安装包。'
      : '用手机浏览器扫码，解压后打开 APK。';
    scan.showModal();
  });
});
for (const modal of [scan, manual]) {
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
}

const themes = document.querySelector('.themes');
const preview = document.getElementById('preview');
const choices = themes.querySelectorAll('button');
let requested;
themes.hidden = false;
for (const choice of choices) {
  choice.addEventListener('click', async () => {
    requested = choice;
    if (choice.getAttribute('aria-pressed') === 'true') return;
    const image = new Image();
    image.src = './media/' + choice.dataset.screen + '.webp';
    try {
      await image.decode();
    } catch {
      if (requested === choice) showStatus('预览未加载，请重试');
      return;
    }
    if (requested !== choice) return;
    preview.src = image.src;
    preview.alt = '一拍' + choice.textContent + '账本，按日期列出四笔收支';
    preview.closest('.phone').classList.toggle('night', choice.dataset.screen === 'night');
    for (const other of choices) other.setAttribute('aria-pressed', String(other === choice));
    if (preview.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      preview.animate([{opacity: .68}, {opacity: 1}], {duration: 220, easing: 'ease-out'});
    }
  });
}
