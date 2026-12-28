/* Godspeed play board, redrawn for the web from the app's own court.
   PlayBoard(el, {dark, fire, loop}) returns {play, pause, seek, theme, fire, quiz, ...} */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg',uid=0,BLUE='#1A3A8F',ORANGE='#FF5722',F='font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="700"';
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Square: Flow. One spot per step for each piece; c bends the path.
  var P={
    o1:[[250,318],[250,318],[365,248,322,372],[365,248]],
    o2:[[432,190],[432,190],[436,150],[436,150]],
    o3:[[68,190],[68,190],[160,316,92,284],[160,316]],
    o4:[[462,40],[462,40],[462,40],[462,40]],
    o5:[[208,150],[297,303,218,262],[262,98,284,196],[258,92]],
    d1:[[256,264],[256,268],[322,284,268,330],[318,272]],
    d2:[[392,172],[392,172],[388,196],[396,176]],
    d3:[[106,166],[110,170],[196,206],[186,240]],
    d4:[[424,66],[424,66],[404,82],[412,74]],
    d5:[[220,108],[300,254,226,206],[306,136],[304,118]]
  };
  var DUR=[1300,1900,1900],NOTE=['Screen','Drive, roll, replace','Kick'];
  function ease(t){return .5-Math.cos(Math.PI*Math.max(0,Math.min(1,t)))/2;}
  function pos(id,t){
    var k=P[id],i=Math.min(2,Math.floor(t)),u=i===2?ease(Math.min(1,(t-2)/.42)):ease(t-i),a=k[i],b=k[i+1];
    if(b.length>2){var v=1-u;return [v*v*a[0]+2*v*u*b[2]+u*u*b[0],v*v*a[1]+2*v*u*b[3]+u*u*b[1]];}
    return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
  }
  function ball(t){
    var h1=pos('o1',t),h3=pos('o3',t),a=[h1[0]+20,h1[1]-18],b=[h3[0]+20,h3[1]-18];
    if(t<2.08)return {x:a[0],y:a[1],l:Math.abs(Math.sin(t*9))*(t>1.02&&t<1.98?7:0)};
    if(t<2.4){var u=(t-2.08)/.32;return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,l:Math.sin(Math.PI*u)*16};}
    if(t<2.56)return {x:b[0],y:b[1],l:0};
    var s=Math.min(1,(t-2.56)/.36);return {x:b[0]+(250-b[0])*s,y:b[1]+(52.5-b[1])*s,l:Math.sin(Math.PI*s)*74,in:s>=1};
  }
  function wavy(){var d='',n=60,i;for(i=0;i<=n;i++){var u=i/n,v=1-u,x=v*v*250+2*v*u*322+u*u*365,y=v*v*318+2*v*u*372+u*u*248,o=i<5||i>n-7?0:Math.sin(i*.72)*7;var dx=2*v*(322-250)+2*u*(365-322),dy=2*v*(372-318)+2*u*(248-372),L=Math.hypot(dx,dy)||1;d+=(i?'L':'M')+(x-dy/L*o).toFixed(1)+' '+(y+dx/L*o).toFixed(1);}return d;}
  function half(W){
    return '<path d="M52.5 0V60.3A197.5 197.5 0 0 0 447.5 60.3V0Z" fill="#fff" fill-opacity=".07"/><rect x="170" width="160" height="190" fill="'+BLUE+'"/><rect x="170" width="160" height="190" fill="url(#ID-sp)"/>'+
    '<g fill="none" stroke="'+W+'" stroke-width="4"><rect x="170" width="160" height="190"/><path d="M190 190A60 60 0 0 0 310 190"/><path d="M52.5 0V60.3A197.5 197.5 0 0 0 447.5 60.3V0"/><path d="M190 190A60 60 0 0 1 310 190" stroke-dasharray="11 11" opacity=".75"/><path d="M210 52.5A40 40 0 0 0 290 52.5"/><path d="M220 40H280" stroke-width="5"/>'+
    [70,80,110,140].map(function(y){return '<path d="M160 '+y+'H170M330 '+y+'H340"/>';}).join('')+'</g><circle cx="250" cy="52.5" r="9" fill="none" stroke="'+ORANGE+'" stroke-width="4"/>';
  }
  function floor(dark){
    var W=dark?'rgba(255,255,255,.85)':'#fff',w=dark?['#26272d','#1b1c21','#121317']:['#EBD3A6','#E2C493','#D9B784'],pl=dark?'rgba(255,255,255,.035)':'rgba(120,72,20,.10)';
    return '<defs><linearGradient id="ID-fl" x2="1" y2="1"><stop stop-color="'+w[0]+'"/><stop offset=".5" stop-color="'+w[1]+'"/><stop offset="1" stop-color="'+w[2]+'"/></linearGradient><linearGradient id="ID-ap" x2="0" y2="1"><stop stop-color="'+BLUE+'"/><stop offset="1" stop-color="'+(dark?'#11265E':'#16337F')+'"/></linearGradient>'+
    '<pattern id="ID-pl" width="22" height="160" patternUnits="userSpaceOnUse"><path d="M0 0V160M0 74H22" stroke="'+pl+'"/></pattern><pattern id="ID-sp" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0V14" stroke="#fff" stroke-opacity=".07" stroke-width="5"/></pattern><clipPath id="ID-in"><rect width="500" height="470"/></clipPath></defs>'+
    '<rect x="-1000" y="-58" width="2500" height="528" fill="url(#ID-ap)"/><rect width="500" height="470" fill="url(#ID-fl)"/><rect width="500" height="470" fill="url(#ID-pl)"/>'+half(W)+
    '<g clip-path="url(#ID-in)"><circle cx="250" cy="470" r="62" fill="'+BLUE+'" stroke="#fff" stroke-width="4"/><text x="258" y="520" text-anchor="middle" '+F+' font-style="italic" font-size="150" fill="#fff" stroke="'+BLUE+'" stroke-width="5" paint-order="stroke">G</text></g>'+
    '<rect x="2" y="2" width="496" height="480" fill="none" stroke="'+W+'" stroke-width="4"/><text x="250" y="-20" text-anchor="middle" '+F+' font-style="italic" font-size="34" letter-spacing="7" fill="#fff">GODSPEED</text><rect x="234" y="-13" width="32" height="5" rx="2.5" fill="'+ORANGE+'"/>'+
    '<text transform="translate(-10.5 235) rotate(-90)" text-anchor="middle" '+F+' font-size="12.5" letter-spacing="3.5" fill="rgba(255,255,255,.78)">BROTHERHOOD. HABITS. SUCCESS.</text>';
  }
  function tongue(h,w){return 'M'+(-w/2)+' 0C'+(-w/2)+' '+(-h*.45)+' '+(-w*.15)+' '+(-h*.62)+' '+(w*.05)+' '+(-h)+'C'+(w*.2)+' '+(-h*.6)+' '+(w/2)+' '+(-h*.42)+' '+(w/2)+' 0Z';}
  var TONG=[[0,44,22],[-34,34,18],[34,34,18],[-66,22,13],[66,22,13]];
  function pieces(){
    var h='<defs><radialGradient id="ID-gs" cx=".38" cy=".3" r=".75"><stop stop-color="#4A6FD6"/><stop offset=".55" stop-color="'+BLUE+'"/><stop offset="1" stop-color="#0E2263"/></radialGradient><radialGradient id="ID-df" cx=".38" cy=".3" r=".75"><stop stop-color="#fff"/><stop offset=".6" stop-color="#F1F1F3"/><stop offset="1" stop-color="#C9CAD1"/></radialGradient><radialGradient id="ID-bl" cx=".36" cy=".3" r=".78"><stop stop-color="#FFC29E"/><stop offset=".35" stop-color="#FF7A45"/><stop offset=".75" stop-color="'+ORANGE+'"/><stop offset="1" stop-color="#A8320C"/></radialGradient><radialGradient id="ID-sh"><stop stop-opacity=".42"/><stop offset=".6" stop-opacity=".2"/><stop offset="1" stop-opacity="0"/></radialGradient><radialGradient id="ID-gl"><stop offset=".5" stop-color="'+ORANGE+'" stop-opacity=".5"/><stop offset="1" stop-color="'+ORANGE+'" stop-opacity="0"/></radialGradient><radialGradient id="ID-yo"><stop offset=".55" stop-color="#60A5FA" stop-opacity=".8"/><stop offset="1" stop-color="#60A5FA" stop-opacity="0"/></radialGradient><linearGradient id="ID-fo" y1="1" x2="0" y2="0"><stop stop-color="'+ORANGE+'"/><stop offset="1" stop-color="#FFB020"/></linearGradient><marker id="ID-ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" class="pb-inkf"/></marker></defs>';
    h+='<g class="pb-lines" fill="none" stroke-width="4" stroke-linecap="round"><g data-l="0"><path d="M208 150Q218 262 284 296"/><path d="M275 318L296 281" stroke-width="6"/></g><g data-l="1"><path d="'+wavy()+'" marker-end="url(#ID-ar)"/><path d="M68 190Q92 284 150 310" marker-end="url(#ID-ar)"/><path d="M297 303Q284 196 263 112" marker-end="url(#ID-ar)"/></g><g data-l="2"><path d="M345 256L190 308" stroke-dasharray="11 10" marker-end="url(#ID-ar)"/></g></g>';
    h+='<g data-p="fire"><circle r="47" fill="url(#ID-gl)"/>'+TONG.map(function(t){return '<g transform="rotate('+t[0]+') translate(0 -12)"><path class="pb-flame" d="'+tongue(t[1],t[2])+'" fill="url(#ID-fo)"/><path d="'+tongue(t[1]*.58,t[2]*.55)+'" fill="#FFE9A8"/></g>';}).join('')+'</g>';
    h+=[1,2,3,4,5].map(function(n){return '<g data-p="d'+n+'"><ellipse cx="3" cy="7" rx="22" ry="12" fill="url(#ID-sh)"/><circle r="18" fill="url(#ID-df)" stroke="#A1A1AA" stroke-width="2"/><text y="5.5" text-anchor="middle" '+F+' font-size="15" fill="#27272A">X'+n+'</text></g>';}).join('');
    h+='<circle data-p="target" r="27" fill="none" stroke-width="3.5" stroke-dasharray="7 5"/>';
    h+=[1,2,4,5,3].map(function(n){return '<g data-p="o'+n+'">'+(n===3?'<g class="pb-you"><circle r="37" fill="url(#ID-yo)"/><circle r="29" fill="none" stroke="#93C5FD" stroke-width="3"/></g><circle class="pb-hot" r="24.5" fill="none" stroke="'+ORANGE+'" stroke-width="3"/>':'')+'<ellipse cx="3" cy="8" rx="25" ry="15" fill="url(#ID-sh)"/><circle r="21" fill="url(#ID-gs)" stroke="#fff" stroke-width="3.5"/><ellipse cx="-6" cy="-9" rx="10.5" ry="5" fill="#fff" opacity=".22"/><text y="7.5" text-anchor="middle" '+F+' font-size="21" fill="#fff">'+n+'</text></g>';}).join('');
    h+='<g data-p="ball"><circle r="13" fill="url(#ID-bl)"/><g class="pb-seam" fill="none" stroke="#3b1306" stroke-width="1.3" opacity=".7"><ellipse rx="6" ry="13"/><path d="M-13 0Q0 3 13 0"/></g><ellipse cx="-4" cy="-5" rx="4.5" ry="2.8" fill="#fff" opacity=".55"/></g>';
    return h;
  }
  window.PlayBoard=function(el,o){
    o=o||{};var id='pb'+(++uid),dark=!!o.dark,fire=!!o.fire,t=0,on=false,raf=0,last=0,hold=0,quiz=null,cb=o.on||function(){};
    var svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',o.view||'-30 -58 560 528');svg.setAttribute('preserveAspectRatio',o.fit||'xMidYMid meet');svg.setAttribute('class','pb');
    if(o.label){svg.setAttribute('role','img');svg.setAttribute('aria-label',o.label);}else svg.setAttribute('aria-hidden','true');
    var gf=document.createElementNS(NS,'g'),gp=document.createElementNS(NS,'g');svg.appendChild(gf);svg.appendChild(gp);el.appendChild(svg);
    gp.innerHTML=pieces().replace(/ID-/g,id+'-');
    var q={};gp.querySelectorAll('[data-p]').forEach(function(n){q[n.dataset.p]=n;});
    var L=gp.querySelectorAll('[data-l]'),you=gp.querySelector('.pb-you'),hot=gp.querySelector('.pb-hot'),seam=gp.querySelector('.pb-seam'),flames=gp.querySelectorAll('.pb-flame');
    function paint(){gf.innerHTML=floor(dark).replace(/ID-/g,id+'-');svg.classList.toggle('dark',dark);}
    function at(n,p,s){n.setAttribute('transform','translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')'+(s?' scale('+s+')':''));}
    function draw(now){
      Object.keys(P).forEach(function(k){at(q[k],pos(k,t));});
      var three=pos('o3',t);
      if(quiz){three=quiz.p;at(q.o3,three);}
      at(q.fire,three);q.fire.style.display=fire&&!quiz?'':'none';hot.style.display=fire&&!quiz?'':'none';you.style.display=quiz?'':'none';
      q.target.style.display=quiz&&quiz.show?'':'none';at(q.target,P.o3[2]);
      var b=ball(t);at(q.ball,[b.x,b.y-b.l]);q.ball.style.opacity=b.in?0:1;seam.setAttribute('transform','rotate('+(t*300).toFixed(0)+')');
      for(var i=0;i<3;i++){var v=t-i,op=i===Math.min(2,Math.floor(t))?(v<.75?1:Math.max(0,1-(v-.75)*4)):0;if(i===2&&v>.4)op=Math.max(0,1-(v-.4)*5);L[i].style.opacity=quiz?(i===1?.45:0):op;}
      if(quiz)L[1].children[1].style.display=quiz.show?'':'none';else L[1].children[1].style.display='';
      Object.keys(q).forEach(function(k){if(/^[od]\d$/.test(k))q[k].style.opacity=quiz&&k!=='o3'?.6:1;});
      if(now&&fire)flames.forEach(function(f,i){f.setAttribute('transform','scale(1 '+(1+.14*Math.sin(now/130+i*1.7)).toFixed(3)+')');});
      cb({t:t,on:on,step:Math.min(2,Math.floor(t)),note:NOTE[Math.min(2,Math.floor(t))]});
    }
    function frame(now){
      if(!on)return;var dt=Math.min(60,now-(last||now));last=now;
      if(hold>0){hold-=dt;if(hold<=0){if(o.loop)t=0;else{on=false;draw(now);return;}}}
      else{var s=Math.min(2,Math.floor(t));t+=dt/DUR[s];if(t>=3){t=2.9999;hold=o.loop?1500:1;}}
      draw(now);raf=requestAnimationFrame(frame);
    }
    var api={
      play:function(){if(on)return;if(quiz){quiz=null;}if(t>=2.99)t=0;hold=0;on=true;last=0;raf=requestAnimationFrame(frame);},
      pause:function(){on=false;cancelAnimationFrame(raf);draw();},
      seek:function(v){on=false;cancelAnimationFrame(raf);t=Math.max(0,Math.min(2.9999,v));draw();},
      theme:function(d){dark=d;paint();draw();},fire:function(f){fire=f;draw();},
      quiz:function(y){on=false;cancelAnimationFrame(raf);quiz=y?{p:[68,190],show:false}:null;t=1;draw();},
      move:function(x,y){if(!quiz)return;quiz.p=[Math.max(24,Math.min(476,x)),Math.max(24,Math.min(446,y))];quiz.show=false;draw();},
      spot:function(){return quiz&&quiz.p.slice();},
      check:function(){quiz.show=true;draw();return Math.hypot(quiz.p[0]-P.o3[2][0],quiz.p[1]-P.o3[2][1])<52;},
      point:function(e){var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(svg.getScreenCTM().inverse());return [p.x,p.y];},
      on:function(){return on;},svg:svg,calm:calm
    };
    paint();draw();
    if(o.auto){
      if(calm){t=1.35;draw();}
      else if(window.IntersectionObserver)new IntersectionObserver(function(es){es[0].isIntersecting?api.play():(on=false,cancelAnimationFrame(raf));},{threshold:.15}).observe(el);
      else api.play();
    }
    return api;
  };
})();
