function renderer(canvas,img){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true})
 if(!gl)throw Error("WebGL 2")
 const g=gl,T=g.TEXTURE_2D,meshes=[]
 function program(a,b){
 let p=g.createProgram()
 for(let [type,src] of [[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,b]]){
 let shader=g.createShader(type);g.shaderSource(shader,src);g.compileShader(shader)
 if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
 g.attachShader(p,shader)}
 g.linkProgram(p)
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 g.useProgram(p)
 ;['art','noiseMap','viewMap','mirrorMap'].forEach((s,j)=>g.uniform1i(g.getUniformLocation(p,s),j))
 return p}
 const pr=program(vert,frag),post=program(full,ocean)
 function tex(j,w,h,data,rep=false){
 let tx=g.createTexture()
 g.activeTexture(g.TEXTURE0+j);g.bindTexture(T,tx)
 if(j===0)g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,data)
 else g.texImage2D(T,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data)
 for(let k of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(T,k,g.LINEAR)
 for(let k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,k,rep?g.REPEAT:g.CLAMP_TO_EDGE)
 return tx}
 tex(0,0,0,img);tex(1,128,128,noise(),true)
 let targets=[]
 function target(j,w,h){
 let f=g.createFramebuffer(),tx=tex(j,w,h,null),rb=g.createRenderbuffer()
 g.bindFramebuffer(g.FRAMEBUFFER,f)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,T,tx,0)
 g.bindRenderbuffer(g.RENDERBUFFER,rb)
 g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h)
 g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rb)
 return {f,tx,rb,w,h}}
 function init(j){
 if(meshes[j])return
 let {data,count}=build(j),va=g.createVertexArray()
 g.bindVertexArray(va)
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
 g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
 for(let k=0;k<3;k++){g.vertexAttribPointer(k,k===2?4:3,g.FLOAT,false,40,k*12);g.enableVertexAttribArray(k)}
 meshes[j]={va,count,total:data.length/10}
 g.bindVertexArray(null)}
 g.blendFunc(g.ONE,g.ONE)
 function render(U,w,h){
 if(w!==canvas.width||h!==canvas.height||!targets.length){
 canvas.width=w;canvas.height=h
 for(let {f,tx,rb} of targets){g.deleteFramebuffer(f);g.deleteTexture(tx);g.deleteRenderbuffer(rb)}
 targets=[target(2,w,h),target(3,w*2/3|0,h*2/3|0)]}
 let ch=U.param[1]
 init(ch)
 let {va,count,total}=meshes[ch]
 g.bindVertexArray(va)
 for(let j=0;j<3;j++){
 let a=targets[j]||{f:null,w,h},p=j===2?post:pr
 g.bindFramebuffer(g.FRAMEBUFFER,a.f)
 g.viewport(0,0,a.w,a.h)
 g.useProgram(p)
 U.param[3]=j===1?-1:1
 for(let [key,val] of Object.entries(U))g.uniform4fv(g.getUniformLocation(p,key),val)
 if(j!==2){
 g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 g.enable(g.DEPTH_TEST)
 g.drawArrays(g.TRIANGLES,0,count)
 g.enable(g.BLEND);g.depthMask(false)
 g.drawArrays(g.TRIANGLES,count,total-count)
 g.depthMask(true);g.disable(g.BLEND)
 }else{
 g.bindVertexArray(null);g.disable(g.DEPTH_TEST)
 g.drawArrays(g.TRIANGLES,0,3)
 }}
 }
 return {init,render}
}
