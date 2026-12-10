// Đóng gói web/ → dist/ để đăng Firebase Hosting: npm run build
// - JS chính + CSS nhúng thẳng vào index.html (lần đầu chỉ cần 1 yêu cầu).
// - Phần Firebase (cloud.js) thành /assets/cloud-<băm>.js, cache 1 năm.
// - Service worker nhận số phiên bản để làm mới bộ nhớ đệm.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const W = 'web';
const D = 'dist';
const bam = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);
const chung = { bundle: true, minify: true, write: false, target: 'es2020', legalComments: 'none' };

rmSync(D, { recursive: true, force: true });
mkdirSync(`${D}/assets`, { recursive: true });

const cloud = (await build({ ...chung, entryPoints: [`${W}/js/cloud.js`], format: 'esm', external: ['https://*'] })).outputFiles[0].text;
const cloudUrl = `/assets/cloud-${bam(cloud)}.js`;
writeFileSync(D + cloudUrl, cloud);

const app = (await build({
  ...chung, entryPoints: [`${W}/js/app.js`], format: 'esm', define: { CLOUD_URL: JSON.stringify(cloudUrl) },
})).outputFiles[0].text;
const css = (await build({ ...chung, entryPoints: [`${W}/style.css`] })).outputFiles[0].text;
if (/<\/script/i.test(app) || /<\/style/i.test(css)) throw new Error('Mã đóng gói chứa thẻ đóng, không nhúng được');

let html = readFileSync(`${W}/index.html`, 'utf8');
const thay = (re, moi) => {
  if (!re.test(html)) throw new Error(`Không tìm thấy ${re} trong index.html`);
  html = html.replace(re, () => moi);
};
thay(/<link rel="stylesheet" href="\/style\.css">/, `<style>${css.trim()}</style>`);
thay(/<script type="module" src="\/js\/app\.js"><\/script>/, `<script type="module">${app.trim()}</script>`);
writeFileSync(`${D}/index.html`, html);

for (const f of ['icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest']) copyFileSync(`${W}/${f}`, `${D}/${f}`);

const phienBan = bam(html + cloud);
let sw = readFileSync(`${W}/firebase-messaging-sw.js`, 'utf8');
if (!sw.includes("const PHIEN_BAN = 'dev';")) throw new Error('Không thấy PHIEN_BAN trong service worker');
sw = sw.replace("const PHIEN_BAN = 'dev';", () => `const PHIEN_BAN = '${phienBan}';`);
writeFileSync(`${D}/firebase-messaging-sw.js`, sw);

const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
console.log(`dist/index.html ${kb(html)}, ${cloudUrl} ${kb(cloud)}, phiên bản ${phienBan}`);
