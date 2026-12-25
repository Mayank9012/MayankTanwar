// All sculptures share the same (u,v) sampling, so each point has a destination
// on the next surface. Coordinates use a right-handed camera looking down -Z.
const { sin, cos, floor, abs, PI, exp, sqrt } = Math;
const tau = 2*PI;
export type Sculpture = "knot" | "book" | "paths" | "wave" | "road" | "ticket" | "stack" | "browser" | "gear" | "chat" | "market" | "helix" | "cube" | "mark" | "plane";
type V = [number,number,number];
function unit(x:number,y:number,z:number):V {
  const d = Math.hypot(x,y,z) || 1;
  return [x/d,y/d,z/d];
}
function cross([a,b,c]:V,[x,y,z]:V):V {
  return [b*z-c*y,c*x-a*z,a*y-b*x];
}
function knot(t:number):V {
  const r = .54 + .255*cos(3*t);
  return [r*sin(2*t),r*cos(2*t),.38*sin(3*t)];
}
const wings:V[] = [[-.93,.29,-.28],[-.36,-.22,0],[-.34,-.73,0],[.17,-.3,.37]];
const mark:V[] = [[-.97,-.46,0],[-.66,.46,0],[-.45,-.32,0],[.13,.46,0],[.86,.46,0],[.53,.46,0],[.22,-.46,0]];

export function geometry(form:Sculpture, count:number) {
  const data = new Float32Array(count*5);
  let seed=368;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let index=0;index<count;index++){
    const line=index%160;
    const u=(floor(index/160)+rand()*.62)/(count/160);
    const v=(line+rand()*.045)/160;
    const a=u*2-1, b=v*2-1;
    let x=0,y=0,z=0,light=1,group=-1;
    const glitter = rand();
    const fuzz = rand()**13;
    switch(form) {
      case "knot": {
        const t=u*tau;
        const p=knot(t),q=knot(t+.0001);
        const tangent=unit(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
        const normal=unit(-tangent[1],tangent[0],0);
        const side=cross(tangent,normal);
        const angle=v*tau+.8*sin(3*t)+t*2;
        const r=.169+.039*sin(angle*3+t*5)+.023*cos(angle*8-2*t);
        const dx=cos(angle)*r,dy=sin(angle)*r;
        x=p[0]+normal[0]*dx+side[0]*dy;
        y=p[1]+normal[1]*dx+side[1]*dy;
        z=p[2]+side[2]*dy;
        light=(1.15+3.21*(.5+.5*sin(t*5+angle))**4)*(.5+1.3*(.5+.5*cos(v*119))**5);
        break;
      }
      case "book": {
        const sheet=line%8, spread=sheet/7;
        x=a*(.89-.24*spread);
        z=(floor(line/8)+rand()*.24)/20*1.06-.53;
        y=-.24+.33*abs(sin(a*1.99))+.55*spread*abs(a)**1.7;
        y+=.075*cos(z*3)*a*a;
        light=(sheet===7 || sheet===0 ? .9:.24)*(abs(a)<.97?1:3);
        if (abs(a)>.15 && abs(a)<.84 && sheet===7 && line>18 && line<148) light=.4+rand()**4*3;
        break;
      }
      case "paths": {
        const branch=line%5;
        const bend=(branch-2)*.32;
        x=a*.91;
        y=.24*sin(a*4)+bend*(.5+.5*sin(a*2.5))+.027*sin(v*tau*4);
        z=.27*cos(a*3+branch)+b*.065;
        const node=(u*4+.5)%1-.5;
        if(abs(node)<.078) {
          x+=.065*cos(v*22)*cos(node*20);
          y+=.065*sin(v*22)*cos(node*20);
          z+=.065*sin(node*20);
        }
        light=(branch===2?1.35:.28)*(abs(node)<.08?2:.52);
        break;
      }
      case "wave": {
        x=a*.94;
        const env=exp(-a*a*3.9);
        z=b*.51;
        y=env*(.51*sin(a*11+b*4)+.16*sin(a*23+b*6)+.11*cos(a*38-b*3));
        light=.22+.7*(.5+.5*cos(b*20))**2;
        break;
      }
      case "road": {
        const lane=line%8;
        x=.47*sin(a*3.95)+((lane-3.5)*.077)+b*.014;
        y=.61*a+.12*sin(4*a);
        z=-a*.82+b*.025;
        light=(lane===3||lane===4?.45:1)*(sin(37*u+lane*2)>.5?1:.13);
        if(lane===0||lane===7)light=.5;
        break;
      }
      case "ticket": {
        x=.85*a; y=b*.415; z=.14*cos(a*3)+.08*b;
        const slit=abs(x-.4);
        if (slit<.071 && abs(y)>.415-sqrt(.0051-slit*slit)) light=0;
        else if(slit<.006) light=line%9<4?1:0;
        else if(abs(a)>.985||abs(b)>.97) light=2;
        else if (x>.48 && x<.77 && abs(y)<.29) light=(sin(x*279)+sin(x*389)>.12)?1.6:0;
        else if(x<.23 && x>-.68 && (abs(y-.18)<.069|| (abs(y+.11)<.02 && x<.08)|| (abs(y+.21)<.02&&x<-.29))) light=1;
        else light=.065;
        break;
      }
      case "stack": {
        group=line%6;
        const edge = floor(u*4)%4;
        const k=(u*4%1)*2-1, radius=.68-.58*(floor(line/6)/26)**1.6;
        x=[1,k,-1,-k][edge]*radius;
        z=[-k,1,k,-1][edge]*radius;
        y=(2.5-group)*.245;
        light=line<12?1.7:.32;
        break;
      }
      case "browser": {
        x=.84*a; y=.56*b; z=.045*sin(a*3);
        const dot = Math.hypot(y-.45, (x+.71)-Math.round((x+.71)/.1)*.1);
        const bar = abs(y-.35)<.009 || (x<-.46 && abs(y-.45)<.035 && dot<.028);
        const picture=x<-.08 && x>-.71 && y>-.38 && y<.2;
        const rows=x>.045 && x<.7 && y<.15 && y>-.32 && (y+.38)% .112<.035;
        light=abs(a)>.983||abs(b)>.975||bar?1.8:rows?.8:.046;
        if(picture) light=y<-.18+.16*sin(x*12)?.68:.19;
        break;
      }
      case "gear": {
        const t=tau*u;
        const tooth=.133*Math.min(1,Math.max(0,cos(t*12)*3+.6));
        const radius=.28+(.35+tooth)*v;
        x=radius*cos(t);y=radius*sin(t);
        z=line%3===0?-.124:.124;
        if(line<18||line>141) z=(line%18/17-.5)*.248;
        light=line<18||line>141?1.1:.25;
        if(line%8===0){x=.27*cos(t);y=.27*sin(t);z=b*.14;light=.7}
        break;
      }
      case "chat": {
        const t=tau*u;
        const r=.48+v*.52;
        x=.83*r*cos(t); y=.57*r*sin(t)+.11; z=.25*(1-r*r);
        light=line>150?1.25:.075;
        if(line<27) {
          const dot=line%3;
          x=(dot-1)*.28+.083*sin(t)*cos(b*9);
          y=.11+.083*cos(t)*cos(b*9);
          z=.23+.083*sin(b*9); light=.56;
        } else if(line<44) {
          const f=(line-27)/16;
          x=-.62+.47*u; y=-.72+(.48*f+.26*u)*(1-u)-.01*u+.28*u;
          z=0;light=line===27||line===43?1:.17;
        }
        break;
      }
      case "market": {
        const k=floor(u*12),f=u*12-k;
        const mid=.36*sin(k*.83)+k*.087-.48;
        const high=.09+.18*abs(sin(k*3.89));
        x=(k-5.5)*.15+(f-.5)*.098;
        y=mid+b*high;z=.12*cos(k);
        light=.46;
        if(f<.14){x=(k-5.5)*.15;y=mid+b*(high+.142);light=.6}
        if(line%7===0) {
          x=a*.93; y=.33*sin((u*12-.5)*.83)+u-.45;z=.22;light=.22;
        }
        break;
      }
      case "helix": {
        const t=u*tau*1.64, tube=v*tau*5;
        const radius=(line%2===0?1:-1)*.36+.048*cos(tube);
        x=.88*a+.043*sin(tube); y=radius*sin(t); z=radius*cos(t);
        light=.54;
        if(line%4===0) {
          const step=Math.round(u*22)/22;
          x=1.76*step-.88+.012*sin(tube);
          y=b*.36*sin(step*tau*1.64);
          z=b*.36*cos(step*tau*1.64);
          light=.35;
        }
        break;
      }
      case "cube": {
        const edge=line%3,d=floor(line/3);
        const l=(d%7-3)*.19, m=(floor(d/7)%7-3)*.19;
        x=edge===0?a*.57:l;
        y=edge===1?a*.57:edge===0?l:m;
        z=edge===2?a*.57:m;
        light=abs(sin(u*6*PI))<.24?.38:.043;
        break;
      }
      case "mark": {
        const seg=floor(u*6)%6,t=u*6%1;
        const p=mark[seg],q=mark[seg+1];
        const normal=unit(q[1]-p[1],p[0]-q[0],0);
        const width=Math.sign(b)*Math.min(.068,abs(b)*.12);
        x=p[0]*(1-t)+q[0]*t+width*normal[0];
        y=p[1]*(1-t)+q[1]*t+width*normal[1];
        z=.12-Math.max(0,abs(b)-.57)*.57;
        light=abs(b)<.58?.9:.31;
        if (seg===4) light=0;
        if(line%8===0) {
          const d=(line%32)/8;
          x=.76+.17*cos(d*PI/2+u*PI/2)**5;
          y=-.28+.17*sin(d*PI/2+u*PI/2)**5;
          light=.4;
        }
        break;
      }
      case "plane": {
        const sheet=line%3;
        const start=wings[sheet],end=wings[sheet+1];


        const f=1-sqrt(1-u);
        x=(1-f)*(start[0]*(1-v)+end[0]*v)+f*.94;
        y=(1-f)*(start[1]*(1-v)+end[1]*v)+f*.49;
        z=(1-f)*(start[2]*(1-v)+end[2]*v);
        light=(v<.02 || v>.98 || f<.01)?1.8:[.29,.08,.65][sheet];
        break;
      }
    }
    const j=index*5;
    const spread=.002+fuzz*(form==="knot"?.23:.115);
    data[j]=x+(rand()-.5)*spread;
    data[j+1]=y+(rand()-.5)*spread;
    data[j+2]=z+(rand()-.5)*spread;
    data[j+3]=light*(.48+glitter**9*2.9)*(1-fuzz*.89);
    data[j+4]=group;
  }
  return data;
}
