import {readdir,readFile,access} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
async function walk(dir){const rows=await readdir(dir,{withFileTypes:true});return(await Promise.all(rows.map(r=>r.isDirectory()?walk(resolve(dir,r.name)):resolve(dir,r.name)))).flat();}
const files=(await walk(root)).filter(f=>f.endsWith('.html'));
const failures=[];let references=0;
for(const file of files){
 const html=await readFile(file,'utf8');
 const report=message=>failures.push(`${file.slice(root.length)}: ${message}`);
 if((html.match(/<h1[ >]/g)||[]).length!==1)report('Expected one main heading');
 if(!/<html lang="(?:uk|en)">/.test(html))report('Missing document language');
 if(!html.includes('hreflang="uk"')||!html.includes('hreflang="en"'))report('Missing alternate language');
 if(html.includes('undefined')||html.includes('[object Object]'))report('Unresolved template content');
 for(const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
  const ref=match[1].split(/[?#]/)[0];if(!ref.startsWith('/'))continue;references++;
  try{await access(resolve(root,'.'+ref,ref.endsWith('/')?'index.html':''));}catch{report(`Broken internal reference: ${ref}`);}
 }
 for(const image of html.matchAll(/<img\b[^>]*>/g)){if(!image[0].includes('alt="'))report('Image without alternative text');}
}
// Inspect the font's actual cmap, including Ukrainian-specific glyphs.
function hasGlyph(buffer,code){
 let cmap;const tables=buffer.readUInt16BE(4);
 for(let i=0;i<tables;i++){const p=12+i*16;if(buffer.toString('ascii',p,p+4)==='cmap')cmap=buffer.readUInt32BE(p+8);}
 if(cmap===undefined)return false;
 const count=buffer.readUInt16BE(cmap+2);
 for(let i=0;i<count;i++){
  const p=cmap+buffer.readUInt32BE(cmap+4+i*8+4),format=buffer.readUInt16BE(p);
  if(format===12){const n=buffer.readUInt32BE(p+12);for(let j=0;j<n;j++){const q=p+16+j*12,start=buffer.readUInt32BE(q),end=buffer.readUInt32BE(q+4);if(code>=start&&code<=end)return buffer.readUInt32BE(q+8)+code-start!==0;}}
  if(format===4){const n=buffer.readUInt16BE(p+6)/2,end=p+14,start=end+2*n+2,delta=start+2*n,range=delta+2*n;for(let j=0;j<n;j++){if(code>=buffer.readUInt16BE(start+j*2)&&code<=buffer.readUInt16BE(end+j*2)){const r=buffer.readUInt16BE(range+j*2),d=buffer.readInt16BE(delta+j*2);if(r===0)return((code+d)&65535)!==0;const q=range+j*2+r+2*(code-buffer.readUInt16BE(start+j*2));const g=buffer.readUInt16BE(q);return g!==0&&((g+d)&65535)!==0;}}}
 }
 return false;
}
for(const font of ['unbounded.ttf','plex-sans.ttf']){const b=await readFile(resolve(root,'assets',font));for(const char of 'ҐґЄєІіЇїABCDEFGHIJKLMNOPQRSTUVWXYZ'){if(!hasGlyph(b,char.codePointAt(0)))failures.push(`${font}: missing glyph ${char}`);}}
assert.equal(failures.length,0,failures.join('\n'));
console.log(`PASS: ${files.length} pages, ${references} internal links/assets, bilingual metadata, image alt text, and Ukrainian/English font coverage.`);
