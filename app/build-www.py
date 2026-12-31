#!/usr/bin/env python3
"""Copies the web game into www/ for the app and changes only what an app must do differently.
   python3 build-www.py [folder of the web game]"""
import pathlib, re, shutil, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
GAME = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE.parent).resolve()
URL = 'https://j4nkoo.github.io/SURF-RUSH/'   # the web address used in invite links; change it here if it moves
OUT = HERE / 'www'
SKIP = {'sw.js', 'install.js', 'manifest.webmanifest', 'README.md', 'firestore.rules', 'icon-180.png', 'icon-512.png', 'icon-mask.png'}
shutil.rmtree(OUT, ignore_errors=True); OUT.mkdir()
for f in GAME.iterdir():
    if f.is_file() and not f.name.startswith('.') and f.name not in SKIP: shutil.copy2(f, OUT / f.name)
def edit(name, *pairs):
    p = OUT / name; s = p.read_text('utf-8')
    for a, b in pairs:
        n = len(re.findall(a, s, re.S))
        if n != 1: sys.exit(f'{name}: found {n} times, expected once: {a[:70]}')
        s = re.sub(a, lambda m: b, s, count=1, flags=re.S)
    p.write_text(s, 'utf-8')
edit('index.html', (re.escape('<script src="install.js"></script>'), ''), (re.escape('<link rel="manifest" href="manifest.webmanifest">'), ''), (r'<link rel="apple-touch-icon"[^>]*>', ''),
     (r'<script>window\.GV=(?=\d)', "<script src=\"native.js\"></script>\n<script>window.GURL='" + URL + "';window.GV="))
edit('game.js', (r'function buzz\(p\) \{.*?\} catch \(e\) \{ \} \}', 'function buzz(p) { if (save.buzz) NAT.buzz(p); }'))
edit('net.js', (re.escape("location.origin + location.pathname + '?room='"), "GURL + '?room='"))
edit('plus.js', (re.escape("location.origin + location.pathname + '?f='"), "GURL + '?f='"))
# sign in: email works inside the app; Google and Apple need their native buttons first (see README)
edit('account.js', (r'<button class="b w acb" data-a="ac-pop" data-v="google">\$\{this\.G\}Continue with Google</button>', ''), (r'<p class="sub aco">or with email</p>', ''), (re.escape('href="privacy.html"'), 'href="' + URL + 'privacy.html"'))
# the owner's code box does not belong in a shop version
edit('ui.js', (r"\$\{save\.vip \? '' : '<button class=\"b w\" data-a=\"me\">Enter code</button>'\}", ''), (r"  // the owner's code\..*?(?=  act\(a, v\) \{)", '  async code() { },\n'))
subprocess.run(['npx', 'esbuild', 'src/native.js', '--bundle', '--minify', '--format=iife', '--target=safari16', '--outfile=www/native.js', '--log-level=warning'], cwd=HERE, check=True)
if re.search(r'foxsurf:', ''.join(p.read_text('utf-8', 'ignore') for p in OUT.glob('*.js') if p.stat().st_size < 400000)): sys.exit('the owner code check is still in the app')
print(sum(1 for _ in OUT.iterdir()), 'files,', round(sum(p.stat().st_size for p in OUT.iterdir()) / 1e6, 1), 'MB')
