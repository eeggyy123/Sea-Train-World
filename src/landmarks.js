import * as T from 'three/webgpu';
import { box,rod,mat,sign } from './build.js';

export function addIsland(root,x,z,r){
  const earth=mat('#6b7860'),bark=mat('#655947'),leaf=mat('#788b65'),plaster=mat('#d1c4a5'),tile=mat('#596b69'),timber=mat('#68513b');
  const radius=17+r()*24;
  const geometry=new T.SphereGeometry(1,28,12),pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i);pos.setXYZ(i,px*radius*(1+.08*Math.sin(pz*13)),py*3.1-1.5,pz*radius*.68);}geometry.computeVertexNormals();
  const ground=new T.Mesh(geometry,earth);ground.position.set(x,0,z);ground.receiveShadow=true;root.add(ground);
  // Irregular branching canopies, each rendered as one instanced draw.
  const count=240,foliage=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),leaf,count),dummy=new T.Object3D();let n=0;
  for(let tree=0;tree<8;tree++){
    const tx=x+(r()-.5)*radius*1.35,tz=z+(r()-.5)*radius*.8,h=4+r()*5;
    rod(root,bark,[tx,0,tz],[tx+.3,h,tz],.14);
    for(let branch=0;branch<3;branch++){const a=r()*Math.PI*2,bx=tx+Math.cos(a)*2,bz=tz+Math.sin(a)*2;rod(root,bark,[tx,h*.55,tz],[bx,h*.9,bz],.07);}
    for(let j=0;j<30;j++){const a=r()*Math.PI*2,d=Math.sqrt(r())*2.6;dummy.position.set(tx+Math.cos(a)*d,h+r()*2-d*.3,tz+Math.sin(a)*d);dummy.scale.set(.7+r(),.45+r()*.6,.65+r());dummy.rotation.set(r(),r(),r());dummy.updateMatrix();foliage.setMatrixAt(n,dummy.matrix);foliage.setColorAt(n,new T.Color().setHSL(.23+r()*.05,.18+r()*.12,.22+r()*.15));n++;}
  }foliage.castShadow=true;foliage.receiveShadow=true;root.add(foliage);
  // A modest shoreline house with deep eaves, window mullions and a jetty.
  box(root,plaster,x,2.8,z,6,4.8,5);
  for(const s of [-1,1]){const roof=box(root,tile,x+s*1.65,5.6,z,3.8,.18,6.2);roof.rotation.z=-s*.35;for(let k=-3;k<=3;k++){const seam=box(root,timber,x+s*1.65,5.7,z+k*.8,3.8,.025,.035);seam.rotation.z=-s*.35;}}
  for(const dx of [-2,1.5]){box(root,timber,x+dx,3,z+2.52,1.5,1.8,.06);box(root,mat('#b6b8a0'),x+dx,3,z+2.56,1.26,1.55,.03);box(root,timber,x+dx,3,z+2.59,.05,1.6,.03);box(root,timber,x+dx,3,z+2.59,1.3,.05,.03);}
  const shore=radius*.68;
  for(let dz=shore*.7;dz<shore+8;dz+=.45)box(root,timber,x,.45,z+dz,1.6,.12,.4);
  for(const dx of [-.7,.7])for(let dz=shore;dz<shore+8;dz+=3)rod(root,timber,[x+dx,-.6,z+dz],[x+dx,.6,z+dz],.07);
  const grass=new T.InstancedMesh(new T.ConeGeometry(.035,.7,3),leaf,320);
  for(let i=0;i<320;i++){const a=r()*Math.PI*2,rr=radius*(.65+r()*.25);dummy.position.set(x+Math.cos(a)*rr,.1+r()*.4,z+Math.sin(a)*rr*.68);dummy.scale.set(1,.5+r(),1);dummy.rotation.set((r()-.5)*.3,r()*6,(r()-.5)*.3);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}root.add(grass);
}

export function addStationDetails(root){
  const wood=mat('#806647'),dark=mat('#3b4949'),ivory=mat('#d4c9a9'),lamp= new T.MeshStandardMaterial({color:'#ffe8b3',emissive:'#ffc373',emissiveIntensity:1.2});
  for(let z=-97;z<-73;z+=.8)box(root,wood,5,.78,z,5.3,.045,.05);
  for(let z=-96;z<=-76;z+=5){rod(root,dark,[7.5,.8,z],[7.5,3.6,z],.055);box(root,dark,7.5,3.65,z,.36,.08,.36);box(root,lamp,7.5,3.45,z,.23,.32,.23,.025);}
  for(const z of [-91,-81]){box(root,wood,5.8,1.35,z,1.1,.12,3,.035);box(root,wood,6.25,1.7,z,.08,.65,3,.035);for(const dz of [-1,1])box(root,dark,5.8,1,z+dz,.6,.5,.07);}
  const signboard=new T.Mesh(new T.PlaneGeometry(3.8,1.25),sign('沼 の 底','海原電鉄  /  SIXTH STATION','#ded4b7','#394f4b'));signboard.position.set(3.05,3.1,-86);signboard.rotation.y=-Math.PI/2;root.add(signboard);
  // Waiting silhouettes stay on the platform, not in the viewer's seat.
  for(const z of [-79,-92]){box(root,dark,4.1,1.47,z,.4,1.4,.32,.15);const head=new T.Mesh(new T.SphereGeometry(.17,12,8),dark);head.position.set(4.1,2.32,z);root.add(head);}
  box(root,ivory,6.9,2.1,-74,1.1,2.6,.65,.04);box(root,dark,6.31,2.6,-74,.03,.6,.45);
}
