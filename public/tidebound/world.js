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
 // Multi-scale coastline, talus slopes and distant haze
 function mountainNoise(i,n,s){
 let j=i*n,hash=b=>{let v=sin(((b%n+n)%n)*15.247+s*211.4)*28755.749;return v-Math.floor(v)}
 let a=Math.floor(j),p=j-a
 return mix(hash(a),hash(a+1),p*p*(3-2*p))}
 const blend=(a,b,k)=>rgb(a).map((v,i)=>mix(v,rgb(b)[i],k))
 const seaCliffs=[['956585','6b5076','463e69','243655'],['6487a7','376585','254e77','225f66'],['bb85a7','836697','53649a','375482'],['294482','252975','132258','111737']][scene]
 for(let a=0;a<4;a++){
 let N=lightweight?640:1152,prev
 let shore=seaCliffs[a]
 for(let j=0;j<=N;j++){
 let f=j/N,angle=f*tau,n=k=>mountainNoise(f,k,a+1),D=[655,538,419,313][a]+(n(11)-.5)*45
 let mass=clamp((n(7)+n(19)*.36-.16)*1.16)
 let H=(.12+.88*mass)*(n(32)*.29+n(69)*.159+n(201)*.10+n(403)*.055+.465)*[92,69,47,28][a]*(scene===0?.75:1)
 H*=1-.97*max(0,cos(angle-3.69))**16
 H=Math.max(.08,H-2*a)
 let row=[],luminance=clamp(n(67)*.75+n(211)*.4)
 for(let k=0;k<=4;k++){
 let u=k/4,d=D+u*H*.48-(1-u)*23+sin(17*angle)*7
 let ht=u*H*(1+sin(PI*u)*(.13*sin(angle*39+u*2)+.047*sin(angle*115))) 
 let X=d*sin(angle),Z=d*cos(angle),p=[X,ht-.14,Z]
 let c=blend(shore,scene===3?'6097be':'ffdfcb',(.032+luminance*.208)*u+.36*(1-u)**3)
 row.push([p,c])
 if(prev&&k){let V=s=>v(s[0],s[1])
 V(prev[k-1]);V(row[k-1]);V(row[k]);V(prev[k-1]);V(row[k]);V(prev[k])}
 }
 if(a===3&&H>8&&j%2===0){
 let [P]=row[4];tri([P[0]-1.5,P[1]-1,P[2]],[P[0]+1.5,P[1]-1,P[2]],[P[0],P[1]+1.8*n(449),P[2]],shore)}
 prev=row}}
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
 // Each body section is a closed filleted ring, including the cab ends.
 function shell(y,bottom,h,top,length,c,radius=.29){
 function V(j,y,w){
 let a=PI*.5*(Math.floor(j/6)+j%6/5),u=j%24
 return [(u<6||u>=18?1:-1)*(w-radius)+cos(a)*radius,y,Z+(u<12?1:-1)*(length-radius)+sin(a)*radius]}
 for(let j=0;j<24;j++){
 let a=j+1,k=.87-.12*cos(PI*.5*(Math.floor(j/6)+j%6/5))+.085*sin(j*.29)
 quad(V(j,y,bottom),V(a,y,bottom),V(a,y+h,top),V(j,y+h,top),c,k*.94,k*1.11)
 tri(V(j,y+h,top),V(a,y+h,top),[0,y+h,Z],c,1.12)
 }}
 B(0,3.04,0,2.58,.43,12.96,ink)
 shell(3.08,1.32,.21,1.5,6.58,'14415a')
 shell(3.29,1.5,.87,1.52,6.61,'11828a')
 shell(4.16,1.52,1.67,1.49,6.61,'fff1cc')
 for(let [y,c,h] of [[3.27,'4ca9a5',.054],[3.4,'95d7c5',.045],[4.08,'ffd47d',.047],[4.19,'cc7546',.04],[5.73,'bd7543',.035],[5.82,'394150',.113]])shell(y,1.535,h,1.54,6.628,c)
 shell(5.92,1.555,.17,1.49,6.65,'8e8b85')
 shell(6.09,1.49,.17,1.18,6.55,'929691')
 shell(6.26,1.18,.045,.96,6.39,'acaaa0')
 for(let j of [-1,1]){
 B(j*1.26,6.239,0,.032,.045,12.5,'ded8bf')
 B(j*1.29,6.23,0,.034,.041,12.5,ink)
 for(let k=-6;k<=6;k++)B(j*.76,6.313,k*.98,1.03,.035,.026,'686979')
 }
 for(let t of [-4.15,4.15]){
 B(0,6.33,t,1.54,.12,1.74,'4e5058');B(0,6.46,t,1.45,.19,1.65,'c9c0aa')
 for(let j=-4;j<=4;j++)B(0,6.565,t+j*.152,1.22,.015,.088,steel)}
 if(car===1){
 for(let j of [-1,1]){
 for(let t of [-.8,.8]){cyl(.55*j,6.29,Z+t,.086,.08,.21,'534347',6);cyl(.55*j,6.44,Z+t,.118,.118,.07,milk,6)}
 B(.54*j,6.58,0,.085,.1,2.27,ink)
 for(let u of [-1,1]){
 let a=[.51*j,6.61,Z],b=[.44*j,7.23,Z+u*1.13],c=[.38*j,7.86,Z]
 beam(a,b,.042,ink);beam(b,c,.033,'763c39')}}
 B(0,7.9,0,2.18,.055,.14,ink)
 }else for(let k=-1;k<2;k++){
 B(0,6.42,k*1.75,1.18,.25,.7,'615f63');B(0,6.56,k*1.75,1.25,.06,.75,'bcad93')}
 function panel(X,y,z,w,h,d,c,k=1){
 let point=(a,b)=>[X,y+b,Z+z+a]
 quad(point(-w/2,-h/2),point(w/2,-h/2),point(w/2,h/2),point(-w/2,h/2),c,k,k*d)}
 function badge(x,y,z,s){
 cyl(x,y,Z+z,.31,.31,.049*s,'c59b56',24,2);cyl(x,y,Z+z+.05*s,.268,.268,.018*s,'93362e',24,2)
 for(let j=-1;j<=1;j+=2){
 let P=(a,b)=>[x+j*a,y+b,Z+z+.074*s]
 tri(P(0,-.082),P(.209,.115),P(.052,.083),'fff4cc')
 tri(P(.032,-.095),P(.185,.025),P(.092,-.085),'ffd36c')}}
 for(let s of [-1,1]){
 for(let j of [-4.4,4.4]){
 B(0,2.89,j,2.59,.41,2.61,dark)
 for(let l of [j-.78,j+.78]){
 cyl(.61*s,2.815,Z+l,.394,.394,.44*s,'192539',16,0)
 cyl(1.05*s,2.815,Z+l,.303,.303,.051*s,'545264',16,0)
 cyl(1.101*s,2.815,Z+l,.184,.184,.19*s,'262335',10,0)
 cyl(1.296*s,2.815,Z+l,.11,.11,.05*s,'89796d',10,0)}
 B(1.3*s,2.99,j,.1,.12,2.38,steel)
 B(1.28*s,2.79,j,.12,.099,1.03,'443948')
 for(let i=-2;i<=2;i++)B(1.294*s,2.94,j+i*.108,.2,.275,.052,'8a7e71')}
 for(let j of [-1,1]){B(s*1.05,2.862,1.43*j,.56,.51,1.95,'393744')
 for(let k=-4;k<=4;k++)B(s*1.34,2.86,1.43*j+.154*k,.024,.28,.035,steel)}
 for(let j=-4;j<=4;j++){
 let t=j*1.375,door=abs(j)===3
 if(door){
 B(1.538*s,4.51,t,.054,2.55,1.34,'2a3042')
 for(let a of [-1,1]){
 let z=t+a*.316
 panel(1.57*s,4.52,z,.59,2.44,1.1,'f5daa6')
 panel(1.573*s,3.78,z,.59,.86,1.13,'167786')
 panel(1.575*s,3.42,z,.59,.043,1,'b8e7c3')
 B(s*1.592,4.081,z-a*.211,.035,.34,.031,'f7ce78')
 panel(1.58*s,4.93,z,.436,1.1,.8,ink)
 panel(1.582*s,4.93,z,.356,1.02,.46,scene===3?'ffd899':'968d95')}
 B(1.57*s,3.214,t,.185,.066,1.47,'b99b74')
 continue}
 let x=1.541
 function P(z,h,d=.007){return [(x+d)*s,h,Z+z+t]}
 panel(x*s,4.944,t,1.212,1.32,1.1,'75524a')
 panel((x+.002)*s,4.944,t,1.14,1.24,1.1,'182638')
 let pane=scene===3?[1.37,1.13,.64]:scene===1?[.47,.72,.82]:[1.13,.73,.5]
 panel((x+.004)*s,4.944,t,1.059,1.124,.46,pane)
 panel((x+.006)*s,5.455,t,1.012,.072,1,scene===3?light:'ffdf9e')
 panel((x+.012)*s,5.29,t,1.102,.032,1,'6c4b46')
 if((car+j+6)%3===0){
 let C=scene===3?'cb7846':'c28b6f'
 quad(P(-.53,5.48),P(-.23,5.48),P(-.435,4.79),P(-.53,4.37),C,.65,1.08)
 quad(P(.53,5.48),P(.31,5.48),P(.45,4.72),P(.53,4.37),C,.65,1.08)}
 for(let q of [-.27,.27]){
 let c='4c4151'
 panel((x+.009)*s,5.35,t+q,.021,.24,1,c)
 if(!lightweight)for(let k=0;k<8;k++){
 let a=tau*k/8,b=a+PI/4,Q=a=>P(q+cos(a)*.049,5.184+sin(a)*.06,.015)
 beam(Q(a),Q(b),.006,'724832')}}
 if(r()<.72){
 let L=rand(-.27,.25),H=rand(4.65,4.92),hair=choose(['2d2531','402f39','493034','553c39']),coat=choose(['293747','383744','512d36','224859']),rev=choose([-1,1])
 function Q(a,b){return P(L+a*rev,H+b,.034)}
 function oval(a,b,w,h,c){
 for(let i=0;i<14;i++){let q=i*tau/14,p=q+tau/14
 tri(Q(a,b),Q(a+w*cos(q),b+h*sin(q)),Q(a+w*cos(p),b+h*sin(p)),c)}}
 oval(0,-.015,.114,.143,'bf825e')
 tri(Q(.058,0),Q(.147,-.04),Q(.068,-.075),'c99166')
 oval(-.028,.044,.133,.135,hair)
 oval(-.09,-.006,.076,.137,hair)
 if(r()<.42)oval(-.147,.087,.074,.077,hair)
 else if(r()<.43){oval(0,.09,.203,.031,'b87042');oval(-.024,.135,.126,.071,'ce9456')}
 quad(Q(-.06,-.085),Q(.058,-.08),Q(.06,-.194),Q(-.081,-.18),hair)
 quad(Q(-.218,4.386-H),Q(.208,4.386-H),Q(.153,-.21),Q(-.17,-.185),coat)
 oval(-.014,-.226,.176,.079,coat)
 if(r()<.45)quad(Q(-.123,-.114),Q(.08,-.13),Q(.113,-.19),Q(-.138,-.165),'b44432')
 }
 panel((x+.04)*s,4.418,t,1.16,.048,1,'775759')
 panel((x+.04)*s,4.368,t,1.17,.022,1,'ffdfa2')
 }
 for(let j of [-1,1]){
 B(s*1.55,3.688,j*5.63,.034,.29,.66,'164758')
 for(let u=-2;u<=2;u++)panel(s*1.572,3.68,j*5.63+u*.088,.022,.153,1,'ffce74')
 B(s*1.54,4.78,j*6.11,.038,1.47,.037,'ccab83')}
 for(let j of [-1,1]){panel(s*1.54,3.68,j*.47,.91,.044,1,'ffce6e');panel(s*1.54,3.60,j*.36,.68,.027,1,'ffce6e')}
 if(car<2)for(let k=-2;k<=2;k++)B(0,4.42,-6.78+k*.08,2.38+(k%2===0?.08:0),2.62,.087,k%2===0?'574f54':dark)
 if(car===(s===1?0:2)){
 let front=(x,y,w,h,q,c,k=1)=>{
 let a=Z+q*s;quad([x-w*.5,y-h*.5,a],[x+w*.5,y-h*.5,a],[x+w*.5,y+h*.5,a],[x-w*.5,y+h*.5,a],c,k,k*.79)}
 for(let j of [-1,0,1]){
 let x=j*.84,w=j===0?.644:.827
 front(x,4.95,w+.078,1.265,6.635,ink)
 front(x,4.95,w,1.181,6.64,'baa485')
 front(x,4.95,w-.055,1.118,6.648,'334761',1.26)
 front(x,4.59,w-.055,.308,6.65,'5c6678')
 front(x,5.376,w-.055,.038,6.657,ink)
 if(j){beam([x-.25,4.388,Z+6.672*s],[x+.18,4.87,Z+6.672*s],.019,dark)
 beam([x-.048,4.57,Z+6.674*s],[x+.38,4.885,Z+6.674*s],.022,ink)}
 }
 B(0,5.81,6.645*s,1.46,.353,.104,'987148')
 front(0,5.81,1.387,.287,6.703,'23243c')
 // Five tiny route glyphs cut into the illuminated roll sign
 let digits=[0x757,0x2b6,0x75d,0x572,0x757]
 for(let j=-2;j<=2;j++)for(let b=0;b<12;b++)if((digits[j+2]>>b)&1)front(j*.204+(b%3-1)*.044,5.875-(b/3|0)*.044,.039,.043,6.712,light)
 B(0,3.103,6.63*s,2.63,.183,.224,ink)
 B(0,2.944,6.752*s,.547,.34,.264,dark)
 for(let j of [-1,1]){
 B(j*.838,3.19,6.7*s,.77,.063,.092,'e0bc86')
 cyl(j*1.023,3.714,Z+s*6.6,.243,.243,.102*s,ink,24,2)
 cyl(j*1.023,3.714,Z+s*6.706,.208,.206,.042*s,'f7be74',24,2)
 cyl(j*1.023,3.714,Z+s*6.752,.158,.158,.018*s,s>0?light:[2,.15,.1],24,2)
 glow(j*1.023,3.714,Z+s*6.81,1.36,s>0?[1,.69,.33]:[.68,.06,.01])
 beam([j*1.29,5.042,Z+s*6.5],[j*1.64,5.32,Z+s*6.73],.024,ink)
 B(j*1.67,5.19,s*6.74,.17,.33,.053,ink)}
 badge(0,3.932,6.632,s)
 }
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
 // Stacked weathered stone terraces. The garden is built around a living tree.
 function crown(x,y,z,w,h,d,base,num=7){
 let seed0=seed
 orb(x,y,z,w*.8,h*.83,d*.8,base,7,.08)
 for(let j=0;j<num;j++){
 let a=j*2.39996,u=sqrt((j+.5)/num),k=rand(.32,.53),b=sin(j*1.78)*.15+.54-u*.63
 let X=x+cos(a)*u*w*.82,Y=y+h*b,Z=z+sin(a)*u*d*.82
 let c=blend(base,'bed76a',clamp(.09+b*.52-.088*sin(a)))
 if(lightweight&&j>=6){for(let q=0;q<55;q++)r();continue}
 orb(X,Y,Z,w*k,h*k,d*k,c,5,.083)
 }
 seed=seed0
 for(let j=0;j<num*4;j++){
 let a=j*2.4,u=sqrt(r()),X=x+w*u*cos(a),Y=y+h*(.83*sqrt(1-u*u)+rand(-.33,.12)),Z=z+d*u*sin(a)
 let c=blend(base,'fff783',rand(.13,.52)),q=rand(.024,.079)*w
 if(!lightweight||j%2===0)quad([X-q,Y,Z],[X+q*.21,Y-q*.24,Z-q*.4],[X+q,Y+q*.45,Z],[X+.24*q,Y+q*.76,Z+q*.5],c,.69,1.03)}
 }
 function arbor(x,y,z,K){
 const trunk='6a4d3a'
 cyl(x,y,z,K*3.2,K*1.32,K*12,trunk,12)
 for(let j=0;j<11;j++){
 let a=j*2.4,b=rand(4,10)*K,dx=cos(a),dz=sin(a)
 let p=[x,y+K*4,z],q=[x+dx*3*K,y+.45*K,z+dz*3*K]
 beam(p,q,.86*K,trunk);beam(q,[x+b*dx,y-.15*K,z+b*dz],.49*K,'795d39')
 }
 for(let j=0;j<13;j++){
 let a=j*2.4,b=rand(9,17)*K,dx=cos(a),dz=sin(a)
 let h=(j<8?rand(13,17):rand(18,22))*K;if(j>=8)b*=.64
 let X=x+b*dx,Y=y+h,Z=z+b*dz
 let q=[x+b*.48*dx,Y-4*K,z+b*.48*dz]
 beam([x,y+K*(j<8?6:10),z],q,1.01*K,trunk);beam(q,[X,Y,Z],.51*K,trunk)
 crown(X,Y,Z,rand(5,9)*K,rand(3.9,6.2)*K,7*K,choose(['246044','215448','477c3d','396833']),13)}
 crown(x,y+22*K,z,10*K,6.8*K,11*K,'4b873e',17)
 let saved=seed
 for(let j=0;j<125;j++){
 let a=j*2.4,q=sqrt(r()),X=x+cos(a)*K*21*q,Z=z+sin(a)*K*20*q,Y=y+K*(26-q*q*10+rand(-2,1))
 let col=blend('1f5844','9fbf47',clamp((Y-y)/K*.056-.58+.22*sin(a)))
 if(!lightweight||j%4===0)orb(X,Y,Z,K*rand(1.7,4.4),K*rand(1.5,3.2),K*3,col,5,.13)}
 seed=saved
 
 }
 function city(x,z,Y,R){
 let K=R/30,main=R===30,lod=main?1:.72
 const ring=(y,b,t,h,c,n=40)=>cyl(x,Y+y*K,z,b*K,t*K,h*K,c,n)
 let stone='c99c73',moss='446643'
 for(let [y,b,t,h,c] of [[-13,1,11,4,'444251'],[-9,11,16,3,'564754'],[-6,16,17.5,.77,'b38a61'],[-5.23,17,17,3.5,'605258'],[-1.8,18,22,3,'786460'],[1,23,25,2.7,'b18d6c'],[3.6,26,26.3,.95,'d2b18e'],[4.4,26,26,6.1,stone],[10.4,26,27,.72,'ffda9a'],[11,27.1,26,1.2,moss],[12,26,25,.55,'75a452'],[12.45,19,19,3.8,'c3a47c'],[16.2,19.64,19.64,.7,'edd5a3'],[16.9,19.7,18,1,'638548']])ring(y,b,t,h,c)
 let pos=(a,d,b,h)=>[x+(cos(a)*d-sin(a)*b)*K,Y+h*K,z+(sin(a)*d+cos(a)*b)*K]
 for(let [y,d] of [[1,23],[3.37,26.4],[4.56,26.4],[10.34,26.5],[12.08,26.65],[16.3,19.65]]){
 ring(y,d,d,.21,'765748');ring(y+.23,d+.15,d+.15,.13,'ffda92')}
 for(let j=0;j<74;j++){
 let a=j*2.4,d=rand(12,22),u=rand(2.2,7.4)
 let [X,U,Z]=pos(a,d,0,-1.1)
 orb(X,U,Z,rand(1.2,3)*K,u*.47*K,rand(1.1,3)*K,choose(['5d5649','5b6d43','494441','625749']),5,.19)
 let l=rand(2,9)
 for(let k=0;k<5;k++){
 let d=23-.46*l*k/5
 let P=pos(a,d,.45*sin(k),2.2-l*k/5),Q=pos(a+.012,d-.37,.5*sin(k+1),2.2-l*(k+1)/5)
 beam(P,Q,.112*K,'2e5337')
 if(k%2===0)tri(P,Q,[P[0]+1.11*K,P[1]-.71*K,P[2]-.63*K],'70a048')
 }}
 for(let j=0;j<42;j++){
 let a=tau*j/42
 let arch=(D,H,W,L,steps)=>{
 let pt=(b,h,q=0)=>pos(a,D+q,b,H+h)
 quad(pt(-W,0),pt(W,0),pt(W,L),pt(-W,L),'393743',.62,.89)
 for(let u=0;u<steps;u++){
 let A=PI*u/steps,B=A+PI/steps
 let P=(t,r,e)=>pt(cos(t)*r,L+sin(t)*r,e)
 tri(P(A,W,0),P(B,W,0),pt(0,L),'383846')
 quad(P(A,W,.04),P(B,W,.04),P(B,W+.32,.04),P(A,W+.32,.04),'ffe1a4',.73,1)}
 for(let s of [-1,1])beam(pt(s*(W+.17),0,.14),pt(s*(W+.17),L,.14),.148*K,'f2c78e')
 }
 arch(26.13,4.75,1.28,3.52,main?8:5)
 if(j%2===0)arch(19.13,12.48,.87,2.17,5)
 if(j%3===1)arch(17.15,-5.1,.49,2.17,4)
 let [X,U,Z]=pos(a,24,0,12)
 crown(X,U+K*.6,Z,rand(1.4,3.9)*K,rand(1.3,3)*K,2.4*K,choose(['437444','528345','618445']),4)
 let D=rand(13,19),h=rand(3,7),p=pos(a,D,0,-.24)
 cyl(p[0],p[1],p[2],rand(2,4)*K,.18*K,-h*K,choose(['675457','645660','50434e']),6)
 for(let u of [-1,1]){
   let pt=pos(a,26.27,1.86*u,9.4)
   if(j%2===0){let N=pos(a,26.46,1.87*u,7.11);beam(pt,N,.069*K,'603028')
   orb(N[0],N[1],N[2],.24*K,.37*K,.24*K,light,4,0)}}
 if(j%3)for(let s=0;s<5;s++){
 let l=rand(2,10),C=choose(['396035','5f8739','456331'])
 let p=pos(a,26.72,s*.56,11.9),q=pos(a,26.7,s*.56+.28,11.9-l)
 tri(p,pos(a,26.69,s*.56+.8,11.9),q,C)
 if(j%4===0)beam(q,pos(a,24.9,s*.56,7-l),.07*K,C)}
 }
 for(let j=0;j<16;j++){
 let a=j*tau/16,[X,U,Z]=pos(a,16.52,0,17.48),H=rand(2.6,6.9)*K
 if(j%4===0){
 let lift=(j===4||j===0?5:2)*K
 cyl(X,U,Z,2.85*K,2.65*K,lift,'c7a477',12)
 U+=lift
 cyl(X,U,Z,2.65*K,2.53*K,6*K,'d9b68b',18)
 for(let h0 of [-1.7,.1,2.72,5.73]){cyl(X,U+h0*K,Z,2.89*K,2.83*K,.24*K,'a77951',18)
 cyl(X,U+(h0+.25)*K,Z,2.87*K,2.82*K,.12*K,'ffce88',18)}
 for(let q=0;q<9;q++){
 let A=q*tau/9;box(X+cos(A)*2.61*K,U+.98*K,Z+sin(A)*2.61*K,.34*K,.95*K,.34*K,'543834')}
 
 for(let b=0;b<10;b++)box(X+K*2.45*cos(tau*b/10),U+4.28*K,Z+K*2.45*sin(tau*b/10),.56*K,1.95*K,.56*K,ink)
 cyl(X,U+6*K,Z,3.1*K,3*K,.5*K,'594546',14)
 for(let [t,b,n] of [[0,3,2.6],[.6,2.6,1.75],[1.2,1.75,.45]])cyl(X,U+(6.45+t)*K,Z,b*K,n*K,.65*K,'418887',12)
 cyl(X,U+8*K,Z,.076*K,.07*K,3.5*K,'c27435',5)
 tri([X,U+11.5*K,Z],[X+K*2.6,U+10.9*K,Z-.5*K],[X,U+10.4*K,Z],wine)
 }else{
 house(X,U-.5*K,Z,4.6*K,H,4.2*K,choose(['b14423','3b7778','92322c']),'ffdda0')
 }
 }
 arbor(x,Y+17*K,z,K*1.04)
 for(let a of [1.38,2.62,-.59]){
 let h=Y+12.56*K
 for(let j=0;j<15;j++){
 let b=(j-7)*.27,X=pos(a,26.4,b,0),L=rand(1.6,4.8),C=choose(['8bdbe6','c1fff9','8acddd','ecffef'])
 if(a!==1.38&&j>5)break
 anim(6,X[0],h,X[2])
 let W=(u,s)=>{let d=26.1+L*sqrt(u)+u*1.54,P=pos(a,d,b+s*(.4+.24*u),0);P[1]=h*(1-u);return P}
 for(let k=0;k<9;k++)quad(W(k/9,0),W(k/9,1),W((k+1)/9,1),W((k+1)/9,0),C,1.13-.025*k,.98-.017*k)
 anim()
 let [A,_,B]=W(1,0);orb(A,.44,B,1.72,rand(.62,1.48),1.48,'c4e6ed',5,.21)
 }
 }
 }
 for(let [x,z,Y,R] of [[-38,-103,21,30],[48,-151,19,14],[-68,52,29,22],[109,54,26,19],[9,158,24,24]])city(x,z,Y,R)
 for(let j=0;j<6;j++){
 let x=[-100,89,-92,52,-119,4][j],y=[38,35,18,42,28,24][j],z=[-90,72,108,-112,-60,112][j]
 anim(4,x,y,z)
 orb(x,y,z,3.8,3.7,9.7,'f9ca93',20,0)
 for(let u of [-1,1]){
 cyl(x,y,z+u*2.86,3.66,3.5,.7*u,'bb4a2c',20,2)
 beam([x+u*3,y-2,z],[x+u,y-4.48,z],.068,'602f31')
 tri([x,y,z-6],[x+u*5,y,z-10],[x,y,z-9],wine)}
 tri([x,y+1,z-6],[x,y+4,z-9],[x,y,z-10],wine)
 box(x,y-4.15,z,1.9,1.32,5.38,'764029')
 for(let b=-2;b<=2;b++)box(x,y-4,z+b*.85,1.98,.58,.6,light)
 anim()}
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
 for(let j=0;j<36;j++){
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
out vec4 material;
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
 }else if(m==6.){p.x+=sin(p.z*4.+t*4.+p.y*.32)*.084;}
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
 float fog=1.-exp(-dst*(ch<.5?.00345:ch>2.5?.0024:.00295));
 C=mix(C,haze(),fog*.77);
 if(ch>1.5&&ch<2.5&&p.y>10.&&dst<290.)C=mix(C,color*.93+.036,.27*(1.-smoothstep(105.,245.,dst)));
 if(p.y<.42)C*=.76+max(0.,p.y)*.55;
 if(p.y<3.2&&abs(p.x-30.*cos(p.z/64.))<1.75&&p.z<Z&&p.z>Z-41.)C*=.58;
 if(m==3.) C=mix(C,vec3(.16,.095,.24),.52*max(0.,dot(normalize(rel),sun())));
 if(m==6.) C+=.12*sin(8.*t+p.x*17.+p.y*.66)+.1*cos(11.*t+p.z*21.+p.y*.74);
 
 if(attr.x>=10.)C=color*(1.-fog*.66);
 tint=vec4(C,p.y);material=vec4(pos,m);
}`
const frag=head+`
in vec4 tint;
in vec4 material;
uniform sampler2D noiseMap;
in vec2 uv;
out vec4 col;
void main(){
 if(tint.a<0.)discard;
 if(uv.x==0.&&uv.y==0.){
 vec3 C=tint.rgb;
 vec3 p=material.xyz;
 vec2 st=vec2(p.x*.77+p.z*.61,p.y+.056*p.z);
 float framing=1.-smoothstep(130.,300.,length(p-eye.xyz));
 if(material.w==0.){
 float n=texture(noiseMap,st*vec2(.045,.081)).x;
 float bush=texture(noiseMap,st*.018).y;
 n=mix(n,texture(noiseMap,vec2(p.z*.04-p.x*.038,p.y*.075+p.x*.021)).b,.5);
 if(ch>1.5&&ch<2.5&&p.y>9.){
 if(C.g>C.r*.973&&C.b<C.g*1.08){
 float leaf=smoothstep(.51,.74,n)*smoothstep(.36,.83,bush);
 C*=.81+.25*bush+.15*n;
 C+=vec3(.23,.25,.064)*leaf;
 }else if(C.r>C.g*1.08){
 float y=p.y*1.65,x=(p.x+p.z)*.81+.5*mod(floor(y),2.);
 float seam=1.-smoothstep(.0,.066,min(fract(x),fract(y)));
 float stain=texture(noiseMap,vec2(floor(x),floor(y))*.012).r;
 C*=1.+(.068*(n-.5)+.091*(stain-.5)-seam*.092)*framing;
 }
 }else C*=1.+(.06*n+.035*bush-.047)*framing;
 }
 if(material.w==1.){
 float u=fract(p.z/1.375+.5);
 if(abs(p.x)>1.53&&p.y>4.398&&p.y<5.52){
 float sheen=1.-smoothstep(.04,.16,abs(u-.37+.29*(p.y-5.1)));
 C+=vec3(.115,.112,.17)*sheen;
 }
 }
 col=vec4(C,1.);}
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
 float fade=1.-smoothstep(70.,370.,D);
 vec2 a=mat2(.916,-.4,.4,.916)*p;
 vec2 drift=vec2(.48,.69)*t;
 vec2 swell=texture(noiseMap,(a*vec2(.22,.29)+drift*.25)/128.).rg-.5;
 vec2 g=a+vec2(swell.x*.65,swell.y*.52);
 vec3 r1=texture(noiseMap,(g*vec2(.53,1.54)+drift)/128.).rgb-.5;
 vec3 r2=texture(noiseMap,(g*vec2(1.43,4.8)-drift*1.5+r1.xy*.54)/128.).rgb-.5;
 vec3 r3=texture(noiseMap,(g*vec2(3.1,13.)+drift*3.6+r2.yz*.78)/128.).rgb-.5;
 float small=1.-smoothstep(18.,86.,D);
 vec3 w=r1+r2*(.36+.31*small)+small*r3*.32;
 float cap=sin(dot(g,vec2(.19,2.17))+1.35*t+1.1*w.z);
 float chop=sin(dot(g,vec2(-.76,4.2))-1.94*t+1.35*w.y);
 float crest=.45*w.y+.29*w.x+.21*cap+.139*chop+.13*swell.y;
 vec2 bend=vec2(.012*w.x+.004*chop,.041*crest+.008*swell.x)*fade;
 vec3 rv=normalize(vec3(ray.x,-ray.y,ray.z)+rt.xyz*bend.x+vec3(0.,bend.y*1.85,0.));
 vec3 reflected=sky(rv,S);
 vec2 uvR=uv+vec2(bend.x,bend.y)*vec2(.53,.69);
 vec4 obj=texture(mirrorMap,uvR)*.62+.19*(texture(mirrorMap,uvR+vec2(.0007,.0014))+texture(mirrorMap,uvR-vec2(.0007,.0014)));
 reflected=reflected*(1.-obj.a)+obj.rgb;
 vec3 deep=color4(vec3(.09,.18,.42),vec3(.02,.41,.55),vec3(.18,.34,.64),vec3(.014,.062,.17));
 float fres=clamp(.88+ray.y*.93+crest*.12,.27,.96);
 deep+=color4(vec3(.1,.14,.18),vec3(.07,.49,.38),vec3(.12,.22,.24),vec3(.005,.11,.19))*(.51+swell.x)*.81;
 c=mix(deep,reflected,fres);
 float line=abs(dot(normalize(ray.xz),vec2(S.z,-S.x)));
 float lit=max(0.,dot(normalize(ray.xz),normalize(S.xz)));
 float road=exp(-line*11.)*lit*smoothstep(-.72,-.03,ray.y)*(1.-obj.a*.8);
 vec3 gold=ch>2.5?vec3(.27,.61,1.):vec3(1.,.73,.34);
 c+=gold*road*(.21+.07*w.z);
 float flash=smoothstep(.45,.66,crest+road*.38);
 c+=gold*flash*(road*1.31+.11)*fade;
 c+=vec3(.85,.97,1.)*(smoothstep(.49,.59,crest+r3.r*.27)*.34+smoothstep(.64,.75,w.x+.23*cap)*.51)*fade;
 float z=round(p.y/12.)*12.;
 float dist=length(p-vec2(30.*cos(z/64.),z));
 float circles=abs(fract((dist-.12*w.x-t*.38)*1.34)-.5);
 c+=vec3(.56,.68,.69)*((1.-smoothstep(.025,.129,circles))*.52+.1)*fade*(1.-smoothstep(1.,2.93,dist));
 c=mix(c,haze(),.45*smoothstep(101.,721.,D));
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
 let Z=t*8-48, shot=choice<0?[[0,1,2],[3,4,1],[5,7,6],[1,4,0]][ch][min(2,Math.floor(t/4))]:choice
 let u=choice<0?t%4/4:t/12
 let p=(x,y,d)=>[rail(Z+d)+x,y,Z+d],at=p(1,4,-13),eye=p(24,9,15),fov=43
 switch(shot){
 case 0:eye=p(23-u*5,9.2-u*2.6,15+u*2);at=p(3.5-u*2,5.35,-14);fov=40;break
 case 1:eye=p(9+u*10,1.07+u*2.3,11+u*4);at=p(0,5,-8);fov=46;if(ch===1){eye=p(-17+u*7,7-u*5,18);at=p(1,6,-11)}break
 case 2:eye=p(35+u*21,19+u*17,21-u*26);at=p(-7,5+u*3,-16);fov=48;if(ch===2){eye=p(63-u*24,37-u*25,-23+u*36);at=p(-9,11,-19);fov=54};break
 case 3:eye=p(26,6+u*8,-8-u*25);at=p(-3,8,-19);fov=57;break
 case 4:eye=p(0,8.1+u*1.5,-14+u*15);at=p(-1,6,27);fov=59;break
 case 5:eye=[41,3.3+u*4,-26];at=p(-3,10.4,-10);fov=60;break
 case 6:eye=p(-19-u*13,9+u*8,-56+u*9);at=p(1,8,-18);fov=50;break
 case 7:{
 let a=.89+.89*u
 let focus=[ [21,10,-117],[-36,15,-77],[-38,37,-103],[-17,11,0] ][ch],d=[39,56,90,35][ch]
 at=focus;eye=[at[0]+cos(a)*d,at[1]+d*(u*.34-.07),at[2]+sin(a)*d];fov=ch===2?48:41;break}
 case 8:{let z=-7-u*23
 eye=p(8.6,5+sin(u*PI)*1.34,z+3);at=p(0,4.62,z-.38);fov=33;break}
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
