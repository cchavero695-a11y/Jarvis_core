// @ts-nocheck
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {PROJECT} from './data';

// ---- Animaciones: son EXACTAMENTE las mismas funciones que usa la línea de tiempo ----
function springE(p){if(p>=1)return 1;if(p<=0)return 0;return 1-Math.exp(-7*p)*Math.cos(11*p);}

function bezE(x1,y1,x2,y2,p){
  if(p<=0)return 0;if(p>=1)return 1;
  var lo=0,hi=1,t=p,x,i;
  for(i=0;i<22;i++){
    x=3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t;
    if(x<p)lo=t;else hi=t;
    t=(lo+hi)/2;
  }
  return 3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t;
}

function easeP(name,bz,p){
  p=Math.min(1,Math.max(0,p));
  if(name==='linear')return p;
  if(name==='spring')return springE(p);
  if(name==='in')return p*p*p;
  if(name==='spr')return sprE(p*.9,[.3,15]);
  var BZ={c1:[.56,.13,.28,.84],c2:[.33,.1,.09,1],c3:[.64,0,.53,1],c4:[0,.4,.17,1],c5:[.56,0,1,.31],c6:[.33,0,.13,1]};
  if(BZ[name])return bezE(BZ[name][0],BZ[name][1],BZ[name][2],BZ[name][3],p);
  if(name==='s1')return p>=1?1:sprE(p,[.59,8.46]);
  if(name==='s2')return p>=1?1:sprE(p,[.456,8.61]);
  if(name==='expo')return p>=1?1:1-Math.pow(2,-10*p);
  if(name==='quint')return 1-Math.pow(1-p,5);
  if(name==='inout')return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
  if(name==='bez'&&bz)return bezE(bz[0],bz[1],bz[2],bz[3],p);
  return 1-Math.pow(1-p,3);
}

function revealMode(L){return (L.ai==='words'||L.ao==='words')?'words':'chars';}

function cutIndex(text,rv,mode){
  text=String(text);
  if(rv>=1)return text.length;
  if(rv<=0)return 0;
  if(mode==='words'){
    var re=/\S+/g,m,ends=[];
    while((m=re.exec(text)))ends.push(m.index+m[0].length);
    if(!ends.length)return 0;
    var n=Math.ceil(rv*ends.length-1e-9);
    return n<=0?0:ends[Math.min(n,ends.length)-1];
  }
  var total=0;
  for(var ch of text)if(ch!=='\n')total++;
  var k=Math.ceil(rv*total-1e-9);
  if(k<=0)return 0;
  var c=0,i=0;
  for(var ch2 of text){if(ch2!=='\n')c++;i+=ch2.length;if(c>=k)return i;}
  return text.length;
}

function animState(L,t,dur){
  var st={vis:true,o:1,dx:0,dy:0,sc:1,rv:1};
  var s=L.ts||0,e=(L.te==null?dur:L.te);
  if(t<s||t>=e){st.vis=false;return st;}
  var ez=function(p){return easeP(L.ez,L.bz,p);};
  var ds=L.ds==null?80:L.ds;
  var apply=function(type,k,dirIn,p){
    var kk=Math.min(1,Math.max(0,k)),d=ds*(1-k),sg=dirIn?1:-1;
    if(type==='fade'){st.o*=kk;}
    else if(type==='up'){st.dy+=sg*d;st.o*=kk;}
    else if(type==='down'){st.dy-=sg*d;st.o*=kk;}
    else if(type==='left'){st.dx+=sg*d;st.o*=kk;}
    else if(type==='right'){st.dx-=sg*d;st.o*=kk;}
    else if(type==='pop'){st.sc*=.6+.4*k;st.o*=Math.min(1,kk*1.5);}
    else if(type==='zoom'){st.sc*=1.4-.4*k;st.o*=kk;}
    else if(type==='type'||type==='words'){st.rv=Math.min(st.rv,p);}
  };
  var ai=L.ai||'none',ad=Math.max(.01,L.ad==null?.5:L.ad);
  if(ai!=='none'){var p1=Math.min(1,Math.max(0,(t-s)/ad));apply(ai,ez(p1),true,p1);}
  var ao=L.ao||'none',od=Math.max(.01,L.od==null?.4:L.od);
  if(ao!=='none'){var p2=Math.min(1,Math.max(0,(e-t)/od));apply(ao,ez(p2),false,p2);}
  return st;
}

function zoomAt(zs,t){
  var best=null,last=null;
  for(var i=0;i<zs.length;i++){
    var c=zs[i];
    if(t>=c.ts&&t<c.te){
      if(c.zt==='cut')return {z:Math.max(1,c.z1),fx:c.fx||0,fy:c.fy||0};
      var p=(t-c.ts)/Math.max(.01,c.te-c.ts);
      var k=easeP(c.ez,c.bz,p);
      return {z:Math.max(1,Math.max(1,c.z0)+(Math.max(1,c.z1)-Math.max(1,c.z0))*k),fx:c.fx||0,fy:c.fy||0};
    }
    if(t>=c.te){
      if(!last||c.ts>last.ts)last=c;
      if(c.zt!=='cut'&&c.hold!==false){if(!best||c.te>best.te)best=c;}
    }
  }
  /* un corte dura hasta que empiece otro zoom o corte, sin importar su largo en la línea */
  if(last&&last.zt==='cut')return {z:Math.max(1,last.z1),fx:last.fx||0,fy:last.fy||0};
  if(best)return {z:Math.max(1,best.z1),fx:best.fx||0,fy:best.fy||0};
  return {z:1,fx:0,fy:0};
}

function trnState(c,t){
  if(c.trfx){var td=c.trfx.d||1.5;if(t<c.ts||t>=c.ts+td)return null;return {fx:c.trfx,p:(t-c.ts)/td,el:t-c.ts};}
  if(t<c.ts||t>=c.te)return null;
  var p=(t-c.ts)/Math.max(.01,c.te-c.ts),col=c.color||'#000000',ty=c.type||'dip';
  if(ty==='dip')return {color:col,op:1-Math.abs(2*p-1)};
  if(ty==='flash')return {color:'#ffffff',op:Math.pow(1-Math.abs(2*p-1),2)};
  if(ty==='fadeIn')return {color:col,op:1-p};
  if(ty==='fadeOut')return {color:col,op:p};
  if(ty==='wipe'){
    var d=c.dir||'r',a,b;
    if(p<.5){a=0;b=p*2;}else{a=(p-.5)*2;b=1-a;}
    var r={color:col,op:1,l:0,t:0,w:1,h:1};
    if(d==='r'){r.l=a;r.w=b;}else if(d==='l'){r.l=1-a-b;r.w=b;}
    else if(d==='d'){r.t=a;r.h=b;}else{r.t=1-a-b;r.h=b;}
    return r;
  }
  return null;
}

function trfxPaint(ctx,W,H,fx,p,el){
  ctx.clearRect(0,0,W,H);
  if(!fx||p<0||p>=1)return;
  var R=Math.sqrt(W*W+H*H)/2,cx=W/2,cy=H/2,mn=Math.min(W,H);
  var ri=R*1.02*Math.pow(p,.55),ro=R*Math.pow(p/.46,.55),g=R*.2,gf=R*.05;
  var prof=function(r){
    if(r<ri||r>ro)return 0;
    var a=(r-ri)/g;a=a>1?1:a;a=a*a*(3-2*a);
    var b=(ro-r)/gf;b=b>1?1:b;
    return a*b;
  };
  var x,y,i,j,r,a,nx,ny,s;
  var hs=function(a,b,c){var v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
  if(fx.k==='glow'){
    var A=(p<.45?p/.45:1)*(p>.85?(1-p)/.15:1),yc=2.2*(p-.42),gr=ctx.createLinearGradient(0,0,0,H);
    A=A*A*(3-2*A);
    for(i=0;i<=16;i++){var yy=i/16,v=A*Math.exp(-(yy-yc)*(yy-yc)/(2*.09));gr.addColorStop(yy,'rgba(150,72,125,'+v.toFixed(3)+')');}
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    return;
  }
  if(fx.k==='wflash'){
    var w=p<.23?.73*p/.23:.73*Math.pow(1-(p-.23)/.77,2.6);
    ctx.fillStyle='rgba(255,255,255,'+w.toFixed(3)+')';ctx.fillRect(0,0,W,H);
    return;
  }
  if(fx.k==='flash'){
    var tq=Math.floor((el==null?p*(fx.d||.3):el)*24),RED='221,35,61';
    if(p<.25){ctx.fillStyle='rgba('+RED+','+(.9*p/.25).toFixed(3)+')';ctx.fillRect(0,0,W,H);return;}
    if(p<.45){ctx.fillStyle='rgb('+RED+')';ctx.fillRect(0,0,W,H);return;}
    var bh=H/24,nb=24;
    if(p<.7){
      ctx.fillStyle='rgb('+RED+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fafafa';
      for(j=0;j<nb;j++){var x1=W*(.72+.25*hs(j,3,tq)),x0=W*.03*hs(j,9,tq);ctx.fillRect(x0,j*bh,x1-x0,bh+.5);}
      return;
    }
    var q=(p-.7)/.3;nb=40;bh=H/40;
    for(j=0;j<nb;j++){
      if(hs(j,5,tq)<q)continue;
      var o=(hs(j,7,tq)-.5)*W*.12;
      ctx.fillStyle=hs(j,11,tq)<.6?'#fafafa':'rgb('+RED+')';ctx.fillRect(o,j*bh,W,bh+.5);
    }
    return;
  }
  if(fx.k==='pix'){
    s=mn/14;nx=Math.ceil(W/s/2)+1;ny=Math.ceil(H/s/2)+1;
    var tk=Math.floor((el==null?p*(fx.d||1.5):el)*15);
    for(j=-ny;j<=ny;j++)for(i=-nx;i<=nx;i++){
      x=cx+(i-.5)*s;y=cy+(j-.5)*s;r=Math.sqrt((x+s/2-cx)*(x+s/2-cx)+(y+s/2-cy)*(y+s/2-cy));
      a=prof(r);if(a<=0)continue;
      if(hs(i,j,tk)>a*.65)continue;
      ctx.fillStyle='rgba(255,255,255,'+(.3+.7*hs(j,i,tk+7)).toFixed(3)+')';
      ctx.fillRect(x,y,s+.5,s+.5);
    }
    return;
  }
  s=mn/40;nx=Math.ceil(W/s/2)+1;ny=Math.ceil(H/s/2)+1;
  ctx.fillStyle='#ffffff';
  for(j=-ny;j<=ny;j++){
    y=cy+j*s;
    for(i=-nx;i<=nx;i++){
      x=cx+i*s;r=Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy));
      a=prof(r);if(a<=.02)continue;
      ctx.beginPath();ctx.arc(x,y,s*.23*a,0,6.2832);ctx.fill();
    }
  }
}

function trfxBlur(fx,p){
  if(fx&&fx.k==='wflash'&&p>=0&&p<1)return p<.23?.004*p/.23:.004*Math.pow(1-(p-.23)/.77,2);
  if(!fx||fx.k!=='glow'||p<.35||p>.95)return 0;
  return .012*Math.pow(Math.sin(Math.PI*(p-.35)/.6),1.5);
}

function trfxBright(fx,p){if(!fx||fx.k!=='wflash'||p<0||p>=1)return 1;return p<.23?1+.4*p/.23:1+.5*Math.pow(1-(p-.23)/.77,.9);}

function trfxBlend(fx){return fx&&fx.k==='glow'?'screen':'normal';}

function audVol(c,t){
  var v=c.vol==null?1:c.vol,fi=c.fi||0,fo=c.fo||0,k=1;
  if(fi>0)k=Math.min(k,(t-c.ts)/fi);
  if(fo>0)k=Math.min(k,(c.te-t)/fo);
  return Math.max(0,Math.min(1,k))*v;
}

function efxAt(es,t){
  var r={f:'',sc:1,vig:0,vsz:.5,tmp:0,grain:0,ov:[]},i,j,c,env,k,a,ly,L,ty;
  for(i=0;i<es.length;i++){
    c=es[i];if(t<c.ts||t>=c.te)continue;
    env=1;
    if(c.fi>0&&t-c.ts<c.fi){k=(t-c.ts)/c.fi;env=env*k*k*(3-2*k);}
    if(c.fo>0&&c.te-t<c.fo){k=(c.te-t)/c.fo;env=env*k*k*(3-2*k);}
    ly=c.ly&&c.ly.length?c.ly:[{t:c.type,a:c.amt,sz:c.sz,br:c.br,ct:c.ct,sat:c.sat,hue:c.hue,tmp:c.tmp}];
    for(j=0;j<ly.length;j++){
      L=ly[j];ty=L.t;a=(L.a==null?.5:L.a)*env;
      if(ty==='blur'){r.f+=' blur('+(a*40).toFixed(2)+'px)';r.sc=Math.max(r.sc,1+a*40*.004);}
      else if(ty==='vig'){r.vig=Math.max(r.vig,a);r.vsz=L.sz==null?.5:L.sz;}
      else if(ty==='bw')r.f+=' grayscale('+Math.min(1,a).toFixed(3)+')';
      else if(ty==='sepia')r.f+=' sepia('+Math.min(1,a).toFixed(3)+')';
      else if(ty==='grain')r.grain=Math.max(r.grain,a);
      else if(ty==='color'){
        r.f+=' brightness('+(1+(L.br||0)*.5*env).toFixed(3)+') contrast('+(1+(L.ct||0)*.6*env).toFixed(3)+') saturate('+Math.max(0,1+(L.sat||0)*env).toFixed(3)+') hue-rotate('+((L.hue||0)*env).toFixed(1)+'deg)';
        r.tmp+=(L.tmp||0)*env;
      }
      else if(ty==='mblur'||ty==='grad'||ty==='bars')r.ov.push({t:ty,a:a,env:env,L:L});
    }
  }
  return r;
}

function efxCss(r,t){
  var g="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var n=Math.floor(t*12),ov=[],i,o,L,st,A,B,p,wd,f,gr,cl=function(v,lo,hi){return Math.max(lo,Math.min(hi,v));};
  for(i=0;i<r.ov.length;i++){
    o=r.ov[i];L=o.L;
    st={position:'absolute',left:0,top:0,right:0,bottom:0,pointerEvents:'none',display:'block'};
    if(o.t==='mblur'){
      A=L.inv?'rgba(0,0,0,0)':'#000';B=L.inv?'#000':'rgba(0,0,0,0)';
      f=cl(L.ft==null?.5:L.ft,0,1);
      if(L.sh==='l'){
        p=cl(L.cx==null?.5:L.cx,0,1)*100;wd=cl(L.w==null?.2:L.w,0,1)*100;f=f*50;
        gr='linear-gradient('+(L.ang==null?0:L.ang)+'deg,'+B+' 0%,'+B+' '+Math.max(0,p-wd-f).toFixed(1)+'%,'+A+' '+Math.max(0,p-wd).toFixed(1)+'%,'+A+' '+Math.min(100,p+wd).toFixed(1)+'%,'+B+' '+Math.min(100,p+wd+f).toFixed(1)+'%,'+B+' 100%)';
      }else{
        gr='radial-gradient(ellipse '+(cl(L.w==null?.3:L.w,.01,2)*100).toFixed(1)+'% '+(cl(L.h==null?.3:L.h,.01,2)*100).toFixed(1)+'% at '+(cl(L.cx==null?.5:L.cx,0,1)*100).toFixed(1)+'% '+(cl(L.cy==null?.5:L.cy,0,1)*100).toFixed(1)+'%,'+A+' 0%,'+A+' '+((1-f)*100).toFixed(1)+'%,'+B+' 100%)';
      }
      st.backdropFilter='blur('+(o.a*40).toFixed(2)+'px)';st.WebkitBackdropFilter=st.backdropFilter;
      st.maskImage=gr;st.WebkitMaskImage=gr;
    }else if(o.t==='grad'){
      st.opacity=cl(o.a,0,1);if(L.bl)st.mixBlendMode=L.bl;
      st.background=L.sh==='r'
        ?'radial-gradient(circle at '+(cl(L.cx==null?.5:L.cx,0,1)*100).toFixed(1)+'% '+(cl(L.cy==null?.5:L.cy,0,1)*100).toFixed(1)+'%,'+(L.c1||'#fff')+' 0%,'+(L.c2||'rgba(255,255,255,0)')+' '+(cl(L.r==null?.7:L.r,.02,2)*100).toFixed(1)+'%)'
        :'linear-gradient('+(L.ang==null?180:L.ang)+'deg,'+(L.c1||'#000')+','+(L.c2||'rgba(0,0,0,0)')+')';
    }else{
      st.background='linear-gradient('+(L.col||'#000')+','+(L.col||'#000')+') 0 0/100% '+(cl(L.h==null?.1:L.h,0,.5)*100*o.env).toFixed(2)+'% no-repeat,linear-gradient('+(L.col||'#000')+','+(L.col||'#000')+') 0 100%/100% '+(cl(L.h==null?.1:L.h,0,.5)*100*o.env).toFixed(2)+'% no-repeat';
    }
    ov.push(st);
  }
  return {
    vig:{display:r.vig>.001?'block':'none',background:'radial-gradient(ellipse at center, rgba(0,0,0,0) '+(70-r.vsz*50).toFixed(1)+'%, rgba(0,0,0,'+(.95*Math.min(1,r.vig)).toFixed(3)+') 100%)'},
    tmp:{display:Math.abs(r.tmp)>.001?'block':'none',background:r.tmp>0?'rgb(255,140,40)':'rgb(40,120,255)',opacity:Math.min(.6,Math.abs(r.tmp)*.5)},
    grain:{display:r.grain>.001?'block':'none',backgroundImage:g,backgroundSize:'200px 200px',backgroundPosition:((n*53)%200)+'px '+((n*97)%200)+'px',opacity:Math.min(.8,r.grain*.6)},
    ov:ov
  };
}

function sprE(tt,sp){
  if(tt<=0)return 0;var z=sp[0],w=sp[1],wd=w*Math.sqrt(1-z*z);
  return 1-Math.exp(-z*w*tt)*(Math.cos(wd*tt)+z*w/wd*Math.sin(wd*tt));
}

function txfxHtml(fx,text,t,ts,te,lh){
  text=String(text);fx=fx||{};
  var H=lh||1.1,u=fx.u||'char',st=fx.st||0,d=fx.d||0,dl=fx.dl||0,ez=fx.ez||'out',f=fx.f||{},ex=fx.ex||null;
  var E=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');};
  var cl=function(v){return v<0?0:v>1?1:v;};
  var toks=[],m,re=/(\n)|( +)|([^ \n]+)/g;
  while((m=re.exec(text))){toks.push(m[1]?{k:'n',s:m[1]}:m[2]?{k:'s',s:m[2]}:{k:'w',s:m[3]});}
  var nW=0,nC=0,i,j,k;
  for(i=0;i<toks.length;i++)if(toks[i].k==='w'){toks[i].wi=nW++;toks[i].ci=nC;nC+=toks[i].s.length;}
  var n=u==='word'?nW:u==='char'?nC:1;
  var startOf=function(ix){return ts+dl+ix*st;};
  var inP=function(ix){var s0=startOf(ix);if(t<s0)return -1;if(fx.tw||d<=0)return 1;return cl((t-s0)/d);};
  var exP=function(ix,cnt){if(!ex||!(ex.d>0))return 0;var s0=te-ex.d-(cnt-1-ix)*(ex.st||0);if(t<=s0)return 0;return easeP('in',null,cl((t-s0)/ex.d));};
  var look=function(p,q){
    var e=p<0?0:fx.spr?sprE(p*d,fx.spr):easeP(ez,null,p),o0=f.o==null?1:f.o,ef=ex&&ex.f?ex.f:{};
    var eo=p<0?0:fx.od?easeP('out',null,cl(p*d/fx.od)):Math.min(1,e),eb=p<0?0:fx.bd?easeP('out',null,cl(p*d/fx.bd)):e;
    var r={x:(f.x||0)*(1-e),y:(f.y||0)*(1-e),sc:(f.sc==null?1:f.sc)+(1-(f.sc==null?1:f.sc))*e,bl:Math.max(0,(f.bl||0)*(1-eb)),o:p<0?0:o0+(1-o0)*eo};
    if(q>0){r.x+=(ef.x||0)*q;r.y+=(ef.y||0)*q;r.sc*=1+((ef.sc==null?1:ef.sc)-1)*q;r.bl+=(ef.bl||0)*q;r.o*=1+((ef.o==null?1:ef.o)-1)*q;}
    return r;
  };
  var sty=function(r,blk){
    var a=[];if(blk)a.push('display:inline-block');
    if(r.x||r.y||r.sc!==1)a.push('transform:translate('+r.x.toFixed(3)+'em,'+r.y.toFixed(3)+'em) scale('+r.sc.toFixed(4)+')');
    if(r.bl>.002)a.push('filter:blur('+r.bl.toFixed(3)+'em)');
    if(r.o<.999)a.push('opacity:'+Math.max(0,r.o).toFixed(3));
    return a.join(';');
  };
  var out='',last=-1,lastS=ts,shift=0,CW=fx.cw||.52;
  if(fx.rcs&&u==='word'){for(i=0;i<toks.length;i++)if(toks[i].k==='w'){var pr=inP(toks[i].wi),er=pr<0?0:easeP(ez,null,pr);shift+=(1-er)*(toks[i].s.length+1)*CW/2;}}
  var hidden=function(p){return p<0&&(fx.tw||fx.odo);};
  for(i=0;i<toks.length;i++){
    var tk=toks[i];
    if(tk.k==='n'){out+='\n';continue;}
    if(tk.k==='s'){
      if(fx.rc&&u==='word'){var nx=toks[i+1];if(!nx||nx.k!=='w'||inP(nx.wi)<0)continue;}
      out+=tk.s;continue;
    }
    if(u==='word'){
      var pw=inP(tk.wi);
      if(fx.rc&&pw<0)continue;
      var rw=look(pw,exP(tk.wi,n)),inner='';
      if(fx.sw){
        for(j=0;j<tk.s.length;j++){var s1=startOf(tk.wi)+j*fx.sw,pc=t<s1?0:cl((t-s1)/Math.max(.05,d));var o0=f.o==null?1:f.o;inner+='<span style="opacity:'+(o0+(1-o0)*easeP(ez,null,pc)).toFixed(3)+'">'+E(tk.s[j])+'</span>';}
      }else inner=E(tk.s);
      out+='<span style="'+sty(rw,true)+'">'+inner+'</span>';
      continue;
    }
    if(u==='all'){out+=E(tk.s);continue;}
    for(j=0;j<tk.s.length;j++){
      var ci=tk.ci+j,ch=tk.s[j],pp=inP(ci);
      if(pp>=0){last=ci;lastS=startOf(ci);}
      if(hidden(pp)){out+='<span style="visibility:hidden">'+E(ch)+'</span>';continue;}
      if(fx.odo&&/[0-9]/.test(ch)&&pp>=1){out+=E(ch);continue;}
      if(fx.odo&&/[0-9]/.test(ch)){
        var rk=0;for(k=ci+1;k<text.length;k++)if(/[0-9]/.test(text[k]))rk++;
        var L=Math.min(14,5+rk*2),seq='',tg=+ch,e2=easeP(ez,null,pp<0?0:pp),kk=e2*(L-1);
        for(k=0;k<L;k++){var dg=((tg-(L-1-k))%10+10)%10;seq+='<span style="display:block;height:'+H+'em;line-height:'+H+'em">'+dg+'</span>';}
        var mk='linear-gradient(to bottom,transparent 0%,#000 30%,#000 70%,transparent 100%)';
        out+='<span style="display:inline-block;position:relative;height:'+H+'em;line-height:'+H+'em;vertical-align:top"><span style="visibility:hidden">'+ch+'</span><span style="position:absolute;left:-.5em;right:-.5em;top:'+(-.6*H).toFixed(3)+'em;height:'+(2.2*H).toFixed(3)+'em;overflow:hidden;-webkit-mask-image:'+mk+';mask-image:'+mk+'"><span style="position:absolute;left:0;right:0;top:'+(.6*H).toFixed(3)+'em;text-align:center;transform:translateY('+(-kk*H).toFixed(3)+'em)">'+seq+'</span></span></span>';
        continue;
      }
      if(fx.odo){out+='<span style="opacity:'+cl(pp<0?0:pp*2).toFixed(3)+'">'+E(ch)+'</span>';continue;}
      var rc2=look(pp,exP(ci,n));
      var ss=sty(rc2,true);
      out+=ss?'<span style="'+ss+'">'+E(ch)+'</span>':E(ch);
      if(fx.cur&&pp>=0&&(ci===nC-1||inP(ci+1)<0))out+=txCur(t,lastS,ts+dl+(nC-1)*st);
    }
  }
  if(fx.cur&&last<0)out=txCur(t,ts,ts+dl+(nC-1)*st)+out;
  if(u==='all'){var ra=look(inP(0),exP(0,1));out='<span style="'+sty(ra,true)+'">'+out+'</span>';}
  if(shift>.001)out='<span style="display:inline-block;transform:translateX('+shift.toFixed(3)+'em)">'+out+'</span>';
  if(fx.zm){var zs=fx.zs==='auto'?dl+(n-1)*st+(fx.zg||.3):(fx.zs||0),zd=fx.zd||Math.max(.01,te-ts-zs),zp=fx.zez?easeP(fx.zez,null,cl((t-ts-zs)/zd)):cl((t-ts-zs)/zd),zz=fx.zm[0]+(fx.zm[1]-fx.zm[0])*zp;out='<span style="display:inline-block;transform:scale('+zz.toFixed(4)+')">'+out+'</span>';}
  return out;
}

function txCur(t,lastS,endS){
  var on=t<endS+.15?1:(Math.floor((t-endS)*2.2)%2===0?1:0);
  return '<span style="display:inline-block;width:0;position:relative;vertical-align:baseline"><span style="position:absolute;left:.06em;bottom:-.12em;width:.42em;height:1em;background:currentColor;opacity:'+on+'"></span></span>';
}

function txfxWhole(fx,t,ts,te){
  fx=fx||{};var f=fx.f||{},ex=fx.ex||null,d=fx.d||.4,s0=ts+(fx.dl||0);
  if(t<s0)return {vis:false};
  var p=Math.min(1,(t-s0)/Math.max(.01,d)),e=fx.spr?sprE(p*d,fx.spr):easeP(fx.ez||'out',null,p),o0=f.o==null?(fx.tw||fx.odo?0:1):f.o;
  var eo=fx.od?easeP('out',null,Math.min(1,p*d/fx.od)):Math.min(1,e),eb=fx.bd?easeP('out',null,Math.min(1,p*d/fx.bd)):e;
  var r={vis:true,x:(f.x||0)*(1-e),y:(f.y||0)*(1-e),sc:(f.sc==null?1:f.sc)+(1-(f.sc==null?1:f.sc))*e,bl:(f.bl||0)*(1-eb),o:o0+(1-o0)*eo};
  if(ex&&ex.d>0&&t>te-ex.d){var q=easeP('in',null,Math.min(1,(t-(te-ex.d))/ex.d)),ef=ex.f||{};r.x+=(ef.x||0)*q;r.y+=(ef.y||0)*q;r.bl+=(ef.bl||0)*q;r.o*=1+((ef.o==null?1:ef.o)-1)*q;}
  if(fx.zm){var zs=fx.zs==='auto'?(fx.zg||.3)+d*.5:(fx.zs||0),zd=fx.zd||Math.max(.01,te-ts-zs),zq=Math.min(1,Math.max(0,(t-ts-zs)/zd));r.sc*=fx.zm[0]+(fx.zm[1]-fx.zm[0])*(fx.zez?easeP(fx.zez,null,zq):zq);}
  return r;
}

function objfx(fx,t,ts,te){
  fx=fx||{};var f=fx.f||{},d=fx.d||.4,ez=fx.ez||'out',ex=fx.ex||null;
  if(t<ts)return {vis:false};
  var cl=function(v){return v<0?0:v>1?1:v;};
  var e=easeP(ez,null,cl((t-ts)/Math.max(.01,d)));
  var eb=easeP(fx.bez||ez,null,cl((t-ts)/Math.max(.01,fx.bd||d)));
  var eo=easeP('out',null,cl((t-ts)/Math.max(.01,fx.od||d*.6)));
  var sc0=f.sc==null?1:f.sc,sx0=f.sx==null?1:f.sx,sy0=f.sy==null?1:f.sy,o0=f.o==null?1:f.o;
  var sc=sc0+(1-sc0)*e;
  var r={vis:true,x:(f.x||0)*(1-e),y:(f.y||0)*(1-e),sx:sc*(sx0+(1-sx0)*e),sy:sc*(sy0+(1-sy0)*e),bl:(f.bl||0)*(1-eb),o:o0+(1-o0)*eo,
    ox:fx.ox==null?.5:fx.ox,oy:fx.oy==null?.5:fx.oy,w:0,dr:-1};
  if(fx.wash){var wp=cl((t-ts-(fx.wash.dl||0))/Math.max(.01,fx.wash.d||.4));r.w=1-easeP('inout',null,wp);}
  if(fx.draw){r.dr=easeP(ez,null,cl((t-ts)/Math.max(.01,d)));r.sx=r.sy=1;r.o=1;r.bl=0;r.x=r.y=0;}
  if(ex&&ex.d>0&&t>te-ex.d){var q=easeP('in',null,cl((t-(te-ex.d))/ex.d)),ef=ex.f||{};
    r.x+=(ef.x||0)*q;r.y+=(ef.y||0)*q;r.bl+=(ef.bl||0)*q;r.o*=1+((ef.o==null?1:ef.o)-1)*q;var k=1+((ef.sc==null?1:ef.sc)-1)*q;r.sx*=k;r.sy*=k;}
  return r;
}

function lineTip(lp,dr){
  if(!lp||lp.length<2)return null;
  var L=0,i,seg=[];for(i=1;i<lp.length;i++){var l=Math.sqrt(Math.pow(lp[i][0]-lp[i-1][0],2)+Math.pow(lp[i][1]-lp[i-1][1],2));seg.push(l);L+=l;}
  var g=dr*L;for(i=0;i<seg.length;i++){if(g<=seg[i]||i===seg.length-1){var k=seg[i]?Math.min(1,g/seg[i]):0;return [lp[i][0]+(lp[i+1][0]-lp[i][0])*k,lp[i][1]+(lp[i+1][1]-lp[i][1])*k];}g-=seg[i];}
  return lp[lp.length-1];
}

function txLines(text,ln){
  var w=String(text).split(/\s+/).filter(function(x){return x;}),out=[],k=0,i;
  for(i=0;i<ln.length;i++){var n=i===ln.length-1?w.length-k:Math.max(0,Math.round(ln[i].n||1));out.push(w.slice(k,k+n).join(' '));k+=n;}
  return out;
}

function txHexA(h,a){
  h=String(h||'#000000').replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  var n=parseInt(h.slice(0,6),16);if(!isFinite(n))n=0;
  return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+(a==null?1:+a)+')';
}

function txShadow(L){
  if(!(L.shadow>0)&&!L.shx&&!L.shy)return '';
  return (+L.shx||0)+'px '+(+L.shy||0)+'px '+(+L.shadow||0)+'px '+txHexA(L.shadowColor||'#000000',L.sho==null?1:L.sho);
}

function txLayers(L,col){
  var gr=L.fill==='grad',tx=L.tex&&L.tex!=='none';
  if(!gr&&!tx)return '';
  var a=[];
  var TX_GRAIN="url('"+"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22140%22 height=%22140%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%22.85%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3CfeColorMatrix values=%220 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .38 0%22/%3E%3C/filter%3E%3Crect width=%22140%22 height=%22140%22 filter=%22url(%23n)%22/%3E%3C/svg%3E"+"')";
  if(L.tex==='grano')a.push(TX_GRAIN);
  if(L.tex==='brillo')a.push('linear-gradient(180deg,rgba(255,255,255,.65) 0%,rgba(255,255,255,0) 55%)');
  a.push('linear-gradient('+(L.ga==null?180:+L.ga)+'deg,'+col+','+(gr?(L.g2||'#888888'):col)+')');
  return a.join(',');
}

function txFillP(L,col){
  var ly=txLayers(L,col);if(!ly)return [['color',col]];
  return [['color',col],['background-image',ly],['-webkit-background-clip','text'],['background-clip','text'],['-webkit-text-fill-color','transparent']];
}

function txCont(L,col,mode){
  var ly=txLayers(L,col),sh=txShadow(L),bx=mode!==2&&(L.bxon==='1'||L.bxon===1||L.bxon===true)?txHexA(L.bg||'#000000',L.bga==null?.85:L.bga):'';
  var pd=L.bgp==null?.25:+L.bgp;
  var r=[['color',col],['-webkit-text-stroke',(+L.stw>0?(+L.stw)+'px '+(L.stc||'#000000'):'0px transparent')],['paint-order','stroke fill'],
    ['font-style',(L.it==='1'||L.it===1||L.it===true)?'italic':'normal'],['text-transform',(L.up==='1'||L.up===1||L.up===true)?'uppercase':'none'],
    ['padding',bx?pd.toFixed(3)+'em '+(pd*1.5).toFixed(3)+'em':'0'],['border-radius',bx?(+L.bgr||0)+'px':'0']];
  if(mode===2){r.push(['text-shadow','none'],['filter','none'],['background-image','none'],['-webkit-background-clip','border-box'],['background-clip','border-box'],['-webkit-text-fill-color','currentcolor']);return r;}
  var box=bx?'linear-gradient('+bx+','+bx+')':'';
  r.push(['background-image',box||'none'],['-webkit-background-clip','border-box'],['background-clip','border-box'],['-webkit-text-fill-color','currentcolor']);
  if(ly)r.push(['text-shadow','none'],['filter',sh?'drop-shadow('+sh+')':'none']);
  else r.push(['text-shadow',sh||'none'],['filter','none']);
  return r;
}

function txPlainHtml(L,cut){
  var E=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');};
  var t=String(L.text),col=L.color||'#ffffff';
  var h=E(t.slice(0,cut))+(cut<t.length?'<span style="opacity:0">'+E(t.slice(cut))+'</span>':'');
  return txLeaf(h,txCss(txFillP(L,col)));
}

function txCss(p){var s='',i;for(i=0;i<p.length;i++)s+=p[i][0]+':'+p[i][1]+';';return s;}

function txObj(p){var o={},i;for(i=0;i<p.length;i++){var k=p[i][0].replace(/^-webkit-/,'Webkit-').replace(/-([a-zA-Z])/g,function(m,c){return c.toUpperCase();});o[k]=p[i][1];}return o;}

function txLeaf(html,css){
  return String(html).replace(/(<[^>]*>)|([^<]+)/g,function(m,tag,txt){return tag?tag:(/\S/.test(txt)?'<span style="'+css+'">'+txt+'</span>':txt);});
}

function txLayoutHtml(L,fx,t){
  var lines=txLines(L.text,L.ln),out='',off=0,i,k;
  var E=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');};
  for(i=0;i<lines.length;i++){
    var s=lines[i],q=L.ln[i];if(!s)continue;
    var inner=E(s);
    if(fx){var f2={};for(k in fx)f2[k]=fx[k];f2.dl=(fx.dl||0)+(fx.u==='all'?0:off*(fx.st||0));inner=txfxHtml(f2,s,t,L.ts,L.te,L.lh||1.1);}
    off+=fx&&fx.u==='char'?s.replace(/\s/g,'').length:s.split(/\s+/).length;
    var col=q.color||L.color||'#ffffff';
    if(txLayers(L,col))inner=txLeaf(inner,txCss(txFillP(L,col)));
    out+='<div style="position:absolute;left:'+(q.x||0)+'px;top:'+(q.y||0)+'px;transform:translate(-50%,-50%);font-size:'+(q.size||L.size)+'px;font-weight:'+(q.weight||L.weight)+';white-space:pre;line-height:'+(L.lh||1.1)+';text-align:center;'+txCss(txCont(L,col,1))+'">'+inner+'</div>';
  }
  return '<div style="position:relative;width:0;height:0">'+out+'</div>';
}

const FAM = (f) => (f === 'Helvetica Neue' ? "'Helvetica Neue',Helvetica,Arial,sans-serif" : "'" + f + "',sans-serif");

const useFonts = () => {
  const [handle] = React.useState(() => (PROJECT.fontsUrl ? delayRender('Cargando tipografias') : null));
  React.useEffect(() => {
    if (handle === null) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = PROJECT.fontsUrl;
    const done = () => continueRender(handle);
    link.onload = () => Promise.all(PROJECT.fontLoads.map((f) => document.fonts.load(f))).then(done, done);
    link.onerror = done;
    document.head.appendChild(link);
  }, [handle]);
};

const pcZ = (p) => (p.kind === 'svg' ? 200 : Math.round((1 - Math.min(1, Math.max(0, p.bb[2] * p.bb[3]))) * 100));

const drawSvg = (p, dr, dot) => {
  if (dr == null || dr < 0) return p.svg;
  let s = p.svg.replace('<path ', '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="' + (1 - dr).toFixed(4) + '" ');
  if (dr < 0.98) s = s.split('<polygon ').join('<polygon opacity="0" ');
  if (dot && dr < 1) {
    const tip = lineTip(p.lp, dr);
    const m = /stroke="([^"]+)" stroke-width="([0-9.]+)"/.exec(p.svg);
    if (tip) s += '<circle cx="' + tip[0] + '" cy="' + tip[1] + '" r="' + ((m ? +m[2] : 3) * 1.7).toFixed(1) + '" fill="' + (m ? m[1] : '#888') + '"/>';
  }
  return s;
};

const FrameParts = ({L, t}) => {
  const st = animState(L, t, PROJECT.duration);
  if (!st.vis) return null;
  const sc = L.s || 1;
  const baseSrc = L.fileBase ? staticFile(L.fileBase) : L.srcBase;
  return (
    <div style={{
      position: 'absolute', left: '50%', top: '50%', transformOrigin: '0 0', width: L.w, height: L.w * L.ratio,
      transform: 'translate(' + (L.x + st.dx) + 'px,' + (L.y + st.dy) + 'px) scale(' + (L.s * st.sc) + ') translate(-50%,-50%)',
      opacity: Math.min(1, Math.max(0, (L.o == null ? 1 : L.o) * st.o)),
    }}>
      {L.pm !== 'only' && baseSrc ? <Img src={baseSrc} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}} /> : null}
      {[...L.pcs].sort((a, b) => pcZ(a) - pcZ(b)).map((p) => {
        const hpx = L.w * L.ratio * p.bb[3];
        const tw = p.tfx ? txfxWhole({...p.tfx, dl: 0}, t, L.ts + (p.dl || 0), L.te) : null;
        const wpx = L.w * p.bb[2] * sc;
        const of = !tw && p.ofx ? objfx(p.ofx, t, L.ts + (p.dl || 0), L.te) : null;
        const ps: any = tw ? (tw.vis ? {vis: true, o: tw.o, dx: tw.x * hpx, dy: tw.y * hpx, sc: tw.sc, bl: tw.bl * hpx} : {vis: false})
          : of ? (of.vis ? {vis: true, o: of.o, dx: of.x * wpx, dy: of.y * hpx * sc, sc: 1, sx: of.sx, sy: of.sy, ox: of.ox, oy: of.oy, bl: of.bl * hpx * sc, w: of.w, dr: of.dr} : {vis: false})
          : animState({ts: L.ts + (p.dl || 0), te: L.te, ai: p.ai, ad: p.ad, ao: p.ao, od: p.od, ez: p.ez, bz: p.bz, ds: p.ds}, t, PROJECT.duration);
        if (!ps.vis) return null;
        if (tw || of) {
          const be = animState({ts: L.ts + (p.dl || 0), te: L.te, ai: 'none', ad: p.ad, ao: p.ao, od: p.od, ez: p.ez, bz: p.bz, ds: p.ds}, t, PROJECT.duration);
          if (!be.vis) return null;
          ps.o *= be.o; ps.dx += be.dx; ps.dy += be.dy;
          if (ps.sx != null) { ps.sx *= be.sc; ps.sy *= be.sc; } else ps.sc *= be.sc;
        }
        const box = {
          position: 'absolute', left: p.bb[0] * 100 + '%', top: p.bb[1] * 100 + '%', width: p.bb[2] * 100 + '%', height: p.bb[3] * 100 + '%',
          transformOrigin: (ps.ox == null ? 50 : ps.ox * 100) + '% ' + (ps.oy == null ? 50 : ps.oy * 100) + '%',
          transform: 'translate(' + (ps.dx / sc) + 'px,' + (ps.dy / sc) + 'px) scale(' + (ps.sx == null ? ps.sc : ps.sx) + ',' + (ps.sy == null ? ps.sc : ps.sy) + ')',
          clipPath: p.kind !== 'svg' && ps.dr >= 0 && ps.dr < 1 ? 'inset(0 ' + ((1 - ps.dr) * 100).toFixed(2) + '% 0 0)' : undefined,
          opacity: Math.min(1, Math.max(0, (p.o == null ? 1 : p.o) * ps.o)),
          filter: ps.bl > 0.3 ? 'blur(' + (ps.bl / sc).toFixed(1) + 'px)' : undefined,
        };
        return p.kind === 'svg' ? (
          <div key={p.id} style={box}>
            <svg viewBox={p.vb.join(' ')} preserveAspectRatio="none" style={{display: 'block', width: '100%', height: '100%', overflow: 'visible'}}
              dangerouslySetInnerHTML={{__html: drawSvg(p, ps.dr, p.ofx && p.ofx.dot)}} />
          </div>
        ) : (
          <div key={p.id} style={box}>
            <Img src={p.file ? staticFile(p.file) : p.src} style={{display: 'block', width: '100%', height: '100%'}} />
            {ps.w > 0.002 && p.ofx && p.ofx.wash ? (
              <div style={{position: 'absolute', inset: 0, opacity: ps.w,
                background: p.ofx.wash.c === 'avg' ? (p.avg || '#888') : 'linear-gradient(135deg,' + p.ofx.wash.c1 + ',' + p.ofx.wash.c2 + ')',
                WebkitMaskImage: 'url(' + (p.file ? staticFile(p.file) : p.src) + ')', maskImage: 'url(' + (p.file ? staticFile(p.file) : p.src) + ')',
                WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const Node = ({L, t}) => {
  if (L.lane === 'frm' && L.pcs && L.pcs.length) return <FrameParts L={L} t={t} />;
  const st = animState(L, t, PROJECT.duration);
  if (!st.vis) return null;
  const base = {
    position: 'absolute', left: '50%', top: '50%', transformOrigin: '0 0', width: 'max-content',
    transform: 'translate(' + (L.x + st.dx) + 'px,' + (L.y + st.dy) + 'px) scale(' + (L.s * st.sc) + ') translate(-50%,-50%)',
    opacity: Math.min(1, Math.max(0, (L.o == null ? 1 : L.o) * st.o)),
  };
  if (L.lane === 'txt' && L.ln) {
    return (
      <div style={{...base, whiteSpace: 'pre', fontFamily: FAM(L.font), fontSize: L.size, fontWeight: L.weight,
        letterSpacing: L.ls, lineHeight: L.lh || 1.1, ...txObj(txCont(L, L.color || '#ffffff', 2))}}
        dangerouslySetInnerHTML={{__html: txLayoutHtml(L, L.tfx || null, t)}} />
    );
  }
  if (L.lane === 'txt' && L.tfx) {
    return (
      <div style={{...base, whiteSpace: 'pre', fontFamily: FAM(L.font), fontSize: L.size, fontWeight: L.weight,
        textAlign: L.align, letterSpacing: L.ls, lineHeight: L.lh || 1.1, ...txObj(txCont(L, L.color || '#ffffff', 1))}}
        dangerouslySetInnerHTML={{__html: txLayers(L, L.color || '#ffffff') ? txLeaf(txfxHtml(L.tfx, L.text, t, L.ts, L.te, L.lh || 1.1), txCss(txFillP(L, L.color || '#ffffff'))) : txfxHtml(L.tfx, L.text, t, L.ts, L.te, L.lh || 1.1)}} />
    );
  }
  if (L.lane === 'txt') {
    const cut = cutIndex(L.text, st.rv, revealMode(L));
    return (
      <div style={{...base, whiteSpace: 'pre', fontFamily: FAM(L.font), fontSize: L.size, fontWeight: L.weight,
        textAlign: L.align, letterSpacing: L.ls, lineHeight: L.lh || 1.1, ...txObj(txCont(L, L.color || '#ffffff', 0))}}
        {...(txLayers(L, L.color || '#ffffff') ? {dangerouslySetInnerHTML: {__html: txPlainHtml(L, cut)}} : {children: <>{L.text.slice(0, cut)}<span style={{opacity: 0}}>{L.text.slice(cut)}</span></>})} />
    );
  }
  return <Img src={L.file ? staticFile(L.file) : L.src} style={{...base, width: L.w}} />;
};

const TrCanvas: React.FC<{fx: any; p: number; el: number}> = ({fx, p, el}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const {width, height} = useVideoConfig();
  useLayoutEffect(() => {
    const cv = ref.current;
    if (cv) trfxPaint(cv.getContext('2d'), width, height, fx, p, el);
  }, [fx, p, el, width, height]);
  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', mixBlendMode: trfxBlend(fx) as any}} />;
};

export const Video = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  useFonts();
  const C = PROJECT.clips;
  const z = zoomAt(C.filter((c) => c.lane === 'zoom'), t);
  let tr = null;
  for (const c of C) {
    if (c.lane === 'trn') { const r = trnState(c, t); if (r) { tr = r; break; } }
  }
  const V = PROJECT.video;
  const E = efxAt(C.filter((c) => c.lane === 'efx'), t);
  const EC = efxCss(E, t);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%',
        transformOrigin: (50 + z.fx) + '% ' + (50 + z.fy) + '%', transform: 'scale(' + z.z + ')'}}>
        {V.on ? (
          <OffthreadVideo src={staticFile('video.mp4')} volume={V.mute ? 0 : 1}
            style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover',
              filter: ((E.f || '') + (tr && tr.fx && trfxBright(tr.fx, tr.p) !== 1 ? ' brightness(' + trfxBright(tr.fx, tr.p).toFixed(3) + ')' : '') + (tr && tr.fx && trfxBlur(tr.fx, tr.p) > 0 ? ' blur(' + (trfxBlur(tr.fx, tr.p) * width).toFixed(1) + 'px)' : '')).trim() || 'none', transform: E.sc > 1 ? 'scale(' + E.sc + ')' : undefined}} />
        ) : null}
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', ...EC.vig}} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'overlay', ...EC.tmp}} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'overlay', ...EC.grain}} />
      {EC.ov.map((st, i) => <div key={i} style={st} />)}
      {/* el zoom y los cortes agrandan TODO: video, frames, motions y textos */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%',
        transformOrigin: (50 + z.fx) + '% ' + (50 + z.fy) + '%', transform: 'scale(' + z.z + ')'}}>
        {C.filter((c) => c.lane === 'frm').map((c) => <Node key={c.id} L={c} t={t} />)}
        {C.filter((c) => c.lane === 'txt').map((c) => <Node key={c.id} L={c} t={t} />)}
      </div>
      {tr && tr.fx ? <TrCanvas fx={tr.fx} p={tr.p} el={tr.el} /> : tr ? (
        <div style={{position: 'absolute', background: tr.color, opacity: tr.op,
          left: (tr.l || 0) * 100 + '%', top: (tr.t || 0) * 100 + '%',
          width: (tr.w == null ? 1 : tr.w) * 100 + '%', height: (tr.h == null ? 1 : tr.h) * 100 + '%'}} />
      ) : null}
      {C.filter((c) => c.lane === 'sfx' || c.lane === 'mus').map((c) => (
        <Sequence key={c.id} from={Math.round(c.ts * fps)} durationInFrames={Math.max(1, Math.round((c.te - c.ts) * fps))}>
          <Audio src={staticFile(c.file)} trimBefore={Math.round((c.from || 0) * fps)} volume={(f) => audVol(c, c.ts + f / fps)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
