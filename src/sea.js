import * as T from 'three/webgpu';
import { Fn, uniform, positionLocal, positionWorld, cameraPosition, screenUV, vec2, vec3, float, mix, max, pow, exp, dot, normalize, smoothstep, texture, reflector, reflect } from 'three/tsl';
import { createNoiseTextures } from './noise-textures.js';

// Cloud density-gradient lighting and projection adapted from golden-line's
// atmosphere.js, MIT © 2026 Prasenjit (StarKnightt); see LICENSE.golden-line.
export function createSea(scene,camera,small,renderer) {
  const maps=createNoiseTextures(),noise=texture(maps.noise),normal=texture(maps.normal);
  const clock=uniform(0),dusk=uniform(.12),sunDirection=uniform(new T.Vector3(.88,.16,-.45).normalize());
  const cloudShift=uniform(new T.Vector2());
  const c=value=>vec3(...new T.Color(value).toArray());
  const density=Fn(([p])=>noise.sample(p).r.mul(.68).add(noise.sample(p.mul(3.17).add(vec2(.31,.77))).g.mul(.24)).add(noise.sample(p.mul(9.3)).b.mul(.08)));
  const skyColor=Fn(([direction])=>{
    const rd=normalize(direction),up=max(rd.y,0),mu=max(dot(rd,sunDirection),0);
    const toward=pow(max(dot(normalize(rd.xz),normalize(sunDirection.xz)),0),3);
    const horizon=mix(mix(c('#97b9c9'),c('#8a7f9d'),dusk),mix(c('#ffe1ac'),c('#e8a79a'),dusk),toward);
    const col=mix(horizon,mix(c('#638eae'),c('#424a75'),dusk),smoothstep(0,.65,up)).toVar();
    const glow=mix(c('#ffd29a'),c('#e0a4b7'),dusk);
    col.addAssign(glow.mul(pow(mu,8).mul(.18).add(pow(mu,65).mul(.3))));
    const proj=rd.xz.div(up.add(.09)),p=proj.mul(.105).add(cloudShift);
    const a=density(p),b=density(p.add(normalize(sunDirection.xz).mul(.018)));
    const body=smoothstep(.48,.69,a),lit=a.sub(b).mul(8).add(.47).clamp(0,1);
    const cloud=mix(mix(c('#7389a2'),c('#6f617e'),dusk),mix(c('#fff2d6'),c('#f3c1b2'),dusk),lit).toVar();
    cloud.addAssign(glow.mul(pow(mu,7).mul(body.oneMinus()).mul(.7)));
    col.assign(mix(col,cloud,body.mul(smoothstep(.015,.16,up)).mul(.95)));
    const q=proj.mul(vec2(.026,.12)).add(cloudShift.mul(.4));
    const cirrus=noise.sample(q).g.mul(.7).add(noise.sample(q.mul(4.1)).b.mul(.3));
    col.assign(mix(col,mix(c('#f6dfbd'),c('#dfafba'),dusk),smoothstep(.54,.82,cirrus).mul(smoothstep(.03,.25,up)).mul(.5).mul(body.oneMinus())));
    const sun=exp(float(1).sub(mu).mul(-18000)).mul(12).add(pow(mu,420).mul(.55));
    col.addAssign(glow.mul(sun).mul(dusk.mul(.6).oneMinus()));return col;
  });
  const skyMat=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false});skyMat.colorNode=skyColor(positionLocal);
  const sky=new T.Mesh(new T.SphereGeometry(1800,48,24),skyMat);scene.add(sky);
  const mirror=reflector({resolutionScale:small?.4:.6,bounces:false});mirror.target.rotateX(-Math.PI/2);mirror.target.position.y=-.12;scene.add(mirror.target);
  mirror.reflector.getVirtualCamera(camera).layers.disable(3);
  const waterMat=new T.MeshBasicNodeMaterial({fog:false});
  waterMat.colorNode=Fn(()=>{
    const world=positionWorld.xz;
    const n1=normal.sample(world.mul(.043).add(vec2(clock.mul(.005),clock.mul(.002)))).rg.sub(.5);
    const n2=normal.sample(world.mul(.17).add(vec2(clock.mul(-.008),clock.mul(.004)))).rg.sub(.5);
    const n=n1.add(n2.mul(.4)),waveNormal=normalize(vec3(n.x.mul(.27),1,n.y.mul(.27)));
    const view=normalize(cameraPosition.sub(positionWorld));
    const fresnel=pow(float(1).sub(max(dot(view,waveNormal),0)),3).mul(.72).add(.22);
    const reflected=mirror.sample(screenUV.flipX().add(n.mul(.012))).rgb;
    const col=mix(mix(c('#386d78'),c('#3d4c68'),dusk),reflected,fresnel).toVar();
    const light=pow(max(dot(reflect(view.negate(),waveNormal),sunDirection),0),400).mul(6);
    col.addAssign(mix(c('#ffe0a2'),c('#f3b4a1'),dusk).mul(light));return col;
  })();
  const water=new T.Mesh(new T.PlaneGeometry(3400,3400),waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.12;water.layers.set(3);camera.layers.enable(3);scene.add(water);
  const envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(20,32,16),skyMat));
  const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(envScene,.06,.1,100,{size:128});scene.environment=env.texture;scene.environmentIntensity=.55;
  let environmentDay=.12;
  return {sunDirection:sunDirection.value,update(t,day){clock.value=t;dusk.value=day;cloudShift.value.set(t*.00022,t*.00008);sunDirection.value.set(.88,.16-day*.11,-.45).normalize();if(Math.abs(day-environmentDay)>.2){pmrem.fromScene(envScene,.06,.1,100,{size:128,renderTarget:env});environmentDay=day;}},dispose(){mirror.dispose();maps.noise.dispose();maps.normal.dispose();env.dispose();pmrem.dispose();envScene.children[0].geometry.dispose();}};
}
