"""Pocket Arcade password lock.

lock:   python3 lock.py lock   SRC_DIR OUT_DIR PASSWORD
unlock: python3 lock.py unlock LOCKED_DIR OUT_DIR PASSWORD

"lock" encrypts every game page (AES-GCM, key from PBKDF2-SHA256) so the
games cannot be read or played without the password, even by someone who
opens the files on GitHub. Shared files (css, js, icons) are copied as is.
"unlock" turns locked pages back into editable source.
"""
import base64, hashlib, json, os, re, shutil, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ITER = 250000
PAGES = ['index.html', 'survivor.html', 'merge.html', 'blocks.html', '2048.html', 'breaker.html', 'stack.html',
         'sudoku.html', 'nonogram.html', 'hop.html', 'dash.html', 'defense.html', 'evolve.html', 'idle.html', 'dungeon.html', 'bakery.html', 'critters.html', 'farm.html', 'army.html', 'dragon.html', 'veggie.html', 'chess.html', 'fourinrow.html', 'solitaire.html', 'dailyword.html', 'bottles.html', 'arrows.html', 'wave.html', 'drawguess.html', 'colorstory.html', 'crossstitch.html', 'stickers.html', 'wash.html', 'conveyor.html', 'town.html', 'diner.html']
b64 = lambda b: base64.b64encode(b).decode()

STUB = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Arcade">
<meta name="theme-color" content="#0e2f33">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<title>__TITLE__</title>
<link rel="stylesheet" href="common.css">
<style>
.lock{position:fixed;inset:0;display:grid;place-items:center;padding:20px}
.lock[hidden]{display:none}
.lock form{background:var(--panel);border-radius:24px;padding:28px 22px;width:min(340px,100%);text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.lock img{width:72px;height:72px;border-radius:18px}
.lock h1{margin:10px 0 4px;font-size:28px}
.lock p{margin:0 0 16px;color:var(--dim)}
.lock input[type=password]{width:100%;height:50px;border:0;border-radius:14px;padding:0 14px;background:var(--deep);color:var(--ink);font:inherit;font-size:17px;margin-bottom:12px}
.lock input:focus-visible{outline:3px solid var(--sun)}
.lock label{display:flex;gap:8px;align-items:center;justify-content:center;color:var(--dim);font-size:15px;margin-bottom:16px}
.lock label input{width:20px;height:20px;accent-color:#3ddc97}
.lock .btn.big{width:100%}
.lock .err{color:var(--coral);font-weight:700;min-height:1.4em;margin:12px 0 0}
</style>
</head>
<body>
<div class="lock" id="lock" hidden>
  <form id="f" autocomplete="on">
    <img src="icon-180.png" alt="">
    <h1>Pocket Arcade</h1>
    <p>Enter the password to play.</p>
    <input type="text" name="username" value="Pocket Arcade" autocomplete="username" hidden>
    <input type="password" id="pw" autocomplete="current-password" placeholder="Password" aria-label="Password" required>
    <label><input type="checkbox" id="rem" checked> Remember on this phone</label>
    <button class="btn big" id="go">Unlock</button>
    <p class="err" id="err" role="alert"></p>
  </form>
</div>
<script>
{
const ENC = __ENC__;
const KEY = 'arcade_key';
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function open(raw) {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(ENC.iv) }, key, un(ENC.ct)));
  document.open(); document.write(html); document.close();
}
async function derive(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un(ENC.salt), iterations: ENC.iter }, base, 256));
}
const lock = document.getElementById('lock'), err = document.getElementById('err');
(async () => {
  let saved = null;
  try { saved = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); } catch (e) {}
  if (saved) { try { await open(un(saved)); return; } catch (e) { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (x) {} } }
  if (!window.crypto || !crypto.subtle) { lock.hidden = false; err.textContent = 'This browser cannot unlock the arcade. Open it in Safari.'; return; }
  lock.hidden = false; document.getElementById('pw').focus();
})();
document.getElementById('f').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = document.getElementById('pw').value; if (!pw) return;
  const go = document.getElementById('go'); go.disabled = true; go.textContent = 'Unlocking...'; err.textContent = '';
  try {
    const raw = await derive(pw);
    await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(k => crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(ENC.iv) }, k, un(ENC.ct)));
    const s = btoa(String.fromCharCode(...raw));
    try { (document.getElementById('rem').checked ? localStorage : sessionStorage).setItem(KEY, s); } catch (x) {}
    await open(raw);
  } catch (x) {
    go.disabled = false; go.textContent = 'Unlock'; err.textContent = 'That password is not right. Try again.';
  }
});
}
</script>
</body>
</html>
'''


def key_for(password, salt):
    return hashlib.pbkdf2_hmac('sha256', password.encode(), salt, ITER, 32)


def lock(src, out, password):
    os.makedirs(out, exist_ok=True)
    # Every page uses the same salt: the phone saves one key after the password is entered once,
    # and that key only opens pages locked with this same salt.
    salt = base64.b64decode('E+ju2332JGGsbo3xKOOBIA==')
    k = AESGCM(key_for(password, salt))
    for name in sorted(os.listdir(src)):
        p = os.path.join(src, name)
        if os.path.isdir(p) or name.startswith('.'):
            continue
        if name in PAGES:
            html = open(p, encoding='utf-8').read()
            title = re.search(r'<title>(.*?)</title>', html).group(1)
            iv = os.urandom(12)
            enc = {'salt': b64(salt), 'iv': b64(iv), 'iter': ITER, 'ct': b64(k.encrypt(iv, html.encode(), None))}
            stub = STUB.replace('__TITLE__', title).replace('__ENC__', json.dumps(enc))
            open(os.path.join(out, name), 'w', encoding='utf-8').write(stub)
        else:
            shutil.copy2(p, os.path.join(out, name))
    tools = os.path.join(src, 'tools')
    if os.path.isdir(tools):
        shutil.copytree(tools, os.path.join(out, 'tools'), dirs_exist_ok=True)


def unlock(src, out, password):
    os.makedirs(out, exist_ok=True)
    for name in sorted(os.listdir(src)):
        p = os.path.join(src, name)
        if os.path.isdir(p):
            continue
        if name in PAGES:
            enc = json.loads(re.search(r'const ENC = (\{.*?\});', open(p, encoding='utf-8').read()).group(1))
            k = AESGCM(key_for(password, base64.b64decode(enc['salt'])))
            html = k.decrypt(base64.b64decode(enc['iv']), base64.b64decode(enc['ct']), None).decode()
            open(os.path.join(out, name), 'w', encoding='utf-8').write(html)
        else:
            shutil.copy2(p, os.path.join(out, name))


if __name__ == '__main__':
    mode, a, b, pw = sys.argv[1:5]
    (lock if mode == 'lock' else unlock)(a, b, pw)
    print(mode + 'ed', a, '->', b)
