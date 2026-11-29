import * as T from 'three';
const palette={forest:0x063d2c,mint:0x10b981,gold:0xffb547,cream:0xf7f5eb,ink:0x101814,wood:0x996439};
const mats=new Map(),geos=new Map();
function shape(parent,kind,color,x,y,z,w,h,d){
 const key=kind+color;
 if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:color===palette.gold?.3:.52,metalness:color===palette.gold?.65:.09}));
 if(!geos.has(kind))geos.set(kind,kind==='box'?new T.BoxGeometry():kind==='ring'?new T.TorusGeometry(1,.035,8,64):kind==='ball'?new T.SphereGeometry(.5,24,18):new T.CylinderGeometry(.5,.5,1,32));
 const m=new T.Mesh(geos.get(kind),mats.get(key));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const {gold,cream,forest,mint,ink,wood}=palette;
function label(parent,text,x,y,z,width,color='#fff3cd'){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.font='bold 76px Georgia';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,256,90);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function mic(parent){
 const g=group(parent);shape(g,'cyl',gold,0,-1.4,0,1.42,.14,1);shape(g,'cyl',forest,0,-.94,0,.19,.9,.19);
 for(const side of [-1,1]){shape(g,'box',gold,side*.69,-.16,0,.10,.91,.14);shape(g,'ball',gold,side*.64,.28,0,.23,.23,.23)}
 shape(g,'box',gold,0,-.59,0,1.42,.13,.15);
 shape(g,'ball',forest,0,.59,0,1.23,2.04,1.06);
 for(let j=-5;j<=5;j++){const f=Math.sqrt(1-(j*.148)**2);const rib=shape(g,'ring',gold,0,.66+j*.132,0,.61*f,.53*f,.65);rib.rotation.x=Math.PI/2}
 shape(g,'box',forest,0,.65,.52,.15,1.31,.1);label(g,'B',0,-.1,.42,.42);return g;
}
function product(p,id,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s);const colors=[0xc49a64,0xffb547,0xa83f26,0xdfca9f,0xe2e9da];const names=['WHEAT','HALDI','BISCUITS','RICE','MILK'];
 shape(g,id===1?'cyl':id===0||id===3?'ball':'box',colors[id],0,0,0,.78,1,.5);
 shape(g,'box',id===4?forest:gold,0,.48,0,.66,.1,.42);
 shape(g,'box',forest,0,-.02,.249,.70,.30,.04);label(g,names[id],0,-.01,.28,.65);return g;
}
function receipt(p,x,y,z){const g=group(p,x,y,z);shape(g,'box',cream,0,0,0,.85,1.16,.04);label(g,'BoloBill',0,.36,.03,.7,'#063d2c');for(let j=0;j<4;j++)shape(g,'box',forest,-.04,.14-j*.14,.03,.54-j*.045,.023,.02);return g}
function box(p,x,y,z){const g=group(p,x,y,z);shape(g,'box',wood,0,0,0,1.55,.84,1.12);for(const side of [-1,1])shape(g,'box',0xd2a674,side*.91,.54,0,.6,.07,1.12).rotation.z=side*.43;label(g,'BoloBill',0,0,.57,1);return g}
function device(p,laptop,x,y,z){
 const g=group(p,x,y,z),w=laptop?2.1:.98,h=laptop?1.34:1.86;shape(g,'box',ink,0,0,0,w,h,.14);shape(g,'box',cream,0,0,.085,w*.9,h*.89,.03);label(g,laptop?'SALES':'BoloBill',0,h*.29,.11,w*.75,'#063d2c');for(let j=0;j<5;j++)shape(g,'box',j%2?mint:forest,0,.12-j*.13,.12,w*.65,.045,.02);
 if(laptop)shape(g,'box',forest,0,-h/2,.42,w,.09,.96);return g
}
export function makeWorld(counter=false){
 const root=new T.Group(),frames=[],wave=[],actors=[];const spacing=9;
 const stage=()=>{const g=group(root,frames.length*spacing);frames.push(g);return g};
 const hero=stage(),micro=mic(hero);micro.rotation.z=-.13;
 for(let j=0;j<3;j++){const ring=shape(hero,'ring',j%2?mint:gold,0,.16,-.65,1.55+j*.37,1.55+j*.37,1);ring.rotation.set(1.17,.2,j*.3);wave.push(ring)}
 if(!counter){
 for(let j=0;j<5;j++){const a=j*1.25;const p=product(hero,j,Math.cos(a)*2.2,Math.sin(a)*1.4,-.6,.57);p.rotation.z=.25*Math.sin(a)}
 const store=stage();for(let row=0;row<3;row++){shape(store,'box',wood,0,row*.72-.33,-1,4.7,.10,.74);for(let k=0;k<6;k++)product(store,(row+k)%5,k*.68-1.72,row*.72,-1,.55)}
 shape(store,'box',forest,0,-1,.45,4.1,1.05,1);shape(store,'box',wood,0,-.42,.45,4.3,.14,1.15);const register=receipt(store,.3,-.29,.6);register.rotation.x=-1.27;shape(store,'box',ink,-1,-.27,.62,.43,.12,.57);
 for(let i=0;i<4;i++){const person=group(store,1.6-i*.7,-.72,1.25+i*.2);shape(person,'ball',0xcf9f74,0,.33,0,.27,.34,.27);shape(person,'cyl',i%2?forest:wood,0,-.05,0,.39,.55,.39);actors.push([1,person,'queue',i])}
 const intro=stage();mic(intro);label(intro,'BoloBill',0,1.7,-.8,3.1);for(let i=0;i<4;i++)product(intro,i,Math.cos(i*1.57)*2,Math.sin(i*1.57),-.8,.59);
 const voice=stage();const bill=receipt(voice,1.14,.1,0);bill.scale.setScalar(2);for(let i=0;i<3;i++)actors.push([3,product(voice,i,-1.7+i*.7,.54-i*.43,.45,.77),'slide',i]);
 const packing=stage();box(packing,1,-.8,0);shape(packing,'box',forest,-1.55,-1,0,1.25,1.1,1);actors.push([4,receipt(packing,-1,.5,0),'transfer',0]);for(let i=0;i<3;i++)actors.push([4,product(packing,i,.55+i*.43,1,0,.48),'pack',i]);
 const records=stage();device(records,false,-1,.2,.45);device(records,true,1,.03,-.2);actors.push([5,receipt(records,0,1,0),'transfer',0]);
 const festival=stage();box(festival,0,-.8,0);for(let i=0;i<9;i++){const x=(i-4)*.49;shape(festival,'ball',gold,x,1.55+x*x*.08,-.5,.13,.2,.13);const lamp=shape(festival,'ball',wood,x,-1.25,.7,.34,.13,.32);shape(festival,'ball',gold,lamp.position.x,-1.08,.7,.09,.22,.1)}for(let i=0;i<3;i++)actors.push([6,receipt(festival,i-1,.3,0),'flow',i]);
 const final=stage();mic(final);device(final,false,-1.65,.35,-.4);device(final,true,1.62,.42,-.9);box(final,1.5,-1,.3);product(final,1,-1.4,-.94,.5,.7);receipt(final,-.9,1.45,-.55);
 }
 for(const g of frames){const disk=shape(g,'cyl',forest,0,-1.58,0,5.5,.12,3.45);disk.material.roughness=.38}
 const stars=new T.InstancedMesh(new T.SphereGeometry(.023,5,4),new T.MeshBasicMaterial({color:gold}),frames.length*24);const dummy=new T.Object3D();for(let i=0;i<stars.count;i++){dummy.position.set(Math.floor(i/24)*spacing+Math.sin(i*37)*2.8,Math.cos(i*23)*1.9,Math.sin(i*7)*1.5);dummy.updateMatrix();stars.setMatrixAt(i,dummy.matrix)}root.add(stars);
 return {root,update(camera,progress,time,amp=0,state='Idle',mobile=false){
 const p=counter?0:Math.min(7,Math.max(0,progress)),travel=p*spacing;
 for(let i=0;i<frames.length;i++)frames[i].visible=Math.abs(p-i)<1.15;
 const targetX=travel+(mobile||counter?0:-1.65);camera.position.set(targetX+Math.sin(p*Math.PI)*.75,1.05+.35*Math.sin(p),mobile?7.55:6.15);camera.lookAt(targetX,.04,0);
 micro.position.y=.07*Math.sin(time*1.4);micro.rotation.y=.22*Math.sin(time*.61);
 wave.forEach((r,i)=>{r.rotation.z=i*.3+time*(state==='Processing'?.9:.12);r.scale.z=1+amp;r.material.emissive.setHex(state==='Error'?0x702319:0x063d2c);r.material.emissiveIntensity=.2+amp*2;r.position.y=.12+i*.08+amp*(1+i*.2)});
 for(const [index,o,style,i] of actors){const t=Math.min(1,Math.max(0,p-index+.55));if(style==='queue')o.visible=t*5>i;if(style==='transfer'){o.position.x=-1.3+2.6*t;o.position.y=.8+Math.sin(t*Math.PI)*.4}if(style==='pack')o.position.y=1.5-t*(1.5+i*.15);if(style==='slide')o.position.x=-2+i*.6+t*1.25;if(style==='flow')o.position.y=.05+i*.23+Math.sin(t*5+i)*.4}
 stars.rotation.x=.012*Math.sin(time*.5);
 },dispose(){root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});geos.clear();mats.clear()}}
}
export function lights(scene){scene.add(new T.HemisphereLight(0xfff4d4,0x386754,2.7));const key=new T.DirectionalLight(0xffe6bd,3.5);key.position.set(3,5,6);scene.add(key);const fill=new T.DirectionalLight(0x9cf9d1,2);fill.position.set(-3,2,-2);scene.add(fill)}
