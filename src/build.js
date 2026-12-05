import * as T from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './journey.js';
export const mat = (color,roughness=.65,metalness=0) => new T.MeshStandardMaterial({color,roughness,metalness});
export function box(g,m,x,y,z,w,h,d,r=0) { const o=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o; }
export function rod(g,m,a,b,r=.025) { const v=new T.Vector3(...a),w=new T.Vector3(...b);const o=new T.Mesh(new T.CylinderGeometry(r,r,v.distanceTo(w),8),m);o.position.copy(v).add(w).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());o.castShadow=true;g.add(o);return o; }
export function texture(kind) {
  const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');const rng=random(273);
  ctx.fillStyle=kind==='wood'?'#75614b':kind==='seat'?'#8a4238':'#968572';ctx.fillRect(0,0,512,512);
  for(let i=0;i<18000;i++){ const x=rng()*512,y=rng()*512;const n=rng();ctx.fillStyle=`rgba(${n>.5?'225,197,150':'22,18,14'},${rng()*.16})`;ctx.fillRect(x,y,kind==='wood'?30+rng()*100:1,kind==='wood'?.4:1); }
  if(kind==='wood'){for(let i=0;i<12;i++){ctx.strokeStyle='#30271f50';ctx.beginPath();ctx.moveTo(0,i*47);ctx.bezierCurveTo(170,i*47+8,320,i*47-9,512,i*47+2);ctx.stroke();}}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx;
}
export function sign(text,sub='',bg='#e8dfbf',ink='#36483e') {
  const c=document.createElement('canvas');c.width=512;c.height=180;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,180);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(8,8,496,164);ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='52px serif';ctx.fillText(text,256,89);ctx.font='18px sans-serif';ctx.fillText(sub,256,137);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tx,side:T.DoubleSide});
}
export function batch(root) {
  root.updateMatrixWorld(true);const buckets=new Map();const originals=new Set();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.keep||Array.isArray(o.material))return;let arr=buckets.get(o.material);if(!arr)buckets.set(o.material,arr=[]);arr.push(o);});
  const inv=root.matrixWorld.clone().invert();
  for(const [m,meshes]of buckets){if(meshes.length<2)continue;const parts=meshes.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));});const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!merged)continue;const o=new T.Mesh(merged,m);o.castShadow=true;o.receiveShadow=true;root.add(o);meshes.forEach(o=>{originals.add(o.geometry);o.removeFromParent();});}
  const used=new Set();root.traverse(o=>{if(o.geometry)used.add(o.geometry);});originals.forEach(g=>{if(!used.has(g))g.dispose();});
}
export function disposeGraph(root) {const seen=new Set();root.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}for(const m of(o.material?(Array.isArray(o.material)?o.material:[o.material]):[])){if(seen.has(m))continue;seen.add(m);for(const v of Object.values(m))if(v?.isTexture&&!seen.has(v)){seen.add(v);v.dispose();}m.dispose();}});root.removeFromParent();}
