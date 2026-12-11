import * as T from 'three';
import { gsap } from 'gsap';
import { hallEffects, hallPost } from './hallPost';
import { createRooms, giltMaterial, leatherNormal, roomSpacing } from './hallRooms';
import { candleAtmosphere } from './hallAtmosphere';
import { curlFragment, curlVertex } from './libraryShading';

export type HallBook = { id: string; slug: string; title: string };
export type HallShelf = { slug: string; name: string; color: string; books: HallBook[] };
type Sheet = { title: string; text: string; label: string };
type Callbacks = {
  hover: (book: HallBook | null) => void;
  select: (book: HallBook) => void;
  reveal: () => void;
  room: (index: number) => void;
  ready: () => void;
  loss: () => void;
};
const { clamp, lerp, smoothstep } = T.MathUtils;

function rulesTexture(title: string, caption: string, bg: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#161410'; ctx.fillRect(0,0,512,128);
  ctx.strokeStyle = bg; ctx.lineWidth = 2.5;
  ctx.strokeRect(7,7,498,114); ctx.strokeRect(14,14,484,100);
  ctx.fillStyle = '#ffe1a0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 36px Georgia'; ctx.fillText(title,256,56,435);
  ctx.fillStyle = '#e1bc7b'; ctx.font = '600 19px system-ui'; ctx.fillText(caption,256,91,430);
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace;
  return map;
}

function spreadTexture(page: Sheet, ornament = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const paper = ctx.createLinearGradient(0,0,512,0);
  paper.addColorStop(0,'#99784d'); paper.addColorStop(.07,'#f3daa1'); paper.addColorStop(.87,'#f5dfaf'); paper.addColorStop(1,'#b38149');
  ctx.fillStyle=paper; ctx.fillRect(0,0,512,640);
  ctx.strokeStyle='#9f753b'; ctx.strokeRect(25,25,462,590); ctx.strokeRect(30,30,452,580);
  ctx.textAlign='center'; ctx.fillStyle='#8e5b25'; ctx.font='600 15px system-ui';
  ctx.fillText(page.label.toUpperCase(),256,78,420);
  ctx.fillStyle='#30251a'; ctx.font='700 43px Georgia';
  if (ornament) {
    ctx.strokeStyle='#a77c3b'; ctx.lineWidth=1;
    for(let r=54;r<=136;r+=20){ctx.beginPath();ctx.arc(256,320,r,0,2*Math.PI);ctx.stroke();}
    ctx.fillStyle='#91652b';ctx.font='115px Georgia';ctx.fillText('✧',256,359);
    ctx.font='700 28px Georgia';ctx.fillText(page.title,256,519,403);
  } else {
    ctx.font='700 34px Georgia';
    let titleLine='', headingY=141;
    for (const word of page.title.split(/\s+/)) {
      const candidate=titleLine ? titleLine+' '+word:word;
      if (titleLine && ctx.measureText(candidate).width>404) {
        ctx.fillText(titleLine,256,headingY);
        headingY+=39;
        titleLine=word;
      } else titleLine=candidate;
    }
    ctx.fillText(titleLine,256,headingY,405);
    ctx.font='25px Georgia'; ctx.textAlign='left';
    let y=headingY+62;
    for (const paragraph of page.text.split('\n')) {
      let line='';
      for (const word of paragraph.split(/\s+/)) {
        if (ctx.measureText(line+' '+word).width > 390) {
          if(y < 570) ctx.fillText(line,63,y);
          y+=31; line=word;
        } else line += (line ? ' ' : '')+word;
      }
      if(y < 570) ctx.fillText(line,63,y);
      y+=44;
      if(y>=570) break;
    }
  }
  const texture=new T.CanvasTexture(canvas); texture.colorSpace=T.SRGBColorSpace;
  return texture;
}



export function createHall(host: HTMLElement, data: HallShelf[], callbacks: Callbacks) {
  const compact = host.clientWidth < 700;
  const options = new URLSearchParams(location.search);
  const capture = options.has('capture');
  const excluded = capture ? options.get('exclude') : null;
  const effects = hallEffects.map(effect=>Number(effect!==excluded && excluded!=='all'));
  const renderer = new T.WebGLRenderer({
    antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: capture,
  });
  const ratioLimit = Math.min(devicePixelRatio, compact ? 1.18 : 1.24);
  renderer.setPixelRatio(ratioLimit);
  renderer.info.autoReset=false;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NoToneMapping;
  const canvas = renderer.domElement;
  host.appendChild(canvas);

  const world = new T.Scene();
  const fog = new T.FogExp2('#111522', .026);
  world.background = fog.color;
  world.fog = fog;
  const camera = new T.PerspectiveCamera(compact ? 62 : 53, 1, .07, 70);
  const post = hallPost(renderer, camera);
  const leather = leatherNormal();
  const { rooms, slots, dispose: disposeRooms } = createRooms(world, data, leather);
  const light = new T.HemisphereLight('#b7ccff', '#9f5234', 1.52);
  world.add(light);
  const galleryLight = new T.DirectionalLight('#ffe0af', 1.12);
  galleryLight.position.set(-3, 7, 8);
  world.add(galleryLight);
  const rim = new T.PointLight('#6fdfff', 92, 19, 2);
  world.add(rim);
  const atmosphere = candleAtmosphere(world, compact);
  host.dataset.effects = hallEffects.filter((_,index)=>effects[index]).join(', ') || 'off';
  host.dataset.particles = String(atmosphere.count);
  host.dataset.bookStage = 'hall';

  const bookDimensions = {w: .98,h:1.43,d:.20};
  const {w,h,d}=bookDimensions;
  const jacketBase=new T.MeshStandardMaterial({color:'#332740',roughness:.57,normalMap:leather,normalScale:new T.Vector2(.6,.6)});
  const front=new T.MeshStandardMaterial({color:'#f4ebdd',emissive:'#ffffff',emissiveIntensity:.51,roughness:.62,normalMap:leather,normalScale:new T.Vector2(.28,.28)});
  const back=new T.MeshStandardMaterial({color:'#f4ebdd',emissive:'#e4cb99',emissiveIntensity:.17,roughness:.7});
  const spine=new T.MeshStandardMaterial({color:'#d3ae6f',roughness:.51});
  const paper = giltMaterial(leather);
  const hero = new T.Group();
  const lid = new T.Group();
  const base = new T.Mesh(new T.BoxGeometry(w,h,.026), [jacketBase,jacketBase,jacketBase,jacketBase,jacketBase,back]);
  base.position.set(w/2,0,-d);
  const block = new T.Mesh(new T.BoxGeometry(w-.045,h-.058,d-.025),paper); block.position.set(w/2-.02,0,-d/2);
  const hinge = new T.Mesh(new T.BoxGeometry(.042,h,d+.03),[jacketBase,spine,jacketBase,jacketBase,jacketBase,jacketBase]);hinge.position.set(-.016,0,-d/2);
  const cover=new T.Mesh(new T.BoxGeometry(w,h,.03),[jacketBase,jacketBase,jacketBase,jacketBase,front,jacketBase]);
  cover.position.x=w/2;lid.add(cover);
  const pageGeometry = new T.PlaneGeometry(w-.035,h-.06,32,1);
  pageGeometry.translate((w-.035)/2,0,0);
  const leafMaterial=new T.MeshBasicMaterial({color:'#ecd097',side:T.DoubleSide});
  const fan=Array.from({length:5},(_,index)=>{
    const leaf=new T.Mesh(pageGeometry,leafMaterial);
    leaf.position.z=-.011-index*.009;
    leaf.visible=false;
    return leaf;
  });
  const first = new T.Mesh(pageGeometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const second= new T.Mesh(pageGeometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
  first.position.z=.008; second.position.z=.012; second.rotation.y=Math.PI;
  const curling = new T.Mesh(pageGeometry,new T.ShaderMaterial({
    vertexShader:curlVertex,fragmentShader:curlFragment,side:T.DoubleSide,
    uniforms:{turn:{value:0},front:{value:null},reverse:{value:null}},
  }));
  curling.position.z=.025;curling.visible=false;
  const spineLines=new T.Group();
  for(let n=0;n<17;n++){
    const line=new T.Mesh(new T.BoxGeometry(.011,h-.068,.003),new T.MeshBasicMaterial({color:n%3===0?'#957751':'#bd9d74'}));
    line.position.set(w-.019,0,-.024-(d-.031)*(n/17));spineLines.add(line);
  }
  hero.add(base,block,hinge,lid,first,second,curling,spineLines,...fan);world.add(hero);
  first.visible=false;second.visible=false;


  const pose = { pull: 0, spin: 0, open: 0, fan: 0 };
  const pointer = new T.Vector2();
  const ray = new T.Raycaster();
  const focus = new T.Vector3();
  const desired = new T.Vector3();
  const target = new T.Vector3();
  const right = new T.Vector3();
  const up = new T.Vector3();
  const forward = new T.Vector3();
  const origin = new T.Vector3();
  const loaded = new Set<number>();
  const requested = new Set<number>();
  const indexBySlug = new Map(slots.map((slot, i) => [slot.book.slug,i]));
  const range = data.length - 1;
  const imageLoader = new T.TextureLoader();
  const feature = data[0].books[0];
  let jacketSeq=0, hovered=-1, selected=-1, queued=-1, currentRoom=-1;
  let mode:'hall'|'spin'|'open'|'reading' = 'hall';
  let progress=0, flight=0, focal=4.6, frame=0, lastTime=0, time=0, rendered=0;
  let sampleTime=0, sampleFrames=0, slowWindows=0, fastWindows=0;
  let seen=true, disposed=false, firstFrame=false, featureReady=false;
  let reveal:gsap.core.Timeline|null=null;
  let drag: {x:number;y:number;slot:number} | null = null;
  let releaseTurn: Sheet | null = null;
  let pageVersion = 0;

  function loadNearby(index: number) {
    const candidates = [index, index+1, index-1];
    for (const i of candidates) {
      if (!rooms[i] || requested.has(i)) continue;
      requested.add(i);
      void rooms[i].load().then(()=>{
        if (!disposed) loaded.add(i);
      }).catch(()=>{
        requested.delete(i);
        if (i===currentRoom && !firstFrame && !disposed) callbacks.loss();
      });
    }
  }

  function tex(material: T.MeshStandardMaterial, texture: T.Texture | undefined) {
    material.map?.dispose();
    material.map=texture ?? null;
    if(material===front || material===back) material.emissiveMap=material.map;
    material.needsUpdate=true;
  }

  async function renderJacket(book: HallBook) {
    const request = ++jacketSeq;
    const sources = [
      '/hall/covers/'+book.id+'.webp',
      '/legacy/jackets/'+book.id+'-back.webp',
      '/legacy/jackets/'+book.id+'-spine.webp',
    ];
    if (book===feature) featureReady=false;
    await Promise.all(sources.map(async (url,i)=>{
      let texture: T.Texture;
      try {
        texture=await imageLoader.loadAsync(url);
      } catch {
        if (i===0 && request===jacketSeq && !disposed) callbacks.loss();
        if (i===0) return;
        texture=rulesTexture(book.title,'BRIAN SPIKER','#a97c42');
      }
      if (disposed || request!==jacketSeq) { texture.dispose();return; }
      texture.colorSpace=T.SRGBColorSpace;
      texture.anisotropy=4;
      tex([front,back,spine][i],texture);
      if (i===0) featureReady=true;
    }));
  }

  function setHover(index: number) {
    if (hovered===index) return;
    hovered=index;
    callbacks.hover(slots[index]?.book ?? null);
  }

  async function select(index: number, fromPlinth = false) {
    const slot = slots[index];
    if (!slot || mode!=='hall') return;
    setHover(-1);
    selected=index;
    mode='spin';
    origin.copy(fromPlinth ? hero.position : slot.p);
    first.visible=false;second.visible=false;curling.visible=false;
    Object.assign(pose,{pull:0,spin:-.42,open:0,fan:0});
    callbacks.select(slot.book);
    if (!fromPlinth) {
      tex(front,undefined);
      featureReady=false;
      await renderJacket(slot.book);
      if (disposed || selected!==index) return;
    }
    rooms[slot.room].toggleBook(slot,false);
    const title={title:slot.book.title,text:'Brian Spiker',label:'Apex Flow Publishing House'};
    const endpaper={title:'Brian Spiker',text:'',label:'The Grand Hall'};
    replacePage(first,title);
    replacePage(second,endpaper,true);
    const leaf=curling.material.uniforms;
    leaf.front.value?.dispose();
    leaf.reverse.value?.dispose();
    leaf.front.value=spreadTexture(title);
    leaf.reverse.value=spreadTexture(endpaper,true);
    leaf.turn.value=0;
    reveal=gsap.timeline({
      onComplete:()=>{
        mode='open';
        curling.visible=false;
        second.visible=true;
        callbacks.reveal();
      },
    });
    reveal.to(pose,{pull:1,spin:0,duration:.67,ease:'power3.out'})
      .to(pose,{spin:Math.PI*2,duration:1.48,ease:'sine.inOut'})
      .call(()=>{
        first.visible=true;
        curling.visible=true;
      })
      .to(pose,{open:1,fan:1,duration:.78,ease:'power3.inOut'})
      .to(leaf.turn,{value:1,duration:.78,ease:'power2.inOut'},'<');
  }

  function replacePage(mesh:typeof first,page:Sheet,ornament=false) {
    mesh.material.map?.dispose();
    const texture=spreadTexture(page,ornament);
    if(mesh===second){texture.repeat.x=-1;texture.offset.x=1;}
    mesh.material.map=texture;
    mesh.material.needsUpdate=true;
  }
  function readBook(page:Sheet) {
    if(mode!=='open') return;
    mode='reading';releaseTurn=page;
    first.visible=true;second.visible=true;
    replacePage(second,{title:'The reading table',text:'',label:'Apex Flow Publishing House'},true);
    replacePage(first,page);
    gsap.fromTo(pose,{fan:0},{fan:1,duration:.68,ease:'power3.inOut',overwrite:'auto'});
  }
  function turnPage(page:Sheet,direction:number) {
    if(mode!=='reading') return;
    const token=++pageVersion;
    const old=releaseTurn;
    if(!old)return;
    const uniforms=curling.material.uniforms;
    gsap.killTweensOf(uniforms.turn);
    for(const key of ['front','reverse']) uniforms[key].value?.dispose();
    uniforms.front.value=spreadTexture(direction>0 ? old:page);
    uniforms.reverse.value=spreadTexture(direction>0 ? page:old);
    uniforms.turn.value=direction>0 ? 0 : 1;
    replacePage(first,page);
    if(direction>0) replacePage(second,old);
    curling.visible=true;
    gsap.to(uniforms.turn,{value:direction>0 ? 1 : 0,duration:.72,ease:'power2.inOut',onComplete:()=>{if(token===pageVersion) curling.visible=false;}});
    releaseTurn=page;
  }



  function open(slug: string) {
    const index = indexBySlug.get(slug);
    if (index===undefined || mode!=='hall') return;
    const slot=slots[index];
    if (currentRoom===slot.room && Math.abs(flight-slot.room)<.15) select(index);
    else queued=index;
  }

  function close() {
    reveal?.kill();
    reveal=null;
    gsap.killTweensOf(pose);
    gsap.killTweensOf(curling.material.uniforms.turn);
    pageVersion++;
    if (selected>=0) {
      const slot=slots[selected];
      rooms[slot.room].toggleBook(slot,true);
      void renderJacket(feature);
    }
    selected=-1;queued=-1;mode='hall';
    first.visible=false;second.visible=false;curling.visible=false;
    host.dataset.bookStage='hall';
  }

  function resize() {
    const width=host.clientWidth,height=host.clientHeight;
    if (!width || !height) return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    post.size(width,height);
    host.dataset.renderScale=renderer.getPixelRatio().toFixed(2);
  }

  const sizing=new ResizeObserver(resize);
  sizing.observe(host);
  resize();
  const visible=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;},{rootMargin:'20px'});
  visible.observe(host);
  void renderJacket(feature);
  loadNearby(0);

  function pointedBook(event: PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(pointer,camera);
    if (currentRoom<0) return -1;
    if (hero.visible && selected<0 && ray.intersectObject(cover)[0]) return slots.length;
    const books=rooms[currentRoom].books;
    if (!books.visible) return -1;
    const instance = ray.intersectObject(books,false)[0]?.instanceId;
    if (instance===undefined) return -1;
    return currentRoom*53+instance;
  }

  canvas.addEventListener('pointerdown',event=>{
    if (event.button===0) drag={x:event.clientX,y:event.clientY,slot:mode==='hall'?pointedBook(event):-1};
  });
  canvas.addEventListener('pointermove',event=>{
    if (!drag && event.pointerType==='mouse' && mode==='hall') {
      const index=pointedBook(event);
      setHover(index===slots.length?0:index);
    }
  });
  canvas.addEventListener('pointerup',event=>{
    if (!drag) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if (mode==='hall' && Math.hypot(dx,dy)<10 && drag.slot>=0) {
      select(drag.slot===slots.length?0:drag.slot,drag.slot===slots.length);
    } else if (mode==='reading' && Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)) {
      host.dispatchEvent(new CustomEvent('library-flip',{detail:dx<0?1:-1}));
    }
    drag=null;
  });
  canvas.addEventListener('pointerleave',()=>setHover(-1));
  canvas.addEventListener('pointercancel',()=>{drag=null;setHover(-1);});
  function lost(event: Event) { event.preventDefault();callbacks.loss(); }
  canvas.addEventListener('webglcontextlost',lost);

  const atmosphereColor = new T.Color();
  const cameraHome = compact ? 6.6 : 7.1;
  const cameraHeight = compact ? 2.63 : 2.9;
  const startX = compact ? -.03 : -.95;
  camera.position.set(startX,cameraHeight,cameraHome);
  focus.set(compact?.01:.10,compact?3.04:3.5,-5);
  camera.lookAt(focus);

  function tick(ms: number) {
    frame = requestAnimationFrame(tick);
    if ((!seen && rendered>0) || document.hidden) return;
    const interval = ms-lastTime;
    const delta= Math.min(.055,interval/1000);
    lastTime=ms;
    time+=delta;
    const damp=1-Math.exp(-delta*5.6);
    flight=lerp(flight,progress*range,damp);
    const nearest=clamp(Math.round(flight),0,range);
    const lo=Math.floor(flight);
    const between=flight-lo;
    const ease=smoothstep(between,0,1);
    const arc=Math.sin(between*Math.PI);
    const roomZ=-nearest*roomSpacing;
    loadNearby(nearest);
    if (nearest!==currentRoom) {
      currentRoom=nearest;
      callbacks.room(nearest);
      host.dataset.room=String(nearest+1);
    }
    for (let i=0;i<rooms.length;i++) rooms[i].group.visible=i===lo || i===lo+1;

    const visualTime=capture?1.75:time;
    const depth=lerp(lo,Math.min(lo+1,range),ease)*roomSpacing;
    const sway=nearest%2===0?1:-1;
    const approach=smoothstep(arc,0,1);
    desired.set(lerp(startX,(compact?.28:.62)*sway,smoothstep(flight,0,1))*(1.-approach),
      cameraHeight+arc*.34,cameraHome-depth);
    camera.position.lerp(desired,damp);
    target.set(lerp(compact?.01:.10,sway*(compact?5.35:2.45),smoothstep(flight,0,1))*(1.-approach),
      lerp(compact?3.04:3.5,2.67,smoothstep(flight,0,1)),camera.position.z-12);
    focus.lerp(target,damp);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    if (queued>=0 && slots[queued].room===currentRoom && Math.abs(flight-currentRoom)<.12) {
      const pending=queued;
      queued=-1;
      select(pending);
    }

    const lower=rooms[lo]?.accent ?? rooms[nearest].accent;
    const upper=rooms[lo+1]?.accent ?? lower;
    atmosphereColor.copy(lower).lerp(upper,ease);
    rim.color.copy(atmosphereColor);
    rim.position.set(0,5,roomZ-3.2);
    fog.color.copy(atmosphereColor).multiplyScalar(.018).addScalar(.009);
    light.color.copy(atmosphereColor).lerp(galleryLight.color,.47);

    const showFeature=mode==='hall' && flight<.47 && featureReady;
    hero.visible=showFeature || (selected>=0 && featureReady);
    if (showFeature) {
      const wide=clamp((camera.aspect-.8)/.86,0,1);
      const scale=compact ? 1.25 : lerp(1.02,1.48,wide);
      hero.position.set(compact?-.65:lerp(-.34,.31,wide),(compact?2.57:lerp(2.60,2.92,wide))+Math.sin(visualTime*.7)*.064,3.4+Math.sin(visualTime*.49)*.11);
      hero.scale.setScalar(scale);
      hero.rotation.set(.045,-.32+Math.sin(visualTime*.42)*.13,-.076+Math.sin(visualTime*.8)*.026);
      lid.rotation.y=0;
    } else if (selected>=0) {
      camera.getWorldDirection(forward);
      right.setFromMatrixColumn(camera.matrixWorld,0);
      up.setFromMatrixColumn(camera.matrixWorld,1);
      const distance = compact?2.92:2.97;
      target.copy(camera.position).addScaledVector(forward,distance);
      target.addScaledVector(right,compact?lerp(-.43,0,pose.open):lerp(.56,.98,pose.open));
      target.addScaledVector(up,compact?lerp(.20,.39,pose.open):lerp(.02,-.07,pose.open));
      hero.position.copy(origin).lerp(target,pose.pull);
      hero.quaternion.copy(camera.quaternion);
      hero.rotateX(-.06 + pose.open*.54);
      hero.rotateY(pose.spin);
      hero.scale.setScalar(lerp(.47,compact?lerp(.94,.75,pose.open):1.06,pose.pull));
      lid.rotation.y=-Math.PI*1.01*pose.open;
      fan.forEach((leaf,index)=>{
        const phase=clamp((pose.fan-index*.06)*1.48,0,1);
        leaf.visible=phase>0 && phase<1;
        leaf.rotation.y=-Math.PI*phase;
      });
    }
    atmosphere.update(visualTime,camera,roomZ,renderer.getPixelRatio());
    focal=lerp(focal,selected>=0?3.05:showFeature?camera.position.distanceTo(hero.position):8,damp);
    renderer.info.reset();
    post.render(world,visualTime,focal,arc,atmosphere.position,effects);
    rendered++;
    if (!firstFrame && loaded.has(0) && featureReady) {
      firstFrame=true;
      performance.mark('library-first-webgl-frame');
      host.dataset.ready='true';
      callbacks.ready();
    }
    if (interval>450 || sampleTime===0) { sampleTime=ms;sampleFrames=0; }
    sampleFrames++;
    if (ms-sampleTime>=1600) {
      const fps=1000*sampleFrames/(ms-sampleTime);
      host.dataset.fps=fps.toFixed(1);
      const ratio=renderer.getPixelRatio();
      if (fps<40 && ratio>.73) {
        renderer.setPixelRatio(Math.max(.72,ratio*.84));
        resize();
      } else if (fps>55 && ++fastWindows>=10 && ratio<ratioLimit) {
        renderer.setPixelRatio(Math.min(ratioLimit,ratio*1.09));
        resize();
        fastWindows=0;
      }
      slowWindows=fps<27 && ratio<=.73 ? slowWindows+1 : 0;
      if (slowWindows>=3) { callbacks.loss();return; }
      sampleTime=ms;sampleFrames=0;
    }
    if (selected>=0) {
      host.dataset.bookStage=mode==='spin'?(pose.pull<.999?'pull':pose.open>0?'opening':'spin'):mode;
      host.dataset.rotation=String(Math.round(T.MathUtils.radToDeg(pose.spin)));
      host.dataset.curl=curling.visible?curling.material.uniforms.turn.value.toFixed(3):'idle';
    }
    host.dataset.cameraZ=camera.position.z.toFixed(3);
    host.dataset.roomColor='#'+atmosphereColor.getHexString();
    host.dataset.visibleCovers=String(rooms[nearest].books.visible?rooms[nearest].books.count:0);
    host.dataset.frames=String(rendered);
    host.dataset.drawCalls=String(renderer.info.render.calls);
  }

  frame=requestAnimationFrame(tick);
  return {
    progress(value: number) { progress=clamp(value,0,1); },
    close, readBook, turnPage, open,
    invalidateQueue() { queued=-1; },
    dispose() {
      disposed=true;
      cancelAnimationFrame(frame);
      sizing.disconnect();
      visible.disconnect();
      reveal?.kill();
      gsap.killTweensOf(pose);
      gsap.killTweensOf(curling.material.uniforms.turn);
      canvas.removeEventListener('webglcontextlost',lost);
      disposeRooms();
      delete host.dataset.ready;
      const materials=new Set<T.Material>();
      const geometry=new Set<T.BufferGeometry>();
      const textures=new Set<T.Texture>([leather]);
      world.traverse(object=>{
        if (object instanceof T.Mesh || object instanceof T.Points) {
          geometry.add(object.geometry);
          for (const material of Array.isArray(object.material)?object.material:[object.material]) {
            materials.add(material);
            if (material.map) textures.add(material.map);
          }
        }
      });
      for (const key of ['front','reverse']) {
        const texture=curling.material.uniforms[key].value;
        if (texture) textures.add(texture);
      }
      for (const texture of textures) texture.dispose();
      for (const material of materials) material.dispose();
      for (const object of geometry) object.dispose();
      post.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
