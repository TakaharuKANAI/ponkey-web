// OCARINA の「ひみつの曲」を暗号化して ocarina-data.js を作る。
//
//   node tools/ocarina-seal.mjs <平文の曲データ.json> <パスワード>  > ocarina-data.js
//
// 平文の曲データ（曲・合言葉の6音）は**このリポジトリに入れない**（公開リポジトリのため）。
// 公開されるのは暗号文だけで、ocarina.html はパスワードから鍵を作って中身を開く。
//   鍵   = PBKDF2-SHA256（ITER 回、salt 16B）→ AES-GCM 256
//   形式 = window.OCARINA_SEALED = { v, iter, salt, iv, ct }（いずれも base64）
// ocarina.html の unseal() と ITER・形式をそろえること。
import { readFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const ITER = 310000;
const [src, pass] = process.argv.slice(2);
if (!src || !pass) { console.error('usage: node tools/ocarina-seal.mjs <plain.json> <password>'); process.exit(1); }

const plain = readFileSync(src, 'utf8');
JSON.parse(plain);   // 壊れた JSON を封じないように
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain)));
const b64 = u => Buffer.from(u).toString('base64');
process.stdout.write(
  '// OCARINA のひみつの曲（暗号文）。tools/ocarina-seal.mjs で生成。手で編集しない。\n' +
  'window.OCARINA_SEALED = ' + JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }) + ';\n');
