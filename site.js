const theme = document.querySelector('#theme');
const root = document.documentElement;
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
}
setTheme(root.dataset.theme === 'dark');
theme.hidden = false;
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
}

const archive = document.querySelector('#archive');
const showWork = document.querySelector('#show-work');
const filters = archive.querySelectorAll('.filters button');
const list = archive.querySelector('.work-list');
function filterWork(active) {
  for (const filter of filters) filter.setAttribute('aria-pressed', filter === active);
  for (const item of list.children) {
    item.hidden = active !== filters[0] && item.dataset.type !== active.textContent;
  }
  list.scrollTop = 0;
}
if (archive.showModal) {
  showWork.hidden = false;
  showWork.addEventListener('click', () => {
    filterWork(filters[0]);
    archive.showModal();
  });
  for (const filter of filters) filter.addEventListener('click', () => filterWork(filter));
}

// Reuse the project image grid so the expanded view needs no extra downloads.
const samples = document.querySelector('#samples');
const examples = document.querySelector('#examples');
const thumbnails = examples.querySelector('.thumbnails');
const result = examples.querySelector('#result');
const images = [...samples.querySelectorAll('img')];
function selectExample(index) {
  const image = images[index];
  result.src = image.src;
  result.alt = image.alt;
  examples.querySelector('#sample-label').textContent = image.dataset.prompt ? 'Prompt' : 'Example';
  examples.querySelector('#prompt').textContent = image.dataset.prompt || image.dataset.caption;
  [...thumbnails.children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
}
if (examples.showModal) {
  samples.setAttribute('aria-haspopup', 'dialog');
  images.forEach((image, index) => {
    const button = document.createElement('button');
    button.append(image.cloneNode());
    button.addEventListener('click', () => selectExample(index));
    thumbnails.append(button);
  });
  samples.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectExample(Math.max(0, images.indexOf(event.target)));
    examples.showModal();
  });
  examples.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const current = thumbnails.querySelector('[aria-pressed="true"]');
    const index = [...thumbnails.children].indexOf(current);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + step + images.length) % images.length;
    selectExample(next);
    thumbnails.children[next].focus();
  });
}

const copyEmail = document.querySelector('#copy-email');
const email = document.querySelector('#email');
const statusText = document.querySelector('#copy-status');
let copyTimer;
if (navigator.clipboard) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(email.textContent);
      copyEmail.querySelector('use').setAttribute('href', '#check');
      statusText.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      statusText.textContent = 'Email selected for copying';
    }
    copyTimer = setTimeout(() => {
      copyEmail.querySelector('use').setAttribute('href', '#copy');
      statusText.textContent = '';
    }, 2400);
  });
}
