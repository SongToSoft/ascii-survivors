export const VS = `#version 300 es
layout(location=0)in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;

export const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 fc;uniform sampler2D gT,aT;uniform vec2 gR,tR;uniform float cC,uCellPx;
void main(){
  vec2 cc=floor(uv*gR),cu=fract(uv*gR);
  vec4 d=texture(gT,(cc+.5)/tR);
  float ci=floor(clamp(d.a*255.+.5,0.,cC-1.));
  float pad=mix(0.0,0.08,clamp((uCellPx-5.0)/6.0,0.0,1.0));
  float span=1.0-pad*2.0;
  vec2 padUv=clamp((cu-pad)/span,0.0,1.0);
  float inPad=step(pad,cu.x)*step(cu.x,1.0-pad)*step(pad,cu.y)*step(cu.y,1.0-pad);
  float glp=texture(aT,vec2((ci+padUv.x)/cC,1.-padUv.y)).r * inPad;
  float bgBoost=mix(0.48,0.16,clamp((uCellPx-4.0)/6.0,0.0,1.0));
  vec3 bg=d.rgb*bgBoost;
  vec3 fg=min(vec3(1.0),d.rgb*1.55+vec3(0.08));
  fc=vec4(mix(bg,fg,glp),1.0);
}`;
