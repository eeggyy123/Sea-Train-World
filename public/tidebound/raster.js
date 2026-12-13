// Portable depth-buffer renderer for browsers without a GPU context.
function raster(canvas,img){
 const g=canvas.getContext('2d',{alpha:false}),tmp=document.createElement('canvas')
 tmp.width=1536;tmp.height=1024
 let skyCtx=tmp.getContext('2d',{willReadFrequently:true})
 skyCtx.drawImage(img,0,0)
 let sky=new Uint32Array(skyCtx.getImageData(0,0,1536,1024).data.buffer),meshes=[],W=0,H=0,buf,zbuf,out,mirrored,frame,params,skyline
 const noiseData=noise(),floor=Math.floor,ceil=Math.ceil
 const pack=(r,g,b)=>255<<24|clamp(b,0,255)<<16|clamp(g,0,255)<<8|clamp(r,0,255)|0
 function init(j){if(!meshes[j]){meshes.length=0;meshes[j]=build(j,true)}}
 function tri(x1,y1,d1,x2,y2,d2,x3,y3,d3,C){
 if(d1<.001||d2<.001||d3<.001)return
 let a,b,c
 if(y1>y2){a=x1;x1=x2;x2=a;b=y1;y1=y2;y2=b;c=d1;d1=d2;d2=c}
 if(y2>y3){a=x2;x2=x3;x3=a;b=y2;y2=y3;y3=b;c=d2;d2=d3;d3=c}
 if(y1>y2){a=x1;x1=x2;x2=a;b=y1;y1=y2;y2=b;c=d1;d1=d2;d2=c}
 let lo=max(0,ceil(y1-.5)),hi=min(H,ceil(y3-.5))
 if(lo>=hi||min(x1,x2,x3)>W||max(x1,x2,x3)<0)return
 let q=(x3-x1)/(y3-y1),s=(d3-d1)/(y3-y1),dif=x2-x1-(y2-y1)*q
 if(abs(dif)<.0001)return
 let dd=(d2-d1-s*(y2-y1))/dif,r=(x2-x1)/(y2-y1||1),v=(x3-x2)/(y3-y2||1)
 for(let i=lo;i<hi;i++){
 let j=i+.5,u=x1+(j-y1)*q,w=j<y2?x1+(j-y1)*r:x2+(j-y2)*v
 let l=max(0,ceil(min(u,w)-.5)),h=min(W,ceil(max(u,w)-.5)),d=d1+s*(j-y1)+dd*(l+.5-u)
 for(let k=l+i*W,last=h+i*W;k<last;k++,d+=dd)if(d>zbuf[k]){zbuf[k]=d;buf[k]=C}
 }}
 function render(U,w,h){
 let ratio=min(1,1640/max(w,h))
 w=w*ratio|0;h=h*ratio|0
 if(w!==W||h!==H){
 canvas.width=W=w;canvas.height=H=h;frame=g.createImageData(W,H)
 out=new Uint32Array(frame.data.buffer);mirrored=new Uint32Array(W*H);zbuf=new Float32Array(W*H)
 skyline=new Float32Array((W+10)*2)}
 let [t,ch,Z]=U.param,F=U.fw,R=U.rt,A=U.up,E=U.eye
 init(ch)
 let {data:B,count}=meshes[ch],f=H/(2*F[3]),cx=W*.5,cy=H*.5
 let fog=[[250,155,148],[170,224,247],[255,201,196],[31,74,135]][ch],cool=[[.91,.74,.87],[.96,1,1],[.98,.85,.94],[.31,.42,.69]][ch]
 let off=ch===3?3:11
 let X=new Float64Array(6),Y=new Float64Array(6),D=new Float64Array(6)
 out.fill(0);mirrored.fill(0)
 for(let pass=0;pass<2;pass++){
 let m=pass===0?1:-1
 buf=pass?mirrored:out;zbuf.fill(0)
 for(let i=0;i<count*10;i+=30){
 let code=B[i+6],oz=B[i+9],ox=B[i+7],oy=B[i+8],d=0,k=0
 if(code===1){d=rail(Z+oz);k=slope(Z+oz)}
 if(code===2){d=cos(t*.72+ox);k=sin(t*.72+ox)}
 let vis=false
 for(let j=0;j<3;j++){
 let p=i+j*10,x=B[p],y=max(0,B[p+1]),z=B[p+2]
 if(code===1){x+=d+(z-oz)*k;z+=Z-k*B[p]}
 else if(code===2){let a=x-ox,b=y-oy;x=ox+d*a-k*b;y=oy+k*a+d*b}
 else if(code===3){y+=.63*sin(t+oz)+abs(x-ox)*(.42*sin(ox*7+t*4.2)+.04);x+=sin(t*.23+oz)*4;z+=t*4}
 else if(code===4){y+=.16*sin(1.9*t+ox);z+=oy>1?t*1.7:t*.55}
 else if(code===5){y+=y>1?t*.66:.07*sin(t*2+z);x+=sin(z+t*.7)*.38}
 else if(code===6)x+=sin(z*4+t*4+y*.32)*.084
 x-=E[0];y=y*m-E[1];z-=E[2]
 let depth=x*F[0]+y*F[1]+z*F[2]
 if(depth<=.06){D[j]=0;break}
 D[j]=1/depth
 X[j]=cx+f*(x*R[0]+z*R[2])*D[j]
 Y[j]=cy-f*(x*A[0]+y*A[1]+z*A[2])*D[j]
 vis=j===2
 }
 if(!vis||max(Y[0],Y[1],Y[2])<0||min(Y[0],Y[1],Y[2])>H||max(X[0],X[1],X[2])<0||min(X[0],X[1],X[2])>W)continue
 if((min(Y[0],Y[1],Y[2])+.5|0)===(max(Y[0],Y[1],Y[2])+.5|0))continue
 let haze=.77*(1-Math.exp(-(ch===0?.00345:ch===3?.0024:.00295)*D[0])),bright=B[i+3]>1.24&&B[i+5]<.88
 let cr=(B[i+3]+B[i+13]+B[i+23])*85,cg=(B[i+4]+B[i+14]+B[i+24])*85,cb=(B[i+5]+B[i+15]+B[i+25])*85
 if(code===6){let light=36*sin(t*8+B[i]*17+B[i+1]*.66);cr+=light;cg+=light;cb+=light}
 let C=pack(mix((bright?cr:cr*cool[0])+off,fog[0],haze),mix((bright?cg:cg*cool[1])+off,fog[1],haze),mix((bright?cb:cb*cool[2])+off+13,fog[2],haze))
 tri(X[0],Y[0],D[0],X[1],Y[1],D[1],X[2],Y[2],D[2],C)
 }
 for(let i=count*10;i<B.length;i+=60){
 let x=B[i],y=B[i+1],z=B[i+2],code=B[i+6]-10
 if(code===1){let s=slope(Z+B[i+9]);x+=rail(Z+B[i+9])+(z-B[i+9])*s;z+=Z-s*B[i]}
 if(code===5){y+=y>1?t*.66:.07*sin(t*2+z);x+=sin(z+t*.7)*.38}
 x-=E[0];y=y*m-E[1];z-=E[2]
 let dep=x*F[0]+y*F[1]+z*F[2];if(dep<=.08)continue
 let u=cx+f*(x*R[0]+z*R[2])/dep,v=cy-f*(x*A[0]+y*A[1]+z*A[2])/dep,r=min(W*.4,abs(B[i+7])*f/dep)
 for(let a=max(0,v-r|0);a<min(H,v+r);a++)for(let b=max(0,u-r|0);b<min(W,u+r);b++){
 let idx=a*W+b,c=buf[idx];if(!c||zbuf[idx]>1/dep+.0001)continue
 let d=((u-b)**2+(v-a)**2)/(r*r),k=192/(1+42*d)
 buf[idx]=pack((c&255)+k*B[i+3],(c>>8&255)+k*B[i+4],(c>>16&255)+k*B[i+5])
 }
 }
 }
 const sx=[-.548,-.6,-.14,-.37][ch],sy=[.12,.64,.255,.247][ch],sunA=Math.atan2(sx,1),sunH=Math.atan2(sy,sqrt(1+sx*sx)),depth=[[23,46,107],[1,122,140],[36,79,163],[3,14,46]][ch]
 let stride=W+10,base=ch*256
 for(let j=0;j<H;j++){
 let yy=(cy-j-.5)/f,fx=F[0]+yy*A[0],fy=F[1]+yy*A[1],fz=F[2]+yy*A[2],D0=E[1]/max(.00001,-fy)
 for(let i=0;i<W+8;i+=8){
 let a=(i+.5-cx)/f,x=fx+R[0]*a,z=fz+R[2]*a
 let u=Math.atan2(x,-z)-sunA
 skyline[i]=u;skyline[i+stride]=Math.atan2(abs(fy),sqrt(x*x+z*z))}
 let u=0,v=0,du=0,dv=0
 for(let i=0;i<W;i++){
 let index=j*W+i
 if(!(i&7)){u=skyline[i];du=skyline[i+8]-u;if(du>PI)du-=tau;if(du< -PI)du+=tau;du/=8;v=skyline[stride+i];dv=(skyline[stride+i+8]-v)/8}
 let a=u,b=v;u+=du;v+=dv
 if(out[index])continue
 let water=fy<0,s=0,flash=0,ref=0
 if(water){
 let x=E[0]+D0*(fx+R[0]*(i-cx)/f),z=E[2]+D0*(fz+R[2]*(i-cx)/f),X=x*.916+z*.4,Y=z*.916-x*.4
 let fade=clamp((275-D0)/247)
 let a1=(X*.53+t*.48),b1=Y*1.54+t*.69
 let ix=Math.floor(a1),iy=Math.floor(b1),r=a1-ix,h=b1-iy,J=(iy&127)<<7,K=((iy+1)&127)<<7,L=ix&127,M=(ix+1)&127
 let noise=mix(mix(noiseData[J+L],noiseData[J+M],r),mix(noiseData[K+L],noiseData[K+M],r),h)/255-.5
 let yy=Y*4.8-t*1.1+noise,h2=yy-floor(yy),idx=(X*1.8-t*.9+6000|0)&127
 let n=mix(noiseData[((floor(yy)&127)<<7)+idx],noiseData[(((floor(yy)+1)&127)<<7)+idx],h2)/255-.5
 let cap=sin(X*.19+Y*2.17+1.35*t+noise*2),chop=sin(X*(-.76)+Y*4.2-1.94*t+n*2)
 s=(noise*.71+n*.4+.21*cap+.139*chop)*fade
 flash=clamp((s+.38*max(0,1-abs(a)*8)*clamp((.72+fy)*1.8)-.41)*6)*fade
 let dx=clamp(i+n*fade*H*.01,0,W-1)|0,dy=clamp(j-s*H*.025,0,H-1)|0
 ref=mirrored[dy*W+dx]
 a+=n*.015*fade;b+=s*.071
 }
 let c=ref||sky[1536*(base+clamp(253-b*442,3,253)|0)+(abs((a/tau+1.25)%1*2-1)*1535|0)]
 let red=c&255,green=c>>8&255,blue=c>>16&255
 if(!ref){
 let dist=a*a+(b-sunH)**2
 if(dist<.00056){red=255;green=255;blue=ch===3?255:223}
 else if(dist<.19){
 let lum=141/(1+dist*101)
 red+=lum*(ch===3?.4:1);green+=lum*.63;blue+=lum*(ch===3?1:.24)
 }
 if(b>.42){let q=clamp((b-.42)*4);red=mix(red,[44,7,95,4][ch],q);green=mix(green,[40,70,107,8][ch],q);blue=mix(blue,[125,175,224,40][ch],q)}
 }
 if(water){
 let q=clamp(.88+fy*.90+.1*s,.27,.95),road=max(0,1-abs(a)*7.7)*clamp((.72+fy)*1.8)
 let l=flash*(39+299*road)+road*(ref?5:47)+clamp((s-.57)*7)*55
 red=mix(depth[0]+9,red,q)+l*(ch===3?.29:1);green=mix(depth[1]+(ch===1?44:13),green,q)+l*.64;blue=mix(depth[2]+20,blue,q)+l*(ch===3?1:.25)
 }
 out[index]=pack(red,green,blue)
 }
 }
 g.putImageData(frame,0,0)
 }
 return {render,init,portable:true}
}
