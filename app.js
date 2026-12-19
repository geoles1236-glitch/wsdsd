const $=id=>document.getElementById(id),data=window.memories, pages=Math.ceil(data.length/9)
let page=-1,current=0,lite=matchMedia('(prefers-reduced-motion: reduce)').matches,flight=0,token=0,px=0,py=0
const field=$('field'),viewer=$('viewer'),letter=$('letter')
const names=['Первые огни','Время вдвоём','Маленькие чудеса']
function show(n){
 clearTimeout(token);launch(n);page=n;flight=1
 document.body.classList.toggle('intro',n<0)
 $('welcome').hidden=n>=0;$('map').hidden=n<0||n>pages;$('end').hidden=n<=pages
 field.replaceChildren();field.className='';zoom(false);field.style.removeProperty('--origin')
 if(n<0||n>pages)return
 const chain=n===pages,items=chain?data.filter((d,i)=>i%3===0).slice(0,9):data.slice(9*n,9*n+9)
 $('zone').textContent=chain?'Созвездие нашей истории':names[n]||'Наши мгновения'
 $('count').textContent=chain?'НАША ВСЕЛЕННАЯ':'Галактика 0'+(n+1)+' / 0'+pages
 $('next').textContent=chain?'К планете Насти →':n===pages-1?'К созвездию →':'Дальше →'
 const points=[[12,42],[24,27],[40,36],[50,47],[61,35],[76,27],[88,42],[74,61],[50,77]]
 if(chain){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none')
  svg.innerHTML='<polyline points="'+points.slice(0,items.length).concat([[26,61],[12,42]]).join(' ')+'" fill="none" stroke="#ffdfef" stroke-opacity=".7" stroke-width="1" vector-effect="non-scaling-stroke"/>'
  field.append(svg)
 }
 items.forEach((d,i)=>{
  const b=document.createElement('button'),[x,y,z]=chain?[...points[i],-60]:d.position
  b.className='node '+d.object;b.style.setProperty('--depth',z+'px');b.style.left=x+'%';b.style.top=(innerWidth<761&&!chain?27+(y-23)*.94:y)+'%'
  b.style.setProperty('--size','min('+(chain?10:16+z*.025)+'vw,'+(chain?9:12+z*.03)+'dvh,135px)')
  b.style.backgroundImage='url("'+(d.preview||d.path)+'")';b.setAttribute('aria-label',d.title)
  if(d.type==='video')b.innerHTML='<strong>▶</strong>'
  if(!chain){const label=document.createElement('span');label.textContent=d.title;b.append(label)}
  b.style.setProperty('--phase',(-i*1.7)+'s')
  nodes.push({b,x,y,z,i})
  b.onclick=()=>{
   if(focusNode)return
   focusNode=nodes[i];seek=performance.now();flight=1
   clearTimeout(token);token=setTimeout(()=>openMedia(data.indexOf(d)),lite?0:880)
  }
  field.append(b)
 })
}
function openMedia(i){
 current=(i+data.length)%data.length;const d=data[current],video=d.type==='video',el=document.createElement(video?'video':'img')
 $('media').replaceChildren(el);el.src=d.path
 if(video){el.controls=true;el.playsInline=true;el.poster=d.preview||'';el.onplay=()=>volume(.025);el.onpause=()=>volume(.15);el.play().catch(()=>{})}
 else {el.alt=d.title;volume(.15)}
 $('title').hidden=true;$('caption').textContent=d.caption;$('index').textContent=(video?'Видео':'Фото')+'   ·   '+(current+1)+' / '+data.length
 if(!viewer.open)viewer.showModal()
 if(!lite){
  $('media').animate([{opacity:.2,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'ease-out'})
  $('caption').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'})
 }
}
viewer.onclose=()=>{$('media').replaceChildren();volume(.15);returning=true;seek=performance.now();flight=.45}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.parentNode.close())
$('left').onclick=()=>openMedia(current-1);$('right').onclick=()=>openMedia(current+1)
document.onkeydown=e=>{if(viewer.open&&e.target.tagName!=='VIDEO'){if(e.key==='ArrowRight')openMedia(current+1);if(e.key==='ArrowLeft')openMedia(current-1)}}
$('start').onclick=()=>show(0);$('home').onclick=()=>show(-1);$('prev').onclick=()=>show(page-1);$('next').onclick=()=>show(page+1)
$('back').onclick=()=>show(pages);$('read').onclick=()=>letter.showModal();$('again').onclick=()=>{letter.close();show(-1)}
function zoom(on){field.classList.toggle('zoomed',on);$('zoom').textContent=on?'−':'＋';field.style.setProperty('--origin','50% 50%')}
$('zoom').onclick=()=>zoom(!field.classList.contains('zoomed'))
field.onwheel=e=>zoom(e.deltaY<0)
document.onpointermove=e=>{
 px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5

 if(field.classList.contains('zoomed')&&!field.classList.contains('fly'))field.style.setProperty('--origin',100*(px+.5)+'% '+100*(py+.5)+'%')
}
let timer
function notice(t){clearTimeout(timer);$('status').textContent=t;timer=setTimeout(()=>$('status').textContent='',2100)}
function quality(){document.body.classList.toggle('lite',lite);$('quality').setAttribute('aria-pressed',lite)}
quality();$('quality').onclick=()=>{lite=!lite;quality();notice(lite?'Лёгкий режим':'Полная графика')}
let ctx,gain,music=false,beat=0
function volume(v){if(gain)gain.gain.setTargetAtTime(music?v:0,ctx.currentTime,.25)}
function chord(){
 if(!music||document.hidden)return
 const notes=[[50,57,62,66,69],[47,54,59,62,66],[43,50,57,59,62],[45,52,57,61,64]][beat++%4]
 notes.forEach((note,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.35
  o.frequency.value=440*2**((note-69)/12);o.connect(g).connect(gain)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+1.8);g.gain.exponentialRampToValueAtTime(.0001,t+9)
  o.start(t);o.stop(t+9.1)
 })
}
$('audio').onclick=()=>{
 if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);setInterval(chord,4600)}
 ctx.resume();music=!music;volume(.15);if(music)chord();$('audio').setAttribute('aria-pressed',music);notice(music?'Музыка включена':'Музыка выключена')
}
document.onvisibilitychange=()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()}
let nodes=[],focusNode=null,seek=0,returning=false,depart=-10000,direction=1
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
function launch(n){
 direction=n>=page?1:-1;depart=performance.now()
 if(!lite&&nodes.length&&!viewer.open){
  const trail=field.cloneNode(true)
  trail.removeAttribute('id');trail.inert=true;trail.setAttribute('aria-hidden','true')
  trail.className='departure'
  document.querySelector('main').append(trail)
  const exit=trail.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(2.6) rotate('+(-direction*8)+'deg)'}],{duration:760,easing:'cubic-bezier(.42,0,.8,.56)',fill:'forwards'})
  exit.onfinish=()=>trail.remove()
 }
 focusNode=null;returning=false;nodes=[]
 document.body.dataset.zone=n
 if(!lite){
  const warp=$('dust')
  warp.animate([{opacity:1},{opacity:.1,offset:.45},{opacity:1}],{duration:1550})
  $('galaxy').animate([{filter:'brightness(1)'},{filter:'brightness(1.85)',offset:.38},{filter:'brightness(1)'}],{duration:1800})
  $('heading').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:1100})
 }
}
function fallbackMotion(){
 function loop(t){
  if(!viewer.open&&returning){returning=false;focusNode=null}
  nodes.forEach(({b,i})=>b.style.transform=lite?'none':'translateY('+Math.sin(t*.001+i)*6+'px)')
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
function anchor(n,t,aspect){
 const chain=page===pages,mobile=innerWidth<761
 let {x,y,z,i}=n
 if(mobile&&!chain)y=29+(y-23)*.89
 if(mobile&&chain)y=30+(y-27)*.92
 if(!chain&&page===1)x=100-x
 if(!chain&&page===2)x=50+(x-50)*.94
 const depth=chain?225:230-z*.75
 const phase=t*.43+i*2.39+page
 const dx=lite?0:Math.sin(phase)*(chain?.006:.014)
 const dy=lite?0:Math.cos(phase*1.21)*(chain?.009:.018)
 return new THREE.Vector3((x/100-.5+dx)*depth*1.041*aspect,(.5-y/100+dy)*depth*1.041,-depth)
}
function navigate(cam,t,now,mx,my){
 const progress=lite?1:ease(clamp((now-depart)/1800))
 const fly=Math.sin(progress*Math.PI),ratio=cam.aspect
 let f=focusNode?(lite?1:ease(clamp((now-seek)/850))):0
 if(returning){f=1-f;if(f<=0){focusNode=null;returning=false}}
 const target=focusNode?anchor(focusNode,t,ratio):null
 const sway=lite?0:Math.sin(.39*t)*3.7, rise=lite?0:Math.sin(.51*t)*2.6
 cam.position.set((sway+mx*9)*Math.min(1,ratio),rise-my*7, lite?0:Math.sin(.32*t)*6)
 cam.position.multiplyScalar(1-f)
 cam.position.z+=360*(1-progress)
 cam.position.x+=ratio*fly*38*direction
 cam.position.y+=fly*18
 if(target)cam.position.addScaledVector(target,.82*f)
 cam.rotation.z=(lite?0:Math.sin(t*.21)*.012)*(1-f)+fly*.14*direction
 cam.updateMatrixWorld()
 const points=[]
 for(const n of nodes){
  const obj=anchor(n,t,ratio),scale=-obj.z/Math.max(1,cam.position.z-obj.z)
  const v=obj.project(cam),x=50*(1+v.x),y=50*(1-v.y)
  const b=n.b
  b.style.left=x+'%';b.style.top=y+'%'
  b.style.transform='scale('+scale+')'
  b.style.opacity=clamp(progress*2.4)*(1-(n===focusNode?.38:1)*f)
  b.style.zIndex=n===focusNode?10:1
  points.push([x,y])
 }
 const line=field.querySelector('polyline')
 if(line&&points.length){const l=points[0],r=points[7],tip=points[8];if(tip)points.push([2*tip[0]-r[0],r[1]]);points.push(l);line.setAttribute('points',points.join(' '));line.style.opacity=progress*(1-f)}
 return {progress,fly,f}
}

function space(){
 const T=THREE,renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.1,1250)
 $('world').append(renderer.domElement)
 const uniforms={clock:{value:0},distanceZ:{value:0},speed:{value:0},pixel:{value:1}}
 const starGeo=new T.BufferGeometry(),coords=[],colors=[],seeds=[]
 for(let i=0;i<11500;i++){
  coords.push((Math.random()-.5)*1650,(Math.random()-.5)*960,-Math.random()*1100)
  const c=new T.Color(['#ffe7db','#e3daff','#ffb9cc','#afceff','#fffcff'][i%5])
  colors.push(c.r,c.g,c.b);seeds.push(Math.random())
 }
 function attr(g,k,a,size=3){g.setAttribute(k,new T.Float32BufferAttribute(a,size))}
 attr(starGeo,'position',coords);attr(starGeo,'color',colors);attr(starGeo,'seed',seeds,1)
 const starMat=new T.ShaderMaterial({uniforms,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:`attribute float seed;uniform float clock,distanceZ,speed,pixel;varying vec3 glow;varying vec2 ray;varying float stretch;
 void main(){
 vec3 a=position;
 a.z=mod(a.z+distanceZ-cameraPosition.z,1100.)-1100.+cameraPosition.z;
 vec4 p=modelViewMatrix*vec4(a,1.);
 float dist=max(1.,-p.z);
 gl_Position=projectionMatrix*p;
 ray=normalize(p.xy+vec2(.001));
 float size=clamp((.4+seed*seed*1.9)*380./dist,1.,6.);
 stretch=1.+speed*min(13.,600./dist);
 gl_PointSize=pixel*size*stretch;
 glow=color*(.64+.31*sin(clock*(1.+seed*2.)+seed*649.))*(.4+seed*.7)*smoothstep(8.,65.,dist)*(1.-smoothstep(850.,1100.,dist));
 }`,
 fragmentShader:`varying vec3 glow;varying vec2 ray;varying float stretch;
 void main(){vec2 q=gl_PointCoord-.5;q.y=-q.y;float r=length(vec2(dot(q,ray),dot(q,vec2(-ray.y,ray.x))*stretch));gl_FragColor=vec4(glow,1.-smoothstep(.03,.5,r));}`})
 const stars=new T.Points(starGeo,starMat);stars.frustumCulled=false;scene.add(stars)
 const diskGeo=new T.BufferGeometry(),dust=[],hues=[]
 for(let i=0;i<12500;i++){
  const r=160*Math.pow(Math.random(),1.28),theta=i%2*Math.PI-4*Math.log(.09+r/320)+(Math.random()+Math.random()-1)*.86
  dust.push(Math.cos(theta)*r,(Math.random()+Math.random()-1)*(2+r*.055),Math.sin(theta)*r)
  const k=(.18+Math.random()*.82)*(1-r/180)
  hues.push(k,k*(.71-r*.0017),k*(.6+r*.007))
 }
 attr(diskGeo,'position',dust);attr(diskGeo,'color',hues)
 const disk=new T.Points(diskGeo,new T.PointsMaterial({vertexColors:true,size:1.08,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 const tilt=new T.Group();tilt.add(disk);scene.add(tilt);tilt.rotation.order='ZXY';tilt.rotation.x=.32;tilt.rotation.z=.255

 const geo=new T.SphereGeometry(1,80,64)
 function planet(color){
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(color)}},vertexShader:`varying vec3 n,p;void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  varying vec3 n,p;uniform vec3 tint;
  float hash(vec3 a){return fract(sin(dot(a,vec3(41.3,289.1,97.1)))*43758.54);}
  float noise(vec3 a){vec3 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);vec2 o=vec2(0.,1.);
  return mix(mix(mix(hash(i),hash(i+o.yxx),f.x),mix(hash(i+o.xyx),hash(i+o.yyx),f.x),f.y),mix(mix(hash(i+o.xxy),hash(i+o.yxy),f.x),mix(hash(i+o.xyy),hash(i+1.),f.x),f.y),f.z);}
  void main(){vec3 v=normalize(n);float k=noise(p*4.)+.45*noise(p*13.)+.23*noise(p*35.)+.1*noise(p*90.);
  float d=max(0.,dot(v,normalize(vec3(-.73,.69,-.32))));
  float rim=pow(1.-max(v.z,0.),3.);float band=.55+.18*sin(25.*p.y+8.*k)+.42*k;
  gl_FragColor=vec4(vec3(.033,.023,.078)+tint*(d*band*.74+rim*(d+.13)*1.15)+vec3(1.,.7,.48)*pow(d,4.)*.46,1.);}`}))
  scene.add(mesh);return mesh
 }
 const big=planet('#ffc1eb'),moon=planet('#c9b5ff')
 function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight)}
 resize();addEventListener('resize',resize)
 const rings=new T.Group();scene.add(rings)
 for(let j=0;j<48;j++){
  const r=1.24+j*.012
  if(j>28&&j<33)continue
  const ring=new T.Mesh(new T.RingGeometry(r,r+.009,160),new T.MeshBasicMaterial({color:j%4?'#f6c1dc':'#ffeace',side:T.DoubleSide,transparent:true,opacity:.09+.32*Math.random(),depthWrite:false}))
  rings.add(ring)
 }
 const satellite=planet('#f5a292')
 let last=0,t=0,dist=0,mx=0,my=0
 function draw(now){
  requestAnimationFrame(draw)
  if(now-last<(lite?95:innerWidth<760?31:21)||document.hidden||viewer.open)return
  const dt=Math.min(100,now-last)/1000;last=now
  if(!lite)t+=dt
  mx+=((lite?0:px)-mx)*.07;my+=((lite?0:py)-my)*.07
  const {progress,fly,f}=navigate(cam,t,now,mx,my)
  const final=page>pages,intro=page<0,h=208.2,w=h*cam.aspect
  const speed=lite?0:Math.max(fly,Math.sin(f*Math.PI)*.85)
  dist+=dt*(lite?0:17+speed*450)
  uniforms.clock.value=t;uniforms.distanceZ.value=dist;uniforms.speed.value=speed;uniforms.pixel.value=renderer.getPixelRatio()
  starGeo.setDrawRange(0,lite?1000:innerWidth<760?6500:11500)
  disk.visible=!lite
  tilt.position.set(intro?0:Math.sin(t*.12+page)*75,intro?90:20,-420)
  tilt.rotation.z=.255+Math.sin(t*.18)*.045+(intro?0:page*.62)
  disk.rotation.y=t*.032
  disk.material.opacity=intro?.76:.32
  tilt.scale.setScalar(intro?Math.min(1.95,cam.aspect*1.34):2.6)
  big.visible=intro||final;moon.visible=true
  big.position.set(final?Math.sin(t*.34)*2:w*.465,final?h*.153+Math.cos(t*.41)*2:-h*.49+Math.sin(t*.42)*3,-200)
  big.scale.setScalar(final?Math.min(w*.29,h*.173):Math.min(w*.18,h*.18))
  big.rotation.z=-.38;big.rotation.y=t*.096
  rings.visible=big.visible;rings.position.copy(big.position);rings.scale.copy(big.scale)
  rings.rotation.order='ZXY';rings.rotation.z=.3+Math.sin(t*.31)*.09;rings.rotation.x=1.34+.055*Math.sin(t*.36)
  if(intro){
   moon.position.set(-w*.38+Math.sin(t*.32)*4,h*.18+Math.cos(t*.44)*4,-200)
   moon.scale.setScalar(Math.min(w*.04,h*.047))
  }else if(final){
   const r=big.scale.x*1.41,a=t*.35
   moon.position.copy(big.position).add(new T.Vector3(r*Math.cos(a),r*.37*Math.sin(a)+r*.21*Math.cos(a),r*Math.sin(a)))
   moon.scale.setScalar(big.scale.x*.097)
  }else{
   const side=page%2?-1:1
   moon.position.set(side*w*.88+Math.cos(t*.24)*10,49*Math.sin(t*.19+page),-380)
   moon.scale.setScalar(Math.min(55,w*.24))
  }
  moon.rotation.z=-1.45;moon.rotation.y=t*.143
  satellite.visible=!lite&&!intro&&!final
  satellite.position.set(-Math.cos(page*Math.PI)*w*.47+Math.sin(t*.25)*6,-h*.34+Math.cos(t*.27)*10,-206)
  satellite.scale.setScalar(Math.min(w*.05,8));satellite.rotation.y=t*.22
  $('galaxy').style.marginLeft=(Math.sin(t*.24)*1.5-mx*2)+'vw'
  $('galaxy').style.marginTop=(Math.cos(t*.28)*.9+my*1.6)+'vh'
  renderer.render(scene,cam)
 }
 requestAnimationFrame(draw)
}
try{space()}catch(e){$('world').className='fallback';console.warn(e);fallbackMotion()}

