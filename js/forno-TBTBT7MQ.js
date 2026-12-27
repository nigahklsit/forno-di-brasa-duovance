import"./chunk-FRHTUXF2.js";var d="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",w=`precision highp float;uniform vec2 r;uniform float t,f,k;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*r)/r.y;u+=.006*(vec2(n(u*17.),n(u*17.+9.))-.5)+.0035*(vec2(n(u*70.),n(u*70.+5.))-.5);float asp=r.x/r.y;
 float R=min(.60,asp*.80);vec2 c=vec2(0.,asp<.85?.02:-.13);
 vec2 q=u-c;float d=q.y>0.?length(q):abs(q.x);          // arco: circulo em cima, reto embaixo
 float dentro=smoothstep(R+.004,R-.004,d);
 // tijolos do arco e parede
 float ang=atan(q.x,max(q.y,0.));float ao=q.y>0.?ang*R:sign(q.x)*(R*1.5708-q.y);
 float ar=(d-R)/.105;vec2 b;float junta;
 if(ar<1.){float col=ao/.082;b=vec2(floor(col),7.);vec2 g=vec2(fract(col),ar);junta=smoothstep(.0,.12,g.x)*smoothstep(1.,.88,g.x)*smoothstep(.0,.09,g.y)*smoothstep(1.,.9,g.y);}
 else{vec2 w=u*vec2(6.2,15.);w.x+=.5*mod(floor(w.y),2.);b=floor(w);vec2 g=fract(w);junta=smoothstep(.0,.035,g.x)*smoothstep(1.,.965,g.x)*smoothstep(.0,.08,g.y)*smoothstep(1.,.92,g.y);}
 float gr=fb(u*34.)*.7+fb(u*90.)*.5;
 vec3 tij=mix(vec3(.12,.07,.05),vec3(.36,.21,.14),h(b+3.))*(.3+.95*gr);tij=mix(vec3(.06,.05,.045),tij,.25+.75*junta);
 float osc=.9+.1*n(vec2(t*3.,1.));
 float luz=exp(-max(d-R,0.)*8.5)*osc*k;
 vec3 par=tij*(luz*vec3(2.5,1.02,.42)+vec3(.10,.08,.07));
 par+=tij*vec3(.35,.2,.12)*exp(-length(u-vec2(-asp*.42,.45))*2.6)*.7;
 // fogo
 vec2 p=q/R;float y=p.y+.95;
 vec2 w=vec2(p.x*2.1,y*1.25-t*.62);w+=.55*vec2(fb(w*1.5+t*.12),fb(w*1.5+7.-t*.2));
 float s=fb(w*1.7);float env=y*.62+pow(abs(p.x),2.6)*.75;
 float ch=smoothstep(.0,.62,s*1.32-env*.70+.10);
 float nuc=smoothstep(.34,1.02,s*1.5-env*.95+.22);
 vec3 fg=mix(vec3(.045,.012,.008),vec3(.62,.09,.018),ch);fg=mix(fg,vec3(1.,.40,.07),ch*nuc);fg=mix(fg,vec3(1.,.80,.42),nuc*nuc*.75);
 fg*=.62+.38*smoothstep(1.05,.55,length(vec2(p.x,max(p.y,0.))));fg*=osc*k;
 vec3 col=mix(par,fg,dentro);
 col*=1.-.62*smoothstep(.45,1.15,length(u*vec2(.72/max(asp*.6,.5),1.)));
 col=mix(col,vec3(.055,.038,.032),f);
 col+=(h(gl_FragCoord.xy+t)-.5)*.014;
 gl_FragColor=vec4(pow(max(col,0.),vec3(.92)),1.);}`;function b(o,x=.5){let e=o.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"low-power",preserveDrawingBuffer:!1});if(!e)return null;let h=(t,r)=>{let n=e.createShader(t);if(e.shaderSource(n,r),e.compileShader(n),!e.getShaderParameter(n,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(n));return n},a=e.createProgram();e.attachShader(a,h(e.VERTEX_SHADER,d)),e.attachShader(a,h(e.FRAGMENT_SHADER,w)),e.linkProgram(a),e.useProgram(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.bindAttribLocation(a,0,"p"),e.vertexAttribPointer(e.getAttribLocation(a,"p"),2,e.FLOAT,!1,0,0);let f=Object.fromEntries(["r","t","f","k"].map(t=>[t,e.getUniformLocation(a,t)])),c=0,s=!0,i=0,l=0,u=1,g=()=>{let t=o.parentElement.getBoundingClientRect(),r=Math.min(x,900/Math.max(t.width,t.height));o.width=Math.max(2,t.width*r|0),o.height=Math.max(2,t.height*r|0),e.viewport(0,0,o.width,o.height)},m=t=>{e.uniform2f(f.r,o.width,o.height),e.uniform1f(f.t,t/1e3%1e3),e.uniform1f(f.f,l),e.uniform1f(f.k,u),e.drawArrays(e.TRIANGLES,0,3)},p=t=>{c=s?requestAnimationFrame(p):0,!(t-i<30||l>.995&&i)&&(i=t,m(t))},v=new ResizeObserver(()=>{g(),m(i)});return v.observe(o.parentElement),g(),c=requestAnimationFrame(p),{progresso:t=>{let r=Math.min(1,Math.max(0,(t-.1)/.75));r!==l&&(l=r,i=Math.min(i,performance.now()-31),r>=.995&&m(i))},sopro:t=>{u=t},ativo(t){t!==s&&(s=t,t&&!c?c=requestAnimationFrame(p):t||(cancelAnimationFrame(c),c=0))},destroi(){s=!1,cancelAnimationFrame(c),v.disconnect(),e.getExtension("WEBGL_lose_context")?.loseContext()}}}export{b as criaForno};
