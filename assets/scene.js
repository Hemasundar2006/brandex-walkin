window.startFlight=async function(C){const images=window.flightTextures;
const g=C.getContext('webgl2',{antialias:true,preserveDrawingBuffer:false,alpha:false})
if(!g)return;const pr=g.createProgram()
function shader(type,source){let s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(pr,s)}
shader(g.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 P;layout(location=1) in vec2 T;layout(location=2) in float B;
uniform vec3 eye,rot;uniform vec2 lens;uniform float lift;
out vec3 world;out float cutoff;out vec2 uv;out float light;
vec2 spin(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
uniform float seconds;
uniform float mat;
float part(vec2 q,float a,float b,float rx,float ry){
 return 1.-smoothstep(.55,1.,length((q-vec2(a,b))/vec2(rx,ry)));
}
// Rotate a weighted joint about a world-space pivot. The bone axis sets pitch, yaw and roll.
vec3 hinge(vec3 p,vec3 pivot,vec3 axis,float angle,float weight){
 vec3 v=p-pivot;vec3 n=normalize(axis);float a=angle*weight;
 return pivot+v*cos(a)+cross(n,v)*sin(a)+n*dot(n,v)*(1.-cos(a));
}
vec3 pose(vec3 p){
 float t=seconds;
 vec2 q=T*vec2(1672.,941.);
 float X=q.x,Y=q.y;
 if(mat==4.&&p.z>9.8){
 float d=(P.z-7.86)/905.;
 vec3 base=vec3(0.,-1.345,7.86);
 if(X>1240.){
 float activity=smoothstep(-.72,-.03,sin(t*2.7)+.55*sin(4.3*t));
 // Forearms rotate about the elbows. Both wrists and individual knuckles have independent cycles.
 for(int k=0;k<2;k++){
 float j=float(k),bx=1468.+j*21.,by=591.+j*20.;
 float beat=t*(k==0?22.8:26.2)+j*2.9+.6*sin(t*6.1);
 float w=part(q,bx+8.,by,84.,19.);
 vec3 wrist=base+vec3((bx-836.)*d,(356.-by)*d,905.*d);
 p=hinge(p,wrist-vec3(54.*d,-7.*d,0.),vec3(.1,.48,1.),(.038*sin(beat)+.02*sin(t*3.))*activity,w);
 p=hinge(p,wrist,vec3(.2,-.25,1.),.084*activity*sin(beat+1.),w);
 for(int finger=0;finger<3;finger++){
 float n=float(finger),fx=bx+35.+n*6.,fy=by-10.+n*4.;
 float curl=.24*max(0.,sin(beat+n*2.2))*activity;
 p=hinge(p,wrist+vec3((fx-bx)*d,(by-fy)*d,0.),vec3(.1,.45,1.),-curl,part(q,fx+9.,fy+2.,15.,6.));
 }
 }
 p=hinge(p,base+vec3(638.*d,-92.*d,905.*d),vec3(.1,.34,1.),.105*sin(2.6*t)+.075*sin(4.5*t),part(q,1515.,481.,75.,58.));
 }
 for(int j=0;j<6;j++){
 vec4 head=j==0?vec4(1343.,455.,87.,83.):j==1?vec4(1370.,359.,78.,61.):j==2?vec4(260.,453.,117.,118.):j==3?vec4(491.,430.,68.,78.):j==4?vec4(1150.,412.,60.,61.):vec4(596.,397.,44.,54.);
 float a=t*2.13+float(j)*4.35;
 p=hinge(p,base+vec3((head.x-836.)*d,(356.-head.y-head.w*.68)*d,905.*d),vec3(.54,.47,1.),.066*sin(a)+.041*sin(1.83*a),part(q,head.x,head.y,head.z,head.w));
 }
 }else if(mat==5.&&p.z>9.&&X>800.&&X<880.&&Y>350.&&Y<478.){
 float d=(P.z-6.28)/905.;
 vec3 root=vec3(39.,-1.335,P.z);
 vec3 shoulder=root+vec3(2.,65.,0.)*d;
 float talk=sin(3.95*t+.6*sin(2.7*t));
 float tilt=.045*sin(t*2.55)+.019*sin(t*4.4);
 p=hinge(p,root+vec3(2.,21.,0.)*d,vec3(.35,.27,1.),tilt,part(q,838.,397.,34.,54.));
 p=hinge(p,shoulder,vec3(.35,1.,.63),.18*sin(2.46*t)+.06*talk,part(q,837.,372.,12.,14.));
 float r=part(q,858.,397.,17.,16.)*smoothstep(846.,854.,X);
 float l=part(q,826.,398.,15.,17.)*(1.-smoothstep(831.,837.,X));
 p=hinge(p,root+vec3(16.,47.,0.)*d,vec3(.02,.36,1.),.66*talk+.12,r);
 p=hinge(p,root+vec3(-18.,47.,0.)*d,vec3(.22,.44,1.),-.62*sin(3.8*t+1.36),l);
 }else if(mat==6.&&p.z>9.3){
 float d=(P.z-7.1)/905.;
 vec3 base=vec3(78.,-1.225,P.z);
 float pan=sin(t*1.54)+.47*sin(t*2.83);
 vec3 mount=base+vec3(-442.,-36.,0.)*d;
 p=hinge(p,mount,vec3(0.,1.,.135),.118*pan,part(q,405.,409.,170.,128.));
 p=hinge(p,mount,vec3(.15,.03,1.),.062*sin(t*2.05),part(q,408.,396.,161.,103.));
 p=hinge(p,base+vec3(-657.,-148.,0.)*d,vec3(.2,.65,1.),-.033*pan,part(q,232.,376.,193.,241.));
 for(int j=0;j<7;j++){
 vec4 h=j==0?vec4(253.,307.,94.,105.):j==1?vec4(1414.,429.,86.,89.):j==2?vec4(1130.,405.,49.,65.):j==3?vec4(785.,366.,22.,24.):j==4?vec4(887.,378.,19.,24.):j==5?vec4(1210.,392.,39.,44.):vec4(55.,297.,50.,61.);
 float a=t*(1.48+.18*float(j))+float(j)*5.1;
 p=hinge(p,base+vec3(h.x-836.,440.-h.y-h.w*.72,0.)*d,vec3(.42,1.,.91),.093*sin(a)+.046*sin(a*2.54),part(q,h.x,h.y,h.z,h.w));
 }
 p=hinge(p,base+vec3(-623.,-51.,0.)*d,vec3(0.,.48,1.),.049*sin(3.1*t),part(q,355.,484.,116.,42.));
 p=hinge(p,base+vec3(46.,28.,0.)*d,vec3(.13,.22,1.),.4*sin(3.4*t),part(q,865.,410.,17.,10.));
 }else if(mat==18.||mat==19.||mat==20.){
 float a=t*2.33+P.z*1.3+floor(T.x*5.)*.37;
 if(mat==19.){
 float f=smoothstep(.52,.79,1.-T.y);
 vec3 neck=vec3(P.x,-1.97,P.z+.14);
 p=hinge(p,neck,vec3(.2,1.,1.),.088*sin(a)+.04*sin(2.3*a+P.x),f);
 }else if(mat==20.){
 vec3 pivot=vec3(76.36,-1.84,7.22);
 p=hinge(p,pivot,vec3(.04,1.,.05),.148*sin(t*1.47),smoothstep(.4,.65,1.-T.y)*smoothstep(.37,.62,T.x));
 p=hinge(p,vec3(75.82,-2.4,7.25),vec3(0.,.54,1.),.047*sin(t*2.5),part(T,.33,.24,.22,.31));
 }else{
 p=hinge(p,vec3(P.x,-2.17,P.z+.21),vec3(.2,1.,.69),.091*sin(a),smoothstep(.49,.76,1.-T.y));
 }
 }
 return p;
}

layout(location=3) in vec3 fromJoint;
layout(location=4) in vec3 toJoint;
layout(location=5) in vec3 extent;
layout(location=6) in vec3 pigment;
out vec3 painted;
void main(){
 painted=vec3(0.);
 if(mat==30.){
 vec3 v=toJoint-fromJoint;vec3 y=normalize(v);vec3 x=normalize(cross(y,vec3(.0,.01,1.)));vec3 z=cross(x,y);
 world=.5*(fromJoint+toJoint)+x*P.x*extent.x+y*P.y*length(v)*.5*extent.z+z*P.z*extent.y;
 vec3 ray=world-vec3(39.,-1.335,6.28);
 vec2 seat=ray.xy*905./ray.z;
 float row=smoothstep(415.,575.,450.-seat.y);
 float delta=3.015*(1.+(1.-abs(seat.x)/836.)*(.33+.38*row))+.17*(1.-smoothstep(0.,836.,abs(seat.x)))*(1.-smoothstep(442.,535.,450.-seat.y));
 world=vec3(39.,-1.335,6.28)+ray*((delta-.075+P.z*.012+(length(v)>.10&&extent.x>.014&&abs(v.x)>abs(v.y)*.65?.14*(1.-smoothstep(-.85,.34,P.y)):0.))/ray.z);
 vec3 N=normalize(x*P.x+y*P.y+z*P.z);
 painted=pigment*(.34+.49*max(0.,dot(N,vec3(.48,.73,.49))))+vec3(.46,.24,.11)*pow(max(0.,N.y),5.)+vec3(.09,.11,.14)*pow(abs(N.x),5.);
 }else world=pose(P);
 vec3 p=world-eye;p.y+=lift;p.xz=spin(p.xz,rot.x);p.yz=spin(p.yz,rot.y);p.xy=spin(p.xy,rot.z);
 gl_Position=vec4(p.x*lens.x,p.y*lens.y,p.z*1.00001-.14,p.z);
 cutoff=lift==0.?1.:P.y+lift-4.3;uv=T;light=B;
 if(B==2.0){uv.y=uv.y<.62?uv.y:0.62+(uv.y-.62)*.49;light=1.;}

}`)
shader(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 world;in float cutoff;uniform vec3 eye;uniform float room;uniform float mat;in vec2 uv;in float light;uniform sampler2D tex;out vec4 color;
in vec3 painted;void main(){if(mat==30.){color=vec4(painted,1.);return;}vec4 c=texture(tex,uv);if(cutoff<0.||c.a<.45)discard;
 if(light<0. && (c.b>c.r*.95 || c.b>c.g*.87 || c.r>c.g*1.4))discard;vec3 rgb=c.rgb*abs(light);
 if(room>0.5){
 float idx=floor(world.x/39.+.5);float u=world.x-idx*39.;float z=world.z;
 float y=world.y+2.98-idx*.05;
 vec3 N=normalize(cross(dFdx(world),dFdy(world)));
 vec3 V=normalize(eye-world);
 float l=abs(dot(N,normalize(vec3(.43,.83,-.23))));
 float rim=pow(1.-abs(dot(N,V)),3.);
 float spot=pow(.5+.5*cos((z-3.)*1.53),3.);
 float ao=mix(.52,1.,smoothstep(.0,.7,y));
 vec3 warm=vec3(1.24,1.04,.83),cool=vec3(.46,.87,1.23);
 vec3 tint=mix(warm,cool,clamp(.22*idx+.15*sin(u*1.64+z*.45),0.,.85));
 vec3 lit=rgb*tint*(.54+.46*l+.33*spot)*ao+rim*.078*tint;
 if(y<.075&&abs(N.y)>.95){
 float shadow=smoothstep(.91,1.72,abs(u))*smoothstep(0.,1.7,z)*(1.-smoothstep(13.,16.,z));
 float gleam=exp(-abs(abs(u)-2.45)*4.)+.53*exp(-abs(abs(u)-.91)*9.);
 lit=rgb*tint*(.55+.41*spot)*(1.-.68*shadow)+tint*(gleam*.19+.15*spot)*(.38+.62*rim);
 }
 if(light>1.24&&max(rgb.r,rgb.b)>.72)lit=rgb;
 
 float grain=fract(sin(dot(floor(world.xy*100.+world.zy*110.),vec2(12.98,78.23)))*4235.15);
 float sheen=pow(max(0.,1.-abs(dot(V,N))),3.);
 float fleck=.95+.075*grain;
 float pool=pow(.5+.5*cos((z-3.)*1.79),4.);
 float height=clamp(y/5.,0.,1.);
 float edge=exp(-pow((y-1.)*1.1,2.));
 vec3 gold=vec3(1.,.56,.24);
 vec3 ice=vec3(.21,.65,1.);
 if(idx<.5){
 lit*=1.07+.17*pool;
 if(y<.04){
 float dz=mod(z-1.25,3.5)-1.75;
 lit*=1.-.61*exp(-dz*dz)*smoothstep(1.35,2.65,abs(u));
 }
 lit+=gold*.092*sheen+ice*.036*height;
 }else if(idx<1.5){
 float wash=pow(.5+.5*cos(u*2.75+y*.84),3.);
 float stage=smoothstep(12.,15.,z);
 lit*=.35+.83*wash+.17*pool;
 lit+=ice*(.09+.23*pool)*sheen+gold*.13*stage*wash;
 if(y<.075&&z<13.)lit*=1.-.81*smoothstep(.86,1.24,abs(u));
 if(z>15.)lit*=.46+.7*height+.6*exp(-abs(u-1.6));
 }else{
 float hot=exp(-abs(abs(u)-1.9)*1.26)*smoothstep(11.,14.,z);
 lit*=.45+.5*pool+.57*hot;
 lit+=gold*(.26*hot+.16*sheen)+ice*.055*sheen;
 if(y<.04)lit+=gold*.17*exp(-u*u/3.)*smoothstep(3.,16.,z);
 }
 if(mat==10.||mat==16.)lit*=.92+.07*sin(64.*(world.y+world.x*.12+world.z*.63)+sin(world.x*7.));
 if(mat==9.)lit+=sheen*.2;
 if(mat==14.||mat==15.)lit=rgb;
 rgb=lit*fleck+vec3(.055,.044,.039)*smoothstep(2.,21.,length(eye-world));
 }
 
 if(mat>=18.&&mat<=20.&&c.a<.69)discard;
 if(mat>=4.&&mat<=6.&&world.y< -2.8){
 float ax=abs(world.x-39.*(mat-4.));
 float s=mat==5.?smoothstep(.79,1.46,ax):smoothstep(.73,2.1,ax)*exp(-.28*(world.z-6.4)*(world.z-6.4));
 rgb*=1.-.64*s*(1.-smoothstep(7.9,9.2,world.z));}
 if(false){
 float idx=floor(eye.x/39.+.5);
 vec3 V=world-eye;
 float z=eye.z;
 if(idx>.5&&V.z>.001){
 vec3 fog=vec3(0.);
 for(int k=0;k<4;k++){
 float plane=(idx<1.5?10.:9.)+float(k)*2.;
 float f=(plane-z)/V.z;
 if(f>.0&&f<1.){
 vec3 P=eye+V*f;
 float offset=P.x-idx*39.;
 float y=P.y+2.9;
 float fall=clamp((4.85-y)/5.,0.,1.);
 float b=abs(abs(offset)-(3.9-fall*(k%2==0?3.7:1.6)))/(.105+fall*.93);
 vec3 hue=k%2==0&&idx<1.5?vec3(.12,.52,1.):vec3(1.,.45,.13);
 fog+=hue*exp(-b*b)*(.12+.13*(1.-fall))*(1.-smoothstep(4.35,5.,y))*smoothstep(.1,1.6,y);
 }}
 rgb+=fog;
 }
 }
 color=vec4(rgb,1.);}
`)
g.linkProgram(pr);g.useProgram(pr);g.enable(g.DEPTH_TEST)
const u=x=>g.getUniformLocation(pr,x),eye=u('eye'),rot=u('rot'),lift=u('lift')
const mats=[],mesh=[],ends=[]
function texture(im){
 let id=g.createTexture();g.bindTexture(g.TEXTURE_2D,id)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im)
 g.generateMipmap(g.TEXTURE_2D);for(let a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.MIRRORED_REPEAT)
 mats.push(id);mesh.push([]);return mats.length-1
}
const all=[0,0,1672,941]
function quad(id,a,b,c,d,uv=all,L=1){
 let [x,y,r,s]=uv
 for(let [p,i,j] of [[a,x,y],[b,r,y],[c,r,s],[a,x,y],[c,r,s],[d,x,s]])mesh[id].push(...p,i/1672,j/941,L)
}
function front(id,x,y,r,b,z,...args){quad(id,[x,y,z],[r,y,z],[r,b,z],[x,b,z],...args)}
function flat(id,x,z,r,end,y,...args){quad(id,[x,y,end],[r,y,end],[r,y,z],[x,y,z],...args)}
function wall(id,x,y,b,z,end,...args){quad(id,[x,y,z],[x,y,end],[x,b,end],[x,b,z],...args)}
function card(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
let applause
function audienceRig(){
 let vao=g.createVertexArray();g.bindVertexArray(vao)
 let shape=[],data=new Float32Array(15000)
 function pt(a,b){let t=a*Math.PI/5,y=(b/6-.5)*Math.PI;return [Math.cos(t)*Math.cos(y),Math.sin(y),Math.sin(t)*Math.cos(y)]}
 for(let i=0;i<10;i++)for(let j=0;j<6;j++)shape.push(...pt(i,j),...pt(i+1,j),...pt(i+1,j+1),...pt(i,j),...pt(i+1,j+1),...pt(i,j+1))
 let sphere=g.createBuffer(),inst=g.createBuffer()
 g.bindBuffer(g.ARRAY_BUFFER,sphere);g.bufferData(g.ARRAY_BUFFER,new Float32Array(shape),g.STATIC_DRAW)
 g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,12,0)
 g.bindBuffer(g.ARRAY_BUFFER,inst)
 for(let j=0;j<4;j++){g.enableVertexAttribArray(3+j);g.vertexAttribPointer(3+j,3,g.FLOAT,false,48,12*j);g.vertexAttribDivisor(3+j,1)}
 g.bindVertexArray(null)
 // Audience anchor, hand scale and shoulder offset in the conference camera's calibrated frame
 const group=[[275,650,1.22,-1],[420,594,.91,-1],[553,547,.68,-1],[657,518,.52,-1],[726,500,.34,-1],[1321,602,1.05,1],[1163,553,.76,1],[1071,529,.56,1],[970,508,.44,1],[1481,662,1.25,1]]
 return time=>{
 let at=0
 group.forEach(([X,Y,S,side],k)=>{
 let phase=k*2.67,theta=time*(8.04+.84*Math.sin(k*32.41))+phase+.15*Math.sin(time*3+k)
 let rise=.5+.5*Math.sin(time*1.26+phase)
 let gap=Math.max(0,Math.abs(Math.sin(theta))-.13)
 let d=3.015*(1+(1-Math.abs(X-836)/836)*(.33+.38*Math.min(1,(Y-415)/160)))-.078
 let px=d/905,scale=px*S
 let center=[39+(X-836)*px,-1.335+(450-Y)*px,6.28+d]
 let skin=[.74+.07*Math.sin(phase),.405,.247],cloth=k%3?[.063,.08,.112]:[.26,.235,.195]
 function part(a,b,r,c){
 for(let j=0;j<3;j++)data[at++]=center[j]+scale*a[j]
 for(let j=0;j<3;j++)data[at++]=center[j]+scale*b[j]
 data.set([scale*r[0],scale*r[1],r[2],...c],at);at+=6
 }
 for(let s of [-1,1]){
 let cx=3*Math.sin(time*2.14+phase),ht=4+17*rise+3*Math.cos(theta*2),w=cx+s*(7+gap*14)
 let wrist=[w,ht-8,1+s*3],base=[cx+s*(4+gap*14),ht+13,1+s*3]
 let elbow=[side*19+20*s,ht-57+gap*4,15]
 let shoulder=[side*54+s*11,-79,11]
 part(shoulder,elbow,[16,16,1.55],cloth)
 part(elbow,wrist,[12,13,1.35],cloth)
 part([w,ht-13,wrist[2]],wrist,[6.1,6.4,2],skin)
 part(wrist,base,[4.9,10.5,1.42],skin)
 for(let j=0;j<4;j++){
 let root=[base[0],base[1]-3,base[2]+(j-1.5)*4.1]
 let len=[17,19,16.5,13.2][j]
 let end=[base[0]+s*(gap*5-1),root[1]+len,root[2]+(j-1.5)*.75]
 part(root,end,[2.15,2.05,1.19],skin)
 }
 part([w,ht,-4],[base[0]-s*4,ht+9,-10],[3,3.5,1.28],skin)
 }
 })
 g.uniform1f(u('mat'),30);g.uniform1f(lift,0);g.uniform1f(u('room'),0)
 g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,inst);g.bufferData(g.ARRAY_BUFFER,data.subarray(0,at),g.DYNAMIC_DRAW)
 g.drawArraysInstanced(g.TRIANGLES,0,shape.length/3,at/12)
 g.bindVertexArray(null)
 }
}


async function init(){
 for(let name of ['coast','marketing','events','studio','typing','conference','shoot']){
 let im=new Image();im.src=location.protocol==='file:'?images[name]:'assets/'+name+'.png';await im.decode();texture(im)}
 let white=card(2,2);white.fillStyle='#ffda99';white.fillRect(0,0,2,2);let lamp=texture(white.canvas)
 const palette=['#212128','#626674','#b77c4c','#f4d8aa','#17364b','#a46738','#70deff','#ff4c18','#886346','#497443'].map((c,i)=>{
 let k=card(128,128);k.fillStyle=c;k.fillRect(0,0,128,128)
 if(i===2||i===8)for(let j=0;j<128;j++){
 k.fillStyle='rgba(18,8,4,'+(.095+.08*Math.sin(j*45)+.047*Math.sin(j*9))+')';k.fillRect(0,j,128,1)}
 return texture(k.canvas)})
 // distant shoreline fills the initial frustum
 for(let name of ['team','attendees','crew']){
 let im=new Image();im.src=location.protocol==='file:'?images[name]:'assets/'+name+'.png';await im.decode();texture(im)}
 const dist=1620,hw=(dist+37)/1.24,hh=hw*9/16
 for(let k of [-1,0,1]){
 let L=-56-hw+2*k*hw,R=L+2*hw,u=k==0?0:1672,v=k==0?1672:0
 front(0,L,9+hh,R,9-.66*hh,dist,[u,0,v,781])
 front(0,L,9-.66*hh,R,9-1.13*hh,dist,[u,781,v,941])
 front(0,L,9-1.13*hh,R,9-4.5*hh,dist,[u,941,v,800])
}
 
 front(0,-56-3*hw,3900,-56+3*hw,9+hh,dist,[-1672,100,3344,0])
 for(let i=0;i<3;i++){
 const name=['DIGITAL MARKETING','EVENT MANAGEMENT','PRODUCTION HOUSE'][i]
 let txt=card(1600,160);txt.textAlign='center';txt.font='bold 119px Arial';txt.fillStyle='#fff6d8';txt.shadowColor='#f8b34b';txt.shadowBlur=7;txt.fillText(name,800,126,1540)
 let sign=texture(txt.canvas)
 const x=i*39,m=i+1,[cy,rx,ry,top,left,edge,base]=[[595,358,150,383,35,230,831],[585,296,148,377,70,263,756],[619,375,144,406,60,190,816]][i]
 const X=q=>x+(q-836)/50,Y=q=>(cy-q)/50,h=ry/50,w=rx/50,R=Y(top),a=X(left),b=X(1672-left),l=X(edge),r=X(1672-edge),D=19.2
 const brass=[740,top+6,940,top+31],glass=[560,base+25,1090,939],trim=[660,top+6,970,top+15]
 front(sign,x-11,R+3.16,x+11,R+.96,.2)
 for(let z of [-.61,2.2,6]){
 front(m,a,R+1.93,b,R,z,[left,top-96,1672-left,top],-.96)}
 
 // projecting roof, terrace, facade with real open doorway
 function panel(u,v,p,q,z){front(m,X(u),Y(v),X(p),Y(q),z,[u,v,p,q])}
 front(m,a,R,b,Y(top+43),-.65,[450,top,1250,top+40])
 flat(m,a,-.65,b,D,R,brass,.7);flat(m,a,-.65,b,D,Y(top+43),brass,.56)
 panel(edge,top+43,1672-edge,cy-ry,0)
 panel(edge,cy-ry,836-rx,cy+ry,0);panel(836+rx,cy-ry,1672-edge,cy+ry,0)
 panel(edge,cy+ry,1672-edge,base,0)
 let terrace=Y(base)
 flat(m,l-1,-1.3,r+1,D,-h,brass)
 front(m,l-1,-h,r+1,terrace,-1.3,[edge,cy+ry,1672-edge,base])
 for(let side of [-1,1]){
 let outer=side<0?a:b,corner=side<0?l:r
 wall(m,outer,R,Y(top+43),-.65,D,brass,.7)
 wall(m,corner,Y(top+43),-h,0,D,[edge,top+43,836-rx,cy+ry],.6)
 wall(m,corner+side,-h,terrace,-1.3,D,brass,.65)
 for(let z=0;z<D;z+=1.5)wall(lamp,corner+side*.02,Y(top+43),-h,z,z+.065,all,.16)
 }
 for(let level=0;level<17;level++){
 let y=terrace-level*3.65
 front(m,l,y,r,y-3.38,0,glass,.8);front(m,l,y-3.38,r,y-3.65,0,trim,.6)
 for(let side of [l,r]){wall(m,side,y,y-3.38,0,D,glass,.55);wall(m,side,y-3.38,y-3.65,0,D,trim,.4)}
 }
 const id=i+4,F=-h+.015,origin=[7.86,6.28,7.1][i]
 const py=[356,450,440][i],alt=[1.64,1.61,1.64][i],f=905,mid=F+alt
 // Perspective rays from the calibrated interior camera intersect the room shell,
 // chair rows, workstations and foreground crew at distinct distances.
 const bound=(v,a,b)=>Math.min(b,Math.max(a,v))
 function ss(a,b,v){let k=bound((v-a)/(b-a),0,1);return k*k*(3-2*k)}
 function point(u,v){
 let du=u-836,dv=v-py,abs=Math.abs(du),top=h-mid
 let dist=abs/836
 // parallel depth contours preserve vertical features and rows
 let near=alt*f/(941-py)
 let sideDepth=near*(1+(1-dist)*(i===1?.9:.65))
 let floor=alt*f/Math.max(1,dv)
 let d=Math.min(sideDepth,floor)
 if(i===1){
 let stage=ss(415,575,v)
 d=Math.min(floor,near*(1+(1-dist)*(.33+.38*stage)))
 }else if(i===2)d=Math.min(floor,near*(1.05+.35*(1-dist)))
 let far=1-ss(0,1,dist)
 d+=.17*far*ss(40,280,v)*(1-ss(442,535,v))
 if(i===1){
 let body=Math.exp(-(((u-837)/14)**2+((v-397)/33)**2))
 d-=.048*body}
 if(i===0||i===2){
 let heads=i===0?[[1351,448,56],[1370,364,48],[251,456,87],[493,431,35]]:[[253,302,68],[1412,427,68],[1130,412,46]]
 for(let [a,b,r] of heads)d-=.062*Math.exp(-(((u-a)/r)**2+((v-b)/r)**2))}
 return [x+du*d/f,mid-dv*d/f,origin+d,u/1672,v/941,1]
 }
 let xs=Array.from({length:109},(_,j)=>j*1672/108),ys=Array.from({length:63},(_,j)=>j*941/62);
 function dense(a,b,step,list){for(let q=a;q<=b;q+=step)list.push(q);list.sort((c,d)=>c-d)}
 if(i===0){dense(1260,1575,5,xs);dense(1480,1550,2,xs);dense(312,555,6,ys);dense(570,640,2,ys)}
 if(i===1){dense(800,879,1,xs);dense(350,457,1,ys)}
 if(i===2){dense(110,550,7,xs);dense(760,939,3,xs);dense(295,562,4,ys)}
 let nx=xs.length-1,ny=ys.length-1,G=[]
 for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++)G.push(point(xs[k],ys[j]))
 const push=(...pts)=>{for(let p of pts)mesh[id].push(...p)}
 for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){
 let n=j*(nx+1)+k,o=n+nx+1
 push(G[n],G[n+1],G[o],G[o],G[n+1],G[o+1])
 }
 // Continue floorboards, ceiling and side reveals all the way to the threshold.
 const floorUV=[[668,805,1082,921],[670,782,1040,919],[598,655,1053,920]][i]
 const soffit=[[565,24,716,62],[555,11,700,98],[555,16,728,83]][i]
 const panelUV=[[11,150,123,362],[82,338,139,459],[1280,75,1355,198]][i]
 const dark=palette[0],brz=palette[5]
 flat(id,x-w,0,x+w,origin+7,F-.008,floorUV,.78)
 flat(id,x-w,0,x+w,origin+13,h+.018,soffit,.51)
 for(let side of [-1,1]){
 let u=x+side*w
 wall(id,u,h,F,0,origin+13,panelUV,.54)
 for(let z of [0,3.35,6.7,10.05]){
 let j=u-side*.19
 front(m,j,h,u,F,z,brass,.74)
 wall(m,j,h,F,z,z+.25,brass,.5)
 front(lamp,j-.016,h,j+.016,F,z-.013,all,1.3)
 }
 flat(lamp,u-side*.16,0,u-side*.205,origin+6,F+.012,all,1.45)
 }
 for(let z of [0,3.35,6.7]){
 flat(m,x-w,z,x+w,z+.23,h-.055,brass,.68)
 flat(lamp,x-w,z,x+w,z+.033,h-.063,all,1.25)
 }
 // Entrance portals and side bays. The opening follows the first row.
 const near=alt*f/(941-py),gate=origin+near*(i===2?1.05:1),gap=near*836/f*(i===2?1.05:1)-.035
 const head=mid+py*near/f*(i===2?1.05:1)-.016
 const edgeUV=[[145,28,380,325],[0,145,148,470],[32,14,256,248]][i]
 for(let s of [-1,1]){
 let a=x+s*gap,b=x+s*w
 front(id,a,h,b,F,gate-.05,edgeUV,.64)
 front(m,a,h,a+s*.19,F,gate-.15,brass,.87)
 front(lamp,a,h,a+s*.012,F,gate-.16,all,.87)
 wall(m,a,h,F,gate-.15,gate+.5,brass,.45)
 for(let k=0;k<2;k++){
 let z=gate-2.28*k-.45
 let u=a+s*(.35+.25*k)
 front(brz,u,h,u+s*.1,F,z,all,.66)
 wall(m,u,h,F,z,z+.13,brass,.75)
 front(lamp,u,h,u+s*.013,F,z-.01,all,1.28)
 }
 }
 front(id,x-gap,h,x+gap,head,gate-.055,soffit,.45)
 front(m,x-gap,head+.12,x+gap,head,gate-.14,brass,.8)
 
 flat(m,x-gap,gate-.14,x+gap,gate+.33,head,brass,.64)
 for(let j=0;j<ny;j++)for(let k of [0,nx]){
 let n=j*(nx+1)+k,A=G[n],B=G[n+nx+1]
 let edge=P=>[x+(k?1:-1)*w,P[1],P[2],P[3]+(k?-.01:.01),P[4],.51]
 push(A,B,edge(A),edge(A),B,edge(B))
 }
 for(let k=0;k<nx;k++)for(let j of [0,ny]){
 let n=j*(nx+1)+k,A=G[n],B=G[n+1]
 let edge=P=>[P[0],j?F:h,P[2],P[3],P[4]+(j?-.018:.018),.78]
 push(A,B,edge(A),edge(A),B,edge(B))
 }
 for(let s of [-1,1]){
 flat(lamp,x+s*(gap-.045),0,x+s*gap,gate,F+.012,all,.59)
 for(let k=0;k<7;k++){
 let q=x+s*(gap+.38*k)
 flat(m,q,0,q+s*.024,gate,F+.012,trim,.43)
 }
 }
 // Scanned foreground elements, each group on its own depth profile
 function group(offset,z,height,reverse,brightness){
 let width=height*1.5
 function at(t,top){
 let k=reverse?1-t:t
 let depth=i===0?.39*Math.cos(k*3.2):i===1?.042*Math.cos(31*k):.26*Math.sin(k*7)
 return [x+offset+width*(t-.5),F+height*(top-(i===1?.071:.014)),z+depth,k,1-top,brightness]
 }
 for(let j=0;j<44;j++)for(let row=0;row<12;row++){
 let a=j/44,b=(j+1)/44
 let A=at(a,(row+1)/12),B=at(b,(row+1)/12),C=at(b,row/12),D=at(a,row/12)
 for(let pt of [A,B,C,A,C,D])mesh[18+i].push(...pt)
 }
 }
 if(i===0){group(-2.13,6.85,1.77,false,.95);group(2.68,4.6,1.7,true,.76)}
 if(i===1){
 for(let j=0;j<7;j++)for(let s of [-1,1]){
 let H=1.49+(j%3)*.055
 group(s*(1.09+H*.75+.17*Math.sin(j*4+s)),1.5+j*1.13,H,(s===1)!=(j%2===0),.58+.06*j)
 }
 }
 if(i===2)group(-1.87,7.37,1.98,false,1.06)
 ends.push(mesh.map(a=>a.length/6))
 }
 const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf)
 g.bufferData(g.ARRAY_BUFFER,new Float32Array(mesh.flat()),g.STATIC_DRAW)
 for(let j=0;j<3;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3-j,g.FLOAT,false,24,[0,12,20][j])}
 applause=audienceRig();return render
}
const keys=[[0,-56,9,-37,0,0,0],[29,-47,9,-36,.045,-.02,-.006],[63,-16,7,-32,.26,-.13,-.023],[88,-4,4,-27,.108,-.063,.008],[110,-1,1.4,-15,.04,-.05,.012],[136,-.21,-.96,2.2,.036,-.085,0],[163,-.14,-1.31,7.94,.137,-.15,0],[177,.15,-1.28,8.16,.068,-.145,0],[201,.62,-.4,.1,-.079,-.081,.013],[224,5.2,3.2,-18,-.155,-.071,.016],[249,19.5,7,-32,0,-.134,-.018],[272,34,4.2,-28,.155,-.075,-.012],[291,38,2,-19,.04,-.05,.012],[321,39.34,-.73,2.2,-.047,-.118,0],[351,38.87,-1.24,6.19,.023,-.041,0],[366,39.19,-1.18,6.66,-.022,-.055,0],[390,39.51,-.4,0,-.085,-.105,.012],[415,44,3.3,-19,-.14,-.075,.018],[440,58.5,7,-32,0,-.135,-.019],[466,73,4.5,-28,.16,-.08,-.012],[487,77,1.75,-18,.045,-.045,.01],[518,77.55,-.5,1.9,.086,-.1,0],[554,78.15,-1.16,6.47,-.04,-.033,0],[580,77.92,-1.22,7.72,.019,-.031,0]]
function render(n,time=n/24){g.uniform1f(u("seconds"),time);g.viewport(0,0,C.width,C.height);
 let j=0;while(keys[j+1][0]<n)j++
 let a=keys[Math.max(0,j-1)],b=keys[j],c=keys[j+1],d=keys[Math.min(keys.length-1,j+2)],dt=c[0]-b[0],t=(n-b[0])/dt
 let v=b.map((k,i)=>k+(c[i]-k)*t*t*(3-2*t)+dt*t*(1-t)*((1-t)*(c[i]-a[i])/(c[0]-a[0])-t*(d[i]-k)/(d[0]-b[0])))
 let ratio=C.width/C.height,portrait=Math.max(0,Math.min(1,(1.3-ratio)/.83))
 if(portrait>0){
 let ext=Math.max(0,Math.min(1,(-v[3]-3)/24))
 v[3]-=portrait*ext*13
 v[4]+=portrait*.205*Math.max(0,1-n/61)
 v[5]+=portrait*.037
 let bump=(a,w)=>.5+.5*Math.cos(Math.PI*Math.min(1,Math.abs(n-a)/w))
 v[4]+=portrait*(.485*bump(164,34)-.34*bump(549,35)-.215*bump(580,40))
 v[3]-=portrait*(-.78*bump(358,42)+.14*bump(580,42)-.52*bump(168,37))
 v[5]-=portrait*(.12*bump(358,42)+.102*bump(166,34)+.067*bump(580,37))
 }
 let lx=Math.max(1.24,Math.min(2.49,2.20444/ratio));g.uniform2f(u('lens'),lx,lx*ratio)
 g.uniform3f(eye,...v.slice(1,4));g.uniform3f(rot,...v.slice(4));g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 let start=0
 mesh.forEach((arr,i)=>{
 let t=Math.max(0,Math.min(1,(n-[48,225,416][i-21])/28))
 g.uniform1f(lift,i<21?0:-3.22*(1-t*t*(3-2*t)))
 g.uniform1f(u('mat'),i);g.uniform1f(u('room'),i>=8&&i<18?1:0);g.bindTexture(g.TEXTURE_2D,mats[i]);if(i<21||t>0)g.drawArrays(g.TRIANGLES,start,arr.length/6);start+=arr.length/6
 })
 if(n>239&&n<450)applause(time);
 
}
return init()
}