/* Dependency-free behavioral tests for the tutorial player; media decoding and layout require a browser. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
class Element {
  constructor(tag) {
    this.tag=tag; this.children=[]; this.attr=new Map(); this.events=new Map(); this.dataset={}; this.style={}; this.hidden=false; this.textContent=''; this.className=''; this.value=''; this.innerHTML=''; this.src=''; this.isConnected=true; this.readyState=1; this.duration=34.334; this.currentTime=0; this.paused=true; this.ended=false; this.muted=false; this.playbackRate=1;
    this.classList={toggle:(name,on)=>this.attr.set(name,!!on)};
    if (tag==='track') this.track={mode:'disabled'};
  }
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children}
  get firstChild(){return this.children[0]}
  setAttribute(k,v){this.attr.set(k,String(v))}
  getAttribute(k){return this.attr.get(k)??null}
  removeAttribute(k){this.attr.delete(k);if(k==='src')this.src=''}
  addEventListener(k,fn){const a=this.events.get(k)||[];a.push(fn);this.events.set(k,a)}
  fire(k){for(const fn of this.events.get(k)||[])fn({target:this})}
  querySelectorAll(sel){
    const out=[];for(const child of this.children){
      if(!(child instanceof Element))continue;
      if(sel===child.tag||sel==='[aria-current]'&&child.attr.has('aria-current'))out.push(child);
      out.push(...child.querySelectorAll(sel));
    }
    return out;
  }
  focus(){this.focused=true}
  pause(){this.paused=true;this.fire('pause')}
  play(){this.paused=false;this.ended=false;this.fire('play');this.fire('playing');return Promise.resolve()}
  load(){this.currentTime=0}
}
function mount(hash='#math-scan',narrow=false,search='') {
  const map=new Map(['theme','nav','search','count','stage','words','title','app','detail'].map(id=>[id,new Element('div')]));
  const root=new Element('html'),skip=new Element('a'),handlers={};
  const document={documentElement:root,getElementById:id=>map.get(id),createElement:tag=>new Element(tag),querySelector:()=>skip,title:''};
  const location={hash,search};
  const context=vm.createContext({document,window:{},location,URLSearchParams,localStorage:{setItem(){}},matchMedia:q=>({matches:q.includes('max-width')&&narrow,addEventListener(){}}),addEventListener:(k,fn)=>handlers[k]=fn,requestAnimationFrame:()=>1,cancelAnimationFrame(){},scrollTo(){}});
  vm.runInContext(read('js/tutorials.js'),context);
  vm.runInContext(read('js/library.js'),context);
  const get=id=>map.get(id), find=(id,tag,label)=>get(id).querySelectorAll(tag).find(e=>e.getAttribute('aria-label')===label);
  return {get,find,document,location,handlers,skip,root,context};
}
test('23 links, correct direct route and chapter instructions',()=>{
  const {get,document}=mount();
  assert.equal(get('nav').querySelectorAll('a').length,23);
  assert.equal(document.title,'Math Scan – ScannerXI Video Tutorials');
  assert.equal(get('words').querySelectorAll('li').length,7);
  assert.equal(get('nav').querySelectorAll('[aria-current]').length,1);
  assert.equal(get('stage').querySelectorAll('img')[0].src,'videos/math-scan.jpg');
});
test('playback, poster, replay, native full-screen captions, and sound without extra controls',()=>{
  const {get,find}=mount();
  const v=get('stage').querySelectorAll('video')[0];
  const poster=get('stage').querySelectorAll('img')[0];
  assert.equal(v.muted,false);
  assert.equal(poster.hidden,false);
  find('stage','button','Play Math Scan').onclick();
  assert.equal(v.paused,false);
  assert.equal(poster.hidden,true);
  find('stage','button','Pause').onclick();
  assert.equal(v.paused,true);
  assert.equal(find('stage','select','Playback speed'),undefined);
  assert.equal(find('stage','button','Captions'),undefined);
  assert.equal(v.playbackRate,1);
  const track=v.querySelectorAll('track')[0].track;
  assert.equal(track.mode,'hidden');
  v.fire('webkitbeginfullscreen');assert.equal(track.mode,'showing');
  v.fire('webkitendfullscreen');assert.equal(track.mode,'hidden');
  const options=find('stage','div','Playback options');
  assert.equal(options.hidden,true);
  v.audioTracks=[{}];v.fire('loadedmetadata');v.fire('playing');
  assert.equal(options.hidden,true,'sound adds no second row of controls');
  assert.equal(v.muted,false);
  const step=get('words').querySelectorAll('button')[2];step.onclick();
  assert.equal(v.currentTime,5.67);
  find('stage','button','Replay from the beginning').onclick();
  assert.equal(v.currentTime,0);
});
test('switch tutorial releases old video and search works',()=>{
  const {get,location,handlers}=mount();
  const old=get('stage').querySelectorAll('video')[0];
  location.hash='#pdf-to-word';handlers.hashchange();
  assert.equal(old.src,'');
  assert.equal(old.paused,true);
  assert.equal(get('title').textContent,'PDF to Word');
  assert.equal(get('words').querySelectorAll('li').length,9);
  get('search').value='zzzzzzzzz';get('search').oninput();
  assert.match(get('count').textContent,/No tutorials found/);
  get('search').value='math scan';get('search').oninput();
  assert.match(get('count').textContent,/found/);
});
test('theme query, camera tutorial route, mobile back and skip link',()=>{
  const {root,get,location,handlers,skip}=mount('#scan-document',true,'?theme=dark');
  assert.equal(root.dataset.theme,'dark');
  assert.equal(get('stage').querySelectorAll('video').length,1);
  assert.equal(get('words').querySelectorAll('li').length,8);
  assert.equal(get('stage').querySelectorAll('strong').length,0);
  assert.equal(get('nav').querySelectorAll('span').filter(e=>e.className==='soon').length,0);
  location.hash='';handlers.hashchange();
  assert.equal(get('app').attr.get('open'),false);
  skip.events.get('click')[0]({preventDefault(){}});
  assert.equal(location.hash,'scan-document');
});
test('seek before metadata is retained, actual metadata used, errors allow retry',()=>{
  const {get,find}=mount();
  const v=get('stage').querySelectorAll('video')[0];v.readyState=0;
  get('words').querySelectorAll('button')[3].onclick();
  assert.equal(v.currentTime,0);
  v.readyState=1;v.duration=34.8;v.fire('loadedmetadata');
  assert.ok(Math.abs(v.currentTime-11.13)<1e-8);
  const bar=find('stage','input','Position in the video');
  assert.equal(bar.getAttribute('aria-valuetext'),'0:11 of 0:35');
  v.fire('error');
  const retry=get('stage').querySelectorAll('button').find(e=>e.textContent==='Retry video');
  assert.equal(retry.hidden,false);
  assert.equal(find('stage','div','Playback options').hidden,false);
  retry.onclick();
  assert.equal(retry.hidden,true);
  assert.equal(find('stage','div','Playback options').hidden,true);
});

test('all 23 tutorials are narrated, in the same minimal player',()=>{
  const {context}=mount();
  const items=context.window.TUTORIALS.flatMap(g=>g.items);
  assert.equal(items.filter(t=>t.hasAudio===true).length,23);
  assert.equal(items.filter(t=>t.duration&&!t.hasAudio).length,0);
  assert.equal(items.filter(t=>!t.duration).length,0);
  for (const item of items.filter(t=>t.duration)) {
    const page=mount('#'+item.id);
    assert.equal(page.get('stage').querySelectorAll('video')[0].muted,false,item.id);
    assert.equal(page.find('stage','div','Playback options').hidden,true,item.id);
    assert.equal(page.find('stage','select','Playback speed'),undefined,item.id);
    assert.equal(page.find('stage','button','Captions'),undefined,item.id);
    assert.ok(page.find('stage','button','Play'),item.id);
    assert.ok(page.find('stage','button','Replay from the beginning'),item.id);
    assert.ok(page.find('stage','input','Position in the video'),item.id);
    assert.ok(page.find('stage','button','Full screen'),item.id);
  }
});

test('narrated media and captions use release-specific URLs',()=>{
  const {get}=mount('#pdf-to-word');
  const v=get('stage').querySelectorAll('video')[0];
  assert.equal(v.src,'videos/pdf-to-word.mp4?v=20270101-voice');
  assert.equal(v.querySelectorAll('track')[0].src,'videos/pdf-to-word.vtt?v=20270101-voice');
  const split=mount('#split-pdf').get('stage').querySelectorAll('video')[0];
  assert.equal(split.src,'videos/split-pdf.mp4?v=20270101-voice');
});


test('captions hold the spoken words, in order, without overlap, and keep the written name',()=>{
  const {context}=mount();
  const seconds=s=>s.split(':').reduce((a,x)=>a*60+ +x,0);
  for (const item of context.window.TUTORIALS.flatMap(g=>g.items).filter(t=>t.duration)) {
    const vtt=read(`videos/${item.id}.vtt`);
    const cues=[...vtt.matchAll(/([\d:.]+) --> ([\d:.]+)\n(.+)/g)].map(m=>[seconds(m[1]),seconds(m[2]),m[3]]);
    cues.forEach((c,i)=>assert.ok(c[0]<c[1]&&(!i||c[0]>=cues[i-1][1])&&c[1]<item.duration,item.id+' '+c[2]));
    for (const s of item.steps) assert.ok(cues.some(c=>c[0]>=s.start&&c[0]<s.end),`${item.id}: ${s.title}`);
    assert.equal(cues.at(-1)[2],'Thank you for using ScannerXI.');
    assert.ok(!/eleven/i.test(vtt),item.id);
  }
});
