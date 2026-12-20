import * as T from 'three';

const screenVertex = `
  varying vec2 coord;
  void main() {
    coord = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

export const hallEffects = ['bloom', 'depth of field', 'film grain', 'vignette', 'chromatic aberration', 'candle scattering'] as const;

export function hallPost(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType;
  const frame = new T.WebGLRenderTarget(1, 1, {
    type: hdr, depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const bloomA = new T.WebGLRenderTarget(1, 1, { type: hdr, depthBuffer: false });
  const bloomB = bloomA.clone();
  const bright = new T.ShaderMaterial({
    depthWrite: false, depthTest: false, vertexShader: screenVertex,
    uniforms: { image: { value: frame.texture }, pixel: { value: new T.Vector2() }, threshold: { value: hdr === T.HalfFloatType ? .85 : .55 } },
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image;
      uniform vec2 pixel;
      uniform float threshold;
      void main() {
        vec3 c = (texture2D(image, coord + pixel).rgb + texture2D(image, coord - pixel).rgb
          + texture2D(image, coord + pixel * vec2(1.,-1.)).rgb
          + texture2D(image, coord + pixel * vec2(-1.,1.)).rgb) * .25;
        float peak = max(c.r,max(c.g,c.b));
        gl_FragColor = vec4(c * smoothstep(threshold*.55, threshold*1.45, peak), 1.);
      }
    `,
  });
  const blur = new T.ShaderMaterial({
    depthWrite: false, depthTest: false, vertexShader: screenVertex,
    uniforms: { image: { value: bloomA.texture }, stride: { value: new T.Vector2() } },
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image;
      uniform vec2 stride;
      void main() {
        vec3 c = texture2D(image, coord).rgb * .227027;
        c += (texture2D(image, coord + stride*1.384615).rgb + texture2D(image, coord - stride*1.384615).rgb) * .316216;
        c += (texture2D(image, coord + stride*3.230769).rgb + texture2D(image, coord - stride*3.230769).rgb) * .070270;
        gl_FragColor = vec4(c, 1.);
      }
    `,
  });
  const finish = new T.ShaderMaterial({
    depthWrite: false, depthTest: false, vertexShader: screenVertex,
    uniforms: {
      image: { value: frame.texture }, bloom: { value: bloomA.texture }, depth: { value: frame.depthTexture },
      pixel: { value: new T.Vector2() }, nearPlane: { value: camera.near }, farPlane: { value: camera.far },
      focal: { value: 5 }, aperture: { value: 1 }, time: { value: 0 }, shift: { value: 0 },
      inverseProjection: { value: camera.projectionMatrixInverse }, cameraWorld: { value: camera.matrixWorld },
      candle: { value: new T.Vector3() }, scattering: { value: .14 }, effects: { value: [1,1,1,1,1,1] },
    },
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image,bloom,depth;
      uniform vec2 pixel;
      uniform float nearPlane,farPlane,focal,aperture,time,shift,scattering;
      uniform float effects[6];
      uniform mat4 inverseProjection,cameraWorld;
      uniform vec3 candle;
      float distanceToSurface(vec2 p) {
        float z = texture2D(depth,p).r;
        return nearPlane*farPlane / (farPlane - z*(farPlane-nearPlane));
      }
      float hash(vec2 p) {
        return fract(52.9829189 * fract(dot(p,vec2(.06711056,.00583715))));
      }
      vec3 candleVolume(float depthZ) {
        vec4 view = inverseProjection * vec4(coord*2.-1.,1.,1.);
        vec3 forward = normalize(view.xyz/view.w);
        vec3 ray = mat3(cameraWorld) * forward;
        vec3 delta = cameraWorld[3].xyz-candle;
        float projection = dot(delta,ray);
        float discriminant = projection*projection-dot(delta,delta)+3.24;
        if (discriminant <= 0.) return vec3(0.);
        float chord = sqrt(discriminant);
        float entry = max(0.,-projection-chord);
        float exit = min(depthZ/max(.08,-forward.z),-projection+chord);
        float stepSize = max(0.,exit-entry)/6.;
        float sum = 0.;
        for(int i = 0; i < 6; i++) {
          vec3 p = delta + ray*(entry+stepSize*(float(i)+.5));
          float radius2 = dot(p,p);
          float density = .78 + .22*sin(dot(p, vec3(7.,4.,6.)) + time*.85);
          sum += exp(-radius2*1.4)*density/(1.+radius2*2.8);
        }
        return vec3(1.,.39,.105)*sum*stepSize*scattering;
      }
      void main() {
        vec3 c = texture2D(image,coord).rgb;
        {
          vec2 radial = coord-.5;
          float radius = length(radial);
          vec2 separation = radial * dot(radial,radial) * (.011 + shift*.013)*effects[4];
          float z = distanceToSurface(coord);
          float coc = clamp(abs(z-focal)/max(z,1.)*.82,0.,1.)*aperture;
          vec2 stepSize = pixel*(1.+5.8*coc);
          c.r = texture2D(image,coord + separation).r;
          c.b = texture2D(image,coord - separation).b;
          vec3 blurred = (texture2D(image,coord + stepSize).rgb + texture2D(image,coord - stepSize).rgb
            + texture2D(image,coord + stepSize*vec2(-1.,1.)).rgb + texture2D(image,coord + stepSize*vec2(1.,-1.)).rgb) * .25;
          c = mix(c,blurred,coc*.68*effects[1]) + texture2D(bloom,coord).rgb*.25*effects[0] + candleVolume(z)*effects[5];
          c *= 1.-.53*effects[3]*smoothstep(.3,.73,radius);
          c += (hash(gl_FragCoord.xy + floor(time*24.)*vec2(3.3,1.7))-.5)*.017*effects[2];
        }
        c = max(vec3(0.),c);
        gl_FragColor = vec4(c*(1.+c*.17)/(1.+c),1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), finish);
  quad.frustumCulled = false;
  const screen = new T.Scene();
  const flat = new T.Camera();
  screen.add(quad);

  function pass(material: T.ShaderMaterial, target: T.WebGLRenderTarget | null) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(screen, flat);
  }

  return {
    size(width: number, height: number) {
      const ratio = renderer.getPixelRatio();
      const w = Math.max(1, Math.floor(width * ratio));
      const h = Math.max(1, Math.floor(height * ratio));
      frame.setSize(w, h);
      bloomA.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
      bloomB.setSize(bloomA.width, bloomA.height);
      bright.uniforms.pixel.value.set(1 / w, 1 / h);
      finish.uniforms.pixel.value.set(1 / w, 1 / h);
    },
    render(world: T.Scene, time: number, focal: number, shift: number, candle: T.Vector3, effects: number[]) {
      renderer.setRenderTarget(frame);
      renderer.render(world, camera);
      if (effects[0]) {
        pass(bright, bloomA);
        blur.uniforms.image.value = bloomA.texture;
        blur.uniforms.stride.value.set(1.5 / bloomA.width, 0);
        pass(blur, bloomB);
        blur.uniforms.image.value = bloomB.texture;
        blur.uniforms.stride.value.set(0, 1.5 / bloomA.height);
        pass(blur, bloomA);
      }
      finish.uniforms.time.value = time;
      finish.uniforms.focal.value = focal;
      finish.uniforms.shift.value = shift;
      finish.uniforms.candle.value.copy(candle);
      finish.uniforms.effects.value = effects;
      pass(finish, null);
    },
    dispose() {
      frame.dispose();
      bloomA.dispose();
      bloomB.dispose();
      quad.geometry.dispose();
      bright.dispose();
      blur.dispose();
      finish.dispose();
    },
  };
}
