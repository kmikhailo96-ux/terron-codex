import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {render} from './render.mjs';
import {products,articles,origin} from './data.mjs';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const routes=[];
for(const lang of ['uk','en']) {
 for(const page of ['home','products','technology','about','careers','news','contact','privacy','404']) {
  const route=lang+(page==='home'?'':'/'+page);
  await mkdir(resolve(root,route),{recursive:true});
  await writeFile(resolve(root,route,'index.html'),render(lang,page));
  routes.push('/'+route+'/');
 }
 for(const [list,page,parent] of [[products,'product','products'],[articles,'article','news']]) for(const item of list) {
  const route=`${lang}/${parent}/${item.id}`;
  await mkdir(resolve(root,route),{recursive:true});
  await writeFile(resolve(root,route,'index.html'),render(lang,page,item.id));
  routes.push('/'+route+'/');
 }
}
await writeFile(resolve(root,'index.html'),render('uk','home'));
await writeFile(resolve(root,'404.html'),render('uk','404'));
await writeFile(resolve(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.filter(r=>!r.endsWith('/404/')).map(r=>`<url><loc>${origin+r}</loc></url>`).join('')}</urlset>`);
await writeFile(resolve(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile(resolve(root,'_headers'),`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n`);
console.log(`Built ${routes.length+2} static pages in dist/.`);
