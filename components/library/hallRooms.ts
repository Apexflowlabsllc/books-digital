import * as T from 'three';
import type { HallBook, HallShelf } from './legacyHall';

export const roomSpacing = 16;
export const roomPalettes = [
  ['#5ed6de', '#233b47'], ['#f77b4b', '#482b27'], ['#a98ff8', '#302541'],
  ['#efc667', '#483824'], ['#75b4ff', '#24334c'], ['#fb626c', '#4a272e'],
  ['#87d5aa', '#223c36'], ['#f991b6', '#482736'], ['#e7a9ff', '#3a2847'],
  ['#8ed6ff', '#26404d'], ['#f8a169', '#4a3227'], ['#c4d779', '#363f28'],
] as const;

type Piece = [number, number, number, number, number, number];
type Slot = { book: HallBook; room: number; index: number; p: T.Vector3; matrix: T.Matrix4 };
const box = new T.BoxGeometry();
const transform = new T.Object3D();

function batch(parent: T.Object3D, material: T.Material | T.Material[], pieces: Piece[]) {
  const mesh = new T.InstancedMesh(box, material, pieces.length);
  pieces.forEach(([x, y, z, width, height, depth], i) => {
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    transform.rotation.set(0, 0, 0);
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
  });
  parent.add(mesh);
  return mesh;
}

function ring(parent: T.Object3D, material: T.Material, radius: number, thickness: number, x: number, y: number, z: number, arc = Math.PI * 2) {
  const mesh = new T.Mesh(new T.TorusGeometry(radius, thickness, 6, 60, arc), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function arch(parent: T.Object3D, material: T.Material, radius: number, thickness: number, shoulder: number, z: number, xScale = 1) {
  const crown = ring(parent, material, radius, thickness, 0, shoulder, z, Math.PI);
  crown.scale.x = xScale;
  batch(parent, material, [-1, 1].map(side => [side * radius * xScale, shoulder / 2, z, thickness * 2, shoulder, thickness * 2]));
}

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function leatherNormal() {
  const size = 128;
  const seed = seeded(5127);
  const grit = Float32Array.from({ length: size * size }, seed);
  const heights = grit.map((noise, i) => {
    const x = (i % size) * Math.PI * 2 / size;
    const y = Math.floor(i / size) * Math.PI * 2 / size;
    return .18 * noise + .3 * Math.sin(12 * x + 2 * Math.cos(5 * y))
      * Math.sin(13 * y + Math.cos(7 * x)) + .21 * Math.cos(24 * x + 27 * y);
  });
  const pixels = new Uint8Array(size * size * 4);
  const h = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)];
  const normal = new T.Vector3();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    normal.set(h(x-1,y)-h(x+1,y), h(x,y-1)-h(x,y+1), 1.65).normalize();
    pixels.set([128 + normal.x * 127, 128 + normal.y * 127, 128 + normal.z * 127, 255], (y * size + x) * 4);
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function giltMaterial(normalMap: T.Texture) {
  const metal = new T.MeshStandardMaterial({
    color: '#d6a65d', metalness: .58, roughness: .4, emissive: '#69391c', emissiveIntensity: .34,
    normalMap, normalScale: new T.Vector2(.33, .33),
  });
  metal.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 edgeUV;\n' + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n edgeUV=uv;');
    shader.fragmentShader = 'varying vec2 edgeUV;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float lines = .72 + .28 * cos(edgeUV.x * 540. + sin(edgeUV.y*12.)*.42);
      float wear = .83 + .17 * sin(edgeUV.x*48. + edgeUV.y*23.);
      diffuseColor.rgb *= lines * wear;
    `);
  };
  return metal;
}

function stone(color: string) {
  const material = new T.MeshStandardMaterial({
    color, roughness: .53, metalness: .16, emissive: color, emissiveIntensity: .18,
  });
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 stonePoint;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec4 point = vec4(position,1.);
      #ifdef USE_INSTANCING
        point = instanceMatrix * point;
      #endif
      stonePoint = (modelMatrix * point).xyz;
    `);
    shader.fragmentShader = 'varying vec3 stonePoint;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 p = stonePoint;
      float vein = pow(.5 + .5*sin(p.x*7.4+p.z*1.17+p.y*6.2
        +2.4*sin(p.z*1.9+p.y*.84)+1.5*cos(p.x*.44-p.y*2.)),11.);
      float smallVeins = pow(.5 + .5*cos(dot(p,vec3(13.,2.,8.))+3.*sin(p.x*2.3-p.z*1.4)),34.);
      vec2 tile = .5-abs(fract(p.xz*.64)-.5);
      float joint = smoothstep(.003,.011,min(tile.x,tile.y));
      float floorMask = 1.-smoothstep(.05,.14,p.y);
      diffuseColor.rgb *= (1.-floorMask*(1.-joint)*.63) * (.68+.26*vein+.12*smallVeins);
      diffuseColor.rgb += vec3(.059,.046,.032)*(vein*.34+smallVeins*.12);
    `);
  };
  return material;
}

function glass(accent: T.Color, index: number) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: accent }, room: { value: index }, time: { value: 0 } },
    vertexShader: `
      varying vec2 pane;
      void main(){pane=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader: `
      varying vec2 pane;
      uniform vec3 tint;
      uniform float room,time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        float r=length(pane);
        float a=atan(pane.y,pane.x);
        float rays=abs(sin(a*(6.+mod(room,4.))));
        float filigree=pow(.5+.5*cos(19.*r-9.*rays),12.);
        float tracery=smoothstep(.93,.995,filigree)*(1.-smoothstep(.78,.97,r));
        float grid=pow(.5+.5*cos(a*24.+r*18.),19.)*.35;
        float luminosity=exp(-r*r*2.6)*(.79+.14*cos(a*3.+r*18.+room));
        float stars=step(.97,hash(floor(pane*86.)))*smoothstep(.4,.06,length(fract(pane*86.)-.5));
        vec3 c=mix(vec3(.009,.012,.028),tint,luminosity);
        c += tint*(tracery*.9+stars*.58+grid*.35);
        c += vec3(.95,.65,.32)*(tracery*.46+pow(max(1.-r,0.),11.)*2.2);
        gl_FragColor=vec4(c,1.);
      }
    `,
  });
}

export function createRooms(world: T.Scene, shelves: HallShelf[], normal: T.Texture) {
  const bronze = new T.MeshStandardMaterial({ color: '#bc8547', roughness: .37, metalness: .66, emissive: '#74411c', emissiveIntensity: .68 });
  const trim = new T.MeshStandardMaterial({ color: '#49404a', roughness: .61, metalness: .32, emissive: '#231926', emissiveIntensity: .27 });
  const gilt = giltMaterial(normal);
  const binding = new T.MeshStandardMaterial({ color: '#492c28', normalMap: normal, normalScale: new T.Vector2(.66,.66), roughness: .68 });
  const loader = new T.TextureLoader();
  const slots: Slot[] = [];
  let disposed = false;
  const rooms = shelves.map((shelf, roomIndex) => {
    const [glow, base] = roomPalettes[roomIndex];
    const accent = new T.Color(glow);
    const masonry = stone(base);
    const face = new T.MeshStandardMaterial({
      color: '#fff6e7', emissive: '#ffffff', emissiveIntensity: .46, normalMap: normal, normalScale: new T.Vector2(.31,.31), roughness: .59,
    });
    const group = new T.Group();
    group.position.z = -roomIndex * roomSpacing;
    group.visible = false;
    world.add(group);
    const dark: Piece[] = [[0,-.18,0,17,.35,16.02],[0,9.2,0,17,.25,16],[0,7.9,-5.8,16,2.7,.55]];
    const ribs: Piece[] = [];
    const inlays: Piece[] = [];
    const accentMaterial = new T.MeshBasicMaterial({ color: accent.clone().multiplyScalar(1.3) });
    const diffusion = new T.MeshBasicMaterial({ color: accent.clone().multiplyScalar(.40) });

    for (const side of [-1,1]) {
      dark.push([side*7.8,4.5,0,.56,9,16],[side*4.72,3.28,-5.8,6.3,6.55,.55]);
      dark.push([side*3.87,3,-1.55,3.66,6,.34]);
      ribs.push([side*3.87,2.90,-1.31,3.52,5.55,.16]);
      for (const edge of [-1,1]) {
        dark.push([side*3.87+edge*1.92,2.96,-1.18,.24,5.97,.56]);
        inlays.push([side*3.87+edge*1.80,2.96,-1.04,.028,5.96,.028]);
      }
      for (const z of [-7.4,-4.4,-.3,3.6,7.65]) {
        dark.push([side*6.8,3.08,z,.83,6.2,.80]);
        ribs.push([side*6.8,.22,z,1.18,.44,1.1],[side*6.8,5.90,z,1.11,.28,1.05]);
        inlays.push([side*6.41,3.18,z+.37,.04,5.58,.036],[side*6.8,5.84,z+.42,.99,.052,.05]);
      }
      for (const x of [1.75,1.91,5.81]) inlays.push([side*x,.005,0,.025,.014,16]);
      for (let row=0;row<4;row++) {
        const y = 1.24 + row*1.19;
        dark.push([side*3.87,y-.43,-.93,3.64,.16,.84]);
        inlays.push([side*3.87,y-.35,-.5,3.58,.038,.032]);
      }
      inlays.push([side*3.87,5.6,-1.06,3.66,.05,.04],[side*3.87,.63,-.45,3.65,.046,.046]);
    }
    batch(group,masonry,dark);
    batch(group,trim,ribs);
    batch(group,bronze,inlays);
    {
      for (const side of [-1,1]) {
        const capsule = new T.Mesh(new T.CylinderGeometry(.22,.27,1.8,8),trim);
        capsule.position.set(side*2.61,.89,3.8);
        group.add(capsule);
        for (const [radius,y] of [[.55,.12],[.43,.29],[.31,1.62],[.34,1.76]]) {
          const band = new T.Mesh(new T.CylinderGeometry(radius,radius,.11,24),bronze);
          band.position.set(side*2.61,y,3.8);
          group.add(band);
        }
      }
    }
    for (const z of [-7.65,-5.34,-.40,4.2,7.7]) {
      arch(group,trim,5.67,.22,4.27,z,1.19);
      arch(group,bronze,5.39,.052,4.27,z+.16,1.19);
      arch(group,bronze,5.13,.029,4.27,z+.16,1.19);
    }
    for (const z of [-7.83,7.8]) {
      for (const side of [-1,1]) {
        batch(group,masonry,[[side*4.91,2.3,z,6.1,4.6,.52]]);
      }
      arch(group,trim,1.83,.18,2.7,z);
      arch(group,bronze,1.71,.047,2.7,z+.23);
      arch(group,accentMaterial,1.93,.023,2.7,z+.24);
    }

    const windowY = 5.10;
    const windowZ = -5.35;
    const pane = new T.Mesh(new T.CircleGeometry(2.42,64),glass(accent,roomIndex));
    pane.position.set(0,windowY,windowZ);
    group.add(pane);
    ring(group,trim,2.43,.185,0,windowY,windowZ+.06);
    ring(group,bronze,2.39,.062,0,windowY,windowZ+.26);
    ring(group,bronze,2.08,.043,0,windowY,windowZ+.21);
    ring(group,diffusion,2.32,.031,0,windowY,windowZ+.24);
    ring(group,bronze,.66,.039,0,windowY,windowZ+.25);
    for (let gear=0;gear<3;gear++) {
      const orbit=ring(group,bronze,1.53,.025,0,windowY,windowZ+.39);
      orbit.scale.x=.54;
      orbit.rotation.z=gear*Math.PI/3+roomIndex*.17;
    }
    const inlay = ring(group,bronze,2.38,.021,0,.01,2.3);
    inlay.rotation.x=-Math.PI/2;
    const innerInlay = ring(group,bronze,2.18,.012,0,.012,2.3);
    innerInlay.rotation.x=-Math.PI/2;

    const chandeliers: Piece[] = [];
    const bevel = new T.Mesh(new T.CylinderGeometry(.62,.83,.14,16),bronze);
    bevel.position.set(0,6.95,1.3);
    group.add(bevel);
    for (let index=0;index<12;index++) {
      const a=index*Math.PI/6;
      chandeliers.push([Math.cos(a)*1.22,6.72,1.3+Math.sin(a)*1.22,.072,.32,.072]);
    }
    batch(group,accentMaterial,chandeliers);
    const crown=ring(group,bronze,1.22,.035,0,6.58,1.3);
    crown.rotation.x=-Math.PI/2;

    const geometry = box.clone();
    const atlasRects = new Float32Array(shelf.books.length * 4);
    geometry.setAttribute('coverRect', new T.InstancedBufferAttribute(atlasRects,4));
    face.onBeforeCompile = shader => {
      shader.vertexShader = 'attribute vec4 coverRect;\n' + shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        #ifdef USE_MAP
          vMapUv = vMapUv*coverRect.zw+coverRect.xy;
        #endif
        #ifdef USE_EMISSIVEMAP
          vEmissiveMapUv = vEmissiveMapUv*coverRect.zw+coverRect.xy;
        #endif
      `);
    };
    const books = new T.InstancedMesh(geometry,[gilt,binding,gilt,gilt,face,face],shelf.books.length);
    books.visible = false;
    books.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const hidden = new T.Matrix4().makeScale(.0001,.0001,.0001);
    shelf.books.forEach((book,i) => {
      const panel = i < 28 ? -1 : 1;
      const n = i < 28 ? i : i-28;
      const x = panel*3.87 + (n%7-3)*.498;
      const y = 1.30 + Math.floor(n/7)*1.19;
      const bookZ = -.71;
      transform.position.set(x,y,bookZ);
      transform.scale.set(.438,.73,.104);
      transform.rotation.set(.025, -.065*panel, Math.sin(i*12.2)*.012);
      transform.updateMatrix();
      books.setMatrixAt(i,transform.matrix);
      const p = new T.Vector3(x,y,bookZ+group.position.z);
      slots.push({book,room:roomIndex,index:i,p,matrix:transform.matrix.clone()});
      const col=i%9, row=Math.floor(i/9);
      atlasRects.set([(col*112+2.5)/1008,1-(row*168+165.5)/1008,107/1008,163/1008],i*4);
    });
    group.add(books);
    let pending: Promise<void> | undefined;
    const load = () => {
      pending ??= loader.loadAsync('/hall/room-'+(roomIndex+1)+'.webp').then(texture=>{
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace=T.SRGBColorSpace;
        texture.anisotropy=4;
        texture.minFilter=T.LinearFilter;
        texture.generateMipmaps=false;
        face.map=texture;
        face.emissiveMap=texture;
        face.needsUpdate=true;
        books.visible=true;
      }).catch(error=>{
        pending=undefined;
        throw error;
      });
      return pending;
    };
    return {
      group, books, accent, load,
      toggleBook(slot: Slot, visible: boolean) {
        books.setMatrixAt(slot.index,visible?slot.matrix:hidden);
        books.instanceMatrix.needsUpdate=true;
      },
    };
  });
  return {rooms, slots, dispose:()=>{disposed=true;}};
}
