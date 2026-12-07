import * as THREE from 'three';

export type WallBook = { id: string; slug: string; title: string };
export type WallShelf = { name: string; slug: string; color: string; books: WallBook[] };
export type WallScene = {
  focus(index: number): void;
  pan(direction: number): void;
  zoom(direction: number): void;
  open(slug: string): void;
  dispose(): void;
};

type WallEvents = {
  shelf(index: number): void;
  hover(book: WallBook | null): void;
  open(book: WallBook): void;
  fail(): void;
};

const PITCH = 12.68;
const LEVEL = 3.73;
const BAYS = 3;
const COUNT = 53;
const HEIGHT = 2.29;
const THICKNESS = .201;
const DEPTH = .82;
const GAP = .218;
const FIELD = 40;
const originOf = (index: number) => new THREE.Vector2((index % BAYS - 1) * PITCH, (1.5 - Math.floor(index / BAYS)) * LEVEL);

function mappedInstances(texture: THREE.Texture, rects: number[][], side: 'spine' | 'jacket') {
  const geometry = new THREE.PlaneGeometry(1, 1);
  if (side === 'spine') geometry.translate(0, 0, .503);
  else geometry.rotateY(Math.PI / 2).translate(.507, 0, 0);
  geometry.setAttribute('atlasRect', new THREE.InstancedBufferAttribute(new Float32Array(rects.flat()), 4));
  const material = new THREE.MeshBasicMaterial({ map: texture });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute vec4 atlasRect;\n' + shader.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\n vMapUv = vMapUv * atlasRect.zw + atlasRect.xy;',
    );
  };
  material.customProgramCacheKey = () => 'cover-atlas-uv';
  const mesh = new THREE.InstancedMesh(geometry, material, rects.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

function rect(x: number, y: number, w: number, h: number, width: number, height: number) {
  return [(x + .65) / width, 1 - (y + h - .65) / height, (w - 1.3) / width, (h - 1.3) / height];
}

function atlas(path: string) {
  const texture = new THREE.TextureLoader().load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  return texture;
}

function label(name: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 66;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#1c1535';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.beginPath();
  context.arc(35, 33, 6, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#fff9f0';
  context.font = 'bold 37px Arial';
  context.textBaseline = 'middle';
  context.fillText(name, 61, 33);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(11.95, .57), new THREE.MeshBasicMaterial({ map: texture }));
}

function blendTexture(beam: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const fade = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(.22, beam ? 'rgba(255,255,255,.47)' : 'rgba(255,255,255,.6)');
  fade.addColorStop(.61, 'rgba(255,255,255,.14)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = fade;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export async function createWall(host: HTMLElement, shelves: WallShelf[], events: WallEvents): Promise<WallScene | null> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.setClearColor(0x100c20, 0);
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD, 1, .05, 145);
  const all = shelves.flatMap(({ books }, shelf) => books.map((book, slot) => ({ book, shelf, slot })));
  const transforms = new THREE.Object3D();
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const zero = new THREE.Vector3();
  const center = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const target = new THREE.Vector3();
  const look = new THREE.Vector3();
  const paper = new THREE.MeshStandardMaterial({ color: '#e1cbb7', roughness: .91 });
  const leather = new THREE.MeshStandardMaterial({ color: '#fffefa', roughness: .58, metalness: .17 });
  const ambient = new THREE.HemisphereLight('#dcd3ff', '#16112b', 1.8);
  const keyLight = new THREE.DirectionalLight('#fff2da', 2.5);
  keyLight.position.set(-7, 14, 12);
  world.add(ambient, keyLight);
  const block = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paper, all.length);
  block.frustumCulled = false;
  block.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  let spineMap: THREE.Texture;
  try {
    spineMap = await new THREE.TextureLoader().loadAsync('/wall/spines.webp');
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  if (context.isContextLost()) { spineMap.dispose(); renderer.dispose(); return null; }
  spineMap.colorSpace = THREE.SRGBColorSpace;
  spineMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const spineMesh = mappedInstances(spineMap, all.map(({ slot, shelf }) => rect(slot * 36, shelf * 232, 36, 232, 1908, 2784)), 'spine');
  const jackets = Array.from({ length: 4 }, (_, batch) => mappedInstances(
    atlas('/wall/jackets-' + batch + '.webp'),
    Array.from({ length: 159 }, (_, index) => rect((index % 16) * 92 + 2, Math.floor(index / 16) * 144 + 2, 88, 140, 1472, 1440)),
    'jacket',
  ));
  world.add(block, spineMesh, ...jackets);

  const glowTexture = blendTexture(true);
  const glows: THREE.Sprite[] = [];
  const beam = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), leather, shelves.length * 6);
  const box = (index: number, position: [number, number, number], scale: [number, number, number], color: string) => {
    transforms.position.set(...position);
    transforms.scale.set(...scale);
    transforms.rotation.set(0, 0, 0);
    transforms.updateMatrix();
    beam.setMatrixAt(index, transforms.matrix);
    beam.setColorAt(index, new THREE.Color(color));
  };
  shelves.forEach(({ name, color }, index) => {
    const { x, y } = originOf(index);
    const i = index * 6;
    box(i, [x, y - 1.63, -.19], [12.24, .18, 1.98], '#504264');
    box(i + 1, [x, y + 1.49, -.41], [12.24, .16, 1.58], '#5c4b7c');
    box(i + 2, [x - 6.11, y - .02, -.20], [.14, 3.2, 1.96], '#4f426b');
    box(i + 3, [x + 6.11, y - .02, -.20], [.14, 3.2, 1.96], '#4f426b');
    box(i + 4, [x, y - 1.51, .83], [12.08, .038, .05], color);
    box(i + 5, [x, y - .03, -.82], [12.1, 3.08, .07], '#171027');
    const sign = label(name, color);
    sign.position.set(x, y + 1.15, .85);
    world.add(sign);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture, color, opacity: .24, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    glow.position.set(x, y - 1.51, .91);
    glow.scale.set(14.3, .78, 1);
    glows.push(glow);
    world.add(glow);
  });
  world.add(beam);

  const figure = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture, color: '#b996ff', opacity: .40, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  figure.scale.set(.9, 3.8, 1);
  figure.visible = false;
  world.add(figure);

  const starTexture = blendTexture(false);
  const starGeometry = new THREE.BufferGeometry();
  const seed = (index: number) => {
    const value = Math.sin(index * 7.8151 + 1.87) * 43758.545;
    return value - Math.floor(value);
  };
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 265 }, (_, index) => [
    (seed(index * 3) - .5) * 72, (seed(index * 3 + 1) - .5) * 33, -3 - seed(index * 3 + 2) * 11,
  ]).flat(), 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    map: starTexture, color: '#c9a9ff', transparent: true, opacity: .76, depthWrite: false, blending: THREE.AdditiveBlending, size: .18,
  }));
  world.add(stars);

  function bookPosition(index: number) {
    const { shelf, slot } = all[index];
    const origin = originOf(shelf);
    const height = HEIGHT - ((slot * 19 + shelf * 2) % 13) * .032;
    return { x: origin.x + (slot - 26) * GAP, y: origin.y - 1.47 + height / 2, z: .28, height };
  }

  function writeBook(index: number, lift: number, flight: number) {
    const point = bookPosition(index);
    transforms.position.set(point.x, point.y, point.z);
    transforms.rotation.set(lift * -.115, lift * -.27 - flight * 1.57, lift * -.052);
    transforms.position.z += lift * .25;
    transforms.position.lerp(center, flight);
    transforms.scale.set(THICKNESS, point.height, DEPTH);
    transforms.updateMatrix();
    block.setMatrixAt(index, transforms.matrix);
    spineMesh.setMatrixAt(index, transforms.matrix);
    jackets[Math.floor(index / 159)].setMatrixAt(index % 159, transforms.matrix);
    block.instanceMatrix.needsUpdate = true;
    spineMesh.instanceMatrix.needsUpdate = true;
    jackets[Math.floor(index / 159)].instanceMatrix.needsUpdate = true;
  }
  all.forEach((_, index) => writeBook(index, 0, 0));
  block.computeBoundingSphere();

  let focused = -1;
  let offset = 0;
  let distance = 4.9;
  let hover = -1;
  let active = -1;
  let hoverMix = 0;
  let fly = -1;
  let flightStart = 0;
  let elapsed = performance.now();
  let frame = 0;
  let disposed = false;
  let drag: { x: number; y: number; start: number; moved: boolean } | null = null;
  let aspect = 1;
  let lastHoverAt = 0;

  function setPose() {
    if (focused < 0) {
      const halfHeight = Math.max(8.0, 19.5 / aspect);
      desired.set(.24 + offset, .11, halfHeight / Math.tan(THREE.MathUtils.degToRad(FIELD / 2)) + 1);
      target.copy(zero);
      return;
    }
    const origin = originOf(focused);
    desired.set(origin.x + offset + .17, origin.y - .23, distance);
    target.set(origin.x + offset, origin.y - .25, .2);
  }

  function focus(index: number) {
    if (fly >= 0) return;
    focused = index;
    offset = 0;
    distance = 5.05;
    glows.forEach((glow, i) => { glow.material.opacity = i === focused ? .63 : .24; });
    setPose();
    invalidate();
  }

  function resize() {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    aspect = clientWidth / clientHeight;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    setPose();
    invalidate();
  }

  function invalidate() {
    if (!disposed && !frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(time: number) {
    frame = 0;
    const dt = Math.min(.045, Math.max(.008, (time - elapsed) / 1000));
    elapsed = time;
    const lerp = 1 - Math.exp(-dt * 7);
    camera.position.lerp(desired, lerp);
    look.lerp(target, lerp);
    camera.lookAt(look);
    if (fly < 0) {
      if (active !== hover && hoverMix < .025) active = hover;
      hoverMix = THREE.MathUtils.damp(hoverMix, active >= 0 && active === hover ? 1 : 0, 13, dt);
      if (active >= 0) {
        writeBook(active, hoverMix, 0);
        const point = bookPosition(active);
        figure.position.set(point.x, point.y, .78);
        figure.material.opacity = hoverMix * .44;
      }
      figure.visible = active >= 0 && hoverMix > .025;
    } else {
      const amount = Math.min(1, (time - flightStart) / 770);
      writeBook(fly, (1 - amount) * .46, 1 - (1 - amount) ** 3);
      if (amount >= 1) { events.open(all[fly].book); }
    }
    renderer.render(world, camera);
    const settling = camera.position.distanceToSquared(desired) + look.distanceToSquared(target) > .00003
      || Math.abs(hoverMix - (hover >= 0 ? 1 : 0)) > .012 || active !== hover;
    if (fly >= 0 ? time - flightStart < 770 : settling) invalidate();
  }

  function locate(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    if (focused >= 0) {
      const hit = ray.intersectObject(block)[0];
      if (hit?.instanceId !== undefined && all[hit.instanceId].shelf === focused) return { shelf: focused, book: hit.instanceId };
      return null;
    }
    const point = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -.50), new THREE.Vector3());
    if (!point) return null;
    const shelf = shelves.findIndex((_, index) => {
      const origin = originOf(index);
      return Math.abs(origin.x - point.x) < 6.16 && Math.abs(origin.y - point.y) < 1.73;
    });
    return shelf < 0 ? null : { shelf, book: -1 };
  }

  function hoverBook(index: number) {
    if (index === hover) return;
    hover = index;
    events.hover(index < 0 ? null : all[index].book);
    invalidate();
  }

  function flyBook(index: number) {
    if (fly >= 0 || index < 0) return;
    if (active !== -1 && active !== index) writeBook(active, 0, 0);
    const point = bookPosition(index);
    offset = point.x - originOf(all[index].shelf).x;
    distance = 5.16;
    setPose();
    center.set(point.x, originOf(all[index].shelf).y - .13, 2.43);
    fly = index;
    flightStart = performance.now();
    figure.visible = false;
    events.hover(all[index].book);
    invalidate();
  }

  const pointerDown = (event: PointerEvent) => {
    if (fly >= 0 || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, start: offset, moved: false };
  };
  const pointerMove = (event: PointerEvent) => {
    if (fly >= 0) return;
    if (drag) {
      const change = event.clientX - drag.x;
      if (Math.abs(change) > 5 || Math.abs(event.clientY - drag.y) > 7) drag.moved = true;
      if (drag.moved) {
        const limit = focused >= 0 ? 5.7 : 4;
        offset = THREE.MathUtils.clamp(drag.start - change * (focused >= 0 ? distance * 1.2 : 16) / Math.max(1, host.clientWidth), -limit, limit);
        setPose();
        invalidate();
      }
      return;
    }
    const now = performance.now();
    if (now - lastHoverAt < 33) return;
    lastHoverAt = now;
    const hit = locate(event);
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    hoverBook(hit?.book ?? -1);
  };
  const pointerUp = (event: PointerEvent) => {
    if (drag && !drag.moved && fly < 0) {
      const hit = locate(event);
      if (hit && focused < 0) { focus(hit.shelf); events.shelf(hit.shelf); }
      else if (hit) flyBook(hit.book);
    }
    drag = null;
  };
  const pointerCancel = () => { drag = null; hoverBook(-1); };
  const pointerLeave = () => hoverBook(-1);
  const contextLost = (event: Event) => { event.preventDefault(); events.fail(); };

  canvas.setAttribute('aria-hidden', 'true');
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerCancel);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('webglcontextlost', contextLost);
  document.addEventListener('visibilitychange', invalidate);
  host.appendChild(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  camera.position.copy(desired);
  look.copy(target);
  invalidate();

  // Textures redraw the otherwise idle room when their images finish loading.
  const manager = THREE.DefaultLoadingManager;
  const previousOnLoad = manager.onLoad;
  manager.onLoad = () => { previousOnLoad?.(); invalidate(); };

  return {
    focus,
    pan(direction) {
      if (focused < 0 || fly >= 0) return;
      offset = THREE.MathUtils.clamp(offset + direction * 1.55, -5.7, 5.7);
      setPose();
      invalidate();
    },
    zoom(direction) {
      if (focused < 0 || fly >= 0) return;
      distance = THREE.MathUtils.clamp(distance - direction * .96, 3.5, 11);
      setPose();
      invalidate();
    },
    open(slug) { flyBook(all.findIndex(({ book }) => book.slug === slug)); },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      manager.onLoad = previousOnLoad;
      document.removeEventListener('visibilitychange', invalidate);
      canvas.removeEventListener('webglcontextlost', contextLost);
      cancelAnimationFrame(frame);
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      world.traverse((object) => {
        const item = object as THREE.Mesh;
        item.geometry?.dispose();
        if (item.material && !Array.isArray(item.material)) {
          materials.add(item.material);
          const map = (item.material as THREE.MeshBasicMaterial).map;
          if (map) textures.add(map);
        }
        if (object instanceof THREE.InstancedMesh) object.dispose();
      });
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
