import * as T from 'three/webgpu';
import { box,rod,mat,texture,sign,batch } from './build.js';
import { finishMaterial,addCarriageDetails } from './craft.js';
export function createTrain() {
  const root=new T.Group();root.name='海原电铁 · 六番线';
  const cream=mat('#d6c9a6',.54),paint=mat('#a35648',.6),dark=mat('#343c37'),brass=mat('#958267',.32,.65),wood=mat('#c4ac87');wood.map=texture('wood');
  const seat=mat('#c99380',.86);seat.map=texture('seat');const floor=mat('#8c8676');floor.map=texture('floor');floor.map.repeat.set(3,14);
  const lampMat=new T.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffc77f',emissiveIntensity:.3,roughness:.5});
  const rubber=mat('#232a2a'),ivory=mat('#e6dfc7'),glass=new T.MeshPhysicalMaterial({color:'#b8d5d4',transparent:true,opacity:.07,roughness:.12,metalness:.1,depthWrite:false,side:T.DoubleSide});
  box(root,floor,0,.78,0,3.35,.17,16.3);box(root,dark,0,.47,0,2.7,.45,16.1);
  for(const s of [-1,1]){
    box(root,paint,s*1.72,1.2,0,.12,.8,16.1);box(root,wood,s*1.64,1.25,0,.08,.72,16);
    box(root,cream,s*1.72,3.48,0,.13,.43,16.1);
    box(root,brass,s*1.79,1.63,0,.025,.035,16.1);box(root,brass,s*1.79,3.28,0,.025,.035,16.1);
    for(let i=-2;i<=2;i++){
      const z=i*3;
      // Real open windows with frames, rather than a transparent wall over a photograph.
      for(const zz of [z-1.42,z+1.42]){box(root,cream,s*1.69,2.45,zz,.17,1.83,.17,.025);box(root,brass,s*1.59,2.45,zz,.04,1.7,.035);}
      box(root,wood,s*1.58,1.63,z,.3,.11,2.72,.025);box(root,cream,s*1.69,3.27,z,.15,.13,2.72,.025);
      box(root,cream,s*1.7,2.96,z,.08,.055,2.7);box(root,glass,s*1.71,3.09,z,.012,.2,2.66).userData.keep=true;
      box(root,seat,s*1.25,1.16,z,.82,.22,2.6,.09);box(root,seat,s*1.57,1.49,z,.14,.56,2.6,.07);
      for(const zz of [z-1.31,z+1.31]){rod(root,brass,[s*.88,1.18,zz],[s*.88,1.53,zz]);rod(root,brass,[s*.88,1.53,zz],[s*1.55,1.53,zz]);}
      for(let j=-1;j<=1;j++){box(root,paint,s*1.17,.98,z+j*.8,.045,.3,.04);}
      // Overhead grab straps, with ivory handles and small metal buckles.
      for(const zz of [z-.75,z+.75]){
        rod(root,brass,[s*.87,3.48,zz],[s*.87,3.13,zz],.018);
        const ring=new T.Mesh(new T.TorusGeometry(.11,.022,6,18),ivory);ring.position.set(s*.87,3.03,zz);root.add(ring);
      }
    }
    rod(root,brass,[s*.87,3.5,-7.7],[s*.87,3.5,7.7],.026);
    for(const z of [-7.7,7.7])box(root,cream,s*1.69,2.45,z,.17,1.8,.57);
  }
  // Barrel ceiling, made as shallow curved strips; slats and fittings provide scale overhead.
  for(let i=0;i<36;i++){const a=-Math.PI*.5+i*Math.PI/36,b=a+Math.PI/36,dx=1.73*(Math.sin(b)-Math.sin(a)),dy=.38*(Math.cos(b)-Math.cos(a));const x=1.73*(Math.sin(a)+Math.sin(b))/2;const y=3.48+.38*(Math.cos(a)+Math.cos(b))/2;const o=box(root,cream,x,y,0,Math.hypot(dx,dy)+.008,.045,16.3);o.rotation.z=Math.atan2(dy,dx);}
  for(const z of [-7.9,7.9]){
    box(root,wood,0,2.05,z,3.3,2.45,.12);
    box(root,cream,0,2.05,z-Math.sign(z)*.08,.96,2.35,.055,.04);
    box(root,dark,0,2.45,z-Math.sign(z)*.12,.68,1.02,.04,.055);
    box(root,glass,0,2.45,z-Math.sign(z)*.15,.62,.97,.015).userData.keep=true;
    rod(root,brass,[.33,1.8,z-Math.sign(z)*.16],[.33,2.04,z-Math.sign(z)*.16],.018);
    const plaque=new T.Mesh(new T.PlaneGeometry(1.05,.37),sign('六 番 線','海原電鉄  ·  沼の底'));plaque.position.set(0,3.47,z-Math.sign(z)*.14);if(z<0)plaque.rotation.y=0;else plaque.rotation.y=Math.PI;root.add(plaque);
  }
  const lamps=[];
  for(const z of [-6,-2,2,6]){box(root,brass,0,3.73,z,.68,.06,.36,.04);const o=box(root,lampMat,0,3.68,z,.58,.055,.28,.04);o.castShadow=false;lamps.push(o);}
  const light=new T.PointLight('#ffd299',8,12,2);light.position.set(0,3.25,0);root.add(light);
  // Two bogies with wheel flanges; visible in the external camera.
  for(const z of [-5.7,5.7])for(const dz of [-.65,.65]){
    rod(root,dark,[-1.28,.35,z+dz],[1.28,.35,z+dz],.09);
    for(const s of [-1,1]){const wheel=new T.Mesh(new T.CylinderGeometry(.31,.31,.16,18),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(s*1.22,.35,z+dz);root.add(wheel);}
  }
  // Head/tail panel faces outward; recognizable tram face for the distant shot.
  for(const z of [-8.08,8.08]){
    box(root,paint,0,1.21,z,3.35,.85,.14,.1);box(root,cream,0,3.32,z,3.35,.26,.14,.04);
    for(const x of [-1.25,0,1.25])box(root,cream,x,2.45,z,.13,1.65,.12);
    for(const x of [-.65,.65]){const o=new T.Mesh(new T.CircleGeometry(.13,20),lampMat);o.position.set(x,1.38,z+Math.sign(z)*.09);if(z<0)o.rotation.y=Math.PI;root.add(o);}
  }
  // One quiet silhouette, off the principal window view.
  const shadow=mat('#383f3d',1);box(root,shadow,-1.22,1.62,-5.7,.46,.74,.34,.15);
  const head=new T.Mesh(new T.SphereGeometry(.19,12,10),shadow);head.position.set(-1.22,2.17,-5.7);root.add(head);
  const bag=box(root,mat('#74634a'),1.14,1.38,4.2,.36,.22,.4,.045);rod(root,brass,[1.02,1.5,4.2],[1.28,1.5,4.2],.013);
  bag.name='旅人的小包';
  finishMaterial(seat,'leather');finishMaterial(wood,'wood');finishMaterial(floor,'wood');floor.map.repeat.set(.5,4);
  addCarriageDetails(root,{brass,wood,cream,dark});
  root.traverse(o=>{if(o.isMesh&&o.material===glass)o.castShadow=false;});batch(root);
  // A second carriage makes this a train; shared meshes keep the memory bounded.
  const trailing=root.clone(true);trailing.position.z=17.1;root.add(trailing);
  const lights=[];root.traverse(o=>{if(o.isPointLight)lights.push(o);});
  return {root,update(day,t,reduced){lampMat.emissiveIntensity=.2+day*2.5;for(const l of lights)l.intensity=2+day*13;root.rotation.z=reduced?0:Math.sin(t*1.8)*.0015;root.position.y=reduced?0:Math.sin(t*4.8)*.003;}};
}
