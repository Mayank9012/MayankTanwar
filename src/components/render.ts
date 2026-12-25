// Perspective point renderer with subpixel coverage and a copper-to-ivory
// exposure curve. One buffer for the entire route, no per-particle DOM work.
const {sin,cos,min,max} = Math;
const palette = new Uint32Array(4096);
for(let i=0;i<palette.length;i++) {
  const t=i/118;
  const r=255*(1-Math.exp(-1.35*t));
  const g=252*(1-Math.exp(-.57*t));
  const b=246*(1-Math.exp(-.28*t));
  if(i>0) palette[i]=(Math.round(r)<<24)|(Math.round(b*255/r)<<16)|(Math.round(g*255/r)<<8)|255;
}

// Persistent particle trajectories. Neighbouring points follow the same
// curved stream, with a small phase offset between individual filaments.
export function createRenderer(size:number,count:number) {
  const field=new Float32Array(size*size);
  const stream=new Float32Array(4*count);
  for(let n=0;n<count;n++) {
    const u=Math.floor(n/160)/(count/160), v=(n%160)/160;
    const angle=u*8.4+v*6.283;
    const r=.1+.16*(.5+.5*cos(v*18.85));
    stream[n*4]=u*1.94-.97;
    stream[n*4+1]=sin(angle)*r+.24*sin(6.28*u);
    stream[n*4+2]=cos(angle)*r;
    stream[n*4+3]=.15*sin(6.28*v)+.37*(u-.5);
  }
  return function render(out:Uint32Array,from:Float32Array,to:Float32Array,mix:number,
    yaw:number,pitch:number,roll:number,phase:number,zoom:number,arc:number) {
    field.fill(0);
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
    const exposure=468*size*size/count/7;
    const turn=mix*3.3+arc, c=cos(turn),s=sin(turn);
    const sweep=4*mix*(1-mix);
    const morphing=mix>0&&mix<1;
    const beat=(phase*.19+mix)%1;
    for(let i=0,k=0;i<from.length;i+=5,k+=4) {
      // Both endpoints are exact, including after direction changes.
      const t=mix+sweep*stream[k+3]*.63;
      let x=from[i]+(to[i]-from[i])*t;
      let y=from[i+1]+(to[i+1]-from[i+1])*t;
      let z=from[i+2]+(to[i+2]-from[i+2])*t;
      const weight=from[i+4]>=0?1-t:to[i+4]>=0?t:0;
      let energy=from[i+3]*(1-t)+to[i+3]*t;
      if(weight>0) {
        const layer=from[i+4]>=0?from[i+4]:to[i+4];
        y+=(2.5-layer)*.022*weight;
        energy*=1+weight*(layer===0?2.5:.35);
      }
      if(morphing) {
        const f=4*t*(1-t);
        const bend=f*f;
        const a=stream[k+1], b=stream[k+2];
        const flow=bend*(.74+.12*arc);
        x+=(stream[k]-x)*flow;
        y+=(a*c-b*s-y)*flow;
        z+=(b*c+a*s-z)*flow;
        energy*=1+.4*bend;
      }
      const rx=x*cy+z*sy,rz=z*cy-x*sy;
      const ry=y*cp-rz*sp,depth=rz*cp+y*sp;
      const scale=size*zoom/(3.95-depth);
      const u=size*.5+(rx*cr-ry*sr)*scale;
      const v=size*.5-(ry*cr+rx*sr)*scale;
      if(u<1||u>=size-2||v<1||v>=size-2)continue;
      const left=u|0,top=v|0,dx=u-left,dy=v-top;
      const j=left+top*size;
      const gain=1+depth*.58;
      const dist=Math.abs(i/from.length-beat);
      const gleam=max(0,1-min(dist,1-dist)*12);
      const value=energy*exposure*gain*gain*(1+.74*gleam*gleam);
      field[j]+=(1-dx)*(1-dy)*value;
      field[j+1]+=dx*(1-dy)*value;
      field[j+size]+=(1-dx)*dy*value;
      field[j+size+1]+=dx*dy*value;
      if (i%127===0) {
        const flare=value*(.85+.7*sin(i+phase*2));
        field[j-1]+=flare;field[j+1]+=flare;
        field[j-size]+=flare;field[j+size]+=flare;
      }
    }
    for(let k=0;k<field.length;k++) out[k]=palette[min(4095,field[k]|0)];
  };
}
