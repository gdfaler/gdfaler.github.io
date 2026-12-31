'use strict';

// Sweep an elliptical silver cord along the exact path in the header.
// Sampling by arc length keeps the fibres evenly spaced through the loop.
function weaveMesh(){
 const paths=512, rings=80, step=2*Math.PI;
 const vertices=[], faces=[], dust=[];
 const pen=document.querySelector('.wordmark path');
 const length=pen.getTotalLength();
 const samples=Array.from({length:paths+1},(_,i)=>{
   const f=i/paths,p=pen.getPointAtLength(length*f);
   return [(p.x-51)*.077,(26-p.y)*.077,.67*Math.cos(5.2*Math.PI*f)+.31*Math.sin(9.5*f)];
 });
 const points=samples.map((_,i)=>{
   const sum=[0,0,0];
   for(let j=-11;j<=11;j++){
     const q=samples[Math.max(0,Math.min(i+j,paths))];
     for(let k=0;k<3;k++)sum[k]+=q[k]*(12-Math.abs(j))/144;
   }
   return sum;
 });
 const unit=v=>{const length=Math.hypot(...v);return v.map(x=>x/length)};
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 let seed=184;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<=paths;i++){
   const t=step*i/paths;
   const p=points[i],before=points[Math.max(0,i-1)];
   const tangent=unit(points[Math.min(paths,i+1)].map((x,j)=>x-before[j]));
   const end=Math.min(1,i/11,(paths-i)/11);
   const taper=Math.sqrt(1-(1-end)**2);
   const r=taper*(.395+.065*Math.cos(t*4.1+.8)+.043*Math.sin(t*7));
   const a=unit(cross(tangent,[0,0,1])),b=cross(tangent,a);
   for(let j=0;j<=rings;j++){
     const h=step*j/rings;
     const twist=.83*Math.sin(3*t+.9);
     const n=a.map((x,k)=>x*Math.cos(h+twist)+b[k]*Math.sin(h+twist));
     const point=n.map((x,k)=>p[k]+x*r*(1+.22*Math.cos(2*h)));
     vertices.push(...point,...n,t,h,0);
     if(i===paths||j===rings)continue;
     const k=i*(rings+1)+j,m=k+rings+1;
     faces.push(k,m,m+1,k,m+1,k+1);
     if(j%2===0){
       const scatter=.018+Math.pow(rand(),8)*.78;
       dust.push(...point.map((x,k)=>x+(n[k]+rand()-.5)*scatter),...n,i/paths,j/rings,rand());
     }
   }
 }
 return {vertices:new Float32Array(vertices),faces:new Uint16Array(faces),dust:new Float32Array(dust)};
}

function makeRenderer(canvas,mesh){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)return null;
 const vertex=`
  precision highp float;
  attribute vec3 position,normal,uv;
  uniform float time,swirl,ratio,dust;
  uniform vec3 turn;
  varying vec3 vN, vP, data;
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  vec3 orbit(vec3 v){
    v.yz=rot(turn.x)*v.yz;v.xz=rot(turn.y)*v.xz;v.xy=rot(turn.z)*v.xy;return v;
  }
  void main(){
    data=uv;
    vec3 p=position;
    if(dust>.5){
      float angle=uv.x*6.28318;
      p+=normal*.052*sin(time*.55+angle);
      p+=swirl*(normal*uv.y*2.7+vec3(cos(angle),sin(angle),0.)*uv.z*1.45);
      p.xy=rot(swirl*(.3+uv.y*.6))*p.xy;
      gl_PointSize=ratio*(.54+1.2*uv.z*uv.z+swirl*.45);
    }else{
      p+=normal*(.013*sin(3.*uv.x+time*.45)*sin(uv.x*.5));
      gl_PointSize=1.;
    }
    vP=orbit(p);vN=orbit(normal);
    gl_Position=vec4(vP.xy*(.232+swirl*.032),-vP.z*.09,1.-vP.z*.034);
    if(dust>.5){
      float x=2.*uv.x-1., strand=uv.y-.5;
      float envelope=1.-x*x;
      float shift=time*.63+.54*strand;
      float wave=.31*sin(7.1*x+shift)+.112*sin(13.9*x-shift*1.3+strand*1.4);
      float pulse=.13*sin(19.*x+time*.37+2.*strand)*exp(-3.*x*x);
      float y=envelope*(wave+pulse+strand*.26)+.065*strand;
      float gather=smoothstep(.04+.18*uv.z,.92+.08*uv.z,swirl);
      gl_Position=mix(gl_Position,vec4(x*.795,y,.0,1.),gather);
      gl_PointSize=mix(gl_PointSize,ratio*(1.32+.4*cos(8.*uv.y)),gather);
    }
  }`;
 const fragment=`
  precision highp float;
  uniform float time,swirl,dust;
  varying vec3 vN,vP,data;
  float band(float t,float c,float w){float d=(t-c)/w;return exp(-d*d);}
  void main(){
    if(dust>.5){
      float speck=smoothstep(.0,.21,.5-length(gl_PointCoord-.5));
      float power=(.10+.78*pow(data.z,5.))*(.66+.34*sin(6.*data.y+time*1.3))+.22*swirl;
      float shine=.56+.31*cos(data.x*8.+time*.67)+.18*sin(data.y*7.);
      power=mix(power,shine+.08*data.z,smoothstep(.38,1.,swirl));
      gl_FragColor=vec4(vec3(power*speck),1.);return;
    }
    vec3 n=normalize(vN), eye=normalize(vec3(0.,0.,21.)-vP);
    vec3 r=reflect(-eye,n);
    float t=data.x, h=data.y;
    float rim=1.-abs(dot(n,eye));
    float shade=clamp(.52+.15*vP.z+.085*vP.y,.12,1.);
    float studio=r.y*.48-r.x*.44+r.z*.57+.09*sin(t*3.+time*.34);
    float gleam=.98*band(studio,.48,.22)+.84*band(studio,-.62,.09)
       +.31*band(studio,-.38,.2)+.47*band(studio,.98,.1);
    float silk=h+.012*sin(3.*t+time*.28);
    float strands=.5+.5*cos(39.*silk);
    float micro=.5+.5*cos(79.*silk+1.5*sin(t*27.));
    float threads=.5+.5*cos(11.*silk+t*4.-time*.31);
    float wire=.10+.72*pow(strands,2.5)+.18*micro;
    float luma=(.065+.98*gleam+.17*threads+.67*pow(rim,3.))*shade;
    float value=luma*(.28+wire)+.077*strands+.012;
    value+=band(studio,.45,.065)*.36*shade;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    value*=.94+.12*noise;
    value*=1.-smoothstep(.01,.68,swirl);
    gl_FragColor=vec4(vec3(max(0.,value)),1.);
  }`;
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;
    gl.attachShader(program,s);gl.deleteShader(s);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);
 const attrib=['position','normal','uv'].map(k=>gl.getAttribLocation(program,k));
 const id=Object.fromEntries(['turn','time','swirl','ratio','dust'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const buffers=[];
 function upload(type,value){
   const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(type,buffer);gl.bufferData(type,value,gl.STATIC_DRAW);return buffer;
 }
 const object=upload(gl.ARRAY_BUFFER,mesh.vertices),particles=upload(gl.ARRAY_BUFFER,mesh.dust);
 upload(gl.ELEMENT_ARRAY_BUFFER,mesh.faces);
 function bind(buffer){
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   attrib.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,12*i)});
 }
 gl.clearColor(0,0,0,1);
 return {
   draw(time,turn,progress,ratio){
     gl.viewport(0,0,canvas.width,canvas.height);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.uniform3fv(id.turn,turn);gl.uniform1f(id.time,time);gl.uniform1f(id.ratio,ratio);gl.uniform1f(id.swirl,progress);
     gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
     if(progress<.68){
       gl.uniform1f(id.dust,0);bind(object);
       gl.drawElements(gl.TRIANGLES,mesh.faces.length,gl.UNSIGNED_SHORT,0);
     }
     if(progress>.34)gl.disable(gl.DEPTH_TEST);
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
     gl.uniform1f(id.dust,1);bind(particles);
     gl.drawArrays(gl.POINTS,0,mesh.dust.length/9);
     gl.depthMask(true);
   },
   release(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program)}
 };
}

// A dotted projection keeps the sculpture interactive with WebGL disabled.
function dottedRenderer(canvas,mesh){
 const ctx=canvas.getContext('2d',{alpha:false});
 return {draw(time,[a,b,c],progress,ratio){
   const w=canvas.width,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
   ctx.fillStyle='#000';ctx.fillRect(0,0,w,w);
   ctx.fillStyle='#fff';
   const dots=mesh.vertices;
   for(let i=0;i<dots.length;i+=9){
     const offset=progress*Math.sin(i*7.17)*2.7;
     const x=dots[i]+offset*dots[i+3],y=dots[i+1]+offset*dots[i+4],z=dots[i+2]+offset*dots[i+5];
     const v=ca*y-sa*z,d=sa*y+ca*z,u=cb*x-sb*d,q=sb*x+cb*d;
     const k=w*.116/(1-q*.034);
     ctx.globalAlpha=Math.min(.95,Math.max(.08,.45+q*.14+.23*Math.sin(dots[i+7]*8+time)));
     const waveX=dots[i+6]/Math.PI-1,strand=dots[i+7]/(2*Math.PI)-.5;
     const waveY=(1-waveX**2)*(.33*Math.sin(7.1*waveX+time*.63+strand*.54)+.12*Math.sin(14*waveX-time*.81+strand*1.4)+strand*.26);
     const f=ease((progress-.15)/.83);
     ctx.fillRect(w/2+k*(cc*u-sc*v)*(1-f)+waveX*w*.397*f,w/2-k*(sc*u+cc*v)*(1-f)-waveY*w*.5*f,ratio*1.25,ratio*1.25);
   }
   ctx.globalAlpha=1;
 },release(){}};
}

function startSculpture(canvas,signal){
 const mesh=weaveMesh();
 let renderer=makeRenderer(canvas,mesh);
 if(!renderer){
   const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;
   renderer=dottedRenderer(canvas,mesh);
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const play=canvas.parentElement.querySelector('.motion');
 let time=0,then=0,frame=0,active=true,paused=motion.matches,ratio=1,progress=0;
 let drag,dx=0,dy=0,targetX=0,targetY=0;
 function draw(stamp){
   frame=0;
   if(!active||document.hidden)return;
   const elapsed=Math.min(.06,(stamp-then)/1000);
   if(!paused&&elapsed<1/40){request();return}
   then=stamp;
   if(!paused&&!drag)time+=elapsed;
   dx+=.13*(targetX-dx);dy+=.13*(targetY-dy);
   const angles=[-.19+.32*Math.sin(time*.35)+dy,.11+.38*Math.sin(time*.27)+dx+progress*.5,.075+.06*Math.cos(time*.31)-progress*.22];
   renderer.draw(time,angles,progress,ratio);
   if(!paused||Math.abs(targetX-dx)+Math.abs(targetY-dy)>.001)request();
 }
 function request(){if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(draw)}
 function size(){
   const width=canvas.clientWidth||600;
   ratio=Math.min(window.devicePixelRatio||1,2,1440/width);
   canvas.width=canvas.height=Math.round(width*ratio);
   request();
 }
 const observer=new ResizeObserver(size);
 observer.observe(canvas);
 const options={signal};
 document.addEventListener('visibilitychange',request,options);
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:targetX,b:targetY};
   canvas.setPointerCapture(e.pointerId);
 },options);
 canvas.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   targetX=drag.a-(e.clientX-drag.x)*.009;
   targetY=drag.b+(e.clientY-drag.y)*.009;request();
 },options);
 canvas.addEventListener('lostpointercapture',()=>drag=null,options);
 function sync(){
    play.innerHTML=icon(paused?'play':'pause',14);
    play.title=paused?'Play animation':'Pause animation';
    play.setAttribute('aria-label',play.title);request();
 }
 play.onclick=()=>{paused=!paused;sync()};
 motion.addEventListener('change',()=>{paused=motion.matches;sync()},options);
 canvas.addEventListener('webglcontextlost',event=>event.preventDefault(),options);
 canvas.addEventListener('webglcontextrestored',()=>{renderer=makeRenderer(canvas,mesh)||renderer;request()},options);
 signal.addEventListener('abort',()=>{active=false;cancelAnimationFrame(frame);observer.disconnect();renderer.release()},{once:true});
 sync();
 return amount=>{progress=Math.min(amount,1);active=amount<=1;request()};
}
