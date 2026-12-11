import * as T from 'three';

export function candleAtmosphere(world: T.Scene, compact: boolean) {
  const count = compact ? 3200 : 6800;
  const seeds = new Float32Array(count);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[i] = ((i * 2654435761) >>> 0) / 4294967296;
    positions.set([
      ((i * 1597334677) >>> 0) / 4294967296 - .5,
      ((i * 3812015801) >>> 0) / 4294967296,
      ((i * 958282641) >>> 0) / 4294967296 - .5,
    ], i*3);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('seed',new T.BufferAttribute(seeds,1));
  const material = new T.ShaderMaterial({
    vertexShader: `
      uniform float time,pixels;
      uniform vec3 candle,roomCenter;
      attribute float seed;
      varying float strength, ember;
      void main(){
        ember=step(.965,seed);
        float phase=fract(position.y+time*(.04+seed*.015));
        float smoke=sin(time*.43+seed*122.);
        vec3 p=roomCenter+vec3(position.x*16.+smoke*.5,phase*8.,position.z*16.+cos(time*.37+seed*68.)*.46);
        vec3 rising=candle+vec3(position.x*(.15+phase*1.7)+smoke*.18,phase*2.95,position.z*(.2+phase*1.55));
        p=mix(p,rising,ember);
        vec4 view=modelViewMatrix*vec4(p,1.);
        float light=1./(1.+dot(p-candle,p-candle)*.35);
        float sparkle=.48+.52*pow(.5+.5*sin(time*1.2+seed*228.),3.);
        float life=smoothstep(.0,.075,phase)*(1.-smoothstep(.78,1.,phase));
        strength=mix((.11+light*1.4)*sparkle,life*.92,ember)*smoothstep(.4,1.4,-view.z);
        gl_PointSize=clamp((4.+seed*4.+ember*6.)*pixels/max(.2,-view.z),1.,5.5);
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader: `
      varying float strength,ember;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float shape=exp(-r*r*5.)*(1.-smoothstep(.62,1.,r));
        gl_FragColor=vec4(mix(vec3(.78,.56,.33),vec3(1.4,.48,.08),ember),shape*strength);
      }
    `,
    uniforms: { time:{value:0}, pixels:{value:1}, candle:{value:new T.Vector3()}, roomCenter:{value:new T.Vector3()} },
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
  });
  const dust = new T.Points(geometry,material);
  dust.frustumCulled=false;
  world.add(dust);

  const flameMaterial = new T.ShaderMaterial({
    uniforms:{ time:{value:0} }, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 p;
      void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 p;
      uniform float time;
      void main(){
        float y=p.y;
        float x=p.x-.5-sin(y*7.-time*13.)*y*y*.095;
        float taper=max(.06, (.25+.22*sin(y*3.14159))*(1.-y*.93));
        float r=abs(x)/taper;
        float edge=(1.-smoothstep(.24,1.,r))*smoothstep(0.,.13,y)*(1.-smoothstep(.76,.98,y));
        vec3 heat=mix(vec3(2.4,.24,.035),vec3(5.7,2.84,1.06),clamp((1.-r)*(1.-y*.75),0.,1.));
        gl_FragColor=vec4(heat,edge);
      }
    `,
  });
  const flame = new T.Mesh(new T.PlaneGeometry(.19,.365),flameMaterial);
  const wax = new T.Mesh(new T.CylinderGeometry(.063,.078,.25,16),new T.MeshStandardMaterial({
    color:'#e6b382', roughness:.62, emissive:'#b85b24', emissiveIntensity:.35,
  }));
  const wick = new T.Mesh(new T.CylinderGeometry(.008,.01,.053,6),new T.MeshStandardMaterial({color:'#251710'}));
  world.add(flame,wax,wick);
  const position = new T.Vector3(2.61,2.08,3.8);
  const lantern = new T.PointLight('#ff9b51',25,11,2);
  world.add(lantern);
  return {
    count, position,
    update(time: number, camera: T.Camera, roomZ: number, pixelRatio: number) {
      position.set(2.61,2.12,roomZ+3.8);
      wax.position.copy(position).y-=.25;
      wick.position.copy(position).y-=.102;
      flame.position.copy(position);
      flame.quaternion.copy(camera.quaternion);
      flame.scale.y=1+.045*Math.sin(time*19)+.05*Math.sin(time*11);
      flameMaterial.uniforms.time.value=time;
      lantern.position.copy(position);
      lantern.intensity=25+1.4*Math.sin(time*27)+1.8*Math.sin(time*16);
      material.uniforms.time.value=time;
      material.uniforms.candle.value.copy(position);
      material.uniforms.roomCenter.value.z=roomZ+1.2;
      material.uniforms.pixels.value=pixelRatio;
    },
  };
}
