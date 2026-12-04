// OmniaFrame : bascule FR / EN, et lien vers le dernier installateur lu dans updates/beta/latest.yml.
// Sans JavaScript, la page reste en français et le bouton pointe sur OmniaFrame-Setup-latest.exe.
'use strict';

const TEXTS = {
  en: {
    badge: 'Beta',
    pitch: 'A companion for Warframe. When you open relics, OmniaFrame reads the offered rewards and shows their names live over the game.',
    download: 'Download the beta',
    windows: 'Windows 10 and 11',
    featuresTitle: 'What the beta does',
    f1t: 'All rewards (up to 4) in about a second',
    f1: 'As soon as the reward screen opens, each card is read and its name appears above it.',
    f2t: 'Almost every game language',
    f2: 'English, French, Spanish, German, Italian, Portuguese, Polish, Turkish, Japanese, Chinese (simplified and traditional). Not yet Russian, Ukrainian, Korean or Thai.',
    f3t: 'Whatever your HUD size',
    f3: 'Cards are measured on screen: nothing to set up, even with a larger or smaller interface.',
    f4t: 'Local reading',
    f4: 'Reading happens on your PC: no screenshot and no result is sent over the Internet.',
    installTitle: 'Installation',
    i1: 'Windows 10 or 11, 64-bit. Download the installer and run it: no administrator rights needed.',
    i2: 'The beta is not signed yet: Windows SmartScreen may show “Windows protected your PC”. Click <strong>More info</strong>, then <strong>Run anyway</strong>.',
    i3: 'Updates are automatic: the app downloads them in the background and offers to restart, never during a fissure.',
    i4: 'Set Warframe to borderless fullscreen: in this beta, names are shown in an OmniaFrame window over the game, which exclusive fullscreen hides.',
    contact: 'Contact and bug reports',
    fanmade: 'Fan-made project, not affiliated with or endorsed by Digital Extremes. Warframe is a trademark of Digital Extremes Ltd.',
    version: (v) => `Version ${v} · Windows 10 and 11`,
    title: 'OmniaFrame — Warframe companion (beta)',
    switchTo: 'Passer en français',
  },
};

const french = {};
for (const el of document.querySelectorAll('[data-i18n]')) french[el.dataset.i18n] = el.textContent;
for (const el of document.querySelectorAll('[data-i18n-html]')) french[el.dataset.i18nHtml] = el.innerHTML;
const frenchTitle = document.title;
let latestVersion = null;

function apply(lang) {
  const t = lang === 'en' ? TEXTS.en : french;
  document.documentElement.lang = lang;
  document.title = lang === 'en' ? TEXTS.en.title : frenchTitle;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t[el.dataset.i18n];
  // Seuls les textes de ce fichier (et non des données reçues) passent par innerHTML.
  for (const el of document.querySelectorAll('[data-i18n-html]')) el.innerHTML = t[el.dataset.i18nHtml];
  if (latestVersion) {
    document.getElementById('version').textContent = lang === 'en'
      ? TEXTS.en.version(latestVersion)
      : `Version ${latestVersion} · Windows 10 et 11`;
  }
  const button = document.getElementById('lang');
  button.textContent = lang === 'en' ? 'FR' : 'EN';
  button.setAttribute('aria-label', lang === 'en' ? TEXTS.en.switchTo : 'Switch to English');
  try {
    localStorage.setItem('omniaframe-lang', lang);
  } catch {
    // Stockage refusé : la langue n'est pas retenue.
  }
}

let lang = 'fr';
try {
  if (localStorage.getItem('omniaframe-lang') === 'en') lang = 'en';
} catch {
  // Stockage refusé : français.
}
document.getElementById('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'fr' : 'en';
  apply(lang);
});
apply(lang);

// Dernier installateur : `path` et `version` de latest.yml (fichier écrit par electron-builder).
fetch('updates/beta/latest.yml', { cache: 'no-store' })
  .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
  .then((yml) => {
    const field = (key) => yml.match(new RegExp(`^${key}:\\s*'?([^'\\n]+?)'?\\s*$`, 'm'))?.[1];
    const path = field('path');
    const version = field('version');
    if (!path || !/^OmniaFrame-Setup-[0-9A-Za-z.-]+\.exe$/.test(path)) return;
    document.getElementById('download').href = `updates/beta/${encodeURIComponent(path)}`;
    if (version && /^[0-9A-Za-z.-]{1,32}$/.test(version)) {
      latestVersion = version;
      apply(lang);
    }
  })
  .catch(() => {
    // Repli : le lien fixe OmniaFrame-Setup-latest.exe reste en place.
  });
