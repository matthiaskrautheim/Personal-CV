const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(require('node:path').join(__dirname,'../script.js'),'utf8'), lang=fs.readFileSync(require('node:path').join(__dirname,'../language.js'),'utf8');
class El {
 constructor(values={}){this.attributes={...values};this.dataset={setLang:values['data-set-lang']};}
 setAttribute(k,v){this.attributes[k]=v;}
 getAttribute(k){return this.attributes[k]??null;}
 hasAttribute(k){return k in this.attributes;}
 addEventListener(k,v){this.click=v;}
}
for (const year of [2026,2027,2028]){
 const root={lang:'de'}, btns=[new El({'data-set-lang':'de'}),new El({'data-set-lang':'en'})], copyright=new El, experience=[new El,new El,new El];
 const meta=new El({'data-de':'DE description','data-en':'EN description'}), nav=new El({'data-label-de':'Sprache','data-label-en':'Language'}), link=new El;link.href='https://krautheim.me/impressum.html';
 const heading=new El({'data-title-de':'Datenschutz','data-title-en':'Privacy notice'});
 const loc={href:'https://krautheim.me/?lang=en',search:'?lang=en'},hist={replaceState:(s,t,url)=>{loc.href=url.href;loc.search=url.search;}};
 const doc={documentElement:root, querySelector:s=>s.includes('description')?meta:s.includes('title')?heading:null,querySelectorAll:s=>s==='[data-set-lang]'?btns:s.includes('data-label')?[nav]:s==='[data-language-link]'?[link]:s.includes('copyright')?[copyright]:s.includes('experience')?experience:[]};
 const context={document:doc,location:loc,history:hist,navigator:{language:'de-DE'},URL,URLSearchParams,Intl,Date:class extends Date {constructor(){super(Date.UTC(year,0,1));}}};
 vm.runInNewContext(lang,context);assert.equal(root.lang,'en');vm.runInNewContext(script,context);
 assert.equal(root.lang,'en');assert.equal(btns[1].attributes['aria-pressed'],'true');assert.equal(link.href,'https://krautheim.me/impressum.html?lang=en');assert.equal(doc.title,'Privacy notice');
 btns[0].click();assert.equal(root.lang,'de');assert.equal(btns[0].attributes['aria-pressed'],'true');assert.equal(loc.search,'?lang=de');assert.equal(nav.attributes['aria-label'],'Sprache');assert.equal(meta.attributes.content,'DE description');
 assert.equal(copyright.textContent,year===2026?'2026':'2026–'+year);assert.equal(experience[0].textContent,(year-2008)+'+');
 assert(!script.includes('localStorage')&&!lang.includes('localStorage'));
}
console.log('Language switching, URL links, aria-pressed, translated metadata and dates 2026–2028 passed.');
