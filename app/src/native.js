// What the iPhone app does differently from the web page: vibration, sharing, the start screen and a second copy of the progress
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
const KEY = 'surfrush1', quiet = p => p.catch(() => { });
let last = 0, kept = '';
window.NAT = {
  buzz(p) { const t = performance.now(); if (t - last < 70) return; last = t; if (Array.isArray(p)) return quiet(Haptics.notification({ type: p.length > 2 ? NotificationType.Success : NotificationType.Warning })); quiet(Haptics.impact({ style: p <= 25 ? ImpactStyle.Light : p <= 60 ? ImpactStyle.Medium : ImpactStyle.Heavy })); },
  keep() { let s = null; try { s = localStorage.getItem(KEY); } catch (e) { } if (s && s !== kept) { kept = s; quiet(Preferences.set({ key: 'save', value: s })); } }
};
try { Object.defineProperty(navigator, 'share', { configurable: true, value: async o => { try { await Share.share({ title: o.title, text: o.text, url: o.url }); } catch (e) { if (/cancel/i.test(e && e.message || '')) { const x = new Error('cancelled'); x.name = 'AbortError'; throw x; } throw e; } } }); } catch (e) { }
// iOS may empty the storage of the web view when the phone is full; then the copy comes back
let empty = false; try { empty = localStorage.length == 0; } catch (e) { }
if (empty) quiet(Preferences.get({ key: 'save' }).then(r => { if (r.value && !(window.G && G.s == 'run')) { localStorage.setItem(KEY, r.value); location.reload(); } }));
document.addEventListener('visibilitychange', () => { if (document.hidden) NAT.keep(); }); addEventListener('pagehide', () => NAT.keep()); setInterval(() => NAT.keep(), 60000);
const show = () => quiet(SplashScreen.hide({ fadeOutDuration: 250 })); addEventListener('load', () => setTimeout(show, 150)); setTimeout(show, 6000);
