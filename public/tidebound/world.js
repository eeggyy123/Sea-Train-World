// Tidebound | model coordinates in metres. Positive Z is the down line.
const PI=Math.PI, tau=2*PI, {sin,cos,sqrt,abs,max,min}=Math, clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,t)=>a+(b-a)*t,rail=z=>30*cos(z/64), slope=z=>-30/64*sin(z/64)
const shade=(c,k)=>c.map(v=>v*k), cache={}
function rgb(c){return typeof c==='string'?(cache[c]??=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)):c}
function build(scene,lightweight=false){
 let seed=81+scene*123,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rand=(a,b)=>mix(a,b,r()),choose=a=>a[Math.floor(r()*a.length)]
 let buf=new Float32Array(2000000),i=0, mode=0,ox=0,oy=0,oz=0,shines=[]
 function anim(m=0,x=0,y=0,z=0){mode=m;ox=x;oy=y;oz=z}
 function v(p,c){if(i+10>buf.length){let q=new Float32Array(buf.length*2);q.set(buf);buf=q}
 buf[i++]=p[0];buf[i++]=p[1];buf[i++]=p[2];buf[i++]=c[0];buf[i++]=c[1];buf[i++]=c[2];buf[i++]=mode;buf[i++]=ox;buf[i++]=oy;buf[i++]=oz}
 function tri(a,b,d,c,k=1){let C=shade(rgb(c),k);v(a,C);v(b,C);v(d,C)}
 function quad(a,b,d,e,c,k=1,top=k){let C=shade(rgb(c),k),D=shade(rgb(c),top);v(a,C);v(b,C);v(d,D);v(d,D);v(e,D);v(a,C)}
 function box(x,y,z,w,h,l,c,k=1){
 let a=x-w/2,b=x+w/2,f=z+l/2,g=z-l/2,u=y+h/2,d=y-h/2
 quad([a,d,f],[b,d,f],[b,u,f],[a,u,f],c,.85*k,k)
 quad([a,d,g],[b,d,g],[b,u,g],[a,u,g],c,.65*k,.8*k)
 quad([a,d,f],[a,d,g],[a,u,g],[a,u,f],c,.85*k,k)
 quad([b,d,f],[b,d,g],[b,u,g],[b,u,f],c,.7*k,.84*k)
 quad([a,u,f],[b,u,f],[b,u,g],[a,u,g],c,k*1.18)
 quad([a,d,f],[b,d,f],[b,d,g],[a,d,g],c,k*.52)}
 function cyl(x,y,z,b,t,h,c,n=12,axis=1,sy=1){
 function p(i,R,H){let X=cos(i*tau/n)*R,Z=sin(i*tau/n)*R*sy;return axis===1?[x+X,y+H,z+Z]:axis===2?[x+X,y+Z,z+H]:[x+H,y+Z,z+X]}
 for(let j=0;j<n;j++){let k=.82-.21*cos((j+.5)*tau/n+.7)
 quad(p(j,b,0),p(j+1,b,0),p(j+1,t,h),p(j,t,h),c,k*.86,k*1.08)
 if(t)tri(p(j,t,h),p(j+1,t,h),p(0,0,h),c,axis===1?1.12:.94)
 if(b&&axis!==1)tri(p(j,b,0),p(j+1,b,0),p(0,0,0),c,.8)}}
 function orb(x,y,z,w,h,l,c,n=8,rough=.1){
 let prev
 for(let a=0;a<=5;a++){let row=[],A=PI*(a/5-.5)
 for(let b=0;b<n;b++){let B=b*tau/n,R=cos(A)*rand(1-rough,1+rough);row.push([x+cos(B)*w*R,y+h*sin(A),z+l*sin(B)*R])}
 if(prev)for(let b=0;b<n;b++){let d=(b+1)%n,k=(.63+a*.09-.14*cos((b+.5)*tau/n+.6))*rand(1-rough*.7,1+rough*.7)
 quad(prev[b],prev[d],row[d],row[b],c,k*.86,k)}
 prev=row}}
 function beam(a,b,w,c){let [x,y,z]=a,[X,Y,Z]=b,dx=X-x,dy=Y-y,dz=Z-z,L=Math.hypot(dx,dz)||1
 let p=[-dz/L*w,0,dx/L*w],q=[-dx/L*dy, L,-dz/L*dy];if(dx===0&&dz===0){box(x,(y+Y)/2,z,w*2,abs(dy),w*2,c);return}
 q=shade(q,w/Math.hypot(...q))
 let off=(s,f,g)=>s.map((v,j)=>v+f*p[j]+g*q[j])
 for(let f of [-1,1]){quad(off(a,f,-1),off(b,f,-1),off(b,f,1),off(a,f,1),c,.68,.94);quad(off(a,-1,f),off(b,-1,f),off(b,1,f),off(a,1,f),c,f===1?1.13:.6)}}
 function glow(x,y,z,size,c){shines.push([x,y,z,size,c,mode,ox,oy,oz])}
 const ink='253049',steel='596079',gold='ffbb61',milk='fff7dc',wine='b64533',tile='33455e',light=[2.1,1.46,.78],dark='1b2439'
 // Distant ridges
 for(let a=0;a<3;a++){
 let last
 for(let j=0;j<=420;j++){let angle=j/420*tau,D=600-a*105,H=(.52+.24*sin(9*angle+a*12)+.13*cos(23*angle+a*4)+.09*sin(53*angle)+r()*.12)*(58-15*a)*(scene===0?.54:1.1)*(1-.92*max(0,cos(angle-3.65))**26)
 let p=[D*sin(angle),H,D*cos(angle)]
 if(last)quad([last[0],-2,last[2]],[p[0],-2,p[2]],p,last,['b993aa','666093','403d72'][a],1.1,.87)
 last=p}}
 // Sea viaduct
 function strip(z,len,x,w,y,h,c){
 let V=(s,X,Y)=>[rail(s)+X,Y,s]
 let b=z+len,L=x-w/2,R=x+w/2
 quad(V(z,L,y+h),V(z,R,y+h),V(b,R,y+h),V(b,L,y+h),c,1.15)
 for(let X of [L,R])quad(V(z,X,y),V(b,X,y),V(b,X,y+h),V(z,X,y+h),c,.6,.89)
 quad(V(z,L,y),V(z,R,y),V(b,R,y),V(b,L,y),c,.48)}
 for(let z=-420;z<420;z+=3){
 strip(z,3,0,3.7,1.64,.42,'655564');strip(z,3,0,4.04,2.06,.13,'b59480')
 for(let side of [-1,1]){
 strip(z,3,side*.83,.113,2.3,.14,'a4a0a4')
 strip(z,3,side*1.93,.052,2.91,.065,'cead8e')
 strip(z,3,side*1.93,.033,2.54,.028,'ae9486')
 box(rail(z)+side*1.93,2.57,z,.065,.8,.065,'d8b595')}
 for(let j=0;j<4;j++)strip(z+j*.75,.28,0,2.75,2.19,.11,'705257')
 if(z%12===0){let x=rail(z)
 cyl(x,-1,z,1.14,.83,2.41,'95818a',10);cyl(x,-.1,z,1.21,1.16,.42,'485266',10);box(x,1.46,z,3.6,.37,1.57,'9a8889')
 }}
 // Enamel body, window recesses, brass pinstripes, trucks and cab
 for(let car=0;car<3;car++){
 let Z=-6.7-13.55*car
 anim(1,0,0,Z)
 let B=(x,y,z,w,h,l,c,k)=>box(x,y,z+Z,w,h,l,c,k)
 B(0,3.02,0,2.58,.56,12.96,ink);B(0,3.52,0,3,.7,13.16,'117889')
 B(0,4.87,0,3.02,2.06,13.16,'fff1cc')
 B(0,3.99,0,3.045,.36,13.2,'168f9b');B(0,4.185,0,3.055,.047,13.21,'fabe6c')
 B(0,3.29,0,3.03,.09,13.21,'60c6bc')
 B(0,5.89,0,3.14,.14,13.36,'665767')
 for(let j=0;j<10;j++){let a=PI*j/10,b=PI*(j+1)/10
 let P=(a,s)=>[cos(a)*1.58,5.94+sin(a)*.43,Z+s*6.68]
 quad(P(a,1),P(a,-1),P(b,-1),P(b,1),'747587',.76+.4*sin(a))
 for(let s of [-1,1])tri(P(a,s),P(b,s),[0,5.94,Z+s*6.68],'a79690')}
 for(let t of [-4,0,4]){
 B(0,6.41,t,1.53,.23,1.55,'aaa39d')
 for(let j=-3;j<=3;j++)B(0,6.534,t+j*.18,1.16,.015,.087,steel)}
 for(let s of [-1,1]){
 for(let j of [-4.4,4.4]){
 B(0,2.89,j,2.67,.38,2.53,dark)
 for(let l of [j-.78,j+.78]){
 cyl(-1.16,2.8,Z+l,.4,.4,2.32,'171b2a',10,0)
 B(s*1.24,2.8,l,.16,.34,.44,steel)}}
 for(let j=-4;j<=4;j++){let t=j*1.38,door=abs(j)===3
 if(door){B(s*1.523,4.56,t,.04,2.52,1.34,'475264');B(s*1.55,4.56,t,.023,2.44,1.245,'debda1');B(s*1.566,4.56,t,.026,2.49,.04,'524559')}
 let w=door?.49:1.16
 for(let c of door?[-.304,.304]:[0]){
 let zz=t+c,x=door?1.57:1.52
 B(x*s,4.98,zz,.048,1.31,w+.09,'655768')
 B((x+.03)*s,4.98,zz,.035,1.21,w,'202d49')
 let pane=scene===3?[1.75,1.18,.49]:scene===1?[.32,.64,.77]:[1.18,.76,.56]
 quad([(x+.055)*s,4.435,Z+zz-w*.453],[(x+.055)*s,4.435,Z+zz+w*.453],[(x+.055)*s,5.52,Z+zz+w*.453],[(x+.055)*s,5.52,Z+zz-w*.453],pane,1.14,.46)
 if(!door){B(s*(x+.06),5.28,zz,.02,.038,w,ink)
 if(r()<.6){let L=zz+rand(-.29,.29);orb(s*(x+.066),4.71,Z+L,.03,.16,.14,'443649',6,0);B(s*(x+.073),4.53,L,.03,.2,.38,'48394b')}
 B(s*(x+.083),5.47,zz,.02,.034,.72,light)
 }}
 }
 B(s*1.53,3.63,0,.02,.22,.73,'efbd65')
 if(car<2)B(0,4.42,-6.77,2.4,2.4,.37,dark)
 if(car===(s===1?0:2)){
 B(0,4.97,6.604*s,2.8,1.41,.062,ink)
 for(let j of [-1,0,1]){
 let x=j*.91,w=j===0?.65:.816
 B(x,4.94,6.643*s,w,1.28,.05,'c9a78f')
 quad([x-w*.45,4.37,Z+6.68*s],[x+w*.45,4.37,Z+6.68*s],[x+w*.45,5.52,Z+6.68*s],[x-w*.45,5.52,Z+6.68*s],'485775',1.53,.46)
 if(j)beam([x-.27,4.38,Z+6.707*s],[x+.13,4.83,Z+6.707*s],.018,dark)
 }
 B(0,5.78,6.71*s,1.43,.32,.1,dark)
 for(let j=-2;j<=2;j++)B(j*.19,5.78,6.767*s,.12,.136,.02,light)
 B(0,3.09,6.65*s,2.86,.2,.21,ink);B(0,2.83,6.82*s,.56,.27,.4,dark)
 for(let j of [-1,1]){
 cyl(j*1.09,3.76,Z+s*6.6,.21,.21,.11*s,ink,16,2)
 cyl(j*1.09,3.76,Z+s*6.722,.142,.142,.018*s,s>0?light:[2,.15,.1],16,2)
 glow(j*1.09,3.76,Z+s*6.81,1.14,s>0?[1,.69,.33]:[.68,.06,.01])}
 cyl(0,3.91,Z+s*6.61,.323,.323,.07*s,gold,20,2);cyl(0,3.91,Z+s*6.69,.259,.259,.03*s,wine,20,2)
 B(0,3.91,6.73*s,.31,.06,.015,milk)}
 }}
 anim()
 const greens=['2c6260','608448','487746','94ab4c','33595a']
 function tree(x,y,z,h,c=choose(greens)){
 cyl(x,y-1.5,z,h*.077,h*.03,h*.76+1.5,'63433e',5)
 orb(x,y+h*.63,z,h*.32,h*.43,h*.34,c,7,.21)
 for(let i=0;i<5;i++){if(lightweight&&i>1&&h<12){for(let q=0;q<55;q++)r();continue}let a=i*2.4,u=.16+.035*i
 orb(x+h*.218*cos(a),y+h*(.51+.28*sin(a*3.1)),z+h*.21*sin(a),h*u,h*u*1.34,h*u,shade(rgb(c),1.1+.19*cos(a)),5,.25)}
 for(let i=0;i<17;i++){let a=i*2.4,X=x+h*.34*cos(a),Y=y+h*(.61+.32*sin(a*3.1)),Z=z+h*.35*sin(a)
 tri([X-.11*h,Y,Z],[X+.09*h,Y,Z],[X,Y+.16*h,Z-.1*h],c,1.52)}
 
 }
 function isle(x,z,R,y=0,H=5,nt=10){
 let g=scene===3?'174355':scene===2?'619455':'7b994b'
 cyl(x,y-1.5,z,R,R*.83,H,'736271',15)
 orb(x,y+H-1.7,z,R*.93,2.4,R*.94,g,16,.09)
 for(let j=0;j<20;j++){let a=j*2.4,D=rand(.82,1)*R,U=rand(.1,.27)*R
 orb(x+D*sin(a),y+rand(.04,.27)*H,z+D*cos(a),U,rand(.25,.78)*H,U,choose(['5c5362','857578','474959']),5,.29)}
 for(let j=0;j<nt;j++){let a=j*2.4,D=rand(.46,.81)*R;tree(x+D*cos(a),y+H-1.6,z+D*sin(a),rand(2.9,6.6))}
 for(let j=0;j<84;j++){if(lightweight&&j>=16){for(let q=0;q<48;q++)r();continue}let a=j*2.4,D=rand(.7,.91)*R,X=x+D*cos(a),Z=z+D*sin(a)
 orb(X,y+H-1.42,Z,rand(.56,1.8),rand(.8,2.1),1,choose(greens),4,.23)}
 return y+H+.4}
 function house(x,y,z,w,h,L,roof=wine,wall='ffe4ad'){
 box(x,y+h*.5,z,w,h,L,wall)
 for(let s of [-1,1]){
 let a=z+s*L*.5
 tri([x-w*.5,y+h,a],[x+w*.5,y+h,a],[x,y+h+w*.32,a],wall)
 quad([x+s*(w*.61),y+h-.12,z-L*.58],[x+s*(w*.61),y+h-.12,z+L*.58],[x,y+h+w*.34,z+L*.58],[x,y+h+w*.34,z-L*.58],roof,s===1?.56:.95,s===1?.8:1.25)
 for(let j of [-1,0,1]){box(x+j*w*.304,y+.54*h,a+s*.03,w*.18,h*.46,.08,ink)
 box(x+j*w*.304,y+.56*h,a+s*.078,w*.14,h*.35,.03,scene===3||r()<.4?light:'78959d')}
 box(x+s*w*.502,y+h*.52,z,.1,h*.44,L*.62,ink);box(x+s*w*.515,y+h*.53,z,.12,h*.35,L*.57,light)}
 box(x+.28*w,y+h+.12*w,z-.24*L,.12*w,.5*w,.12*w,'925044')}
 function beacon(x,z){
 let y=isle(x,z,14,0,4,9)
 house(x-5,y-.65,z+2,5,3.5,6)
 cyl(x,y-.6,z,2.6,1.42,13,milk,16)
 for(let j=0;j<2;j++)cyl(x,y+3+5*j,z,2.31-j*.44,2.12-j*.44,2,wine,16)
 for(let j=0;j<4;j++)box(x,y+2+j*3,z+2.39-.26*j,.55,1,.15,ink)
 cyl(x,y+12,z,1.64,2.39,.74,ink,18)
 cyl(x,y+12.72,z,1.29,1.29,2.27,[2.7,1.86,.7],16)
 for(let j=0;j<12;j++){let a=j*tau/12;for(let R of [1.32,2.2])box(x+R*cos(a),y+13.34,z+R*sin(a),.09,R<2?3.32:1.28,.09,ink)}
 cyl(x,y+13.92,z,2.26,2.26,.09,ink,18)
 cyl(x,y+15,z,1.97,.22,1.56,wine,18)
 cyl(x,y+16.45,z,.12,.1,2,ink,6)
 glow(x,y+14.1,z+1.4,10,[1,.56,.17])}
 function windmill(x,z,y,k){
 let h=y+11*k
 cyl(x,y-1,z,3*k,1.7*k,12*k,milk,12)
 cyl(x,h,z,2.5*k,.16,3.2*k,wine,14)
 for(let j=1;j<=3;j++)box(x,y+2.7*j*k,z+(3-j*.3)*k,.8*k,1.6*k,.25*k,ink)
 cyl(x,h,z,1,.64,3.7*k,'724139',10,2)
 let Z=z+3.42*k
 anim(2,x,h,Z)
 for(let j=0;j<4;j++){
 let a=j*PI*.5,P=(d,b)=>[x+k*(d*cos(a)-b*sin(a)),h+k*(d*sin(a)+b*cos(a)),Z]
 beam(P(0,0),P(10,0),k*.1,'5c4544')
 quad(P(2,.1),P(9.9,.1),P(9.9,1.63),P(2,.7),'fff3cb')
 for(let u=3;u<=10;u++)beam(P(u,0),P(u,.42+u*.123),.048,[.55,.37,.27])}
 anim()}
 function sail(x,z,k){
 anim(4,x,0,z)
 cyl(x,.04,z,1.3*k,1.7*k,1.05*k,'743a30',9,1,2.7)
 cyl(x,1.09*k,z,1.75*k,1.7*k,.22*k,milk,9,1,2.7)
 cyl(x,1*k,z,.086*k,.057*k,10*k,'674438',5)
 tri([x,k*2,z+.2],[x,k*10.7,z+.2],[x+k*1.3,k*2,z+4*k],milk)
 tri([x,k*2,z-.2],[x,k*9.4,z-.2],[x-k*1.1,k*2,z-3.6*k],'ffc277')
 anim()}
 function spire(x,y,z,H,W){
 cyl(x,y,z,W,W*.78,H,'ffe2b3',10)
 for(let j=1;j<5;j++)cyl(x,y+H*j/5,z,W*(1.04-j*.04),W*(1.04-j*.04),.31,'9d7260',10)
 for(let j=0;j<8;j++){let a=j*PI*.25;box(x+W*.8*cos(a),y+H*.87,z+W*.8*sin(a),.62,H*.14,.62,ink)}
 cyl(x,y+H,z,1.13*W,0,2.79*W,choose(['347385','b24a38','4e6187']),12)
 cyl(x,y+H+W*2,z,.1,.075,1.65*W,'a45837',5)
 tri([x,y+H+W*3.64,z],[x,y+H+W*3.22,z],[x+W*1.5,y+H+W*3.42,z],wine)}
 function town(x,z,w,h,floors){
 box(x,h/2,z,w,h,w*.77,'6c2630')
 for(let f=0;f<floors;f++){
 let y=h+f*4.5,W=w*(1-f*.115)
 box(x,y+2,z,W,4.4,W*.74,'bc4930')
 for(let s of [-1,1]){
 for(let j=-3;j<=3;j++){
 let X=j*W*.132,L=r()<.8?light:[.53,.25,.2]
 box(x+X,y+2,z+s*W*.373,W*.097,2.6,.15,L)
 box(x+s*W*.503,y+2,z+X*.742,.15,2.6,W*.074,L)}
 for(let Y of [.43,1.27,3.15]){box(x,y+Y,z+s*W*.392,W+.44,.18,.34,ink);box(x+s*W*.51,y+Y,z,.31,.18,W*.79,ink)}}
 for(let j=0;j<4;j++){
 let pt=(i,R,Y)=>[x+W*R*([1,1,-1,-1][i%4]),Y,z+W*R*([.77,-.77,-.77,.77][i%4])]
 let Y=y+3.49
 quad(pt(j,.63,Y),pt(j+1,.63,Y),pt(j+1,.39,Y+1.45),pt(j,.39,Y+1.45),tile)
 beam(pt(j,.63,Y),pt(j+1,.63,Y),.15,'e58b44')
 if(f===floors-1)tri(pt(j,.39,Y+1.45),pt(j+1,.39,Y+1.45),[x,Y+5,z],tile)}
 glow(x,y+2,z+W*.42,W*.74,[.42,.116,.01])
 }}
 if(scene===0){
 beacon(21,-117);beacon(-46,99)
 for(let [x,z,k] of [[-33,-48,.92],[-50,-56,.69],[69,-116,1.11],[105,19,.9],[67,91,1.21],[-21,23,.76]])sail(x,z,k)
 }else if(scene===1){
 for(let [x,z,k] of [[-36,-77,1],[35,-112,1.29],[-66,1,1.23],[86,33,.95],[-32,89,1.24],[62,132,.86]]){
 let y=isle(x,z,23,0,7,21);windmill(x,z,y, k)
 house(x-9,y-1,z+4,6,4,7);house(x+9,y-1,z+2,5,5,6)
 for(let j=0;j<140;j++){let a=r()*tau,D=rand(8,19),X=x+cos(a)*D,Z=z+sin(a)*D
 tri([X-.32,y-.95,Z],[X+.34,y-1,Z],[X,y+.39,Z],choose(['ffca53','fff3b7','ff8471']))}}
 sail(-16,-19,.8);sail(47,-46,.64)
 }else if(scene===2){
 for(let [x,z,Y,R] of [[-38,-103,18,30],[48,-151,12,16],[-68,52,26,23],[109,54,23,26],[9,158,12,29]]){
 let y=isle(x,z,R,Y,7,23)
 cyl(x,Y-13,z,3,R,13,'635768',12)
 for(let j=0;j<12;j++){let a=j*2.4,D=rand(0,R*.83),X=x+D*cos(a),Z=z+D*sin(a)
 cyl(X,Y+1,Z,R*.26,R*.065,-rand(6,14),'746073',7)
 spire(X,y-1.5,Z,rand(9,27)*(1-D/R*.54),rand(1.9,4.15))}
 tree(x-1,y+1,z,38,'47976a')
 for(let j=0;j<47;j++){let X=x+rand(-.16,.16)*R,Z=z+R*rand(.98,1.04);orb(X,rand(.03,.94),Z+3,rand(.35,1.4),rand(.25,1.03),1.3,'abe4ee',4,.24)
 anim(6,X,0,Z);quad([X,-.1,Z+3],[X+.96,-.1,Z+3],[X+.96,y-1.5,Z],[X,y-1.5,Z],choose(['8bdee6','d0fbf9','74c9dc']),.69,1.2);anim()}
 }
 for(let j=0;j<8;j++){
 let x=rand(-130,147),y=rand(18,49),z=choose([-1,1])*rand(55,158)
 anim(4,x,y,z);orb(x,y,z,5,5,10,'e79a55',16,0)
 for(let u of [-1,1])cyl(x,y,z+u*3,4.92,4.79,.62*u,milk,20,2)
 box(x,y-5.15,z,2.2,1.9,5,'78423a');anim()}
 }else{
 for(let s of [-1,1])for(let j=-4;j<=4;j++){
 let z=j*23,x=rail(z)+s*rand(44,57)
 if(s===-1||abs(j)>2){town(x,z,rand(16,22),2,choose([2,3,4]));town(x+s*21,z-5,23,4,choose([4,5,6]))}}
 for(let z of [-108,-53,0,78,128]){
 let x=rail(z)
 for(let s of [-1,1]){cyl(x+s*5,0,z,.52,.43,12,wine);cyl(x+s*5,0,z,.64,.6,2,ink)
 for(let j of [7,8,9]){cyl(x+s*3.45,j,z,.47,.47,.83,[2.2,.61,.11]);glow(x+s*3.45,j+.4,z,3.5,[.95,.29,.028])}}
 box(x,10.23,z,14,.59,.49,wine);box(x,12,z,16,.79,.86,wine);box(x,12.57,z,17,.4,1.1,ink);box(x,11.15,z,1.46,2,.73,ink)}
 for(let j=0;j<230;j++){
 let z=rand(-150,150),x=rail(z)+choose([1,-1])*rand(8,83),y=r()<.48?.44:rand(4,48)
 anim(5,x,y,z)
 box(x,y,z,.59,.91,.59,[2.5,1.07,.26]);box(x,y+.47,z,.64,.09,.64,wine);glow(x,y,z,3.54,[1,.35,.05]);anim()}
 }
 // Gulls in formation, independent wing beats
 for(let j=0;j<48;j++){
 let x=(j%4-1.5)*46+rand(-19,18),y=rand(7,16)+sin(j%4)*4,z=rand(-95,82)
 anim(3,x,y,z)
 for(let s of [-1,1]){
 let a=[x,y,z-.24],b=[x,y,z+.47],p=[x+s*.69,y+.32,z+.18],q=[x+s*.6,y+.28,z-.21],tip=[x+s*1.54,y+.02,z-.24]
 let e=[x+s*1.12,y+.24,z+.07],f=[x+s*1.09,y+.23,z-.16]
 quad(a,b,p,q,milk);quad(q,p,e,f,milk);tri(f,e,tip,ink)
 tri([x,y-.12,z+.77],a,[x+s*.145,y+.09,z],milk)}
 tri([x,y,z],[x+.24,y+.13,z-.71],[x-.24,y+.13,z-.71],milk)
 }
 let count=i/10
 for(let [x,y,z,size,c,m,X,Y,Z] of shines){
 for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
 anim(10+m,a*size,b*size,Z);v([x,y,z],c)}}
 return {data:buf.slice(0,i),count}
}
const head=`#version 300 es
precision highp float;
uniform vec4 eye, fw, rt, up, param;
#define t param.x
#define ch param.y
#define Z param.z
#define mir param.w
#define asp rt.w
#define tanf fw.w
vec3 color4(vec3 a,vec3 b,vec3 c,vec3 d){return ch<.5?a:ch<1.5?b:ch<2.5?c:d;}
vec3 sun(){return normalize(color4(vec3(-.548,.12,-1),vec3(-.6,.64,-1),vec3(-.14,.255,-1),vec3(-.37,.247,-1)));}
vec3 haze(){return color4(vec3(.98,.61,.58),vec3(.67,.88,.97),vec3(1.,.79,.77),vec3(.12,.29,.53));}
`
const vert=head+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 color;
layout(location=2) in vec4 attr;
out vec4 tint;
out vec2 uv;
void main(){
 vec3 p=pos;
 float m=mod(attr.x,10.);
 vec3 pivot=attr.yzw;
 vec3 q=p-pivot;
 if(m==1.){
 float s=Z+pivot.z;
 float a=-.46875*sin(s/64.);
 p.x+=30.*cos(s/64.)+q.z*a;
 p.z+=Z-a*q.x;
 p.y+=.013*sin(t*9.+pivot.z);
 }else if(m==2.){
 float a=t*.72+pivot.x;
 p.xy=pivot.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;
 }else if(m==3.){
 float b=sin(pivot.x*7.+t*4.2);
 p.y+=.63*sin(t+pivot.z)+abs(q.x)*(.42*b+.04);
 p.x+=sin(t*.23+pivot.z)*4.;
 p.z+=t*4.;
 }else if(m==4.){
 p.y+=.16*sin(1.9*t+pivot.x);
 p.z+=pivot.y>1.?t*1.7:t*.55;
 }else if(m==5.){
 p.y+=pos.y>1.?t*.66:.07*sin(t*2.+pos.z);
 p.x+=sin(pos.z+t*.7)*.38;
 }else if(m==6.){p.x+=sin(p.z*5.+t*4.)*.16;}
 vec3 rel=p*vec3(1.,mir,1.)-eye.xyz;
 float dst=length(rel);
 vec3 d=vec3(dot(rt.xyz,rel),dot(up.xyz,rel),dot(fw.xyz,rel));
 uv=vec2(0.);
 if(attr.x>=10.){d.xy+=attr.yz;uv=sign(attr.yz);}
 gl_Position=vec4(d.x/asp/tanf,d.y/tanf,d.z*1.00018-.16,d.z);
 vec3 cool=color4(vec3(.91,.74,.87),vec3(.96,1.,1.),vec3(.98,.85,.94),vec3(.31,.42,.69));
 vec3 C=color*cool;
 if(color.r>1.24&&color.b<.88)C=color;
 C+=ch>2.5?vec3(.01,.02,.062):vec3(.045,.039,.1);
 float fog=1.-exp(-dst*(ch<.5?.004:ch>2.5?.0033:.0037));
 C=mix(C,haze(),fog*.86);
 if(p.y<.42)C*=.76+max(0.,p.y)*.55;
 if(p.y<3.2&&abs(p.x-30.*cos(p.z/64.))<1.75&&p.z<Z&&p.z>Z-41.)C*=.58;
 if(m==3.) C=mix(C,vec3(.16,.095,.24),.52*max(0.,dot(normalize(rel),sun())));
 if(m==6.) C+=.15*sin(4.*t+p.x*17.);
 
 if(attr.x>=10.)C=color*(1.-fog*.66);
 tint=vec4(C,p.y);
}`
const frag=head+`
in vec4 tint;
in vec2 uv;
out vec4 col;
void main(){
 if(tint.a<0.)discard;
 if(uv.x==0.&&uv.y==0.)col=vec4(tint.rgb,1.);
 else {float d=length(uv);col=vec4(tint.rgb*(exp(-d*5.)+.36*exp(-d*14.)),0.);}
}`
const full=head+`
out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}`
const ocean=head+`
uniform sampler2D art,noiseMap,viewMap,mirrorMap;
in vec2 uv;
out vec4 col;
vec3 sky(vec3 v,vec3 S){
 float angle=atan(v.x,-v.z)-atan(S.x,-S.z);
 float u=abs(fract(angle/6.283185+.25)*2.-1.);
 float h=asin(clamp(v.y,0.,1.));
 float k=clamp(h*1.75,0.,1.);
 vec3 C=texture(art,vec2(u+.0016*sin(t*.29+h*8.),(ch+.991-.983*k)*.25)).rgb;
 C=mix(C,color4(vec3(.175,.158,.49),vec3(.026,.275,.68),vec3(.37,.42,.88),vec3(.016,.029,.16)),smoothstep(.42,.68,h));
 float d=length(v-S);
 float sunDisk=1.-smoothstep(.023,.025,d);
 if(ch>2.5)C+=vec3(.65,.9,1.)*(sunDisk+.44*exp(-d*11.));
 else {C+=vec3(1.,.64,.21)*(.58*exp(-d*9.)+.19*exp(-d*3.5));C=mix(C,vec3(1.,1.,.91),sunDisk);}
 return C;
}
void main(){
 vec2 nd=uv*2.-1.;
 vec3 ray=normalize(fw.xyz+tanf*(rt.xyz*nd.x*asp+up.xyz*nd.y));
 vec3 S=sun();
 vec4 surface=texture(viewMap,uv);
 vec3 c;
 if(surface.a>.999)c=surface.rgb;
 else{
 if(ray.y>=-.0001)c=sky(ray,S);
 else {
 float D=eye.y/(-ray.y);
 vec2 p=eye.xz+D*ray.xz;
 float fade=1.-smoothstep(115.,640.,D);
 vec2 a=mat2(.916,-.4,.4,.916)*p;
 vec2 flow=vec2(.49,.78)*t;
 vec3 r1=texture(noiseMap,(a*vec2(.53,1.6)+flow)*.008).rgb-.5;
 vec3 r2=texture(noiseMap,(a*vec2(1.38,6.4)-flow*1.42+r1.xy*.72)*.009).rgb-.5;
 vec3 r3=texture(noiseMap,(a*vec2(2.7,13.)+flow*2.8+r2.yz*.87)*.017).rgb-.5;
 float small=1.-smoothstep(22.,104.,D);
 vec3 w=r1+r2*.51+small*r3*.36;
 float ripple=sin(a.y*4.4+2.*w.z+t*1.3+a.x*.6);
 vec2 bend=vec2(w.x*.013,w.y*.033+.003*ripple)*fade;
 vec3 rv=normalize(vec3(ray.x,-ray.y,ray.z)+rt.xyz*bend.x*1.9+vec3(0.,bend.y*2.2,0.));
 vec3 reflected=sky(rv,S);
 vec4 obj=texture(mirrorMap,uv+vec2(bend.x,bend.y)*vec2(.47,.48));
 reflected=reflected*(1.-obj.a)+obj.rgb;
 vec3 deep=color4(vec3(.093,.18,.42),vec3(.005,.48,.55),vec3(.14,.31,.64),vec3(.013,.055,.18));
 float fres=clamp(.91+ray.y*.83+w.y*.085,.28,.94);
 c=mix(deep,reflected,fres);
 float line=abs(dot(normalize(ray.xz),vec2(S.z,-S.x)));
 float lit=max(0.,dot(normalize(ray.xz),normalize(S.xz)));
 float road=exp(-line*9.)*lit;
 vec3 gold=ch>2.5?vec3(.27,.61,1.):vec3(1.,.64,.25);
 c+=gold*road*(.13+.14*w.z)*(.99-obj.a*.8);
 float flash=smoothstep(.52,.76,w.y+.16*ripple+w.x*.22+road*.47);
 c+=gold*flash*(road*1.34+.13)*fade;
 c+=vec3(.88,.95,1.)*smoothstep(.71,.93,w.x+ripple*.17+r3.y*.15)*fade*.7;
 float z=round(p.y/12.)*12.;
 float dist=length(p-vec2(30.*cos(z/64.),z));
 c+=vec3(.56,.68,.69)*(1.-smoothstep(.03,.145,abs(dist-1.36-.16*w.x-.09*sin(t*3.+z))))*fade*.75;
 c=mix(c,haze(),.29*smoothstep(101.,721.,D));
 }
 c=c*(1.-surface.a)+surface.rgb;
 }
 float glint=max(0.,dot(ray,S));
 c+=vec3(1.,.51,.23)*pow(glint,58.)*(ch<.5?.13:.033);
 c*=1.047-.109*dot(nd,nd);
 c+=vec3(.94,.45,.11)*smoothstep(.99915,1.,glint)*.32;
 c=clamp(c,0.,1.);
 c+=.021*(texture(noiseMap,gl_FragCoord.xy/128.).r-.5);
 col=vec4(c,1.);
}`
function noise(){let data=new Uint8Array(128*128*4),s=237;for(let i=0;i<data.length;i++){s=(1664525*s+1013904223)>>>0;data[i]=s>>>24}return data}
function camera(ch,t,asp,choice=-1){
 let Z=t*8-48, shot=choice<0?[[0,1,2],[3,4,1],[5,2,6],[1,4,0]][ch][min(2,Math.floor(t/4))]:choice
 let u=choice<0?t%4/4:t/12
 let p=(x,y,d)=>[rail(Z+d)+x,y,Z+d],at=p(1,4,-13),eye=p(24,9,15),fov=43
 switch(shot){
 case 0:eye=p(23-u*5,9.2-u*2.6,15+u*2);at=p(3.5-u*2,5.35,-14);fov=40;break
 case 1:eye=p(9+u*10,1.07+u*2.3,11+u*4);at=p(0,5,-8);fov=46;if(ch===1){eye=p(-17+u*7,7-u*5,18);at=p(1,6,-11)}break
 case 2:eye=p(35+u*21,19+u*17,21-u*26);at=p(-7,5+u*3,-16);fov=48;if(ch===2){eye=p(63-u*24,37-u*25,-23+u*36);at=p(-9,11,-19);fov=54};break
 case 3:eye=p(26,6+u*8,-8-u*25);at=p(-3,8,-19);fov=57;break
 case 4:eye=p(0,8.1+u*1.5,-14+u*15);at=p(-1,6,27);fov=59;break
 case 5:eye=[41,3.3+u*4,-26];at=p(-3,9.7,-10);fov=58;break
 case 6:eye=p(-19-u*13,9+u*8,-56+u*9);at=p(1,8,-18);fov=50;break
 }
 if(asp<1.24&&shot===0){
 let mobile=clamp((1.24-asp)/.55)
 eye[2]+=mobile*7
 eye[1]+=mobile*1.5
 at[0]+=mobile*clamp((t-3)/3)*1.25
 fov+=mobile*6
 }
 return {eye,at,fov,Z,shot}
}
function uniforms(ch,t,asp,cam=camera(ch,t,asp)){
 let {eye,at,fov,Z}=cam,unit=a=>shade(a,1/Math.hypot(...a))
 let fw=unit(at.map((x,i)=>x-eye[i])),rt=unit([-fw[2],0,fw[0]]),up=[rt[2]*fw[1],rt[0]*fw[2]-rt[2]*fw[0],-rt[0]*fw[1]]
 up=shade(up,-1)
 return {eye:[...eye,1],fw:[...fw,Math.tan(fov*PI/360)*max(1,1.30/asp)],rt:[...rt,asp],up:[...up,1],param:[t,ch,Z,1]}
}
