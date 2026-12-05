import * as T from 'three/webgpu';
import { random } from './journey.js';
import { box,rod,mat,sign } from './build.js';

export function finishMaterial(material,kind){
  const size=1024,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),r=random(307);
  const base=kind==='leather'?[111,42,30]:kind==='wood'?[101,67,38]:[162,151,124];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const grain=kind==='wood'?Math.sin(y*.19+Math.sin(x*.007)*4+Math.sin(x*.027)*.5)*7+Math.sin(y*1.6)*2:(r()-.5)*17;
    const mottled=Math.sin(x*.013+Math.sin(y*.009))*Math.cos(y*.02)*4;
    const i=(y*size+x)*4;for(let c=0;c<3;c++)image.data[i+c]=base[c]+grain+mottled;image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  if(kind==='leather'){
    for(let y=128;y<size;y+=256)for(let x=128;x<size;x+=256){const g=ctx.createRadialGradient(x,y,1,x,y,45);g.addColorStop(0,'#1f110ecc');g.addColorStop(.15,'#2d160e88');g.addColorStop(1,'#2d160e00');ctx.fillStyle=g;ctx.fillRect(x-45,y-45,90,90);}
    ctx.strokeStyle='#d9b07c66';ctx.lineWidth=2;ctx.setLineDash([5,6]);for(const x of [18,1006]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke();}
  }else if(kind==='wood'){
    for(let y=0;y<size;y+=128){ctx.fillStyle='#24160f';ctx.fillRect(0,y,size,3);ctx.fillStyle='#d1a26d55';ctx.fillRect(0,y+3,size,2);}
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  material.map?.dispose();material.map=map;material.color.set('#ffffff');
  const bump=map.clone();bump.colorSpace=T.NoColorSpace;material.bumpMap=bump;material.bumpScale=kind==='leather'?.009:.004;
  material.roughness=kind==='leather'?.66:.43;return material;
}

export function addCarriageDetails(root,materials){
  const {brass,wood,cream,dark}=materials,edge=mat('#654b35',.4,.15),steel=mat('#5f665e',.38,.7);
  // Luggage racks: every rail, joint and support has physical thickness.
  for(const s of [-1,1]){
    for(const x of [1.12,1.52])rod(root,brass,[s*x,3.21,-7.3],[s*x,3.21,7.3],.019);
    for(let z=-7.2;z<7.3;z+=.22)rod(root,brass,[s*1.12,3.21,z],[s*1.52,3.21,z],.009);
    for(let z=-6;z<=6;z+=3){
      rod(root,brass,[s*1.12,3.21,z],[s*1.65,3.46,z],.022);
      box(root,wood,s*1.625,1.15,z,.035,.68,2.52,.012);
      for(const zz of [z-1.23,z+1.23])box(root,edge,s*1.59,1.19,zz,.04,.62,.025);
      for(let y=1.79;y<2.96;y+=.38){const rivet=new T.Mesh(new T.SphereGeometry(.014,6,4),brass);rivet.position.set(s*1.57,y,z-1.42);root.add(rivet);}
      const card=new T.Mesh(new T.PlaneGeometry(1.05,.23),sign(z===0?'海原電鉄':'海の向こうへ',z===0?'六番線  /  沼の底':'ゆっくり、お帰りください','#d8caa7','#4c5d54'));card.position.set(s*1.6,3.49,z);card.rotation.y=-s*Math.PI/2;root.add(card);
      // Seat piping follows the rounded cushions, breaking their blocky silhouette.
      for(const y of [1.12,1.24])rod(root,edge,[s*.85,y,z-1.23],[s*.85,y,z+1.23],.012);
    }
  }
  for(let x=-.76;x<=.76;x+=.19)box(root,edge,x,.879,0,.008,.003,15.7);
  for(const z of [-4.3,4.3]){
    rod(root,steel,[0,3.72,z],[0,3.4,z],.035);
    const fan=new T.Mesh(new T.TorusGeometry(.24,.012,6,36),steel);fan.rotation.x=Math.PI/2;fan.position.set(0,3.38,z);root.add(fan);
    for(let a=0;a<Math.PI*2;a+=Math.PI/8)rod(root,steel,[0,3.37,z],[Math.cos(a)*.24,3.37,z+Math.sin(a)*.24],.006);
    for(let a=0;a<Math.PI*2;a+=Math.PI*2/3){const blade=box(root,cream,Math.cos(a)*.1,3.4,z+Math.sin(a)*.1,.2,.012,.075,.025);blade.rotation.y=-a;}
  }
  // A folded coat and a ticket quietly suggest a traveller without cluttering the view.
  const ticket=new T.Mesh(new T.PlaneGeometry(.16,.095),sign('六','片道乗車券','#dfc99b','#674d38'));ticket.rotation.x=-Math.PI/2;ticket.rotation.z=.2;ticket.position.set(1.16,1.277,2.25);root.add(ticket);
  for(const z of [-8.23,8.23]){box(root,dark,0,.46,z,.65,.14,.4,.04);for(const x of [-1.22,1.22])box(root,steel,x,.64,z,.24,.14,.1,.03);}
}
