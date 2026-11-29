// A two-triangle, analytic contact shadow. No shadow maps, render passes or textures.
export const CONTACT_SHADOW_TRIANGLES=2
export const CONTACT_SHADOW_VERTEX=`
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`
export const CONTACT_SHADOW_FRAGMENT=`
varying vec2 vUv;
void main(){
  vec2 p=(vUv-.5)*2.0;
  float broad=1.0-smoothstep(.12,1.0,length(p));
  float left=1.0-smoothstep(.02,.50,length((p-vec2(-.16,0.0))*vec2(1.6,1.0)));
  float right=1.0-smoothstep(.02,.50,length((p-vec2(.16,0.0))*vec2(1.6,1.0)));
  float alpha=min(.65,broad*.30+max(left,right)*.32);
  gl_FragColor=vec4(.0,.0,.0,alpha);
}
`
