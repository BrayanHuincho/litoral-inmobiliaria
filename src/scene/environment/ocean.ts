import * as T from 'three'
import { randomSource } from '../../core/math'
export function coastDistance(x: number, z: number) {
  const west =
    -x - 10.8 + Math.sin(z * 0.31) * 0.52 + Math.sin(z * 0.11) * 1.03 + Math.max(0, -z - 13) * 0.17
  const south = z - 10.8 - x * 0.18 + Math.sin(x * 0.56) * 0.32
  const round = Math.max(0, 1 - Math.abs(west - south) / 5)
  return Math.max(west, south) + round * round * 1.25
}
function seaNoise() {
  const rng = randomSource(892)
  const bytes = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(256 * rng())
  const texture = new T.DataTexture(bytes, 256, 256)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}
export function createOcean(env: T.Texture, rotation: number) {
  const noise = seaNoise()
  const phase = { value: 0 },
    fade = { value: 0 }
  const surface = new T.ShaderMaterial({
    transparent: true,
    uniforms: {
      sea: { value: noise },
      panorama: { value: env },
      azimuth: { value: rotation },
      phase,
      fade,
    },
    vertexShader: `
    varying vec3 point;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
    fragmentShader: `
    varying vec3 point;
    uniform sampler2D sea,panorama;
    uniform float azimuth;
    uniform float phase,fade;
    float waterline(vec2 p){
      float a=-p.x-10.8+sin(p.y*.31)*.52+sin(p.y*.11)*1.03+max(0.,-p.y-13.)*.17;
      float b=p.y-10.8-p.x*.18+sin(p.x*.56)*.32;
      float corner=max(0.,1.-abs(a-b)*.2);
      return max(a,b)+corner*corner*1.25-2.1;
    }
    void main(){
      vec2 p=point.xz;
      vec3 view=normalize(cameraPosition-point);
      vec2 flow=vec2(phase*.002,phase*.004);
      vec4 swell=texture2D(sea,p*.0011+flow);
      vec2 uv=p*mat2(.009,.005,-.004,.018)+swell.rg*.009;
      vec4 a=texture2D(sea,uv+flow);
      vec4 b=texture2D(sea,uv*3.72-flow);
      vec4 c=texture2D(sea,uv*10.+flow+ a.xy*.008);
      vec4 ripple=a*.46+b*.34+c*.20;
      float d=waterline(p);
      float shore=max(0.,d+.43*(a.x-.5)+.23*(b.x-.5));
      float depth=smoothstep(0.,15.,shore+3.*(swell.x-.5));
      vec3 water=mix(vec3(.115,.39,.356),vec3(.012,.087,.115),depth);
      water*=.63+.38*swell.y+.62*(ripple.x-.35);
      vec3 normal=normalize(vec3((ripple.x-.5)*.55,1.,(ripple.y-.5)*.55));
      float sky=pow(1.-max(0.,dot(normal,view)),3.);
      vec3 glare=mix(vec3(.24,.32,.39),vec3(.95,.53,.28),smoothstep(.1,1.,view.x));
      water=mix(water,glare,sky*.85);
      float shine=dot(reflect(-view,normal),normalize(vec3(-.74,.25,.63)));
      water+=vec3(1.,.73,.42)*pow(max(shine,0.),130.)*1.85;
      float edge=shore+swell.g*1.48+ripple.a*.85;
      float wave=sin(edge*3.3+phase*1.25+swell.b*3.2+a.r*.83);
      float wash=exp(-shore*.43);
      float breaker=pow(max(0.,wave),5.)*wash*smoothstep(.15,.56,swell.b);
      float lace=smoothstep(.39,.72,ripple.b*.7+c.x*.3+.17*wave);
      float foam=(.09+lace*.72)*wash+breaker*(.18+b.a)+.68*(1.-smoothstep(.05,.48,shore));
      water+=vec3(.08,.14,.14)*wash*wave;
      foam*=1.-.74*smoothstep(17.,39.,length(p));
      vec3 color=mix(water,vec3(.92,.91,.84),clamp(foam,0.,.94));
      vec2 st=vec2(fract((atan(-view.z,-view.x)+azimuth)/6.2831853),.5-asin(view.y)/3.14159265);
      vec3 distant=texture2D(panorama,st).rgb*.84;
      color=mix(color,distant,smoothstep(27.,87.,length(p)));
      gl_FragColor=vec4(color,fade);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(294, 294).rotateX(-Math.PI / 2), surface)
  mesh.position.y = -0.96
  mesh.renderOrder = -20
  return {
    mesh,
    update(progress: number, opacity: number) {
      phase.value = progress
      fade.value = opacity
    },
    dispose: () => noise.dispose(),
  }
}
