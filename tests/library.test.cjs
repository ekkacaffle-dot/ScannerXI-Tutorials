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
test('playback, poster, replay, native full-screen captions and audio detection',()=>{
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
  const sound=find('stage','button','Mute sound');
  assert.equal(sound.hidden,true);
  v.audioTracks=[{}];v.fire('loadedmetadata');
  assert.equal(sound.hidden,false);
  assert.equal(options.hidden,false);
  sound.onclick();assert.equal(v.muted,true);
  sound.onclick();assert.equal(v.muted,false);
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
test('theme query, unfinished route, mobile back and skip link',()=>{
  const {root,get,location,handlers,skip}=mount('#scan-document',true,'?theme=dark');
  assert.equal(root.dataset.theme,'dark');
  assert.equal(get('stage').querySelectorAll('video').length,0);
  assert.equal(get('stage').querySelectorAll('strong')[0].textContent,'Video coming soon');
  location.hash='';handlers.hashchange();
  assert.equal(get('app').attr.get('open'),false);
  skip.events.get('click')[0]({preventDefault(){}});
  assert.equal(location.hash,'import-file');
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

test('all 20 completed tutorials are marked silent',()=>{
  const {context}=mount();
  const items=context.window.TUTORIALS.flatMap(g=>g.items);
  assert.equal(items.filter(t=>t.hasAudio===true).length,0);
  assert.equal(items.filter(t=>t.duration&&!t.hasAudio).length,20);
  assert.equal(items.filter(t=>!t.duration).length,3);
  for (const item of items.filter(t=>t.duration)) {
    const silent=mount('#'+item.id);
    const control=silent.find('stage','button','Mute sound');
    assert.equal(control.hidden,true,item.id);
    assert.equal(silent.find('stage','div','Playback options').hidden,true,item.id);
    assert.equal(silent.find('stage','select','Playback speed'),undefined,item.id);
    assert.equal(silent.find('stage','button','Captions'),undefined,item.id);
    assert.ok(silent.find('stage','button','Play'),item.id);
    assert.ok(silent.find('stage','button','Replay from the beginning'),item.id);
    assert.ok(silent.find('stage','input','Position in the video'),item.id);
    assert.ok(silent.find('stage','button','Full screen'),item.id);
  }
});

test('silent media and captions use release-specific URLs',()=>{
  const {get}=mount('#pdf-to-word');
  const v=get('stage').querySelectorAll('video')[0];
  assert.equal(v.src,'videos/pdf-to-word.mp4?v=20270101-silent');
  assert.equal(v.querySelectorAll('track')[0].src,'videos/pdf-to-word.vtt?v=20270101-silent');
  const silent=mount('#split-pdf').get('stage').querySelectorAll('video')[0];
  assert.equal(silent.src,'videos/split-pdf.mp4?v=20270101-silent');
});

