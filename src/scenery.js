import * as T from 'three/webgpu';
import { box,rod,mat,sign,batch,disposeGraph } from './build.js';
import { visibleSegments,segmentSeed,random,SEGMENT_LENGTH } from './journey.js';
import { addIsland,addStationDetails } from './landmarks.js';

function segment(id){
  const root=new T.Group(),r=random(segmentSeed(id)),metal=mat('#596561',.7,.4),wood=mat('#645c50'),land=mat('#707f65'),wall=mat('#d0c3a2'),roof=mat('#647b79');
  // Track rests just beneath the water, rails just above it.
  for(const x of [-1.23,1.23])box(root,metal,x,.025,-80,.07,.12,160);
  const sleepers=new T.InstancedMesh(new T.BoxGeometry(3.05,.08,.2),wood,106),matrix=new T.Matrix4();
  for(let i=0;i<106;i++){matrix.makeTranslation(0,-.09,-i*1.5);sleepers.setMatrixAt(i,matrix);}root.add(sleepers);
  for(let i=0;i<4;i++){
    const z=-i*40;rod(root,wood,[-4.5,-.4,z],[-4.5,7.5,z],.095);rod(root,wood,[-5.8,6.8,z],[-3.2,6.8,z],.055);
    for(const x of [-5.4,-4.5,-3.6]){
      box(root,wall,x,6.95,z,.1,.22,.1);
      const points=[];for(let n=0;n<=12;n++){const f=n/12;points.push(new T.Vector3(x,6.9-Math.sin(f*Math.PI)*.55,z-f*40));}
      const wire=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:'#5f6c6a'}));root.add(wire);
    }
  }
  // A close passing island alternates with long stretches of open water.
  if(id%3===0)addIsland(root,65+r()*25,-70,r);
  if(id%3===1)addIsland(root,-120-r()*70,-100,r);
  if(id%7===3){
    const platform=mat('#9e9a87');box(root,platform,5,.4,-85,5.5,.7,28);
    for(const z of [-96,-86,-76]){rod(root,wood,[6,.8,z],[6,4.8,z],.09);rod(root,wood,[3.2,4.8,z],[8.2,4.8,z],.06);}
    box(root,roof,5.7,4.9,-86,6,.15,25);box(root,wood,6,1.2,-85,.7,.12,6);
    const placard=new T.Mesh(new T.PlaneGeometry(2.9,1),sign('沼の底','THE SIXTH STATION'));placard.position.set(3.1,3.1,-85);placard.rotation.y=-Math.PI/2;root.add(placard);
    addStationDetails(root);
  }
  batch(root);return root;
}
export function createScenery(scene){
  const slots=new Map();
  return {update(distance){const ids=visibleSegments(distance),wanted=new Set(ids);for(const [id,root]of slots)if(!wanted.has(id)){disposeGraph(root);slots.delete(id);}for(const id of ids){if(!slots.has(id)){const root=segment(id);slots.set(id,root);scene.add(root);}slots.get(id).position.z=distance-id*SEGMENT_LENGTH;}return slots.size;},dispose(){for(const root of slots.values())disposeGraph(root);slots.clear();}};
}
