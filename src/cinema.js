import * as T from 'three/webgpu';
import { pass,screenUV,vec2,float,smoothstep,length } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

// Restrained HDR highlight bloom inspired by golden-line's pipeline.
export function createCinema(renderer,scene,camera){
  const pipeline=new T.RenderPipeline(renderer),scenePass=pass(scene,camera,{samples:4});
  const image=scenePass.getTextureNode('output'),glow=bloom(image,.12,.45,1.3);
  const vignette=float(1).sub(smoothstep(.25,.82,length(screenUV.sub(vec2(.5)))).mul(.14));
  pipeline.outputNode=image.add(glow).mul(vignette);
  return {render:()=>pipeline.render(),dispose(){glow.dispose();scenePass.dispose();pipeline.dispose();}};
}
