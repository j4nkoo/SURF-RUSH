// offline copy, and a one-time card that shows how to put the game on the home screen
if ('serviceWorker' in navigator && location.protocol == 'https:' || location.hostname == '127.0.0.1') navigator.serviceWorker.register('sw.js').catch(() => { });
(() => {
  const app = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1), framed = window.top !== window; let ask = null, seen = 0; try { seen = localStorage.getItem('surfrush-inst'); } catch (e) { }
  if (app || framed || seen) return;
  const card = () => { if (document.getElementById('inst') || !window.ready || G.s != 'menu') return; const d = document.createElement('div'); d.id = 'inst';
    d.innerHTML = `<section role="dialog" aria-label="Surf Rush"><img src="icon-192.png" alt=""><h2>${L('Vendose lojën në telefon', 'Put the game on your phone')}</h2>${ask ? `<p>${L('Hapet si aplikacion dhe punon pa internet.', 'It opens like an app and works offline.')}</p><button class="b" data-i="go">${L('Instalo', 'Install')}</button>` : `<ol><li>${L('Shtyp butonin Share (katrori me shigjetë) në Safari.', 'Tap the Share button (square with an arrow) in Safari.')}</li><li>${L('Zgjidh "Add to Home Screen".', 'Choose "Add to Home Screen".')}</li><li>${L('Shtyp "Add". Loja shfaqet si aplikacion.', 'Tap "Add". The game appears as an app.')}</li></ol>`}<button class="b w" data-i="no">${L('Luaj tani këtu', 'Play here now')}</button></section>`;
    d.onclick = async e => { const b = e.target.closest('[data-i]'); if (!b) return; if (b.dataset.i == 'go') { ask.prompt(); await ask.userChoice.catch(() => { }); } try { localStorage.setItem('surfrush-inst', 1); } catch (x) { } d.remove(); }; document.body.append(d); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; wait(); });
  const wait = () => { const t = setInterval(() => { if (window.ready && G.s == 'menu') { clearInterval(t); setTimeout(card, 900); } }, 300); }; if (ios) wait();
})();
