export const curlVertex = `
  uniform float turn;
  varying vec2 coord;
  varying float curvature;
  void main(){
    coord=uv;
    vec3 p=position;
    float eased=sin(3.14159265*turn);
    float bend=.0001+2.12*eased;
    float t=bend*p.x;
    float x=sin(t)/bend;
    float z=(1.-cos(t))/bend;
    float angle=3.14159265*turn - .65*eased + (uv.y-.5)*.15*eased;
    p.x=x*cos(angle)-z*sin(angle);
    p.z=x*sin(angle)+z*cos(angle);
    curvature=abs(sin(t))*eased;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`;

export const curlFragment = `
  varying vec2 coord;
  varying float curvature;
  uniform sampler2D front,reverse;
  void main(){
    vec3 paper=gl_FrontFacing ? texture2D(front,coord).rgb : texture2D(reverse,vec2(1.-coord.x,coord.y)).rgb;
    float fold = .78 + .2*sin(2.2*coord.x+.65) - curvature*.19;
    float glint = pow(curvature,4.)*.15;
    gl_FragColor=vec4(paper*fold+vec3(1.,.73,.51)*glint,1.);
    #include <colorspace_fragment>
  }
`;
