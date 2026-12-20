const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const baseline=process.env.BASELINE?fs.readFileSync(process.env.BASELINE,'utf8'):null;
let now=new Date('2026-12-20T12:00:00+01:00').getTime(), count=0;
class Clock extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
class Element{
 constructor(attrs={}){this.attributes=attrs;this.dataset={};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5)]=v;this.hidden='hidden' in attrs;this.value=attrs.value||'';this.events={};this.textContent='';this.children=[]}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}
 async emit(k){for(const f of this.events[k]||[])await f({target:this,stopPropagation(){}})}
 append(x){this.children.push(x)} querySelector(){return new Element()} scrollIntoView(){}
}
function boot(source=html,store=new Map()){
 const nodes=[...source.matchAll(/<(?:input|button|div|p|span|section|ul|h2|strong)\b([^>]*)>/g)].map(m=>{const a={};for(const x of m[1].matchAll(/([\w-]+)(?:="([^"]*)")?/g))a[x[1]]=x[2]??'';return new Element(a)});
 const doc={getElementById:id=>nodes.find(n=>n.attributes.id===id)||null,querySelectorAll:s=>{const m=s.match(/^\[([\w-]+)(?:="([^"]*)")?\]$/);return nodes.filter(n=>m[1] in n.attributes&&(m[2]===undefined||n.attributes[m[1]]===m[2]))},createElement:()=>new Element(),addEventListener(){},activeElement:null};
 const ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 let backup=null, reloaded=false;
 const nav={canShare:()=>true,share:async({files})=>{backup=JSON.parse(await files[0].text())}};
 const int=[];
 const c={document:doc,localStorage:ls,Date:Clock,navigator:nav,File,Blob,URL,window:{addEventListener(){}},location:{reload(){reloaded=true}},confirm:()=>true,setTimeout:()=>0,clearTimeout(){},setInterval:f=>int.push(f)};
 const js=source.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\}\)\(\);\s*$/,'globalThis.test={recalc,dayRec,restFor,setDay,setRest,data,today,eKcal};})();');
 vm.runInNewContext(js,c,{filename:'index.html'});
 return {t:c.test,el:doc.getElementById,doc,store,backup:()=>backup,reloaded:()=>reloaded,tick:()=>int.forEach(f=>f()),input:async(id,val)=>{const e=doc.getElementById(id);doc.activeElement=e;e.value=val;await e.emit('input')},click:async id=>{doc.activeElement=null;await doc.getElementById(id).emit('click')}};
}
function ok(name,cond){assert.ok(cond,name);console.log('PASS',++count,name)}
const key='lina-futterplan-gefressen';
(async()=>{
 let a=boot(),t=a.t; t.data.weight=8.2;t.recalc();
 ok('Initialzustand ohne Zusatz',t.dayRec().extraKcal===0&&t.recalc().rest.eatenK===0);
 await a.input('eaExtra','75');let r=t.recalc().rest;
 ok('75 kcal, volle Verrechnung',r.eatenK===75&&r.kcal<=310&&r.kcal>306);
 ok('Tageswert gespeichert',JSON.parse(a.store.get(key))[0].extraKcal===75);
 await a.input('eaExtra','95');ok('Korrektur ersetzt',t.dayRec().extraKcal===95);
 t.setDay('romeo',75);t.setDay('mjamjam',100);t.setDay('fresh',20);t.setDay('fine',10);t.setDay('snack',5);
 const total=95+75*.81+100*1.01+20*3.72+10*3.94+5*.83;
 ok('Alle fünf Futtersorten plus Zusatz',Math.abs(t.recalc().rest.eatenK-total)<1e-8);
 ok('Restmenge bleibt innerhalb Tagesziel',t.recalc().rest.kcal<=385-total+1e-8);
 for(const v of ['-1','1,5','1.5','abc','1e3','10000','Infinity']){await a.input('eaExtra',v);ok('Ungültig: '+v,t.dayRec().extraKcal===95&&!a.el('eaExtraErr').hidden)}
 await a.el('eaExtra').emit('blur');ok('Ungültiger Wert nach Verlassen zurückgesetzt',a.el('eaExtra').value===95);
 a=boot(html,a.store);t=a.t;ok('Neuladen behält Zusatz und Futter',t.dayRec().extraKcal===95&&t.dayRec().fine===10&&a.el('eaExtra').value===95);
 await a.click('eaExtra0');ok('Null-Taste löscht nur Zusatz',t.dayRec().extraKcal===0&&t.dayRec().fresh===20);
 await a.input('eaExtra','450');ok('Über Tagesziel bleibt Rest null',t.recalc().rest.done&&t.recalc().rest.kcal===0);
 await a.input('eaExtra','');ok('Leeres Feld ist null',t.dayRec().extraKcal===0);
 await a.input('eaExtra','73'); await a.click('bkSave');
 const b=a.backup();ok('Export enthält Zusatz und alte Daten',b.gefressen[0].extraKcal===73&&b.gefressen[0].fine===10);
 await a.click('eaExtra0');a.el('bkFile').files=[{text:async()=>JSON.stringify(b)}];await a.el('bkFile').emit('change');
 ok('Import schreibt Daten und lädt neu',a.reloaded()&&JSON.parse(a.store.get(key))[0].extraKcal===73);
 a=boot(html,a.store);t=a.t;ok('Importierte Daten erscheinen',t.dayRec().extraKcal===73&&t.dayRec().fresh===20);
 const old={d:t.today(),wf:'mjamjam',wet:100,df:'fine',dry:12,snack:3};
 b.gefressen=[old];a.el('bkFile').files=[{text:async()=>JSON.stringify(b)}];await a.el('bkFile').emit('change');
 a=boot(html,a.store);t=a.t;ok('Altsicherung ohne Zusatz korrekt',t.dayRec().extraKcal===0&&Math.abs(t.eKcal(t.dayRec())-(101+12*3.94+3*.83))<1e-8);
 await a.input('eaExtra','50');ok('Altdaten beim Speichern erhalten',t.dayRec().mjamjam===100&&t.dayRec().fine===12);
 // Tageswechsel bei fokussiertem Eingabefeld.
 now+=86400000;a.tick();ok('Neuer Tag: Feld zurückgesetzt',a.el('eaExtra').value===''&&t.dayRec().extraKcal===0);
 await a.input('eaExtra','20');ok('Tage getrennt',JSON.parse(a.store.get(key)).map(x=>x.extraKcal).join(',')==='50,20');
 // Alte Tagesdaten ohne Zusatz und historische Einträge mit Zusatz laden.
 const ss=new Map([[key,JSON.stringify([{d:t.today(),romeo:50,fresh:30,snack:1},{d:t.today(),extraKcal:5},{d:t.today(),extraKcal:7}])]]);
 a=boot(html,ss);t=a.t;ok('Alte und gemischte Einträge konsolidiert',t.dayRec().extraKcal===12&&t.dayRec().romeo===50&&t.dayRec().fresh===30);
 // V26: jede Reset-Taste ändert nur ihr eigenes Feld und berechnet neu.
 a=boot();t=a.t;t.data.weight=8.2;t.setDay('romeo',75);t.setDay('mjamjam',50);t.setDay('fresh',20);t.setDay('fine',10);t.setDay('snack',8);t.setDay('extraKcal',40);
 const cases=[['fresh',3.72,a.doc.querySelectorAll('[data-ed0="fresh"]')[0]],['fine',3.94,a.doc.querySelectorAll('[data-ed0="fine"]')[0]],['snack',.83,a.el('eaSnack0')],['extraKcal',1,a.el('eaExtra0')]];
 for(const [field,energy,button] of cases){
   const before={...t.dayRec()}, old=t.recalc().rest.eatenK;
   a.doc.activeElement=null;await button.emit('click');
   const after=t.dayRec(),rest=t.recalc().rest;
   ok('Reset '+field+': nur zugehöriger Wert null',after[field]===0&&Object.keys(before).filter(k=>k!==field).every(k=>before[k]===after[k]));
   ok('Reset '+field+': kcal neu berechnet',Math.abs(old-rest.eatenK-before[field]*energy)<1e-8);
   ok('Reset '+field+': Speicherung',JSON.parse(a.store.get(key))[0][field]===0);
 }
 // Vergleich der kompletten Restberechnung gegen produktive Referenz ohne Zusatz.
 if(baseline){for(const w of [7.9,8.2,8.3,9.5])for(const food of ['romeo','mjamjam'])for(const dryFood of ['fresh','fine'])for(const portions of [0,.5,1,1.5,2]){
   const settings={food,dryFood,portions,weight:w};const ds=[{d:t.today(),romeo:37,mjamjam:50,fresh:13,fine:8,snack:7}];
   const seed=()=>new Map([['lina-futterplan-v1',JSON.stringify(settings)],[key,JSON.stringify(ds)]]);
   const old=boot(baseline,seed()).t.recalc().rest, newer=boot(html,seed()).t.recalc().rest;
   assert.equal(JSON.stringify(newer),JSON.stringify(old));
 }ok('80 Vergleichsfälle Restberechnung Basis/Entwicklung ohne Zusatz exakt identisch',true)}
 console.log('SUMME:',count,'Prüfgruppen bestanden');
})().catch(e=>{console.error(e);process.exitCode=1});
