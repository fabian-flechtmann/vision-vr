var Nh=Object.defineProperty;var et=(i,t,e)=>()=>{if(e)throw e[0];try{return i&&(t=i(i=0)),t}catch(n){throw e=[n],n}};var Rl=(i,t)=>{for(var e in t)Nh(i,e,{get:t[e],enumerable:!0})};function Bh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function kh(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ci(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Lc(){let i=Ci("canvas");return i.style.display="block",i}function ws(...i){let t="THREE."+i.shift();Pi?Pi("log",t,...i):console.log(t,...i)}function Dc(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function z0(...i){i=Dc(i);let t="THREE."+i.shift();if(Pi)Pi("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function G0(...i){i=Dc(i);let t="THREE."+i.shift();if(Pi)Pi("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Yn(...i){let t=i.join(" ");t in Cl||(Cl[t]=!0,z0(...i))}function Fc(i,t,e){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,e);break;default:n()}}setTimeout(o,e)})}function gn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ae[i&255]+ae[i>>8&255]+ae[i>>16&255]+ae[i>>24&255]+"-"+ae[t&255]+ae[t>>8&255]+"-"+ae[t>>16&15|64]+ae[t>>24&255]+"-"+ae[e&63|128]+ae[e>>8&255]+"-"+ae[e>>16&255]+ae[e>>24&255]+ae[n&255]+ae[n>>8&255]+ae[n>>16&255]+ae[n>>24&255]).toLowerCase()}function st(i,t,e){return Math.max(t,Math.min(e,i))}function G1(i,t){return(i%t+t)%t}function Oh(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Uh(i,t,e){return i!==t?(e-i)/(t-i):0}function vs(i,t,e){return(1-e)*i+e*t}function Hh(i,t,e,n){return vs(i,t,1-Math.exp(-e*n))}function zh(i,t=1){return t-Math.abs(G1(i,t*2)-t)}function Vh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Gh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Wh(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Xh(i,t){return i+Math.random()*(t-i)}function qh(i){return i*(.5-Math.random())}function jh(i){i!==void 0&&(Pl=i);let t=Pl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function $h(i){return i*xs}function Yh(i){return i*Ii}function Kh(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Zh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Jh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Qh(i,t,e,n,s){let o=Math.cos,r=Math.sin,a=o(e/2),l=r(e/2),c=o((t+n)/2),u=r((t+n)/2),f=o((t-n)/2),h=r((t-n)/2),d=o((n-t)/2),g=r((n-t)/2);switch(s){case"XYX":i.set(a*u,l*f,l*h,a*c);break;case"YZY":i.set(l*h,a*u,l*f,a*c);break;case"ZXZ":i.set(l*f,l*h,a*u,a*c);break;case"XZX":i.set(a*u,l*g,l*d,a*c);break;case"YXY":i.set(l*d,a*u,l*g,a*c);break;case"ZYZ":i.set(l*g,l*d,a*u,a*c);break;default:z0("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function We(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Mt(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function t5(){let i={enabled:!0,workingColorSpace:Ms,spaces:{},convert:function(s,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===xt&&(s.r=xn(s.r),s.g=xn(s.g),s.b=xn(s.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===xt&&(s.r=Ai(s.r),s.g=Ai(s.g),s.b=Ai(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ke?bs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,r){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,o){return Yn("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,o)},toWorkingColorSpace:function(s,o){return Yn("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,o)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ms]:{primaries:t,whitePoint:n,transfer:bs,toXYZ:Ll,fromXYZ:Dl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:jt},outputColorSpaceConfig:{drawingBufferColorSpace:jt}},[jt]:{primaries:t,whitePoint:n,transfer:xt,toXYZ:Ll,fromXYZ:Dl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:jt}}}),i}function xn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ai(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}function Ya(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?hr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(z0("Texture: Unable to serialize Texture."),{})}function Ja(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}function r1(i,t,e,n,s){for(let o=0,r=i.length-3;o<=r;o+=3){qn.fromArray(i,o);let a=s.x*Math.abs(qn.x)+s.y*Math.abs(qn.y)+s.z*Math.abs(qn.z),l=t.dot(qn),c=e.dot(qn),u=n.dot(qn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}function No(i,t,e,n,s,o){_i.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ps.x=o*_i.x-s*_i.y,ps.y=s*_i.x+o*_i.y):ps.copy(_i),i.copy(t),i.x+=ps.x,i.y+=ps.y,i.applyMatrix4(kc)}function g5(i,t,e,n,s,o,r,a){let l;if(t.side===he?l=n.intersectTriangle(r,o,s,!0,a):l=n.intersectTriangle(s,o,r,t.side===$e,a),l===null)return null;Go.copy(a),Go.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Go);return c<e.near||c>e.far?null:{distance:c,point:Go.clone(),object:i}}function Wo(i,t,e,n,s,o,r,a,l,c){i.getVertexPosition(a,Uo),i.getVertexPosition(l,Ho),i.getVertexPosition(c,zo);let u=g5(i,t,e,n,Uo,Ho,zo,ql);if(u){let f=new N;mn.getBarycoord(ql,Uo,Ho,zo,f),s&&(u.uv=mn.getInterpolatedAttribute(s,a,l,c,f,new I0)),o&&(u.uv1=mn.getInterpolatedAttribute(o,a,l,c,f,new I0)),r&&(u.normal=mn.getInterpolatedAttribute(r,a,l,c,f,new N),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new N,materialIndex:0};mn.getNormal(Uo,Ho,zo,h.normal),u.face=h,u.barycoord=f}return u}function $l(i,t,e,n,s,o,r){let a=v1.distanceSqToPoint(i);if(a<e){let l=new N;v1.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;o.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}function v5(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,o=Oc(i,0,s,e,!0),r=[];if(!o||o.next===o.prev)return r;let a,l,c;if(n&&(o=w5(i,t,o,e)),i.length>80*e){a=i[0],l=i[1];let u=a,f=l;for(let h=e;h<s;h+=e){let d=i[h],g=i[h+1];d<a&&(a=d),g<l&&(l=g),d>u&&(u=d),g>f&&(f=g)}c=Math.max(u-a,f-l),c=c!==0?32767/c:0}return ks(o,r,e,a,l,c,0),r}function Oc(i,t,e,n,s){let o;if(s===F5(i,t,e,n)>0)for(let r=t;r<e;r+=n)o=Yl(r/n|0,i[r],i[r+1],o);else for(let r=e-n;r>=t;r-=n)o=Yl(r/n|0,i[r],i[r+1],o);return o&&Bi(o,o.next)&&(Us(o),o=o.next),o}function Zn(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Bi(e,e.next)||Bt(e.prev,e,e.next)===0)){if(Us(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ks(i,t,e,n,s,o,r){if(!i)return;!r&&o&&R5(i,n,s,o);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(o?M5(i,n,s,o):y5(i)){t.push(l.i,i.i,c.i),Us(i),i=c.next,a=c.next;continue}if(i=c,i===a){r?r===1?(i=b5(Zn(i),t),ks(i,t,e,n,s,o,2)):r===2&&_5(i,t,e,n,s,o):ks(Zn(i),t,e,n,s,o,1);break}}}function y5(i){let t=i.prev,e=i,n=i.next;if(Bt(t,e,n)>=0)return!1;let s=t.x,o=e.x,r=n.x,a=t.y,l=e.y,c=n.y,u=Math.min(s,o,r),f=Math.min(a,l,c),h=Math.max(s,o,r),d=Math.max(a,l,c),g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=h&&g.y>=f&&g.y<=d&&gs(s,a,o,l,r,c,g.x,g.y)&&Bt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function M5(i,t,e,n){let s=i.prev,o=i,r=i.next;if(Bt(s,o,r)>=0)return!1;let a=s.x,l=o.x,c=r.x,u=s.y,f=o.y,h=r.y,d=Math.min(a,l,c),g=Math.min(u,f,h),_=Math.max(a,l,c),m=Math.max(u,f,h),p=y1(d,g,t,e,n),b=y1(_,m,t,e,n),S=i.prevZ,y=i.nextZ;for(;S&&S.z>=p&&y&&y.z<=b;){if(S.x>=d&&S.x<=_&&S.y>=g&&S.y<=m&&S!==s&&S!==r&&gs(a,u,l,f,c,h,S.x,S.y)&&Bt(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=d&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==r&&gs(a,u,l,f,c,h,y.x,y.y)&&Bt(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=p;){if(S.x>=d&&S.x<=_&&S.y>=g&&S.y<=m&&S!==s&&S!==r&&gs(a,u,l,f,c,h,S.x,S.y)&&Bt(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=b;){if(y.x>=d&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==r&&gs(a,u,l,f,c,h,y.x,y.y)&&Bt(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function b5(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Bi(n,s)&&Hc(n,e,e.next,s)&&Os(n,s)&&Os(s,n)&&(t.push(n.i,e.i,s.i),Us(e),Us(e.next),e=i=s),e=e.next}while(e!==i);return Zn(e)}function _5(i,t,e,n,s,o){let r=i;do{let a=r.next.next;for(;a!==r.prev;){if(r.i!==a.i&&I5(r,a)){let l=zc(r,a);r=Zn(r,r.next),l=Zn(l,l.next),ks(r,t,e,n,s,o,0),ks(l,t,e,n,s,o,0);return}a=a.next}r=r.next}while(r!==i)}function w5(i,t,e,n){let s=[];for(let o=0,r=t.length;o<r;o++){let a=t[o]*n,l=o<r-1?t[o+1]*n:i.length,c=Oc(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(P5(c))}s.sort(E5);for(let o=0;o<s.length;o++)e=S5(s[o],e);return e}function E5(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function S5(i,t){let e=T5(i,t);if(!e)return t;let n=zc(e,i);return Zn(n,n.next),Zn(e,e.next)}function T5(i,t){let e=t,n=i.x,s=i.y,o=-1/0,r;if(Bi(i,e))return e;do{if(Bi(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let f=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>o&&(o=f,r=e.x<e.next.x?e:e.next,f===n))return r}e=e.next}while(e!==t);if(!r)return null;let a=r,l=r.x,c=r.y,u=1/0;e=r;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Uc(s<c?n:o,s,l,c,s<c?o:n,s,e.x,e.y)){let f=Math.abs(s-e.y)/(n-e.x);Os(e,i)&&(f<u||f===u&&(e.x>r.x||e.x===r.x&&A5(r,e)))&&(r=e,u=f)}e=e.next}while(e!==a);return r}function A5(i,t){return Bt(i.prev,i,t.prev)<0&&Bt(t.next,i,i.next)<0}function R5(i,t,e,n){let s=i;do s.z===0&&(s.z=y1(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,C5(s)}function C5(i){let t,e=1;do{let n=i,s;i=null;let o=null;for(t=0;n;){t++;let r=n,a=0;for(let c=0;c<e&&(a++,r=r.nextZ,!!r);c++);let l=e;for(;a>0||l>0&&r;)a!==0&&(l===0||!r||n.z<=r.z)?(s=n,n=n.nextZ,a--):(s=r,r=r.nextZ,l--),o?o.nextZ=s:i=s,s.prevZ=o,o=s;n=r}o.nextZ=null,e*=2}while(t>1);return i}function y1(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function P5(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Uc(i,t,e,n,s,o,r,a){return(s-r)*(t-a)>=(i-r)*(o-a)&&(i-r)*(n-a)>=(e-r)*(t-a)&&(e-r)*(o-a)>=(s-r)*(n-a)}function gs(i,t,e,n,s,o,r,a){return!(i===r&&t===a)&&Uc(i,t,e,n,s,o,r,a)}function I5(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!L5(i,t)&&(Os(i,t)&&Os(t,i)&&D5(i,t)&&(Bt(i.prev,i,t.prev)||Bt(i,t.prev,t))||Bi(i,t)&&Bt(i.prev,i,i.next)>0&&Bt(t.prev,t,t.next)>0)}function Bt(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Bi(i,t){return i.x===t.x&&i.y===t.y}function Hc(i,t,e,n){let s=Yo(Bt(i,t,e)),o=Yo(Bt(i,t,n)),r=Yo(Bt(e,n,i)),a=Yo(Bt(e,n,t));return!!(s!==o&&r!==a||s===0&&$o(i,e,t)||o===0&&$o(i,n,t)||r===0&&$o(e,i,n)||a===0&&$o(e,t,n))}function $o(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Yo(i){return i>0?1:i<0?-1:0}function L5(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Hc(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Os(i,t){return Bt(i.prev,i,i.next)<0?Bt(i,t,i.next)>=0&&Bt(i,i.prev,t)>=0:Bt(i,t,i.prev)<0||Bt(i,i.next,t)<0}function D5(i,t){let e=i,n=!1,s=(i.x+t.x)/2,o=(i.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&s<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function zc(i,t){let e=M1(i.i,i.x,i.y),n=M1(t.i,t.x,t.y),s=i.next,o=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,o.next=n,n.prev=o,n}function Yl(i,t,e,n){let s=M1(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Us(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function M1(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function F5(i,t,e,n){let s=0;for(let o=t,r=e-n;o<e;o+=n)s+=(i[r]-i[o])*(i[o+1]+i[r+1]),r=o;return s}function Kl(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Zl(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}function ni(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Jl(s))s.isRenderTargetTexture?(z0("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Jl(s[0])){let o=[];for(let r=0,a=s.length;r<a;r++)o[r]=s[r].clone();t[e][n]=o}else t[e][n]=s.slice();else t[e][n]=s}}return t}function fe(i){let t={};for(let e=0;e<i.length;e++){let n=ni(i[e]);for(let s in n)t[s]=n[s]}return t}function Jl(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function N5(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function W1(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:nt.workingColorSpace}function wi(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function d1(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function Vc(i,t,e,n,s){let o=1-i;return o*o*o*t+3*o*o*i*e+3*o*i*i*n+i*i*i*s}function O5(i,t,e,n,s){let o=1-i;return 3*o*o*(e-t)+6*o*i*(n-e)+3*i*i*(s-n)}function U5(i,t,e,n,s){let o=(i-t)/(s-t);for(let r=0;r<8;r++){let a=Vc(o,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=O5(o,t,e,n,s);if(Math.abs(l)<1e-10)break;o=Math.max(0,Math.min(1,o-a/l))}return o}function Ql(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}function tc(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}function H5(){this._document.hidden===!1&&this.reset()}function j1(i,t,e,n){let s=Y5(n);switch(e){case U1:return i*t;case Nr:return i*t/s.components*s.byteLength;case Br:return i*t/s.components*s.byteLength;case kn:return i*t*2/s.components*s.byteLength;case kr:return i*t*2/s.components*s.byteLength;case H1:return i*t*3/s.components*s.byteLength;case ue:return i*t*4/s.components*s.byteLength;case Or:return i*t*4/s.components*s.byteLength;case Qs:case to:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case eo:case no:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Hr:case Vr:return Math.max(i,16)*Math.max(t,8)/4;case Ur:case zr:return Math.max(i,8)*Math.max(t,8)/2;case Gr:case Wr:case qr:case jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Xr:case io:case $r:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Yr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Kr:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Zr:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Jr:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Qr:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ta:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ea:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case na:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ia:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case sa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case oa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ra:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case aa:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case la:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ca:case ha:case ua:return Math.ceil(i/4)*Math.ceil(t/4)*16;case fa:case da:return Math.ceil(i/4)*Math.ceil(t/4)*8;case so:case pa:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Y5(i){switch(i){case be:case N1:return{byteLength:1,components:1};case Gi:case B1:case kt:return{byteLength:2,components:1};case Dr:case Fr:return{byteLength:2,components:4};case Ye:case Lr:case _e:return{byteLength:4,components:1};case k1:case O1:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}var ic,E1,sc,Ws,oc,Hi,$e,he,Ft,Oe,zi,Vi,S1,T1,A1,Fn,rc,ac,lc,cc,R1,C1,P1,hc,I1,L1,uc,fc,dc,pc,mc,gc,xc,vc,yc,er,nr,ir,Ri,sr,or,rr,ar,D1,Mc,bc,Re,Xs,qs,js,$s,Ys,Ks,ti,F1,Nn,ei,Cr,Pr,Zs,Rn,Be,lr,Et,_c,Js,Ut,Ir,Ue,be,N1,B1,Gi,Lr,Ye,_e,kt,Dr,Fr,Wi,k1,O1,U1,H1,ue,sn,Bn,Nr,Br,kn,kr,Or,Qs,to,eo,no,Ur,Hr,zr,Vr,Gr,Wr,Xr,qr,jr,io,$r,Yr,Kr,Zr,Jr,Qr,ta,ea,na,ia,sa,oa,ra,aa,la,ca,ha,ua,fa,da,so,pa,ys,cr,Jo,p1,m1,g1,x1,wc,z1,Ec,Ke,jt,Ms,bs,xt,Qo,Sc,Tc,Ac,Rc,ma,Cc,Pc,ga,Ic,V1,xa,Xe,_s,Cl,Pi,Nc,on,ae,Pl,xs,Ii,Ht,I0,ke,N,ja,Il,q0,$a,Ll,Dl,nt,ci,hr,e5,Li,n5,Ka,Wt,gt,ur,Rt,Es,Ss,ut,hi,ze,i5,s5,wn,To,Se,Fl,Nl,vn,Ts,o5,Bl,ui,hn,Ao,cs,r5,a5,kl,Ol,Ul,Hl,l5,fi,Za,ge,$t,c5,Di,Bc,En,Ro,c0,le,Fi,Ve,un,Qa,fn,di,pi,zl,t1,e1,n1,i1,s1,o1,mn,yn,dn,Ge,Co,mi,gi,xi,Sn,Tn,Xn,hs,Po,Io,qn,qt,Lo,h5,Qt,As,Rs,Q0,u5,us,a1,Kn,f5,Ne,l1,vi,Te,fs,ne,Ct,fr,me,Cs,c1,d5,p5,Me,m5,qe,Ni,yi,ds,Mi,bi,_i,ps,kc,Do,ms,Fo,Vl,h1,Gl,Ps,pn,u1,Bo,ko,Is,Yt,Wl,jn,Oo,Xl,Uo,Ho,zo,f1,Vo,ql,Go,ft,Cn,$n,x5,Xo,Ls,dr,jl,v1,qo,jo,Ds,Fs,Ns,Pn,pr,Bs,je,b1,Jn,oe,Hs,Ce,B5,k5,lt,ki,mr,gr,In,xr,vr,yr,Mr,Ae,Ln,br,_r,wr,zs,Dn,Er,tr,Sr,Gc,Oi,Ei,Tr,Vs,Ko,Zo,nn,Ui,An,ec,nc,ce,Qn,Si,Ti,Ar,Rr,Gs,X1,z5,q1,V5,G5,W5,X5,q5,j5,$5,_1,Pt,om,w1,$1=et(()=>{ic=0,E1=1,sc=2,Ws=1,oc=2,Hi=3,$e=0,he=1,Ft=2,Oe=0,zi=1,Vi=2,S1=3,T1=4,A1=5,Fn=100,rc=101,ac=102,lc=103,cc=104,R1=200,C1=201,P1=202,hc=203,I1=204,L1=205,uc=206,fc=207,dc=208,pc=209,mc=210,gc=211,xc=212,vc=213,yc=214,er=0,nr=1,ir=2,Ri=3,sr=4,or=5,rr=6,ar=7,D1=0,Mc=1,bc=2,Re=0,Xs=1,qs=2,js=3,$s=4,Ys=5,Ks=6,ti=7,F1=300,Nn=301,ei=302,Cr=303,Pr=304,Zs=306,Rn=1e3,Be=1001,lr=1002,Et=1003,_c=1004,Js=1005,Ut=1006,Ir=1007,Ue=1008,be=1009,N1=1010,B1=1011,Gi=1012,Lr=1013,Ye=1014,_e=1015,kt=1016,Dr=1017,Fr=1018,Wi=1020,k1=35902,O1=35899,U1=1021,H1=1022,ue=1023,sn=1026,Bn=1027,Nr=1028,Br=1029,kn=1030,kr=1031,Or=1033,Qs=33776,to=33777,eo=33778,no=33779,Ur=35840,Hr=35841,zr=35842,Vr=35843,Gr=36196,Wr=37492,Xr=37496,qr=37488,jr=37489,io=37490,$r=37491,Yr=37808,Kr=37809,Zr=37810,Jr=37811,Qr=37812,ta=37813,ea=37814,na=37815,ia=37816,sa=37817,oa=37818,ra=37819,aa=37820,la=37821,ca=36492,ha=36494,ua=36495,fa=36283,da=36284,so=36285,pa=36286,ys=2300,cr=2301,Jo=2302,p1=2303,m1=2400,g1=2401,x1=2402,wc=3200,z1=0,Ec=1,Ke="",jt="srgb",Ms="srgb-linear",bs="linear",xt="srgb",Qo=7680,Sc=519,Tc=512,Ac=513,Rc=514,ma=515,Cc=516,Pc=517,ga=518,Ic=519,V1=35044,xa="300 es",Xe=2e3,_s=2001;Cl={},Pi=null;Nc={[er]:nr,[ir]:rr,[sr]:ar,[Ri]:or,[nr]:er,[rr]:ir,[ar]:sr,[or]:Ri},on=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}},ae=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Pl=1234567,xs=Math.PI/180,Ii=180/Math.PI;Ht={DEG2RAD:xs,RAD2DEG:Ii,generateUUID:gn,clamp:st,euclideanModulo:G1,mapLinear:Oh,inverseLerp:Uh,lerp:vs,damp:Hh,pingpong:zh,smoothstep:Vh,smootherstep:Gh,randInt:Wh,randFloat:Xh,randFloatSpread:qh,seededRandom:jh,degToRad:$h,radToDeg:Yh,isPowerOfTwo:Kh,ceilPowerOfTwo:Zh,floorPowerOfTwo:Jh,setQuaternionFromProperEuler:Qh,normalize:Mt,denormalize:We},I0=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=st(this.x,t.x,e.x),this.y=st(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=st(this.x,t,e),this.y=st(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(st(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*n-r*s+t.x,this.y=o*s+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ke=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,o,r,a){let l=n[s+0],c=n[s+1],u=n[s+2],f=n[s+3],h=o[r+0],d=o[r+1],g=o[r+2],_=o[r+3];if(f!==_||l!==h||c!==d||u!==g){let m=l*h+c*d+u*g+f*_;m<0&&(h=-h,d=-d,g=-g,_=-_,m=-m);let p=1-a;if(m<.9995){let b=Math.acos(m),S=Math.sin(b);p=Math.sin(p*b)/S,a=Math.sin(a*b)/S,l=l*p+h*a,c=c*p+d*a,u=u*p+g*a,f=f*p+_*a}else{l=l*p+h*a,c=c*p+d*a,u=u*p+g*a,f=f*p+_*a;let b=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=b,c*=b,u*=b,f*=b}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,o,r){let a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],f=o[r],h=o[r+1],d=o[r+2],g=o[r+3];return t[e]=a*g+u*f+l*d-c*h,t[e+1]=l*g+u*h+c*f-a*d,t[e+2]=c*g+u*d+a*h-l*f,t[e+3]=u*g-a*f-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,o=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),f=a(o/2),h=l(n/2),d=l(s/2),g=l(o/2);switch(r){case"XYZ":this._x=h*u*f+c*d*g,this._y=c*d*f-h*u*g,this._z=c*u*g+h*d*f,this._w=c*u*f-h*d*g;break;case"YXZ":this._x=h*u*f+c*d*g,this._y=c*d*f-h*u*g,this._z=c*u*g-h*d*f,this._w=c*u*f+h*d*g;break;case"ZXY":this._x=h*u*f-c*d*g,this._y=c*d*f+h*u*g,this._z=c*u*g+h*d*f,this._w=c*u*f-h*d*g;break;case"ZYX":this._x=h*u*f-c*d*g,this._y=c*d*f+h*u*g,this._z=c*u*g-h*d*f,this._w=c*u*f+h*d*g;break;case"YZX":this._x=h*u*f+c*d*g,this._y=c*d*f+h*u*g,this._z=c*u*g-h*d*f,this._w=c*u*f-h*d*g;break;case"XZY":this._x=h*u*f-c*d*g,this._y=c*d*f-h*u*g,this._z=c*u*g+h*d*f,this._w=c*u*f+h*d*g;break;default:z0("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],o=e[8],r=e[1],a=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=n+a+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-l)*d,this._y=(o-c)*d,this._z=(r-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(u-l)/d,this._x=.25*d,this._y=(s+r)/d,this._z=(o+c)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(o-c)/d,this._x=(s+r)/d,this._y=.25*d,this._z=(l+u)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(r-s)/d,this._x=(o+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(st(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,o=t._z,r=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+r*a+s*c-o*l,this._y=s*u+r*l+o*a-n*c,this._z=o*u+r*c+n*l-s*a,this._w=r*u-n*a-s*l-o*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,o=t._z,r=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,o=-o,r=-r,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+o*e,this._w=this._w*l+r*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+o*e,this._w=this._w*l+r*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Il.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Il.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*n+o[6]*s,this.y=o[1]*e+o[4]*n+o[7]*s,this.z=o[2]*e+o[5]*n+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*n+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*n+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*n+o[10]*s+o[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,o=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*s-a*n),u=2*(a*e-o*s),f=2*(o*n-r*e);return this.x=e+l*c+r*f-a*u,this.y=n+l*u+a*c-o*f,this.z=s+l*f+o*u-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s,this.y=o[1]*e+o[5]*n+o[9]*s,this.z=o[2]*e+o[6]*n+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=st(this.x,t.x,e.x),this.y=st(this.y,t.y,e.y),this.z=st(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=st(this.x,t,e),this.y=st(this.y,t,e),this.z=st(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,o=t.z,r=e.x,a=e.y,l=e.z;return this.x=s*l-o*a,this.y=o*r-n*l,this.z=n*a-s*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ja.copy(this).projectOnVector(t),this.sub(ja)}reflect(t){return this.sub(ja.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(st(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ja=new N,Il=new ke,q0=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,o,r,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,l,c)}set(t,e,n,s,o,r,a,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=o,u[5]=l,u[6]=n,u[7]=r,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[3],l=n[6],c=n[1],u=n[4],f=n[7],h=n[2],d=n[5],g=n[8],_=s[0],m=s[3],p=s[6],b=s[1],S=s[4],y=s[7],w=s[2],E=s[5],C=s[8];return o[0]=r*_+a*b+l*w,o[3]=r*m+a*S+l*E,o[6]=r*p+a*y+l*C,o[1]=c*_+u*b+f*w,o[4]=c*m+u*S+f*E,o[7]=c*p+u*y+f*C,o[2]=h*_+d*b+g*w,o[5]=h*m+d*S+g*E,o[8]=h*p+d*y+g*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*r*u-e*a*c-n*o*u+n*a*l+s*o*c-s*r*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],u=t[8],f=u*r-a*c,h=a*l-u*o,d=c*o-r*l,g=e*f+n*h+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/g;return t[0]=f*_,t[1]=(s*c-u*n)*_,t[2]=(a*n-s*r)*_,t[3]=h*_,t[4]=(u*e-s*l)*_,t[5]=(s*o-a*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(r*e-n*o)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,o,r,a){let l=Math.cos(o),c=Math.sin(o);return this.set(n*l,n*c,-n*(l*r+c*a)+r+t,-s*c,s*l,-s*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return Yn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply($a.makeScale(t,e)),this}rotate(t){return Yn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply($a.makeRotation(-t)),this}translate(t,e){return Yn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply($a.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},$a=new q0,Ll=new q0().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dl=new q0().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);nt=t5();hr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ci===void 0&&(ci=Ci("canvas")),ci.width=t.width,ci.height=t.height;let s=ci.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=ci}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ci("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=xn(o[r]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(xn(e[n]/255)*255):e[n]=xn(e[n]);return{data:e,width:t.width,height:t.height}}else return z0("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},e5=0,Li=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:e5++}),this.uuid=gn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,a=s.length;r<a;r++)s[r].isDataTexture?o.push(Ya(s[r].image)):o.push(Ya(s[r]))}else o=Ya(s);n.url=o}return e||(t.images[this.uuid]=n),n}};n5=0,Ka=new N,Wt=class i extends on{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Be,s=Be,o=Ut,r=Ue,a=ue,l=be,c=i.DEFAULT_ANISOTROPY,u=Ke){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:n5++}),this.uuid=gn(),this.name="",this.source=new Li(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new I0(0,0),this.repeat=new I0(1,1),this.center=new I0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q0,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Ka).x}get height(){return this.source.getSize(Ka).y}get depth(){return this.source.getSize(Ka).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){z0(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){z0(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==F1)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Rn:t.x=t.x-Math.floor(t.x);break;case Be:t.x=t.x<0?0:1;break;case lr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Rn:t.y=t.y-Math.floor(t.y);break;case Be:t.y=t.y<0?0:1;break;case lr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Wt.DEFAULT_IMAGE=null;Wt.DEFAULT_MAPPING=F1;Wt.DEFAULT_ANISOTROPY=1;gt=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*n+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*n+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*n+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,o,l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],d=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,y=(d+1)/2,w=(p+1)/2,E=(u+h)/4,C=(f+_)/4,M=(g+m)/4;return S>y&&S>w?S<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(S),s=E/n,o=C/n):y>w?y<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(y),n=E/s,o=M/s):w<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(w),n=C/o,s=M/o),this.set(n,s,o,e),this}let b=Math.sqrt((m-g)*(m-g)+(f-_)*(f-_)+(h-u)*(h-u));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(f-_)/b,this.z=(h-u)/b,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=st(this.x,t.x,e.x),this.y=st(this.y,t.y,e.y),this.z=st(this.z,t.z,e.z),this.w=st(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=st(this.x,t,e),this.y=st(this.y,t,e),this.z=st(this.z,t,e),this.w=st(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ur=class extends on{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new gt(0,0,t,e),this.scissorTest=!1,this.viewport=new gt(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},o=new Wt(s),r=n.count;for(let a=0;a<r;a++)this.textures[a]=o.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Li(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rt=class extends ur{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Es=class extends Wt{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=Be,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Ss=class extends Wt{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=Be,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},ut=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,o,r,a,l,c,u,f,h,d,g,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,o,r,a,l,c,u,f,h,d,g,_,m)}set(t,e,n,s,o,r,a,l,c,u,f,h,d,g,_,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=o,p[5]=r,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=f,p[14]=h,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/hi.setFromMatrixColumn(t,0).length(),o=1/hi.setFromMatrixColumn(t,1).length(),r=1/hi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*o,e[5]=n[5]*o,e[6]=n[6]*o,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,o=t.z,r=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(o),f=Math.sin(o);if(t.order==="XYZ"){let h=r*u,d=r*f,g=a*u,_=a*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=d+g*c,e[5]=h-_*c,e[9]=-a*l,e[2]=_-h*c,e[6]=g+d*c,e[10]=r*l}else if(t.order==="YXZ"){let h=l*u,d=l*f,g=c*u,_=c*f;e[0]=h+_*a,e[4]=g*a-d,e[8]=r*c,e[1]=r*f,e[5]=r*u,e[9]=-a,e[2]=d*a-g,e[6]=_+h*a,e[10]=r*l}else if(t.order==="ZXY"){let h=l*u,d=l*f,g=c*u,_=c*f;e[0]=h-_*a,e[4]=-r*f,e[8]=g+d*a,e[1]=d+g*a,e[5]=r*u,e[9]=_-h*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){let h=r*u,d=r*f,g=a*u,_=a*f;e[0]=l*u,e[4]=g*c-d,e[8]=h*c+_,e[1]=l*f,e[5]=_*c+h,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){let h=r*l,d=r*c,g=a*l,_=a*c;e[0]=l*u,e[4]=_-h*f,e[8]=g*f+d,e[1]=f,e[5]=r*u,e[9]=-a*u,e[2]=-c*u,e[6]=d*f+g,e[10]=h-_*f}else if(t.order==="XZY"){let h=r*l,d=r*c,g=a*l,_=a*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+_,e[5]=r*u,e[9]=d*f-g,e[2]=g*f-d,e[6]=a*u,e[10]=_*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(i5,t,s5)}lookAt(t,e,n){let s=this.elements;return Se.subVectors(t,e),Se.lengthSq()===0&&(Se.z=1),Se.normalize(),wn.crossVectors(n,Se),wn.lengthSq()===0&&(Math.abs(n.z)===1?Se.x+=1e-4:Se.z+=1e-4,Se.normalize(),wn.crossVectors(n,Se)),wn.normalize(),To.crossVectors(Se,wn),s[0]=wn.x,s[4]=To.x,s[8]=Se.x,s[1]=wn.y,s[5]=To.y,s[9]=Se.y,s[2]=wn.z,s[6]=To.z,s[10]=Se.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,o=this.elements,r=n[0],a=n[4],l=n[8],c=n[12],u=n[1],f=n[5],h=n[9],d=n[13],g=n[2],_=n[6],m=n[10],p=n[14],b=n[3],S=n[7],y=n[11],w=n[15],E=s[0],C=s[4],M=s[8],T=s[12],A=s[1],P=s[5],F=s[9],D=s[13],I=s[2],V=s[6],W=s[10],z=s[14],K=s[3],X=s[7],Z=s[11],J=s[15];return o[0]=r*E+a*A+l*I+c*K,o[4]=r*C+a*P+l*V+c*X,o[8]=r*M+a*F+l*W+c*Z,o[12]=r*T+a*D+l*z+c*J,o[1]=u*E+f*A+h*I+d*K,o[5]=u*C+f*P+h*V+d*X,o[9]=u*M+f*F+h*W+d*Z,o[13]=u*T+f*D+h*z+d*J,o[2]=g*E+_*A+m*I+p*K,o[6]=g*C+_*P+m*V+p*X,o[10]=g*M+_*F+m*W+p*Z,o[14]=g*T+_*D+m*z+p*J,o[3]=b*E+S*A+y*I+w*K,o[7]=b*C+S*P+y*V+w*X,o[11]=b*M+S*F+y*W+w*Z,o[15]=b*T+S*D+y*z+w*J,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],o=t[12],r=t[1],a=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],g=t[3],_=t[7],m=t[11],p=t[15],b=l*d-c*h,S=a*d-c*f,y=a*h-l*f,w=r*d-c*u,E=r*h-l*u,C=r*f-a*u;return e*(_*b-m*S+p*y)-n*(g*b-m*w+p*E)+s*(g*S-_*w+p*C)-o*(g*y-_*E+m*C)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],o=t[1],r=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(r*u-a*c)-n*(o*u-a*l)+s*(o*c-r*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],o=t[3],r=t[4],a=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],g=t[12],_=t[13],m=t[14],p=t[15],b=e*a-n*r,S=e*l-s*r,y=e*c-o*r,w=n*l-s*a,E=n*c-o*a,C=s*c-o*l,M=u*_-f*g,T=u*m-h*g,A=u*p-d*g,P=f*m-h*_,F=f*p-d*_,D=h*p-d*m,I=b*D-S*F+y*P+w*A-E*T+C*M;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/I;return t[0]=(a*D-l*F+c*P)*V,t[1]=(s*F-n*D-o*P)*V,t[2]=(_*C-m*E+p*w)*V,t[3]=(h*E-f*C-d*w)*V,t[4]=(l*A-r*D-c*T)*V,t[5]=(e*D-s*A+o*T)*V,t[6]=(m*y-g*C-p*S)*V,t[7]=(u*C-h*y+d*S)*V,t[8]=(r*F-a*A+c*M)*V,t[9]=(n*A-e*F-o*M)*V,t[10]=(g*E-_*y+p*b)*V,t[11]=(f*y-u*E-d*b)*V,t[12]=(a*T-r*P-l*M)*V,t[13]=(e*P-n*T+s*M)*V,t[14]=(_*S-g*w-m*b)*V,t[15]=(u*w-f*S+h*b)*V,this}scale(t){let e=this.elements,n=t.x,s=t.y,o=t.z;return e[0]*=n,e[4]*=s,e[8]*=o,e[1]*=n,e[5]*=s,e[9]*=o,e[2]*=n,e[6]*=s,e[10]*=o,e[3]*=n,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),o=1-n,r=t.x,a=t.y,l=t.z,c=o*r,u=o*a;return this.set(c*r+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*r,0,c*l-s*a,u*l+s*r,o*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,o,r){return this.set(1,n,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,o=e._x,r=e._y,a=e._z,l=e._w,c=o+o,u=r+r,f=a+a,h=o*c,d=o*u,g=o*f,_=r*u,m=r*f,p=a*f,b=l*c,S=l*u,y=l*f,w=n.x,E=n.y,C=n.z;return s[0]=(1-(_+p))*w,s[1]=(d+y)*w,s[2]=(g-S)*w,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(h+p))*E,s[6]=(m+b)*E,s[7]=0,s[8]=(g+S)*C,s[9]=(m-b)*C,s[10]=(1-(h+_))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let o=this.determinantAffine();if(o===0)return n.set(1,1,1),e.identity(),this;let r=hi.set(s[0],s[1],s[2]).length(),a=hi.set(s[4],s[5],s[6]).length(),l=hi.set(s[8],s[9],s[10]).length();o<0&&(r=-r),ze.copy(this);let c=1/r,u=1/a,f=1/l;return ze.elements[0]*=c,ze.elements[1]*=c,ze.elements[2]*=c,ze.elements[4]*=u,ze.elements[5]*=u,ze.elements[6]*=u,ze.elements[8]*=f,ze.elements[9]*=f,ze.elements[10]*=f,e.setFromRotationMatrix(ze),n.x=r,n.y=a,n.z=l,this}makePerspective(t,e,n,s,o,r,a=Xe,l=!1){let c=this.elements,u=2*o/(e-t),f=2*o/(n-s),h=(e+t)/(e-t),d=(n+s)/(n-s),g,_;if(l)g=o/(r-o),_=r*o/(r-o);else if(a===Xe)g=-(r+o)/(r-o),_=-2*r*o/(r-o);else if(a===_s)g=-r/(r-o),_=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,o,r,a=Xe,l=!1){let c=this.elements,u=2/(e-t),f=2/(n-s),h=-(e+t)/(e-t),d=-(n+s)/(n-s),g,_;if(l)g=1/(r-o),_=r/(r-o);else if(a===Xe)g=-2/(r-o),_=-(r+o)/(r-o);else if(a===_s)g=-1/(r-o),_=-o/(r-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},hi=new N,ze=new ut,i5=new N(0,0,0),s5=new N(1,1,1),wn=new N,To=new N,Se=new N,Fl=new ut,Nl=new ke,vn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,o=s[0],r=s[4],a=s[8],l=s[1],c=s[5],u=s[9],f=s[2],h=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,o),this._z=0);break;case"ZXY":this._x=Math.asin(st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,o));break;case"ZYX":this._y=Math.asin(-st(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,o)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,o)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-st(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,o)):(this._x=Math.atan2(-u,d),this._y=0);break;default:z0("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Fl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Fl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Nl.setFromEuler(this),this.setFromQuaternion(Nl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};vn.DEFAULT_ORDER="XYZ";Ts=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},o5=0,Bl=new N,ui=new ke,hn=new ut,Ao=new N,cs=new N,r5=new N,a5=new ke,kl=new N(1,0,0),Ol=new N(0,1,0),Ul=new N(0,0,1),Hl={type:"added"},l5={type:"removed"},fi={type:"childadded",child:null},Za={type:"childremoved",child:null},ge=class i extends on{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:o5++}),this.uuid=gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new N,e=new vn,n=new ke,s=new N(1,1,1);function o(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ut},normalMatrix:{value:new q0}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ts,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ui.setFromAxisAngle(t,e),this.quaternion.multiply(ui),this}rotateOnWorldAxis(t,e){return ui.setFromAxisAngle(t,e),this.quaternion.premultiply(ui),this}rotateX(t){return this.rotateOnAxis(kl,t)}rotateY(t){return this.rotateOnAxis(Ol,t)}rotateZ(t){return this.rotateOnAxis(Ul,t)}translateOnAxis(t,e){return Bl.copy(t).applyQuaternion(this.quaternion),this.position.add(Bl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(kl,t)}translateY(t){return this.translateOnAxis(Ol,t)}translateZ(t){return this.translateOnAxis(Ul,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ao.copy(t):Ao.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hn.lookAt(cs,Ao,this.up):hn.lookAt(Ao,cs,this.up),this.quaternion.setFromRotationMatrix(hn),s&&(hn.extractRotation(s.matrixWorld),ui.setFromRotationMatrix(hn),this.quaternion.premultiply(ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(G0("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hl),fi.child=t,this.dispatchEvent(fi),fi.child=null):G0("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(l5),Za.child=t,this.dispatchEvent(Za),Za.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hl),fi.child=t,this.dispatchEvent(fi),fi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,t,r5),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,a5,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,o=this.matrix.elements;o[12]+=e-o[0]*e-o[4]*n-o[8]*s,o[13]+=n-o[1]*e-o[5]*n-o[9]*s,o[14]+=s-o[2]*e-o[6]*n-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let o=this.children;for(let r=0,a=o.length;r<a;r++)o[r].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let f=l[c];o(t.shapes,f)}else o(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(o(t.materials,this.material[l]));s.material=a}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(o(t.animations,l))}}if(e){let a=r(t.geometries),l=r(t.materials),c=r(t.textures),u=r(t.images),f=r(t.shapes),h=r(t.skeletons),d=r(t.animations),g=r(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function r(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};ge.DEFAULT_UP=new N(0,1,0);ge.DEFAULT_MATRIX_AUTO_UPDATE=!0;ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;$t=class extends ge{constructor(){super(),this.isGroup=!0,this.type="Group"}},c5={type:"move"},Di=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,o=null,r=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(let _ of t.hand.values()){let m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),d=.02,g=.005;c.inputState.pinching&&h>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(o=e.getPose(t.gripSpace,n),o!==null&&(l.matrix.fromArray(o.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,o.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(o.linearVelocity)):l.hasLinearVelocity=!1,o.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(o.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(c5)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=o!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new $t;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Bc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},En={h:0,s:0,l:0},Ro={h:0,s:0,l:0};c0=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=jt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,nt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=nt.workingColorSpace){return this.r=t,this.g=e,this.b=n,nt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=nt.workingColorSpace){if(t=G1(t,1),e=st(e,0,1),n=st(n,0,1),e===0)this.r=this.g=this.b=n;else{let o=n<=.5?n*(1+e):n+e-n*e,r=2*n-o;this.r=Ja(r,o,t+1/3),this.g=Ja(r,o,t),this.b=Ja(r,o,t-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(t,e=jt){function n(o){o!==void 0&&parseFloat(o)<1&&z0("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o,r=s[1],a=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:z0("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);z0("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=jt){let n=Bc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):z0("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xn(t.r),this.g=xn(t.g),this.b=xn(t.b),this}copyLinearToSRGB(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=jt){return nt.workingToColorSpace(le.copy(this),t),Math.round(st(le.r*255,0,255))*65536+Math.round(st(le.g*255,0,255))*256+Math.round(st(le.b*255,0,255))}getHexString(t=jt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=nt.workingColorSpace){nt.workingToColorSpace(le.copy(this),e);let n=le.r,s=le.g,o=le.b,r=Math.max(n,s,o),a=Math.min(n,s,o),l,c,u=(a+r)/2;if(a===r)l=0,c=0;else{let f=r-a;switch(c=u<=.5?f/(r+a):f/(2-r-a),r){case n:l=(s-o)/f+(s<o?6:0);break;case s:l=(o-n)/f+2;break;case o:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=nt.workingColorSpace){return nt.workingToColorSpace(le.copy(this),e),t.r=le.r,t.g=le.g,t.b=le.b,t}getStyle(t=jt){nt.workingToColorSpace(le.copy(this),t);let e=le.r,n=le.g,s=le.b;return t!==jt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(En),this.setHSL(En.h+t,En.s+e,En.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(En),t.getHSL(Ro);let n=vs(En.h,Ro.h,e),s=vs(En.s,Ro.s,e),o=vs(En.l,Ro.l,e);return this.setHSL(n,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*n+o[6]*s,this.g=o[1]*e+o[4]*n+o[7]*s,this.b=o[2]*e+o[5]*n+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},le=new c0;c0.NAMES=Bc;Fi=class extends ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vn,this.environmentIntensity=1,this.environmentRotation=new vn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ve=new N,un=new N,Qa=new N,fn=new N,di=new N,pi=new N,zl=new N,t1=new N,e1=new N,n1=new N,i1=new gt,s1=new gt,o1=new gt,mn=class i{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ve.subVectors(t,e),s.cross(Ve);let o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,n,s,o){Ve.subVectors(s,e),un.subVectors(n,e),Qa.subVectors(t,e);let r=Ve.dot(Ve),a=Ve.dot(un),l=Ve.dot(Qa),c=un.dot(un),u=un.dot(Qa),f=r*c-a*a;if(f===0)return o.set(0,0,0),null;let h=1/f,d=(c*l-a*u)*h,g=(r*u-a*l)*h;return o.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,fn)===null?!1:fn.x>=0&&fn.y>=0&&fn.x+fn.y<=1}static getInterpolation(t,e,n,s,o,r,a,l){return this.getBarycoord(t,e,n,s,fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(o,fn.x),l.addScaledVector(r,fn.y),l.addScaledVector(a,fn.z),l)}static getInterpolatedAttribute(t,e,n,s,o,r){return i1.setScalar(0),s1.setScalar(0),o1.setScalar(0),i1.fromBufferAttribute(t,e),s1.fromBufferAttribute(t,n),o1.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(i1,o.x),r.addScaledVector(s1,o.y),r.addScaledVector(o1,o.z),r}static isFrontFacing(t,e,n,s){return Ve.subVectors(n,e),un.subVectors(t,e),Ve.cross(un).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ve.subVectors(this.c,this.b),un.subVectors(this.a,this.b),Ve.cross(un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,o){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,o)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,o=this.c,r,a;di.subVectors(s,n),pi.subVectors(o,n),t1.subVectors(t,n);let l=di.dot(t1),c=pi.dot(t1);if(l<=0&&c<=0)return e.copy(n);e1.subVectors(t,s);let u=di.dot(e1),f=pi.dot(e1);if(u>=0&&f<=u)return e.copy(s);let h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return r=l/(l-u),e.copy(n).addScaledVector(di,r);n1.subVectors(t,o);let d=di.dot(n1),g=pi.dot(n1);if(g>=0&&d<=g)return e.copy(o);let _=d*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(pi,a);let m=u*g-d*f;if(m<=0&&f-u>=0&&d-g>=0)return zl.subVectors(o,s),a=(f-u)/(f-u+(d-g)),e.copy(s).addScaledVector(zl,a);let p=1/(m+_+h);return r=_*p,a=h*p,e.copy(n).addScaledVector(di,r).addScaledVector(pi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},yn=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ge.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ge.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ge.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let o=n.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=o.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,Ge):Ge.fromBufferAttribute(o,r),Ge.applyMatrix4(t.matrixWorld),this.expandByPoint(Ge);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Co.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Co.copy(n.boundingBox)),Co.applyMatrix4(t.matrixWorld),this.union(Co)}let s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ge),Ge.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(hs),Po.subVectors(this.max,hs),mi.subVectors(t.a,hs),gi.subVectors(t.b,hs),xi.subVectors(t.c,hs),Sn.subVectors(gi,mi),Tn.subVectors(xi,gi),Xn.subVectors(mi,xi);let e=[0,-Sn.z,Sn.y,0,-Tn.z,Tn.y,0,-Xn.z,Xn.y,Sn.z,0,-Sn.x,Tn.z,0,-Tn.x,Xn.z,0,-Xn.x,-Sn.y,Sn.x,0,-Tn.y,Tn.x,0,-Xn.y,Xn.x,0];return!r1(e,mi,gi,xi,Po)||(e=[1,0,0,0,1,0,0,0,1],!r1(e,mi,gi,xi,Po))?!1:(Io.crossVectors(Sn,Tn),e=[Io.x,Io.y,Io.z],r1(e,mi,gi,xi,Po))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ge).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ge).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},dn=[new N,new N,new N,new N,new N,new N,new N,new N],Ge=new N,Co=new yn,mi=new N,gi=new N,xi=new N,Sn=new N,Tn=new N,Xn=new N,hs=new N,Po=new N,Io=new N,qn=new N;qt=new N,Lo=new I0,h5=0,Qt=class extends on{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:h5++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=V1,this.updateRanges=[],this.gpuType=_e,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Lo.fromBufferAttribute(this,e),Lo.applyMatrix3(t),this.setXY(e,Lo.x,Lo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)qt.fromBufferAttribute(this,e),qt.applyMatrix3(t),this.setXYZ(e,qt.x,qt.y,qt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)qt.fromBufferAttribute(this,e),qt.applyMatrix4(t),this.setXYZ(e,qt.x,qt.y,qt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)qt.fromBufferAttribute(this,e),qt.applyNormalMatrix(t),this.setXYZ(e,qt.x,qt.y,qt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)qt.fromBufferAttribute(this,e),qt.transformDirection(t),this.setXYZ(e,qt.x,qt.y,qt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=We(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Mt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=We(e,this.array)),e}setX(t,e){return this.normalized&&(e=Mt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=We(e,this.array)),e}setY(t,e){return this.normalized&&(e=Mt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=We(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Mt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=We(e,this.array)),e}setW(t,e){return this.normalized&&(e=Mt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array),s=Mt(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t*=this.itemSize,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array),s=Mt(s,this.array),o=Mt(o,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}},As=class extends Qt{constructor(t,e,n){super(new Uint16Array(t),e,n)}},Rs=class extends Qt{constructor(t,e,n){super(new Uint32Array(t),e,n)}},Q0=class extends Qt{constructor(t,e,n){super(new Float32Array(t),e,n)}},u5=new yn,us=new N,a1=new N,Kn=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):u5.setFromPoints(t).getCenter(n);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,n.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;us.subVectors(t,this.center);let e=us.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(us,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(a1.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(us.copy(t.center).add(a1)),this.expandByPoint(us.copy(t.center).sub(a1))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},f5=0,Ne=new ut,l1=new ge,vi=new N,Te=new yn,fs=new yn,ne=new N,Ct=class i extends on{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:f5++}),this.uuid=gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Bh(t)?Rs:As)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let o=new q0().getNormalMatrix(t);n.applyNormalMatrix(o),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ne.makeRotationFromQuaternion(t),this.applyMatrix4(Ne),this}rotateX(t){return Ne.makeRotationX(t),this.applyMatrix4(Ne),this}rotateY(t){return Ne.makeRotationY(t),this.applyMatrix4(Ne),this}rotateZ(t){return Ne.makeRotationZ(t),this.applyMatrix4(Ne),this}translate(t,e,n){return Ne.makeTranslation(t,e,n),this.applyMatrix4(Ne),this}scale(t,e,n){return Ne.makeScale(t,e,n),this.applyMatrix4(Ne),this}lookAt(t){return l1.lookAt(t),l1.updateMatrix(),this.applyMatrix4(l1.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vi).negate(),this.translate(vi.x,vi.y,vi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,o=t.length;s<o;s++){let r=t[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Q0(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&z0("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){G0("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let o=e[n];Te.setFromBufferAttribute(o),this.morphTargetsRelative?(ne.addVectors(this.boundingBox.min,Te.min),this.boundingBox.expandByPoint(ne),ne.addVectors(this.boundingBox.max,Te.max),this.boundingBox.expandByPoint(ne)):(this.boundingBox.expandByPoint(Te.min),this.boundingBox.expandByPoint(Te.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&G0('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Kn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){G0("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(Te.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){let a=e[o];fs.setFromBufferAttribute(a),this.morphTargetsRelative?(ne.addVectors(Te.min,fs.min),Te.expandByPoint(ne),ne.addVectors(Te.max,fs.max),Te.expandByPoint(ne)):(Te.expandByPoint(fs.min),Te.expandByPoint(fs.max))}Te.getCenter(n);let s=0;for(let o=0,r=t.count;o<r;o++)ne.fromBufferAttribute(t,o),s=Math.max(s,n.distanceToSquared(ne));if(e)for(let o=0,r=e.length;o<r;o++){let a=e[o],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)ne.fromBufferAttribute(a,c),l&&(vi.fromBufferAttribute(t,c),ne.add(vi)),s=Math.max(s,n.distanceToSquared(ne))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&G0('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){G0("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,o=e.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==n.count)&&(r=new Qt(new Float32Array(4*n.count),4),this.setAttribute("tangent",r));let a=[],l=[];for(let M=0;M<n.count;M++)a[M]=new N,l[M]=new N;let c=new N,u=new N,f=new N,h=new I0,d=new I0,g=new I0,_=new N,m=new N;function p(M,T,A){c.fromBufferAttribute(n,M),u.fromBufferAttribute(n,T),f.fromBufferAttribute(n,A),h.fromBufferAttribute(o,M),d.fromBufferAttribute(o,T),g.fromBufferAttribute(o,A),u.sub(c),f.sub(c),d.sub(h),g.sub(h);let P=1/(d.x*g.y-g.x*d.y);isFinite(P)&&(_.copy(u).multiplyScalar(g.y).addScaledVector(f,-d.y).multiplyScalar(P),m.copy(f).multiplyScalar(d.x).addScaledVector(u,-g.x).multiplyScalar(P),a[M].add(_),a[T].add(_),a[A].add(_),l[M].add(m),l[T].add(m),l[A].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let M=0,T=b.length;M<T;++M){let A=b[M],P=A.start,F=A.count;for(let D=P,I=P+F;D<I;D+=3)p(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let S=new N,y=new N,w=new N,E=new N;function C(M){w.fromBufferAttribute(s,M),E.copy(w);let T=a[M];S.copy(T),S.sub(w.multiplyScalar(w.dot(T))).normalize(),y.crossVectors(E,T);let P=y.dot(l[M])<0?-1:1;r.setXYZW(M,S.x,S.y,S.z,P)}for(let M=0,T=b.length;M<T;++M){let A=b[M],P=A.start,F=A.count;for(let D=P,I=P+F;D<I;D+=3)C(t.getX(D+0)),C(t.getX(D+1)),C(t.getX(D+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Qt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let s=new N,o=new N,r=new N,a=new N,l=new N,c=new N,u=new N,f=new N;if(t)for(let h=0,d=t.count;h<d;h+=3){let g=t.getX(h+0),_=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(e,g),o.fromBufferAttribute(e,_),r.fromBufferAttribute(e,m),u.subVectors(r,o),f.subVectors(s,o),u.cross(f),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)s.fromBufferAttribute(e,h+0),o.fromBufferAttribute(e,h+1),r.fromBufferAttribute(e,h+2),u.subVectors(r,o),f.subVectors(s,o),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ne.fromBufferAttribute(t,e),ne.normalize(),t.setXYZ(e,ne.x,ne.y,ne.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,f=a.normalized,h=new c.constructor(l.length*u),d=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?d=l[_]*a.data.stride+a.offset:d=l[_]*u;for(let p=0;p<u;p++)h[g++]=c[d++]}return new Qt(h,u,f)}if(this.index===null)return z0("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let o=this.morphAttributes;for(let a in o){let l=[],c=o[a];for(let u=0,f=c.length;u<f;u++){let h=c[u],d=t(h,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let a=0,l=r.length;a<l;a++){let c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},o=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let o=t.morphAttributes;for(let c in o){let u=[],f=o[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let c=0,u=r.length;c<u;c++){let f=r[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},fr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=V1,this.updateRanges=[],this.version=0,this.uuid=gn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,o=this.stride;s<o;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let e={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return e.usage=this.usage,e}},me=new N,Cs=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix4(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyNormalMatrix(t),this.setXYZ(e,me.x,me.y,me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.transformDirection(t),this.setXYZ(e,me.x,me.y,me.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=We(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Mt(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=Mt(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=Mt(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=Mt(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=Mt(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=We(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=We(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=We(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=We(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array),s=Mt(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,o){return t=t*this.data.stride+this.offset,this.normalized&&(e=Mt(e,this.array),n=Mt(n,this.array),s=Mt(s,this.array),o=Mt(o,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=o,this}clone(t){if(t===void 0){ws("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[s+o])}return new Qt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){ws("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)e.push(this.data.array[s+o])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},c1=new N,d5=new N,p5=new q0,Me=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=c1.subVectors(n,e).cross(d5.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(c1),o=this.normal.dot(s);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/o;return n===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(s,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||p5.getNormalMatrix(t),s=this.coplanarPoint(c1).applyMatrix4(t),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},m5=0,qe=class extends on{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:m5++}),this.uuid=gn(),this.name="",this.type="Material",this.blending=zi,this.side=$e,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=I1,this.blendDst=L1,this.blendEquation=Fn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new c0(0,0,0),this.blendAlpha=0,this.depthFunc=Ri,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Sc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qo,this.stencilZFail=Qo,this.stencilZPass=Qo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){z0(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){z0(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){let r=[];for(let a in o){let l=o[a];delete l.metadata,r.push(l)}return r}if(e){let o=s(t.textures),r=s(t.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new c0().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Me().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new I0().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new I0().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=e[o].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ni=class extends qe{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new c0(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ds=new N,Mi=new N,bi=new N,_i=new I0,ps=new I0,kc=new ut,Do=new N,ms=new N,Fo=new N,Vl=new I0,h1=new I0,Gl=new I0,Ps=class extends ge{constructor(t=new Ni){if(super(),this.isSprite=!0,this.type="Sprite",yi===void 0){yi=new Ct;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new fr(e,5);yi.setIndex([0,1,2,0,2,3]),yi.setAttribute("position",new Cs(n,3,0,!1)),yi.setAttribute("uv",new Cs(n,2,3,!1))}this.geometry=yi,this.material=t,this.center=new I0(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&G0('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Mi.setFromMatrixScale(this.matrixWorld),kc.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),bi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Mi.multiplyScalar(-bi.z);let n=this.material.rotation,s,o;n!==0&&(o=Math.cos(n),s=Math.sin(n));let r=this.center;No(Do.set(-.5,-.5,0),bi,r,Mi,s,o),No(ms.set(.5,-.5,0),bi,r,Mi,s,o),No(Fo.set(.5,.5,0),bi,r,Mi,s,o),Vl.set(0,0),h1.set(1,0),Gl.set(1,1);let a=t.ray.intersectTriangle(Do,ms,Fo,!1,ds);if(a===null&&(No(ms.set(-.5,.5,0),bi,r,Mi,s,o),h1.set(0,1),a=t.ray.intersectTriangle(Do,Fo,ms,!1,ds),a===null))return;let l=t.ray.origin.distanceTo(ds);l<t.near||l>t.far||e.push({distance:l,point:ds.clone(),uv:mn.getInterpolation(ds,Do,ms,Fo,Vl,h1,Gl,new I0),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};pn=new N,u1=new N,Bo=new N,ko=new N,Is=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,pn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=pn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(pn.copy(this.origin).addScaledVector(this.direction,e),pn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){u1.copy(t).add(e).multiplyScalar(.5),Bo.copy(e).sub(t).normalize(),ko.copy(this.origin).sub(u1);let o=t.distanceTo(e)*.5,r=-this.direction.dot(Bo),a=ko.dot(this.direction),l=-ko.dot(Bo),c=ko.lengthSq(),u=Math.abs(1-r*r),f,h,d,g;if(u>0)if(f=r*l-a,h=r*a-l,g=o*u,f>=0)if(h>=-g)if(h<=g){let _=1/u;f*=_,h*=_,d=f*(f+r*h+2*a)+h*(r*f+h+2*l)+c}else h=o,f=Math.max(0,-(r*h+a)),d=-f*f+h*(h+2*l)+c;else h=-o,f=Math.max(0,-(r*h+a)),d=-f*f+h*(h+2*l)+c;else h<=-g?(f=Math.max(0,-(-r*o+a)),h=f>0?-o:Math.min(Math.max(-o,-l),o),d=-f*f+h*(h+2*l)+c):h<=g?(f=0,h=Math.min(Math.max(-o,-l),o),d=h*(h+2*l)+c):(f=Math.max(0,-(r*o+a)),h=f>0?o:Math.min(Math.max(-o,-l),o),d=-f*f+h*(h+2*l)+c);else h=r>0?-o:o,f=Math.max(0,-(r*h+a)),d=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(u1).addScaledVector(Bo,h),d}intersectSphere(t,e){if(t.radius<0)return null;pn.subVectors(t.center,this.origin);let n=pn.dot(this.direction),s=pn.dot(pn)-n*n,o=t.radius*t.radius;if(s>o)return null;let r=Math.sqrt(o-s),a=n-r,l=n+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,o,r,a,l,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),u>=0?(o=(t.min.y-h.y)*u,r=(t.max.y-h.y)*u):(o=(t.max.y-h.y)*u,r=(t.min.y-h.y)*u),n>r||o>s||((o>n||isNaN(n))&&(n=o),(r<s||isNaN(s))&&(s=r),f>=0?(a=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(a=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,pn)!==null}intersectTriangle(t,e,n,s,o){let r=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,f=t.x-r.x,h=t.y-r.y,d=t.z-r.z,g=e.x-r.x,_=e.y-r.y,m=e.z-r.z,p=n.x-r.x,b=n.y-r.y,S=n.z-r.z,y=Math.abs(l),w=Math.abs(c),E=Math.abs(u),C,M,T,A,P,F,D,I,V,W,z,K;if(y>=w&&y>=E?(T=l,F=f,V=g,K=p,l>=0?(C=c,M=u,A=h,P=d,D=_,I=m,W=b,z=S):(C=u,M=c,A=d,P=h,D=m,I=_,W=S,z=b)):w>=E?(T=c,F=h,V=_,K=b,c>=0?(C=u,M=l,A=d,P=f,D=m,I=g,W=S,z=p):(C=l,M=u,A=f,P=d,D=g,I=m,W=p,z=S)):(T=u,F=d,V=m,K=S,u>=0?(C=l,M=c,A=f,P=h,D=g,I=_,W=p,z=b):(C=c,M=l,A=h,P=f,D=_,I=g,W=b,z=p)),T===0)return null;let X=C/T,Z=M/T,J=1/T,m0=A-X*F,A0=P-Z*F,ot=D-X*V,j0=I-Z*V,k0=W-X*K,t0=z-Z*K,r0=k0*j0-t0*ot,R0=m0*t0-A0*k0,W0=ot*A0-j0*m0;if(s){if(r0<0||R0<0||W0<0)return null}else if((r0<0||R0<0||W0<0)&&(r0>0||R0>0||W0>0))return null;let b0=r0+R0+W0;if(b0===0)return null;let $0=J*(r0*F+R0*V+W0*K);return(b0>0?$0<0:$0>0)?null:this.at($0/b0,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Yt=class extends qe{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new c0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vn,this.combine=D1,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Wl=new ut,jn=new Is,Oo=new Kn,Xl=new N,Uo=new N,Ho=new N,zo=new N,f1=new N,Vo=new N,ql=new N,Go=new N,ft=class extends ge{constructor(t=new Ct,e=new Yt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){let a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(o&&a){Vo.set(0,0,0);for(let l=0,c=o.length;l<c;l++){let u=a[l],f=o[l];u!==0&&(f1.fromBufferAttribute(f,t),r?Vo.addScaledVector(f1,u):Vo.addScaledVector(f1.sub(e),u))}e.add(Vo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oo.copy(n.boundingSphere),Oo.applyMatrix4(o),jn.copy(t.ray).recast(t.near),!(Oo.containsPoint(jn.origin)===!1&&(jn.intersectSphere(Oo,Xl)===null||jn.origin.distanceToSquared(Xl)>(t.far-t.near)**2))&&(Wl.copy(o).invert(),jn.copy(t.ray).applyMatrix4(Wl),!(n.boundingBox!==null&&jn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,jn)))}_computeIntersections(t,e,n){let s,o=this.geometry,r=this.material,a=o.index,l=o.attributes.position,c=o.attributes.uv,u=o.attributes.uv1,f=o.attributes.normal,h=o.groups,d=o.drawRange;if(a!==null)if(Array.isArray(r))for(let g=0,_=h.length;g<_;g++){let m=h[g],p=r[m.materialIndex],b=Math.max(m.start,d.start),S=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let y=b,w=S;y<w;y+=3){let E=a.getX(y),C=a.getX(y+1),M=a.getX(y+2);s=Wo(this,p,t,n,c,u,f,E,C,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){let b=a.getX(m),S=a.getX(m+1),y=a.getX(m+2);s=Wo(this,r,t,n,c,u,f,b,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,_=h.length;g<_;g++){let m=h[g],p=r[m.materialIndex],b=Math.max(m.start,d.start),S=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let y=b,w=S;y<w;y+=3){let E=y,C=y+1,M=y+2;s=Wo(this,p,t,n,c,u,f,E,C,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){let b=m,S=m+1,y=m+2;s=Wo(this,r,t,n,c,u,f,b,S,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};Cn=class extends Wt{constructor(t=null,e=1,n=1,s,o,r,a,l,c=Et,u=Et,f,h){super(null,r,a,l,c,u,s,o,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},$n=new Kn,x5=new I0(.5,.5),Xo=new N,Ls=class{constructor(t=new Me,e=new Me,n=new Me,s=new Me,o=new Me,r=new Me){this.planes=[t,e,n,s,o,r]}set(t,e,n,s,o,r){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(o),a[5].copy(r),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Xe,n=!1){let s=this.planes,o=t.elements,r=o[0],a=o[1],l=o[2],c=o[3],u=o[4],f=o[5],h=o[6],d=o[7],g=o[8],_=o[9],m=o[10],p=o[11],b=o[12],S=o[13],y=o[14],w=o[15];if(s[0].setComponents(c-r,d-u,p-g,w-b).normalize(),s[1].setComponents(c+r,d+u,p+g,w+b).normalize(),s[2].setComponents(c+a,d+f,p+_,w+S).normalize(),s[3].setComponents(c-a,d-f,p-_,w-S).normalize(),n)s[4].setComponents(l,h,m,y).normalize(),s[5].setComponents(c-l,d-h,p-m,w-y).normalize();else if(s[4].setComponents(c-l,d-h,p-m,w-y).normalize(),e===Xe)s[5].setComponents(c+l,d+h,p+m,w+y).normalize();else if(e===_s)s[5].setComponents(l,h,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(t){$n.center.set(0,0,0);let e=x5.distanceTo(t.center);return $n.radius=.7071067811865476+e,$n.applyMatrix4(t.matrixWorld),this.intersectsSphere($n)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let o=0;o<6;o++)if(e[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Xo.x=s.normal.x>0?t.max.x:t.min.x,Xo.y=s.normal.y>0?t.max.y:t.min.y,Xo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Xo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},dr=class extends qe{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new c0(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},jl=new ut,v1=new Is,qo=new Kn,jo=new N,Ds=class extends ge{constructor(t=new Ct,e=new dr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,o=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),qo.copy(n.boundingSphere),qo.applyMatrix4(s),qo.radius+=o,t.ray.intersectsSphere(qo)===!1)return;jl.copy(s).invert(),v1.copy(t.ray).applyMatrix4(jl);let a=o/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){let h=Math.max(0,r.start),d=Math.min(c.count,r.start+r.count);for(let g=h,_=d;g<_;g++){let m=c.getX(g);jo.fromBufferAttribute(f,m),$l(jo,m,l,s,t,e,this)}}else{let h=Math.max(0,r.start),d=Math.min(f.count,r.start+r.count);for(let g=h,_=d;g<_;g++)jo.fromBufferAttribute(f,g),$l(jo,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){let a=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=o}}}}};Fs=class extends Wt{constructor(t=[],e=Nn,n,s,o,r,a,l,c,u){super(t,e,n,s,o,r,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ns=class extends Wt{constructor(t,e,n,s,o,r,a,l,c){super(t,e,n,s,o,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Pn=class extends Wt{constructor(t,e,n=Ye,s,o,r,a=Et,l=Et,c,u=sn,f=1){if(u!==sn&&u!==Bn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,s,o,r,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Li(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},pr=class extends Pn{constructor(t,e=Ye,n=Nn,s,o,r=Et,a=Et,l,c=sn){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,n,s,o,r,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Bs=class extends Wt{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},je=class i extends Ct{constructor(t=1,e=1,n=1,s=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:o,depthSegments:r};let a=this;s=Math.floor(s),o=Math.floor(o),r=Math.floor(r);let l=[],c=[],u=[],f=[],h=0,d=0;g("z","y","x",-1,-1,n,e,t,r,o,0),g("z","y","x",1,-1,n,e,-t,r,o,1),g("x","z","y",1,1,t,n,e,s,r,2),g("x","z","y",1,-1,t,n,-e,s,r,3),g("x","y","z",1,-1,t,e,n,s,o,4),g("x","y","z",-1,-1,t,e,-n,s,o,5),this.setIndex(l),this.setAttribute("position",new Q0(c,3)),this.setAttribute("normal",new Q0(u,3)),this.setAttribute("uv",new Q0(f,2));function g(_,m,p,b,S,y,w,E,C,M,T){let A=y/C,P=w/M,F=y/2,D=w/2,I=E/2,V=C+1,W=M+1,z=0,K=0,X=new N;for(let Z=0;Z<W;Z++){let J=Z*P-D;for(let m0=0;m0<V;m0++){let A0=m0*A-F;X[_]=A0*b,X[m]=J*S,X[p]=I,c.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[p]=E>0?1:-1,u.push(X.x,X.y,X.z),f.push(m0/C),f.push(1-Z/M),z+=1}}for(let Z=0;Z<M;Z++)for(let J=0;J<C;J++){let m0=h+J+V*Z,A0=h+J+V*(Z+1),ot=h+(J+1)+V*(Z+1),j0=h+(J+1)+V*Z;l.push(m0,A0,j0),l.push(A0,ot,j0),K+=6}a.addGroup(d,K,T),d+=K,h+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};b1=class{static triangulate(t,e,n=2){return v5(t,e,n)}},Jn=class i{static area(t){let e=t.length,n=0;for(let s=e-1,o=0;o<e;s=o++)n+=t[s].x*t[o].y-t[o].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],o=[];Kl(t),Zl(n,t);let r=t.length;e.forEach(Kl);for(let l=0;l<e.length;l++)s.push(r),r+=e[l].length,Zl(n,e[l]);let a=b1.triangulate(n,s);for(let l=0;l<a.length;l+=3)o.push(a.slice(l,l+3));return o}};oe=class i extends Ct{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let o=t/2,r=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,f=t/a,h=e/l,d=[],g=[],_=[],m=[];for(let p=0;p<u;p++){let b=p*h-r;for(let S=0;S<c;S++){let y=S*f-o;g.push(y,-b,0),_.push(0,0,1),m.push(S/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<a;b++){let S=b+c*p,y=b+c*(p+1),w=b+1+c*(p+1),E=b+1+c*p;d.push(S,y,E),d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new Q0(g,3)),this.setAttribute("normal",new Q0(_,3)),this.setAttribute("uv",new Q0(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Hs=class i extends Ct{constructor(t=1,e=32,n=16,s=0,o=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:o,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(r+a,Math.PI),c=0,u=[],f=new N,h=new N,d=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){let b=[],S=p/n,y=r+S*a,w=t*Math.cos(y),E=Math.sqrt(t*t-w*w),C=0;p===0&&r===0?C=.5/e:p===n&&l===Math.PI&&(C=-.5/e);for(let M=0;M<=e;M++){let T=M/e,A=s+T*o;f.x=-E*Math.cos(A),f.y=w,f.z=E*Math.sin(A),g.push(f.x,f.y,f.z),h.copy(f).normalize(),_.push(h.x,h.y,h.z),m.push(T+C,1-S),b.push(c++)}u.push(b)}for(let p=0;p<n;p++)for(let b=0;b<e;b++){let S=u[p][b+1],y=u[p][b],w=u[p+1][b],E=u[p+1][b+1];(p!==0||r>0)&&d.push(S,y,E),(p!==n-1||l<Math.PI)&&d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new Q0(g,3)),this.setAttribute("normal",new Q0(_,3)),this.setAttribute("uv",new Q0(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};Ce={clone:ni,merge:fe},B5=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,k5=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,lt=class extends qe{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=B5,this.fragmentShader=k5,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ni(t.uniforms),this.uniformsGroups=N5(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new c0().setHex(s.value);break;case"v2":this.uniforms[n].value=new I0().fromArray(s.value);break;case"v3":this.uniforms[n].value=new N().fromArray(s.value);break;case"v4":this.uniforms[n].value=new gt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new q0().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ut().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ki=class extends lt{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},mr=class extends qe{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},gr=class extends qe{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};In=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],o=e[n-1];n:{t:{let r;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<o)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(o=s,s=e[++n],t<s)break t}r=e.length;break e}if(!(t>=o)){let a=e[1];t<a&&(n=2,o=a);for(let l=n-2;;){if(o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=o,o=e[--n-1],t>=o)break t}r=n,n=0;break e}break n}for(;n<r;){let a=n+r>>>1;t<e[a]?r=a:n=a+1}if(s=e[n],o=e[n-1],o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,o,s)}return this.interpolate_(n,o,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=t*s;for(let r=0;r!==s;++r)e[r]=n[o+r];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},xr=class extends In{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:m1,endingEnd:m1}}intervalChanged_(t,e,n){let s=this.parameterPositions,o=t-2,r=t+1,a=s[o],l=s[r];if(a===void 0)switch(this.getSettings_().endingStart){case g1:o=t,a=2*e-n;break;case x1:o=s.length-2,a=e+s[o]-s[o+1];break;default:o=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case g1:r=t,l=2*n-e;break;case x1:r=1,l=n+s[1]-s[0];break;default:r=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=o*u,this._offsetNext=r*u}interpolate_(t,e,n,s){let o=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,g=(n-e)/(s-e),_=g*g,m=_*g,p=-h*m+2*h*_-h*g,b=(1+h)*m+(-1.5-2*h)*_+(-.5+h)*g+1,S=(-1-d)*m+(1.5+d)*_+.5*g,y=d*m-d*_;for(let w=0;w!==a;++w)o[w]=p*r[u+w]+b*r[c+w]+S*r[l+w]+y*r[f+w];return o}},vr=class extends In{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let o=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(n-e)/(s-e),f=1-u;for(let h=0;h!==a;++h)o[h]=r[c+h]*f+r[l+h]*u;return o}},yr=class extends In{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Mr=class extends In{interpolate_(t,e,n,s){let o=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this.inTangents,f=this.outTangents;if(!u||!f){let g=(n-e)/(s-e),_=1-g;for(let m=0;m!==a;++m)o[m]=r[c+m]*_+r[l+m]*g;return o}let h=a*2,d=t-1;for(let g=0;g!==a;++g){let _=r[c+g],m=r[l+g],p=d*h+g*2,b=f[p],S=f[p+1],y=t*h+g*2,w=u[y],E=u[y+1],C=U5(n,e,b,w,s);o[g]=Vc(C,_,S,E,m)}return o}};Ae=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=wi(e,this.TimeBufferType),this.values=wi(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:wi(t.times,Array),values:wi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),d1(t.settings)&&(n.settings={inTangents:wi(t.settings.inTangents,Array),outTangents:wi(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new yr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new vr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new xr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Mr(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ys:e=this.InterpolantFactoryMethodDiscrete;break;case cr:e=this.InterpolantFactoryMethodLinear;break;case Jo:e=this.InterpolantFactoryMethodSmooth;break;case p1:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return z0("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ys;case this.InterpolantFactoryMethodLinear:return cr;case this.InterpolantFactoryMethodSmooth:return Jo;case this.InterpolantFactoryMethodBezier:return p1}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;d1(this.settings)&&(Ql(this.settings.inTangents,t),Ql(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,o=0,r=s-1;for(;o!==s&&n[o]<t;)++o;for(;r!==-1&&n[r]>e;)--r;if(++r,o!==0||r!==s){o>=r&&(r=Math.max(r,1),o=r-1);let a=this.getValueSize();this.times=n.slice(o,r),this.values=this.values.slice(o*a,r*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(G0("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,o=n.length;o===0&&(G0("KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let a=0;a!==o;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){G0("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(r!==null&&r>l){G0("KeyframeTrack: Out of order keys.",this,a,l,r),t=!1;break}r=l}if(s!==void 0&&kh(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){G0("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Jo,o=t.length-1,r=1;for(let a=1;a<o;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(s)l=!0;else{let f=a*n,h=f-n,d=f+n;for(let g=0;g!==n;++g){let _=e[f+g];if(_!==e[h+g]||_!==e[d+g]){l=!0;break}}}if(l){if(a!==r){t[r]=t[a];let f=a*n,h=r*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++r}}if(o>0){t[r]=t[o];for(let a=o*n,l=r*n,c=0;c!==n;++c)e[l+c]=e[a+c];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,d1(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};Ae.prototype.ValueTypeName="";Ae.prototype.TimeBufferType=Float32Array;Ae.prototype.ValueBufferType=Float32Array;Ae.prototype.DefaultInterpolation=cr;Ln=class extends Ae{constructor(t,e,n){super(t,e,n)}};Ln.prototype.ValueTypeName="bool";Ln.prototype.ValueBufferType=Array;Ln.prototype.DefaultInterpolation=ys;Ln.prototype.InterpolantFactoryMethodLinear=void 0;Ln.prototype.InterpolantFactoryMethodSmooth=void 0;br=class extends Ae{constructor(t,e,n,s){super(t,e,n,s)}};br.prototype.ValueTypeName="color";_r=class extends Ae{constructor(t,e,n,s){super(t,e,n,s)}};_r.prototype.ValueTypeName="number";wr=class extends In{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let o=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let u=c+a;c!==u;c+=4)ke.slerpFlat(o,0,r,c-a,r,c,l);return o}},zs=class extends Ae{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new wr(this.times,this.values,this.getValueSize(),t)}};zs.prototype.ValueTypeName="quaternion";zs.prototype.InterpolantFactoryMethodSmooth=void 0;Dn=class extends Ae{constructor(t,e,n){super(t,e,n)}};Dn.prototype.ValueTypeName="string";Dn.prototype.ValueBufferType=Array;Dn.prototype.DefaultInterpolation=ys;Dn.prototype.InterpolantFactoryMethodLinear=void 0;Dn.prototype.InterpolantFactoryMethodSmooth=void 0;Er=class extends Ae{constructor(t,e,n,s){super(t,e,n,s)}};Er.prototype.ValueTypeName="vector";tr={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(tc(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!tc(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};Sr=class{constructor(t,e,n){let s=this,o=!1,r=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,o===!1&&s.onStart!==void 0&&s.onStart(u,r,a),o=!0},this.itemEnd=function(u){r++,s.onProgress!==void 0&&s.onProgress(u,r,a),r===a&&(o=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],g=c[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Gc=new Sr,Oi=class{constructor(t){this.manager=t!==void 0?t:Gc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,o){n.load(t,s,e,o)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Oi.DEFAULT_MATERIAL_NAME="__DEFAULT";Ei=new WeakMap,Tr=class extends Oi{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let o=this,r=tr.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)o.manager.itemStart(t),setTimeout(function(){e&&e(r),o.manager.itemEnd(t)},0);else{let f=Ei.get(r);f===void 0&&(f=[],Ei.set(r,f)),f.push({onLoad:e,onError:s})}return r}let a=Ci("img");function l(){u(),e&&e(this);let f=Ei.get(this)||[];for(let h=0;h<f.length;h++){let d=f[h];d.onLoad&&d.onLoad(this)}Ei.delete(this),o.manager.itemEnd(t)}function c(f){u(),s&&s(f),tr.remove(`image:${t}`);let h=Ei.get(this)||[];for(let d=0;d<h.length;d++){let g=h[d];g.onError&&g.onError(f)}Ei.delete(this),o.manager.itemError(t),o.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),tr.add(`image:${t}`,a),o.manager.itemStart(t),a.src=t,a}},Vs=class extends Oi{constructor(t){super(t)}load(t,e,n,s){let o=new Wt,r=new Tr(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(a){o.image=a,o.needsUpdate=!0,e!==void 0&&e(o)},n,s),o}},Ko=new N,Zo=new ke,nn=new N,Ui=class extends ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=Xe,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ko,Zo,nn),nn.x===1&&nn.y===1&&nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ko,Zo,nn.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(Ko,Zo,nn),nn.x===1&&nn.y===1&&nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ko,Zo,nn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},An=new N,ec=new I0,nc=new I0,ce=class extends Ui{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ii*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(xs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ii*2*Math.atan(Math.tan(xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){An.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(An.x,An.y).multiplyScalar(-t/An.z),An.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(An.x,An.y).multiplyScalar(-t/An.z)}getViewSize(t,e){return this.getViewBounds(t,ec,nc),e.subVectors(nc,ec)}setViewOffset(t,e,n,s,o,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(xs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,o=-.5*s,r=this.view;if(this.view!==null&&this.view.enabled){let l=r.fullWidth,c=r.fullHeight;o+=r.offsetX*s/l,e-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}let a=this.filmOffset;a!==0&&(o+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qn=class extends Ui{constructor(t=-1,e=1,n=1,s=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,o=n-t,r=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=c*this.view.offsetX,r=o+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(o,r,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Si=-90,Ti=1,Ar=class extends ge{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ce(Si,Ti,t,e);s.layers=this.layers,this.add(s);let o=new ce(Si,Ti,t,e);o.layers=this.layers,this.add(o);let r=new ce(Si,Ti,t,e);r.layers=this.layers,this.add(r);let a=new ce(Si,Ti,t,e);a.layers=this.layers,this.add(a);let l=new ce(Si,Ti,t,e);l.layers=this.layers,this.add(l);let c=new ce(Si,Ti,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,o,r,a,l]=e;for(let c of e)this.remove(c);if(t===Xe)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===_s)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[o,r,a,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,h,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Rr=class extends ce{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},Gs=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=H5.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};X1="\\[\\]\\.:\\/",z5=new RegExp("["+X1+"]","g"),q1="[^"+X1+"]",V5="[^"+X1.replace("\\.","")+"]",G5=/((?:WC+[\/:])*)/.source.replace("WC",q1),W5=/(WCOD+)?/.source.replace("WCOD",V5),X5=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",q1),q5=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",q1),j5=new RegExp("^"+G5+W5+X5+q5+"$"),$5=["material","materials","bones","map"],_1=class{constructor(t,e,n){let s=n||Pt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,o=n.length;s!==o;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Pt=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(z5,"")}static parseTrackName(t){let e=j5.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let o=n.nodeName.substring(s+1);$5.indexOf(o)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=o)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(o){for(let r=0;r<o.length;r++){let a=o[r];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,o=n.length;s!==o;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,o=n.length;s!==o;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,o=n.length;s!==o;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,o=n.length;s!==o;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,o=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z0("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){G0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){G0("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){G0("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){G0("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){G0("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){G0("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){G0("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let r=t[s];if(r===void 0){let c=e.nodeName;G0("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(o!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){G0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){G0("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[o]!==void 0&&(o=t.morphTargetDictionary[o])}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=o}else r.fromArray!==void 0&&r.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(l=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pt.Composite=_1;Pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pt.prototype.GetterByBindingType=[Pt.prototype._getValue_direct,Pt.prototype._getValue_array,Pt.prototype._getValue_arrayElement,Pt.prototype._getValue_toArray];Pt.prototype.SetterByBindingTypeAndVersioning=[[Pt.prototype._setValue_direct,Pt.prototype._setValue_direct_setNeedsUpdate,Pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_array,Pt.prototype._setValue_array_setNeedsUpdate,Pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_arrayElement,Pt.prototype._setValue_arrayElement_setNeedsUpdate,Pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_fromArray,Pt.prototype._setValue_fromArray_setNeedsUpdate,Pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];om=new Float32Array(1),w1=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let o=this.elements;return o[0]=t,o[2]=e,o[1]=n,o[3]=s,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?z0("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});function f2(){let i=null,t=!1,e=null,n=null;function s(o,r){n=i.requestAnimationFrame(s),e(o,r)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(o){e=o},setContext:function(o){i=o}}}function ru(i){let t=new WeakMap;function e(a,l){let c=a.array,u=a.usage,f=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,u),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,l,c){let u=l.array,f=l.updateRanges;if(i.bindBuffer(c,a),f.length===0)i.bufferSubData(c,0,u);else{f.sort((d,g)=>d.start-g.start);let h=0;for(let d=1;d<f.length;d++){let g=f[h],_=f[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++h,f[h]=_)}f.length=h+1;for(let d=0,g=f.length;d<g;d++){let _=f[d];i.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:o,update:r}}function G3(i,t,e,n,s,o){let r=new c0(0),a=s===!0?0:1,l,c,u=null,f=0,h=null;function d(b){let S=b.isScene===!0?b.background:null;if(S&&S.isTexture){let y=b.backgroundBlurriness>0;S=t.get(S,y)}return S}function g(b){let S=!1,y=d(b);y===null?m(r,a):y&&y.isColor&&(m(y,1),S=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,o),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(b,S){let y=d(S);y&&(y.isCubeTexture||y.mapping===Zs)?(c===void 0&&(c=new ft(new je(1,1,1),new lt({name:"BackgroundCubeMaterial",uniforms:ni(an.backgroundCube.uniforms),vertexShader:an.backgroundCube.vertexShader,fragmentShader:an.backgroundCube.fragmentShader,side:he,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,E,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(V3.makeRotationFromEuler(S.backgroundRotation)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(d2),c.material.toneMapped=nt.getTransfer(y.colorSpace)!==xt,(u!==y||f!==y.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,f=y.version,h=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new ft(new oe(2,2),new lt({name:"BackgroundMaterial",uniforms:ni(an.background.uniforms),vertexShader:an.background.vertexShader,fragmentShader:an.background.fragmentShader,side:$e,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=nt.getTransfer(y.colorSpace)!==xt,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||f!==y.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=y,f=y.version,h=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,S){b.getRGB(va,W1(i)),e.buffers.color.setClear(va.r,va.g,va.b,S,o)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(b,S=1){r.set(b),a=S,m(r,a)},getClearAlpha:function(){return a},setClearAlpha:function(b){a=b,m(r,a)},render:g,addToRenderList:_,dispose:p}}function W3(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),o=s,r=!1;function a(P,F,D,I,V){let W=!1,z=f(P,I,D,F);o!==z&&(o=z,c(o.object)),W=d(P,I,D,V),W&&g(P,I,D,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(W||r)&&(r=!1,y(P,F,D,I),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function f(P,F,D,I){let V=I.wireframe===!0,W=n[F.id];W===void 0&&(W={},n[F.id]=W);let z=P.isInstancedMesh===!0?P.id:0,K=W[z];K===void 0&&(K={},W[z]=K);let X=K[D.id];X===void 0&&(X={},K[D.id]=X);let Z=X[V];return Z===void 0&&(Z=h(l()),X[V]=Z),Z}function h(P){let F=[],D=[],I=[];for(let V=0;V<e;V++)F[V]=0,D[V]=0,I[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:D,attributeDivisors:I,object:P,attributes:{},index:null}}function d(P,F,D,I){let V=o.attributes,W=F.attributes,z=0,K=D.getAttributes();for(let X in K)if(K[X].location>=0){let J=V[X],m0=W[X];if(m0===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(m0=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(m0=P.instanceColor)),J===void 0||J.attribute!==m0||m0&&J.data!==m0.data)return!0;z++}return o.attributesNum!==z||o.index!==I}function g(P,F,D,I){let V={},W=F.attributes,z=0,K=D.getAttributes();for(let X in K)if(K[X].location>=0){let J=W[X];J===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(J=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(J=P.instanceColor));let m0={};m0.attribute=J,J&&J.data&&(m0.data=J.data),V[X]=m0,z++}o.attributes=V,o.attributesNum=z,o.index=I}function _(){let P=o.newAttributes;for(let F=0,D=P.length;F<D;F++)P[F]=0}function m(P){p(P,0)}function p(P,F){let D=o.newAttributes,I=o.enabledAttributes,V=o.attributeDivisors;D[P]=1,I[P]===0&&(i.enableVertexAttribArray(P),I[P]=1),V[P]!==F&&(i.vertexAttribDivisor(P,F),V[P]=F)}function b(){let P=o.newAttributes,F=o.enabledAttributes;for(let D=0,I=F.length;D<I;D++)F[D]!==P[D]&&(i.disableVertexAttribArray(D),F[D]=0)}function S(P,F,D,I,V,W,z){z===!0?i.vertexAttribIPointer(P,F,D,V,W):i.vertexAttribPointer(P,F,D,I,V,W)}function y(P,F,D,I){_();let V=I.attributes,W=D.getAttributes(),z=F.defaultAttributeValues;for(let K in W){let X=W[K];if(X.location>=0){let Z=V[K];if(Z===void 0&&(K==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),K==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){let J=Z.normalized,m0=Z.itemSize,A0=t.get(Z);if(A0===void 0)continue;let ot=A0.buffer,j0=A0.type,k0=A0.bytesPerElement,t0=j0===i.INT||j0===i.UNSIGNED_INT||Z.gpuType===Lr;if(Z.isInterleavedBufferAttribute){let r0=Z.data,R0=r0.stride,W0=Z.offset;if(r0.isInstancedInterleavedBuffer){for(let b0=0;b0<X.locationSize;b0++)p(X.location+b0,r0.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=r0.meshPerAttribute*r0.count)}else for(let b0=0;b0<X.locationSize;b0++)m(X.location+b0);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let b0=0;b0<X.locationSize;b0++)S(X.location+b0,m0/X.locationSize,j0,J,R0*k0,(W0+m0/X.locationSize*b0)*k0,t0)}else{if(Z.isInstancedBufferAttribute){for(let r0=0;r0<X.locationSize;r0++)p(X.location+r0,Z.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let r0=0;r0<X.locationSize;r0++)m(X.location+r0);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let r0=0;r0<X.locationSize;r0++)S(X.location+r0,m0/X.locationSize,j0,J,m0*k0,m0/X.locationSize*r0*k0,t0)}}else if(z!==void 0){let J=z[K];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(X.location,J);break;case 3:i.vertexAttrib3fv(X.location,J);break;case 4:i.vertexAttrib4fv(X.location,J);break;default:i.vertexAttrib1fv(X.location,J)}}}}b()}function w(){T();for(let P in n){let F=n[P];for(let D in F){let I=F[D];for(let V in I){let W=I[V];for(let z in W)u(W[z].object),delete W[z];delete I[V]}}delete n[P]}}function E(P){if(n[P.id]===void 0)return;let F=n[P.id];for(let D in F){let I=F[D];for(let V in I){let W=I[V];for(let z in W)u(W[z].object),delete W[z];delete I[V]}}delete n[P.id]}function C(P){for(let F in n){let D=n[F];for(let I in D){let V=D[I];if(V[P.id]===void 0)continue;let W=V[P.id];for(let z in W)u(W[z].object),delete W[z];delete V[P.id]}}}function M(P){for(let F in n){let D=n[F],I=P.isInstancedMesh===!0?P.id:0,V=D[I];if(V!==void 0){for(let W in V){let z=V[W];for(let K in z)u(z[K].object),delete z[K];delete V[W]}delete D[I],Object.keys(D).length===0&&delete n[F]}}}function T(){A(),r=!0,o!==s&&(o=s,c(o.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:T,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfObject:M,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:m,disableUnusedAttributes:b}}function X3(i,t,e){let n;function s(l){n=l}function o(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function r(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let d=0;d<u;d++)h+=c[d];e.update(h,n,1)}this.setMode=s,this.render=o,this.renderInstances=r,this.renderMultiDraw=a}function q3(i,t,e,n){let s;function o(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(C){return!(C!==ue&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){let M=C===kt&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==be&&C!==_e&&!M&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(z0("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let f=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&h===!1&&z0("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:S,maxFragmentUniforms:y,maxSamples:w,samples:E}}function j3(i){let t=this,e=null,n=0,s=!1,o=!1,r=new Me,a=new q0,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||n!==0||s;return s=h,n=f.length,d},this.beginShadows=function(){o=!0,u(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,d){let g=f.clippingPlanes,_=f.clipIntersection,m=f.clipShadows,p=i.get(f);if(!s||g===null||g.length===0||o&&!m)o?u(null):c();else{let b=o?0:n,S=b*4,y=p.clippingState||null;l.value=y,y=u(g,h,S,d);for(let w=0;w!==S;++w)y[w]=e[w];p.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,h,d,g){let _=f!==null?f.length:0,m=null;if(_!==0){if(m=l.value,g!==!0||m===null){let p=d+_*4,b=h.matrixWorldInverse;a.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let S=0,y=d;S!==_;++S,y+=4)r.copy(f[S]).applyMatrix4(b,a),r.normal.toArray(m,y),m[y+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function J3(i){let t=[],e=[],n=i,s=i-qi+1+$3;for(let o=0;o<s;o++){let r=Math.pow(2,n);t.push(r);let a=1/(r-2),l=-a,c=1+a,u=[l,l,c,l,c,c,l,l,c,c,l,c],f=6,h=6,d=3,g=new Float32Array(d*h*f),_=new Float32Array(d*h*f);for(let p=0;p<f;p++){let b=p%3*2/3-1,S=p>2?0:-1,y=[b,S,0,b+2/3,S,0,b+2/3,S+1,0,b,S,0,b+2/3,S+1,0,b,S+1,0];g.set(y,d*h*p);for(let w=0;w<h;w++){let E=u[w*2]*2-1,C=u[w*2+1]*2-1;p===0?ii.set(1,C,E):p===1?ii.set(-E,1,-C):p===2?ii.set(-E,C,1):p===3?ii.set(-1,C,-E):p===4?ii.set(-E,-1,C):ii.set(E,C,-1),ii.toArray(_,(p*h+w)*d)}}let m=new Ct;m.setAttribute("position",new Qt(g,d)),m.setAttribute("outputDirection",new Qt(_,d)),e.push(new ft(m,null)),n>qi&&n--}return{lodMeshes:e,sizeLods:t}}function Xc(i,t,e){let n=new Rt(i,t,e);return n.texture.mapping=Zs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Xi(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Q3(i,t,e){return new lt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:K3,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:wa(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Oe,depthTest:!1,depthWrite:!1})}function td(i,t,e){return new lt({name:"SphericalGaussianBlur",defines:{SAMPLES:Y3,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:wa(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:Oe,depthTest:!1,depthWrite:!1})}function qc(){return new lt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Oe,depthTest:!1,depthWrite:!1})}function jc(){return new lt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Oe,depthTest:!1,depthWrite:!1})}function wa(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}function ed(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,d=!1){return h==null?null:d?r(h):o(h)}function o(h){if(h&&h.isTexture){let d=h.mapping;if(d===Cr||d===Pr)if(t.has(h)){let g=t.get(h).texture;return a(g,h.mapping)}else{let g=h.image;if(g&&g.height>0){let _=new ba(g.height);return _.fromEquirectangularTexture(i,h),t.set(h,_),h.addEventListener("dispose",c),a(_.texture,h.mapping)}else return null}}return h}function r(h){if(h&&h.isTexture){let d=h.mapping,g=d===Cr||d===Pr,_=d===Nn||d===ei;if(g||_){let m=e.get(h),p=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==p)return n===null&&(n=new Ma(i)),m=g?n.fromEquirectangular(h,m):n.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let b=h.image;return g&&b&&b.height>0||_&&b&&l(b)?(n===null&&(n=new Ma(i)),m=g?n.fromEquirectangular(h):n.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function a(h,d){return d===Cr?h.mapping=Nn:d===Pr&&(h.mapping=ei),h}function l(h){let d=0,g=6;for(let _=0;_<g;_++)h[_]!==void 0&&d++;return d===g}function c(h){let d=h.target;d.removeEventListener("dispose",c);let g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function u(h){let d=h.target;d.removeEventListener("dispose",u);let g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function nd(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Yn("WebGLRenderer: "+n+" extension not supported."),s}}}function id(i,t,e,n){let s={},o=new WeakMap;function r(f){let h=f.target;h.index!==null&&t.remove(h.index);for(let g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",r),delete s[h.id];let d=o.get(h);d&&(t.remove(d),o.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function a(f,h){return s[h.id]===!0||(h.addEventListener("dispose",r),s[h.id]=!0,e.memory.geometries++),h}function l(f){let h=f.attributes;for(let d in h)t.update(h[d],i.ARRAY_BUFFER)}function c(f){let h=[],d=f.index,g=f.attributes.position,_=0;if(g===void 0)return;if(d!==null){let b=d.array;_=d.version;for(let S=0,y=b.length;S<y;S+=3){let w=b[S+0],E=b[S+1],C=b[S+2];h.push(w,E,E,C,C,w)}}else{let b=g.array;_=g.version;for(let S=0,y=b.length/3-1;S<y;S+=3){let w=S+0,E=S+1,C=S+2;h.push(w,E,E,C,C,w)}}let m=new(g.count>=65535?Rs:As)(h,1);m.version=_;let p=o.get(f);p&&t.remove(p),o.set(f,m)}function u(f){let h=o.get(f);if(h){let d=f.index;d!==null&&h.version<d.version&&c(f)}else c(f);return o.get(f)}return{get:a,update:l,getWireframeAttribute:u}}function sd(i,t,e){let n;function s(f){n=f}let o,r;function a(f){o=f.type,r=f.bytesPerElement}function l(f,h){i.drawElements(n,h,o,f*r),e.update(h,n,1)}function c(f,h,d){d!==0&&(i.drawElementsInstanced(n,h,o,f*r,d),e.update(h,n,d))}function u(f,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,o,f,0,d);let _=0;for(let m=0;m<d;m++)_+=h[m];e.update(_,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function od(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,a){switch(e.calls++,r){case i.TRIANGLES:e.triangles+=a*(o/3);break;case i.LINES:e.lines+=a*(o/2);break;case i.LINE_STRIP:e.lines+=a*(o-1);break;case i.LINE_LOOP:e.lines+=a*o;break;case i.POINTS:e.points+=a*o;break;default:G0("WebGLInfo: Unknown draw mode:",r);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function rd(i,t,e){let n=new WeakMap,s=new gt;function o(r,a,l){let c=r.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0,h=n.get(a);if(h===void 0||h.count!==f){let T=function(){C.dispose(),n.delete(a),a.removeEventListener("dispose",T)};h!==void 0&&h.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],S=0;d===!0&&(S=1),g===!0&&(S=2),_===!0&&(S=3);let y=a.attributes.position.count*S,w=1;y>t.maxTextureSize&&(w=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let E=new Float32Array(y*w*4*f),C=new Es(E,y,w,f);C.type=_e,C.needsUpdate=!0;let M=S*4;for(let A=0;A<f;A++){let P=m[A],F=p[A],D=b[A],I=y*w*4*A;for(let V=0;V<P.count;V++){let W=V*M;d===!0&&(s.fromBufferAttribute(P,V),E[I+W+0]=s.x,E[I+W+1]=s.y,E[I+W+2]=s.z,E[I+W+3]=0),g===!0&&(s.fromBufferAttribute(F,V),E[I+W+4]=s.x,E[I+W+5]=s.y,E[I+W+6]=s.z,E[I+W+7]=0),_===!0&&(s.fromBufferAttribute(D,V),E[I+W+8]=s.x,E[I+W+9]=s.y,E[I+W+10]=s.z,E[I+W+11]=D.itemSize===4?s.w:1)}}h={count:f,texture:C,size:new I0(y,w)},n.set(a,h),a.addEventListener("dispose",T)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,e);else{let d=0;for(let _=0;_<c.length;_++)d+=c[_];let g=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:o}}function ad(i,t,e,n,s){let o=new WeakMap;function r(c){let u=s.render.frame,f=c.geometry,h=t.get(c,f);if(o.get(h)!==u&&(t.update(h),o.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),o.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),o.set(c,u))),c.isSkinnedMesh){let d=c.skeleton;o.get(d)!==u&&(d.update(),o.set(d,u))}return h}function a(){o=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:r,dispose:a}}function cd(i,t,e,n,s,o){let r=new Rt(t,e,{type:i,depthBuffer:s,stencilBuffer:o,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=new Ct;c.setAttribute("position",new Q0([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Q0([0,2,0,0,2,0],2));let u=new ki({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ft(c,u),h=new Qn(-1,1,1,-1,0,1),d=null,g=null,_=!1,m,p=null,b=[],S=!1;this.setSize=function(y,w){r.setSize(y,w),a!==null&&a.setSize(y,w),l!==null&&l.setSize(y,w);for(let E=0;E<b.length;E++){let C=b[E];C.setSize&&C.setSize(y,w)}},this.setEffects=function(y){b=y,S=b.length>0&&b[0].isRenderPass===!0;let w=r.width,E=r.height;b.length>0&&a===null&&(a=new Rt(w,E,{type:kt,depthBuffer:!1,stencilBuffer:!1}),l=new Rt(w,E,{type:kt,depthBuffer:!1,stencilBuffer:!1}));for(let C=0;C<b.length;C++){let M=b[C];M.setSize&&M.setSize(w,E)}},this.begin=function(y,w){if(_||y.toneMapping===Re&&b.length===0)return!1;if(p=w,w!==null){let E=w.width,C=w.height;(r.width!==E||r.height!==C)&&this.setSize(E,C)}return S===!1&&y.setRenderTarget(r),m=y.toneMapping,y.toneMapping=Re,!0},this.hasRenderPass=function(){return S},this.end=function(y,w){y.toneMapping=m,_=!0;let E=r,C=a;for(let M=0;M<b.length;M++){let T=b[M];T.enabled!==!1&&(T.render(y,C,E,w),T.needsSwap!==!1&&(E=C,C=C===a?l:a))}if(d!==y.outputColorSpace||g!==y.toneMapping){d=y.outputColorSpace,g=y.toneMapping,u.defines={},nt.getTransfer(d)===xt&&(u.defines.SRGB_TRANSFER="");let M=ld[g];M&&(u.defines[M]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=E.texture,y.setRenderTarget(p),y.render(f,h),p=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){r.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c.dispose(),u.dispose()}}function $i(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,o=$c[s];if(o===void 0&&(o=new Float32Array(s),$c[s]=o),t!==0){n.toArray(o,0);for(let r=1,a=0;r!==t;++r)a+=e,i[r].toArray(o,a)}return o}function te(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ee(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ea(i,t){let e=Yc[t];e===void 0&&(e=new Int32Array(t),Yc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function hd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function ud(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(te(e,t))return;i.uniform2fv(this.addr,t),ee(e,t)}}function fd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(te(e,t))return;i.uniform3fv(this.addr,t),ee(e,t)}}function dd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(te(e,t))return;i.uniform4fv(this.addr,t),ee(e,t)}}function pd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(te(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ee(e,t)}else{if(te(e,n))return;Jc.set(n),i.uniformMatrix2fv(this.addr,!1,Jc),ee(e,n)}}function md(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(te(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ee(e,t)}else{if(te(e,n))return;Zc.set(n),i.uniformMatrix3fv(this.addr,!1,Zc),ee(e,n)}}function gd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(te(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ee(e,t)}else{if(te(e,n))return;Kc.set(n),i.uniformMatrix4fv(this.addr,!1,Kc),ee(e,n)}}function xd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function vd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(te(e,t))return;i.uniform2iv(this.addr,t),ee(e,t)}}function yd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(te(e,t))return;i.uniform3iv(this.addr,t),ee(e,t)}}function Md(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(te(e,t))return;i.uniform4iv(this.addr,t),ee(e,t)}}function bd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function _d(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(te(e,t))return;i.uniform2uiv(this.addr,t),ee(e,t)}}function wd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(te(e,t))return;i.uniform3uiv(this.addr,t),ee(e,t)}}function Ed(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(te(e,t))return;i.uniform4uiv(this.addr,t),ee(e,t)}}function Sd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?(el.compareFunction=e.isReversedDepthBuffer()?ga:ma,o=el):o=p2,e.setTexture2D(t||o,s)}function Td(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||g2,s)}function Ad(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||x2,s)}function Rd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||m2,s)}function Cd(i){switch(i){case 5126:return hd;case 35664:return ud;case 35665:return fd;case 35666:return dd;case 35674:return pd;case 35675:return md;case 35676:return gd;case 5124:case 35670:return xd;case 35667:case 35671:return vd;case 35668:case 35672:return yd;case 35669:case 35673:return Md;case 5125:return bd;case 36294:return _d;case 36295:return wd;case 36296:return Ed;case 35678:case 36198:case 36298:case 36306:case 35682:return Sd;case 35679:case 36299:case 36307:return Td;case 35680:case 36300:case 36308:case 36293:return Ad;case 36289:case 36303:case 36311:case 36292:return Rd}}function Pd(i,t){i.uniform1fv(this.addr,t)}function Id(i,t){let e=$i(t,this.size,2);i.uniform2fv(this.addr,e)}function Ld(i,t){let e=$i(t,this.size,3);i.uniform3fv(this.addr,e)}function Dd(i,t){let e=$i(t,this.size,4);i.uniform4fv(this.addr,e)}function Fd(i,t){let e=$i(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Nd(i,t){let e=$i(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Bd(i,t){let e=$i(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function kd(i,t){i.uniform1iv(this.addr,t)}function Od(i,t){i.uniform2iv(this.addr,t)}function Ud(i,t){i.uniform3iv(this.addr,t)}function Hd(i,t){i.uniform4iv(this.addr,t)}function zd(i,t){i.uniform1uiv(this.addr,t)}function Vd(i,t){i.uniform2uiv(this.addr,t)}function Gd(i,t){i.uniform3uiv(this.addr,t)}function Wd(i,t){i.uniform4uiv(this.addr,t)}function Xd(i,t,e){let n=this.cache,s=t.length,o=Ea(e,s);te(n,o)||(i.uniform1iv(this.addr,o),ee(n,o));let r;this.type===i.SAMPLER_2D_SHADOW?r=el:r=p2;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||r,o[a])}function qd(i,t,e){let n=this.cache,s=t.length,o=Ea(e,s);te(n,o)||(i.uniform1iv(this.addr,o),ee(n,o));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||g2,o[r])}function jd(i,t,e){let n=this.cache,s=t.length,o=Ea(e,s);te(n,o)||(i.uniform1iv(this.addr,o),ee(n,o));for(let r=0;r!==s;++r)e.setTextureCube(t[r]||x2,o[r])}function $d(i,t,e){let n=this.cache,s=t.length,o=Ea(e,s);te(n,o)||(i.uniform1iv(this.addr,o),ee(n,o));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||m2,o[r])}function Yd(i){switch(i){case 5126:return Pd;case 35664:return Id;case 35665:return Ld;case 35666:return Dd;case 35674:return Fd;case 35675:return Nd;case 35676:return Bd;case 5124:case 35670:return kd;case 35667:case 35671:return Od;case 35668:case 35672:return Ud;case 35669:case 35673:return Hd;case 5125:return zd;case 36294:return Vd;case 36295:return Gd;case 36296:return Wd;case 35678:case 36198:case 36298:case 36306:case 35682:return Xd;case 35679:case 36299:case 36307:return qd;case 35680:case 36300:case 36308:case 36293:return jd;case 36289:case 36303:case 36311:case 36292:return $d}}function Qc(i,t){i.seq.push(t),i.map[t.id]=t}function Kd(i,t,e){let n=i.name,s=n.length;for(Q1.lastIndex=0;;){let o=Q1.exec(n),r=Q1.lastIndex,a=o[1],l=o[2]==="]",c=o[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===s){Qc(e,c===void 0?new nl(a,i,t):new il(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new sl(a),Qc(e,f)),e=f}}}function t2(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}function Qd(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),o=Math.min(t+6,e.length);for(let r=s;r<o;r++){let a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}function t4(i){nt._getMatrix(e2,nt.workingColorSpace,i);let t=`mat3( ${e2.elements.map(e=>e.toFixed(4))} )`;switch(nt.getTransfer(i)){case bs:return[t,"LinearTransferOETF"];case xt:return[t,"sRGBTransferOETF"];default:return z0("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function n2(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),o=(i.getShaderInfoLog(t)||"").trim();if(n&&o==="")return"";let r=/ERROR: 0:(\d+)/.exec(o);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+o+`

`+Qd(i.getShaderSource(t),a)}else return o}function e4(i,t){let e=t4(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function i4(i,t){let e=n4[t];return e===void 0?(z0("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function s4(){nt.getLuminanceCoefficients(ya);let i=ya.x.toFixed(4),t=ya.y.toFixed(4),e=ya.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function o4(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ao).join(`
`)}function r4(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function a4(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let o=i.getActiveAttrib(t,s),r=o.name,a=1;o.type===i.FLOAT_MAT2&&(a=2),o.type===i.FLOAT_MAT3&&(a=3),o.type===i.FLOAT_MAT4&&(a=4),e[r]={type:o.type,location:i.getAttribLocation(t,r),locationSize:a}}return e}function ao(i){return i!==""}function i2(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function s2(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function ol(i){return i.replace(l4,h4)}function h4(i,t){let e=K0[t];if(e===void 0){let n=c4.get(t);if(n!==void 0)e=K0[n],z0('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return ol(e)}function o2(i){return i.replace(u4,f4)}function f4(i,t,e,n){let s="";for(let o=parseInt(t);o<parseInt(e);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function r2(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function p4(i){return d4[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function g4(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":m4[i.envMapMode]||"ENVMAP_TYPE_CUBE"}function v4(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":x4[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}function M4(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":y4[i.combine]||"ENVMAP_BLENDING_NONE"}function b4(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function _4(i,t,e,n){let s=i.getContext(),o=e.defines,r=e.vertexShader,a=e.fragmentShader,l=p4(e),c=g4(e),u=v4(e),f=M4(e),h=b4(e),d=o4(e),g=r4(o),_=s.createProgram(),m,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ao).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ao).join(`
`),p.length>0&&(p+=`
`)):(m=[r2(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ao).join(`
`),p=[r2(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Re?"#define TONE_MAPPING":"",e.toneMapping!==Re?K0.tonemapping_pars_fragment:"",e.toneMapping!==Re?i4("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",K0.colorspace_pars_fragment,e4("linearToOutputTexel",e.outputColorSpace),s4(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ao).join(`
`)),r=ol(r),r=i2(r,e),r=s2(r,e),a=ol(a),a=i2(a,e),a=s2(a,e),r=o2(r),a=o2(a),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===xa?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===xa?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let S=b+m+r,y=b+p+a,w=t2(s,s.VERTEX_SHADER,S),E=t2(s,s.FRAGMENT_SHADER,y);s.attachShader(_,w),s.attachShader(_,E),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function C(P){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(_)||"",D=s.getShaderInfoLog(w)||"",I=s.getShaderInfoLog(E)||"",V=F.trim(),W=D.trim(),z=I.trim(),K=!0,X=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(K=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,w,E);else{let Z=n2(s,w,"vertex"),J=n2(s,E,"fragment");G0("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+V+`
`+Z+`
`+J)}else V!==""?z0("WebGLProgram: Program Info Log:",V):(W===""||z==="")&&(X=!1);X&&(P.diagnostics={runnable:K,programLog:V,vertexShader:{log:W,prefix:m},fragmentShader:{log:z,prefix:p}})}s.deleteShader(w),s.deleteShader(E),M=new ji(s,_),T=a4(s,_)}let M;this.getUniforms=function(){return M===void 0&&C(this),M};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let A=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(_,Zd)),A},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jd++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=E,this}function E4(i){return i===kn||i===io||i===so}function S4(i,t,e,n,s,o){let r=new Ts,a=new rl,l=new Set,c=[],u=new Map,f=n.logarithmicDepthBuffer,h=n.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(M){return l.add(M),M===0?"uv":`uv${M}`}function _(M,T,A,P,F,D){let I=P.fog,V=F.geometry,W=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?P.environment:null,z=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap,K=t.get(M.envMap||W,z),X=K&&K.mapping===Zs?K.image.height:null,Z=d[M.type];M.precision!==null&&(h=n.getMaxPrecision(M.precision),h!==M.precision&&z0("WebGLProgram.getParameters:",M.precision,"not supported, using",h,"instead."));let J=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,m0=J!==void 0?J.length:0,A0=0;V.morphAttributes.position!==void 0&&(A0=1),V.morphAttributes.normal!==void 0&&(A0=2),V.morphAttributes.color!==void 0&&(A0=3);let ot,j0,k0,t0;if(Z){let _t=an[Z];ot=_t.vertexShader,j0=_t.fragmentShader}else{ot=M.vertexShader,j0=M.fragmentShader;let _t=a.getVertexShaderStage(M),rt=a.getFragmentShaderStage(M);a.update(M,_t,rt),k0=_t.id,t0=rt.id}let r0=i.getRenderTarget(),R0=i.state.buffers.depth.getReversed(),W0=F.isInstancedMesh===!0,b0=F.isBatchedMesh===!0,$0=!!M.map,Vt=!!M.matcap,Z0=!!K,pt=!!M.aoMap,bt=!!M.lightMap,tt=!!M.bumpMap&&M.wireframe===!1,St=!!M.normalMap,Gt=!!M.displacementMap,se=!!M.emissiveMap,Tt=!!M.metalnessMap,wt=!!M.roughnessMap,H=M.anisotropy>0,Zt=M.clearcoat>0,ct=M.dispersion>0,R=M.retroreflectivity>0,x=M.iridescence>0,G=M.sheen>0,$=M.transmission>0,e0=H&&!!M.anisotropyMap,a0=Zt&&!!M.clearcoatMap,h0=Zt&&!!M.clearcoatNormalMap,n0=Zt&&!!M.clearcoatRoughnessMap,o0=x&&!!M.iridescenceMap,d0=x&&!!M.iridescenceThicknessMap,P0=G&&!!M.sheenColorMap,_0=G&&!!M.sheenRoughnessMap,y0=!!M.specularMap,C0=!!M.specularColorMap,N0=!!M.specularIntensityMap,X0=$&&!!M.transmissionMap,U=$&&!!M.thicknessMap,v0=!!M.gradientMap,s0=!!M.alphaMap,p0=M.alphaTest>0,S0=!!M.alphaHash,l0=!!M.extensions,T0=Re;M.toneMapped&&(r0===null||r0.isXRRenderTarget===!0)&&(T0=i.toneMapping);let D0={shaderID:Z,shaderType:M.type,shaderName:M.name,vertexShader:ot,fragmentShader:j0,defines:M.defines,customVertexShaderID:k0,customFragmentShaderID:t0,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:h,batching:b0,batchingColor:b0&&F._colorsTexture!==null,instancing:W0,instancingColor:W0&&F.instanceColor!==null,instancingMorph:W0&&F.morphTexture!==null,outputColorSpace:r0===null?i.outputColorSpace:r0.isXRRenderTarget===!0?r0.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!M.alphaToCoverage,map:$0,matcap:Vt,envMap:Z0,envMapMode:Z0&&K.mapping,envMapCubeUVHeight:X,aoMap:pt,lightMap:bt,bumpMap:tt,normalMap:St,displacementMap:Gt,emissiveMap:se,normalMapObjectSpace:St&&M.normalMapType===Ec,normalMapTangentSpace:St&&M.normalMapType===z1,packedNormalMap:St&&M.normalMapType===z1&&E4(M.normalMap.format),metalnessMap:Tt,roughnessMap:wt,anisotropy:H,anisotropyMap:e0,clearcoat:Zt,clearcoatMap:a0,clearcoatNormalMap:h0,clearcoatRoughnessMap:n0,dispersion:ct,retroreflection:R,iridescence:x,iridescenceMap:o0,iridescenceThicknessMap:d0,sheen:G,sheenColorMap:P0,sheenRoughnessMap:_0,specularMap:y0,specularColorMap:C0,specularIntensityMap:N0,transmission:$,transmissionMap:X0,thicknessMap:U,gradientMap:v0,opaque:M.transparent===!1&&M.blending===zi&&M.alphaToCoverage===!1,alphaMap:s0,alphaTest:p0,alphaHash:S0,combine:M.combine,mapUv:$0&&g(M.map.channel),aoMapUv:pt&&g(M.aoMap.channel),lightMapUv:bt&&g(M.lightMap.channel),bumpMapUv:tt&&g(M.bumpMap.channel),normalMapUv:St&&g(M.normalMap.channel),displacementMapUv:Gt&&g(M.displacementMap.channel),emissiveMapUv:se&&g(M.emissiveMap.channel),metalnessMapUv:Tt&&g(M.metalnessMap.channel),roughnessMapUv:wt&&g(M.roughnessMap.channel),anisotropyMapUv:e0&&g(M.anisotropyMap.channel),clearcoatMapUv:a0&&g(M.clearcoatMap.channel),clearcoatNormalMapUv:h0&&g(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:n0&&g(M.clearcoatRoughnessMap.channel),iridescenceMapUv:o0&&g(M.iridescenceMap.channel),iridescenceThicknessMapUv:d0&&g(M.iridescenceThicknessMap.channel),sheenColorMapUv:P0&&g(M.sheenColorMap.channel),sheenRoughnessMapUv:_0&&g(M.sheenRoughnessMap.channel),specularMapUv:y0&&g(M.specularMap.channel),specularColorMapUv:C0&&g(M.specularColorMap.channel),specularIntensityMapUv:N0&&g(M.specularIntensityMap.channel),transmissionMapUv:X0&&g(M.transmissionMap.channel),thicknessMapUv:U&&g(M.thicknessMap.channel),alphaMapUv:s0&&g(M.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(St||H),vertexNormals:!!V.attributes.normal,vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!V.attributes.uv&&($0||s0),fog:!!I,useFog:M.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:M.wireframe===!1&&(M.flatShading===!0||V.attributes.normal===void 0&&St===!1&&(M.isMeshLambertMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isMeshPhysicalMaterial)),sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:R0,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:V.attributes.position!==void 0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:m0,morphTextureStride:A0,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:D.length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:T0,decodeVideoTexture:$0&&M.map.isVideoTexture===!0&&nt.getTransfer(M.map.colorSpace)===xt,decodeVideoTextureEmissive:se&&M.emissiveMap.isVideoTexture===!0&&nt.getTransfer(M.emissiveMap.colorSpace)===xt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Ft,flipSided:M.side===he,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:l0&&M.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(l0&&M.extensions.multiDraw===!0||b0)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return D0.vertexUv1s=l.has(1),D0.vertexUv2s=l.has(2),D0.vertexUv3s=l.has(3),l.clear(),D0}function m(M){let T=[];if(M.shaderID?T.push(M.shaderID):(T.push(M.customVertexShaderID),T.push(M.customFragmentShaderID)),M.defines!==void 0)for(let A in M.defines)T.push(A),T.push(M.defines[A]);return M.isRawShaderMaterial===!1&&(p(T,M),b(T,M),T.push(i.outputColorSpace)),T.push(M.customProgramCacheKey),T.join()}function p(M,T){M.push(T.precision),M.push(T.outputColorSpace),M.push(T.envMapMode),M.push(T.envMapCubeUVHeight),M.push(T.mapUv),M.push(T.alphaMapUv),M.push(T.lightMapUv),M.push(T.aoMapUv),M.push(T.bumpMapUv),M.push(T.normalMapUv),M.push(T.displacementMapUv),M.push(T.emissiveMapUv),M.push(T.metalnessMapUv),M.push(T.roughnessMapUv),M.push(T.anisotropyMapUv),M.push(T.clearcoatMapUv),M.push(T.clearcoatNormalMapUv),M.push(T.clearcoatRoughnessMapUv),M.push(T.iridescenceMapUv),M.push(T.iridescenceThicknessMapUv),M.push(T.sheenColorMapUv),M.push(T.sheenRoughnessMapUv),M.push(T.specularMapUv),M.push(T.specularColorMapUv),M.push(T.specularIntensityMapUv),M.push(T.transmissionMapUv),M.push(T.thicknessMapUv),M.push(T.combine),M.push(T.fogExp2),M.push(T.sizeAttenuation),M.push(T.morphTargetsCount),M.push(T.morphAttributeCount),M.push(T.numSunLights),M.push(T.numDirLights),M.push(T.numPointLights),M.push(T.numSpotLights),M.push(T.numSpotLightMaps),M.push(T.numHemiLights),M.push(T.numRectAreaLights),M.push(T.numSunLightShadows),M.push(T.numDirLightShadows),M.push(T.numPointLightShadows),M.push(T.numSpotLightShadows),M.push(T.numSpotLightShadowsWithMaps),M.push(T.numLightProbes),M.push(T.shadowMapType),M.push(T.toneMapping),M.push(T.numClippingPlanes),M.push(T.numClipIntersection),M.push(T.depthPacking)}function b(M,T){r.disableAll(),T.instancing&&r.enable(0),T.instancingColor&&r.enable(1),T.instancingMorph&&r.enable(2),T.matcap&&r.enable(3),T.envMap&&r.enable(4),T.normalMapObjectSpace&&r.enable(5),T.normalMapTangentSpace&&r.enable(6),T.clearcoat&&r.enable(7),T.iridescence&&r.enable(8),T.alphaTest&&r.enable(9),T.vertexColors&&r.enable(10),T.vertexAlphas&&r.enable(11),T.vertexUv1s&&r.enable(12),T.vertexUv2s&&r.enable(13),T.vertexUv3s&&r.enable(14),T.vertexTangents&&r.enable(15),T.anisotropy&&r.enable(16),T.alphaHash&&r.enable(17),T.batching&&r.enable(18),T.dispersion&&r.enable(19),T.retroreflection&&r.enable(24),T.batchingColor&&r.enable(20),T.gradientMap&&r.enable(21),T.packedNormalMap&&r.enable(22),T.vertexNormals&&r.enable(23),M.push(r.mask),r.disableAll(),T.fog&&r.enable(0),T.useFog&&r.enable(1),T.flatShading&&r.enable(2),T.logarithmicDepthBuffer&&r.enable(3),T.reversedDepthBuffer&&r.enable(4),T.skinning&&r.enable(5),T.morphTargets&&r.enable(6),T.morphNormals&&r.enable(7),T.morphColors&&r.enable(8),T.premultipliedAlpha&&r.enable(9),T.shadowMapEnabled&&r.enable(10),T.doubleSided&&r.enable(11),T.flipSided&&r.enable(12),T.useDepthPacking&&r.enable(13),T.dithering&&r.enable(14),T.transmission&&r.enable(15),T.sheen&&r.enable(16),T.opaque&&r.enable(17),T.pointsUvs&&r.enable(18),T.decodeVideoTexture&&r.enable(19),T.decodeVideoTextureEmissive&&r.enable(20),T.alphaToCoverage&&r.enable(21),T.numLightProbeGrids>0&&r.enable(22),T.hasPositionAttribute&&r.enable(23),M.push(r.mask)}function S(M){let T=d[M.type],A;if(T){let P=an[T];A=Ce.clone(P.uniforms)}else A=M.uniforms;return A}function y(M,T){let A=u.get(T);return A!==void 0?++A.usedTimes:(A=new _4(i,T,M,s),c.push(A),u.set(T,A)),A}function w(M){if(--M.usedTimes===0){let T=c.indexOf(M);c[T]=c[c.length-1],c.pop(),u.delete(M.cacheKey),M.destroy()}}function E(M){a.remove(M)}function C(){a.dispose()}return{getParameters:_,getProgramCacheKey:m,getUniforms:S,acquireProgram:y,releaseProgram:w,releaseShaderCache:E,programs:c,dispose:C}}function T4(){let i=new WeakMap;function t(r){return i.has(r)}function e(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function n(r){i.delete(r)}function s(r,a,l){i.get(r)[a]=l}function o(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:o}}function A4(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function a2(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function l2(){let i=[],t=0,e=[],n=[],s=[];function o(){t=0,e.length=0,n.length=0,s.length=0}function r(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function a(h,d,g,_,m,p){let b=i[t];return b===void 0?(b={id:h.id,object:h,geometry:d,material:g,materialVariant:r(h),groupOrder:_,renderOrder:h.renderOrder,z:m,group:p},i[t]=b):(b.id=h.id,b.object=h,b.geometry=d,b.material=g,b.materialVariant=r(h),b.groupOrder=_,b.renderOrder=h.renderOrder,b.z=m,b.group=p),t++,b}function l(h,d,g,_,m,p,b){b.reversedDepth===!0&&(m=-m);let S=a(h,d,g,_,m,p);g.transmission>0?n.push(S):g.transparent===!0?s.push(S):e.push(S)}function c(h,d,g,_,m,p){let b=a(h,d,g,_,m,p);g.transmission>0?n.unshift(b):g.transparent===!0?s.unshift(b):e.unshift(b)}function u(h,d){e.length>1&&e.sort(h||A4),n.length>1&&n.sort(d||a2),s.length>1&&s.sort(d||a2)}function f(){for(let h=t,d=i.length;h<d;h++){let g=i[h];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:o,push:l,unshift:c,finish:f,sort:u}}function R4(){let i=new WeakMap;function t(n,s){let o=i.get(n),r;return o===void 0?(r=new l2,i.set(n,[r])):s>=o.length?(r=new l2,o.push(r)):r=o[s],r}function e(){i=new WeakMap}return{get:t,dispose:e}}function C4(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new N,color:new c0};break;case"SpotLight":e={position:new N,direction:new N,color:new c0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new c0,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new c0,groundColor:new c0};break;case"RectAreaLight":e={color:new c0,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function P4(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new I0};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new I0};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new I0,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}function L4(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function D4(i){let t=new C4,e=P4(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);let s=new N,o=new ut,r=new ut;function a(c){let u=0,f=0,h=0;for(let F=0;F<9;F++)n.probe[F].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,b=0,S=0,y=0,w=0,E=0,C=0,M=0,T=0,A=0;c.sort(L4);for(let F=0,D=c.length;F<D;F++){let I=c[F],V=I.color,W=I.intensity,z=I.distance,K=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===kn?K=I.shadow.map.texture:K=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=V.r*W,f+=V.g*W,h+=V.b*W;else if(I.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(I.sh.coefficients[X],W);A++}else if(I.isSunLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Z=I.shadow,J=e.get(I);J.shadowIntensity=Z.intensity,J.shadowBias=Z.bias,J.shadowNormalBias=Z.normalBias,J.shadowRadius=Z.radius,J.shadowMapSize.copy(Z.mapSize).multiply(Z.getFrameExtents()),n.sunShadow[g]=J,n.sunShadowMap[g]=K;let m0=Z.getViewportCount();for(let A0=0;A0<m0;A0++)n.sunShadowMatrix[_+A0]=Z.getMatrix(A0),n.sunShadowCascade[_+A0]=Z._cascadeData[A0];_+=m0,g++}n.sun[d]=X,d++}else if(I.isDirectionalLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Z=I.shadow,J=e.get(I);J.shadowIntensity=Z.intensity,J.shadowBias=Z.bias,J.shadowNormalBias=Z.normalBias,J.shadowRadius=Z.radius,J.shadowMapSize=Z.mapSize,n.directionalShadow[m]=J,n.directionalShadowMap[m]=K,n.directionalShadowMatrix[m]=I.shadow.matrix,w++}n.directional[m]=X,m++}else if(I.isSpotLight){let X=t.get(I);X.position.setFromMatrixPosition(I.matrixWorld),X.color.copy(V).multiplyScalar(W),X.distance=z,X.coneCos=Math.cos(I.angle),X.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),X.decay=I.decay,n.spot[b]=X;let Z=I.shadow;if(I.map&&(n.spotLightMap[M]=I.map,M++,Z.updateMatrices(I),I.castShadow&&T++),n.spotLightMatrix[b]=Z.matrix,I.castShadow){let J=e.get(I);J.shadowIntensity=Z.intensity,J.shadowBias=Z.bias,J.shadowNormalBias=Z.normalBias,J.shadowRadius=Z.radius,J.shadowMapSize=Z.mapSize,n.spotShadow[b]=J,n.spotShadowMap[b]=K,C++}b++}else if(I.isRectAreaLight){let X=t.get(I);X.color.copy(V).multiplyScalar(W),X.halfWidth.set(I.width*.5,0,0),X.halfHeight.set(0,I.height*.5,0),n.rectArea[S]=X,S++}else if(I.isPointLight){let X=t.get(I);if(X.color.copy(I.color).multiplyScalar(I.intensity),X.distance=I.distance,X.decay=I.decay,I.castShadow){let Z=I.shadow,J=e.get(I);J.shadowIntensity=Z.intensity,J.shadowBias=Z.bias,J.shadowNormalBias=Z.normalBias,J.shadowRadius=Z.radius,J.shadowMapSize=Z.mapSize,J.shadowCameraNear=Z.camera.near,J.shadowCameraFar=Z.camera.far,n.pointShadow[p]=J,n.pointShadowMap[p]=K,n.pointShadowMatrix[p]=I.shadow.matrix,E++}n.point[p]=X,p++}else if(I.isHemisphereLight){let X=t.get(I);X.skyColor.copy(I.color).multiplyScalar(W),X.groundColor.copy(I.groundColor).multiplyScalar(W),n.hemi[y]=X,y++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=E0.LTC_FLOAT_1,n.rectAreaLTC2=E0.LTC_FLOAT_2):(n.rectAreaLTC1=E0.LTC_HALF_1,n.rectAreaLTC2=E0.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;let P=n.hash;(P.sunLength!==d||P.directionalLength!==m||P.pointLength!==p||P.spotLength!==b||P.rectAreaLength!==S||P.hemiLength!==y||P.numSunShadows!==g||P.numDirectionalShadows!==w||P.numPointShadows!==E||P.numSpotShadows!==C||P.numSpotMaps!==M||P.numLightProbes!==A)&&(n.sun.length=d,n.directional.length=m,n.spot.length=b,n.rectArea.length=S,n.point.length=p,n.hemi.length=y,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=C,n.spotShadowMap.length=C,n.spotLightMatrix.length=C+M-T,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,P.sunLength=d,P.directionalLength=m,P.pointLength=p,P.spotLength=b,P.rectAreaLength=S,P.hemiLength=y,P.numSunShadows=g,P.numDirectionalShadows=w,P.numPointShadows=E,P.numSpotShadows=C,P.numSpotMaps=M,P.numLightProbes=A,n.version=I4++)}function l(c,u){let f=0,h=0,d=0,g=0,_=0,m=0,p=u.matrixWorldInverse;for(let b=0,S=c.length;b<S;b++){let y=c[b];if(y.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(p),f++}else if(y.isDirectionalLight){let w=n.directional[h];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),h++}else if(y.isSpotLight){let w=n.spot[g];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),g++}else if(y.isRectAreaLight){let w=n.rectArea[_];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),r.identity(),o.copy(y.matrixWorld),o.premultiply(p),r.extractRotation(o),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),_++}else if(y.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),d++}else if(y.isHemisphereLight){let w=n.hemi[m];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(p),m++}}}return{setup:a,setupView:l,state:n}}function c2(i){let t=new D4(i),e=[],n=[],s=[];function o(h){f.camera=h,e.length=0,n.length=0,s.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function l(h){s.push(h)}function c(){t.setup(e)}function u(h){t.setupView(e,h)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:o,state:f,setupLights:c,setupLightsView:u,pushLight:r,pushShadow:a,pushLightProbeGrid:l}}function F4(i){let t=new WeakMap;function e(s,o=0){let r=t.get(s),a;return r===void 0?(a=new c2(i),t.set(s,[a])):o>=r.length?(a=new c2(i),r.push(a)):a=r[o],a}function n(){t=new WeakMap}return{get:e,dispose:n}}function U4(i,t,e){let n=new Ls,s=new I0,o=new I0,r=new gt,a=new mr,l=new gr,c={},u=e.maxTextureSize,f={[$e]:he,[he]:$e,[Ft]:Ft},h=new lt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new I0},radius:{value:4}},vertexShader:N4,fragmentShader:B4}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let g=new Ct;g.setAttribute("position",new Qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new ft(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ws;let p=this.type;this.render=function(E,C,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===oc&&(z0("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ws);let T=i.getRenderTarget(),A=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),F=i.state;F.setBlending(Oe),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let D=p!==this.type;D&&C.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(V=>V.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,V=E.length;I<V;I++){let W=E[I],z=W.shadow;if(z===void 0){z0("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let K=z.getFrameExtents();s.multiply(K),o.copy(z.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(o.x=Math.floor(u/K.x),s.x=o.x*K.x,z.mapSize.x=o.x),s.y>u&&(o.y=Math.floor(u/K.y),s.y=o.y*K.y,z.mapSize.y=o.y));let X=i.state.buffers.depth.getReversed();if(z.camera._reversedDepth=X,z.map===null||D===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Hi){if(W.isPointLight){z0("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Rt(s.x,s.y,{format:kn,type:kt,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new Pn(s.x,s.y,_e),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=sn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Et,z.map.depthTexture.magFilter=Et}else W.isPointLight?(z.map=new ba(s.x),z.map.depthTexture=new pr(s.x,Ye)):(z.map=new Rt(s.x,s.y),z.map.depthTexture=new Pn(s.x,s.y,Ye)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=sn,this.type===Ws?(z.map.depthTexture.compareFunction=X?ga:ma,z.map.depthTexture.minFilter=Ut,z.map.depthTexture.magFilter=Ut):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Et,z.map.depthTexture.magFilter=Et);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==s.x||z.map.height!==s.y)&&z.map.setSize(s.x,s.y);let Z=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,M);for(let J=0;J<Z;J++){let m0=z.getCamera(J);if(W.isPointLight){let A0=z.camera,ot=z.matrix,j0=W.distance||A0.far;j0!==A0.far&&(A0.far=j0,A0.updateProjectionMatrix()),ro.setFromMatrixPosition(W.matrixWorld),A0.position.copy(ro),tl.copy(A0.position),tl.add(k4[J]),A0.up.copy(O4[J]),A0.lookAt(tl),A0.updateMatrixWorld(),ot.makeTranslation(-ro.x,-ro.y,-ro.z),h2.multiplyMatrices(A0.projectionMatrix,A0.matrixWorldInverse),z._frustum.setFromProjectionMatrix(h2,A0.coordinateSystem,A0.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)i.setRenderTarget(z.map,J),i.clear();else{J===0&&(i.setRenderTarget(z.map),i.clear());let A0=z.getViewport(J);r.set(o.x*A0.x,o.y*A0.y,o.x*A0.z,o.y*A0.w),F.viewport(r)}n=z.getFrustum(J),y(C,M,m0,W,this.type)}z.isPointLightShadow!==!0&&this.type===Hi&&b(z,M),z.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(T,A,P)};function b(E,C){let M=t.update(_);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new Rt(s.x,s.y,{format:kn,type:kt}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(C,null,M,h,_,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(C,null,M,d,_,null)}function S(E,C,M,T){let A=null,P=M.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)A=P;else if(A=M.isPointLight===!0?l:a,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let F=A.uuid,D=C.uuid,I=c[F];I===void 0&&(I={},c[F]=I);let V=I[D];V===void 0&&(V=A.clone(),I[D]=V,C.addEventListener("dispose",w)),A=V}if(A.visible=C.visible,A.wireframe=C.wireframe,T===Hi?A.side=C.shadowSide!==null?C.shadowSide:C.side:A.side=C.shadowSide!==null?C.shadowSide:f[C.side],A.alphaMap=C.alphaMap,A.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,A.map=C.map,A.clipShadows=C.clipShadows,A.clippingPlanes=C.clippingPlanes,A.clipIntersection=C.clipIntersection,A.displacementMap=C.displacementMap,A.displacementScale=C.displacementScale,A.displacementBias=C.displacementBias,A.wireframeLinewidth=C.wireframeLinewidth,A.linewidth=C.linewidth,M.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let F=i.properties.get(A);F.light=M}return A}function y(E,C,M,T,A){if(E.visible===!1)return;if(E.layers.test(C.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&A===Hi)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,E.matrixWorld);let D=t.update(E),I=E.material;if(Array.isArray(I)){let V=D.groups;for(let W=0,z=V.length;W<z;W++){let K=V[W],X=I[K.materialIndex];if(X&&X.visible){let Z=S(E,X,T,A);E.onBeforeShadow(i,E,C,M,D,Z,K),i.renderBufferDirect(M,null,D,Z,E,K),E.onAfterShadow(i,E,C,M,D,Z,K)}}}else if(I.visible){let V=S(E,I,T,A);E.onBeforeShadow(i,E,C,M,D,V,null),i.renderBufferDirect(M,null,D,V,E,null),E.onAfterShadow(i,E,C,M,D,V,null)}}let F=E.children;for(let D=0,I=F.length;D<I;D++)y(F[D],C,M,T,A)}function w(E){E.target.removeEventListener("dispose",w);for(let M in c){let T=c[M],A=E.target.uuid;A in T&&(T[A].dispose(),delete T[A])}}}function H4(i,t){function e(){let U=!1,v0=new gt,s0=null,p0=new gt(0,0,0,0);return{setMask:function(S0){s0!==S0&&!U&&(i.colorMask(S0,S0,S0,S0),s0=S0)},setLocked:function(S0){U=S0},setClear:function(S0,l0,T0,D0,_t){_t===!0&&(S0*=D0,l0*=D0,T0*=D0),v0.set(S0,l0,T0,D0),p0.equals(v0)===!1&&(i.clearColor(S0,l0,T0,D0),p0.copy(v0))},reset:function(){U=!1,s0=null,p0.set(-1,0,0,0)}}}function n(){let U=!1,v0=!1,s0=null,p0=null,S0=null;return{setReversed:function(l0){if(v0!==l0){let T0=t.get("EXT_clip_control");l0?T0.clipControlEXT(T0.LOWER_LEFT_EXT,T0.ZERO_TO_ONE_EXT):T0.clipControlEXT(T0.LOWER_LEFT_EXT,T0.NEGATIVE_ONE_TO_ONE_EXT),v0=l0;let D0=S0;S0=null,this.setClear(D0)}},getReversed:function(){return v0},setTest:function(l0){l0?r0(i.DEPTH_TEST):R0(i.DEPTH_TEST)},setMask:function(l0){s0!==l0&&!U&&(i.depthMask(l0),s0=l0)},setFunc:function(l0){if(v0&&(l0=Nc[l0]),p0!==l0){switch(l0){case er:i.depthFunc(i.NEVER);break;case nr:i.depthFunc(i.ALWAYS);break;case ir:i.depthFunc(i.LESS);break;case Ri:i.depthFunc(i.LEQUAL);break;case sr:i.depthFunc(i.EQUAL);break;case or:i.depthFunc(i.GEQUAL);break;case rr:i.depthFunc(i.GREATER);break;case ar:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}p0=l0}},setLocked:function(l0){U=l0},setClear:function(l0){S0!==l0&&(S0=l0,v0&&(l0=1-l0),i.clearDepth(l0))},reset:function(){U=!1,s0=null,p0=null,S0=null,v0=!1}}}function s(){let U=!1,v0=null,s0=null,p0=null,S0=null,l0=null,T0=null,D0=null,_t=null;return{setTest:function(rt){U||(rt?r0(i.STENCIL_TEST):R0(i.STENCIL_TEST))},setMask:function(rt){v0!==rt&&!U&&(i.stencilMask(rt),v0=rt)},setFunc:function(rt,ve,Ee){(s0!==rt||p0!==ve||S0!==Ee)&&(i.stencilFunc(rt,ve,Ee),s0=rt,p0=ve,S0=Ee)},setOp:function(rt,ve,Ee){(l0!==rt||T0!==ve||D0!==Ee)&&(i.stencilOp(rt,ve,Ee),l0=rt,T0=ve,D0=Ee)},setLocked:function(rt){U=rt},setClear:function(rt){_t!==rt&&(i.clearStencil(rt),_t=rt)},reset:function(){U=!1,v0=null,s0=null,p0=null,S0=null,l0=null,T0=null,D0=null,_t=null}}}let o=new e,r=new n,a=new s,l=new WeakMap,c=new WeakMap,u={},f={},h={},d=new WeakMap,g=[],_=null,m=!1,p=null,b=null,S=null,y=null,w=null,E=null,C=null,M=new c0(0,0,0),T=0,A=!1,P=null,F=null,D=null,I=null,V=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,K=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(X)[1]),z=K>=1):X.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),z=K>=2);let Z=null,J={},m0=i.getParameter(i.SCISSOR_BOX),A0=i.getParameter(i.VIEWPORT),ot=new gt().fromArray(m0),j0=new gt().fromArray(A0);function k0(U,v0,s0,p0){let S0=new Uint8Array(4),l0=i.createTexture();i.bindTexture(U,l0),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let T0=0;T0<s0;T0++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(v0,0,i.RGBA,1,1,p0,0,i.RGBA,i.UNSIGNED_BYTE,S0):i.texImage2D(v0+T0,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,S0);return l0}let t0={};t0[i.TEXTURE_2D]=k0(i.TEXTURE_2D,i.TEXTURE_2D,1),t0[i.TEXTURE_CUBE_MAP]=k0(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),t0[i.TEXTURE_2D_ARRAY]=k0(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),t0[i.TEXTURE_3D]=k0(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),a.setClear(0),r0(i.DEPTH_TEST),r.setFunc(Ri),tt(!1),St(E1),r0(i.CULL_FACE),pt(Oe);function r0(U){u[U]!==!0&&(i.enable(U),u[U]=!0)}function R0(U){u[U]!==!1&&(i.disable(U),u[U]=!1)}function W0(U,v0){return h[U]!==v0?(i.bindFramebuffer(U,v0),h[U]=v0,U===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=v0),U===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=v0),!0):!1}function b0(U,v0){let s0=g,p0=!1;if(U){s0=d.get(v0),s0===void 0&&(s0=[],d.set(v0,s0));let S0=U.textures;if(s0.length!==S0.length||s0[0]!==i.COLOR_ATTACHMENT0){for(let l0=0,T0=S0.length;l0<T0;l0++)s0[l0]=i.COLOR_ATTACHMENT0+l0;s0.length=S0.length,p0=!0}}else s0[0]!==i.BACK&&(s0[0]=i.BACK,p0=!0);p0&&i.drawBuffers(s0)}function $0(U){return _!==U?(i.useProgram(U),_=U,!0):!1}let Vt={[Fn]:i.FUNC_ADD,[rc]:i.FUNC_SUBTRACT,[ac]:i.FUNC_REVERSE_SUBTRACT};Vt[lc]=i.MIN,Vt[cc]=i.MAX;let Z0={[R1]:i.ZERO,[C1]:i.ONE,[P1]:i.SRC_COLOR,[I1]:i.SRC_ALPHA,[mc]:i.SRC_ALPHA_SATURATE,[dc]:i.DST_COLOR,[uc]:i.DST_ALPHA,[hc]:i.ONE_MINUS_SRC_COLOR,[L1]:i.ONE_MINUS_SRC_ALPHA,[pc]:i.ONE_MINUS_DST_COLOR,[fc]:i.ONE_MINUS_DST_ALPHA,[gc]:i.CONSTANT_COLOR,[xc]:i.ONE_MINUS_CONSTANT_COLOR,[vc]:i.CONSTANT_ALPHA,[yc]:i.ONE_MINUS_CONSTANT_ALPHA};function pt(U,v0,s0,p0,S0,l0,T0,D0,_t,rt){if(U===Oe){m===!0&&(R0(i.BLEND),m=!1);return}if(m===!1&&(r0(i.BLEND),m=!0),U!==A1){if(U!==p||rt!==A){if((b!==Fn||w!==Fn)&&(i.blendEquation(i.FUNC_ADD),b=Fn,w=Fn),rt)switch(U){case zi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vi:i.blendFunc(i.ONE,i.ONE);break;case S1:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case T1:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:G0("WebGLState: Invalid blending: ",U);break}else switch(U){case zi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Vi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case S1:G0("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case T1:G0("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:G0("WebGLState: Invalid blending: ",U);break}S=null,y=null,E=null,C=null,M.set(0,0,0),T=0,p=U,A=rt}return}S0=S0||v0,l0=l0||s0,T0=T0||p0,(v0!==b||S0!==w)&&(i.blendEquationSeparate(Vt[v0],Vt[S0]),b=v0,w=S0),(s0!==S||p0!==y||l0!==E||T0!==C)&&(i.blendFuncSeparate(Z0[s0],Z0[p0],Z0[l0],Z0[T0]),S=s0,y=p0,E=l0,C=T0),(D0.equals(M)===!1||_t!==T)&&(i.blendColor(D0.r,D0.g,D0.b,_t),M.copy(D0),T=_t),p=U,A=!1}function bt(U,v0){U.side===Ft?R0(i.CULL_FACE):r0(i.CULL_FACE);let s0=U.side===he;v0&&(s0=!s0),tt(s0),U.blending===zi&&U.transparent===!1?pt(Oe):pt(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),o.setMask(U.colorWrite);let p0=U.stencilWrite;a.setTest(p0),p0&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),se(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?r0(i.SAMPLE_ALPHA_TO_COVERAGE):R0(i.SAMPLE_ALPHA_TO_COVERAGE)}function tt(U){P!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),P=U)}function St(U){U!==ic?(r0(i.CULL_FACE),U!==F&&(U===E1?i.cullFace(i.BACK):U===sc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):R0(i.CULL_FACE),F=U}function Gt(U){U!==D&&(z&&i.lineWidth(U),D=U)}function se(U,v0,s0){U?(r0(i.POLYGON_OFFSET_FILL),(I!==v0||V!==s0)&&(I=v0,V=s0,r.getReversed()&&(v0=-v0),i.polygonOffset(v0,s0))):R0(i.POLYGON_OFFSET_FILL)}function Tt(U){U?r0(i.SCISSOR_TEST):R0(i.SCISSOR_TEST)}function wt(U){U===void 0&&(U=i.TEXTURE0+W-1),Z!==U&&(i.activeTexture(U),Z=U)}function H(U,v0,s0){s0===void 0&&(Z===null?s0=i.TEXTURE0+W-1:s0=Z);let p0=J[s0];p0===void 0&&(p0={type:void 0,texture:void 0},J[s0]=p0),(p0.type!==U||p0.texture!==v0)&&(Z!==s0&&(i.activeTexture(s0),Z=s0),i.bindTexture(U,v0||t0[U]),p0.type=U,p0.texture=v0)}function Zt(){let U=J[Z];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function ct(){try{i.compressedTexImage2D(...arguments)}catch(U){G0("WebGLState:",U)}}function R(){try{i.compressedTexImage3D(...arguments)}catch(U){G0("WebGLState:",U)}}function x(){try{i.texSubImage2D(...arguments)}catch(U){G0("WebGLState:",U)}}function G(){try{i.texSubImage3D(...arguments)}catch(U){G0("WebGLState:",U)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(U){G0("WebGLState:",U)}}function e0(){try{i.compressedTexSubImage3D(...arguments)}catch(U){G0("WebGLState:",U)}}function a0(){try{i.texStorage2D(...arguments)}catch(U){G0("WebGLState:",U)}}function h0(){try{i.texStorage3D(...arguments)}catch(U){G0("WebGLState:",U)}}function n0(){try{i.texImage2D(...arguments)}catch(U){G0("WebGLState:",U)}}function o0(){try{i.texImage3D(...arguments)}catch(U){G0("WebGLState:",U)}}function d0(U){return f[U]!==void 0?f[U]:i.getParameter(U)}function P0(U,v0){f[U]!==v0&&(i.pixelStorei(U,v0),f[U]=v0)}function _0(U){ot.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),ot.copy(U))}function y0(U){j0.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),j0.copy(U))}function C0(U,v0){let s0=c.get(v0);s0===void 0&&(s0=new WeakMap,c.set(v0,s0));let p0=s0.get(U);p0===void 0&&(p0=i.getUniformBlockIndex(v0,U.name),s0.set(U,p0))}function N0(U,v0){let p0=c.get(v0).get(U);l.get(v0)!==p0&&(i.uniformBlockBinding(v0,p0,U.__bindingPointIndex),l.set(v0,p0))}function X0(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},Z=null,J={},h={},d=new WeakMap,g=[],_=null,m=!1,p=null,b=null,S=null,y=null,w=null,E=null,C=null,M=new c0(0,0,0),T=0,A=!1,P=null,F=null,D=null,I=null,V=null,ot.set(0,0,i.canvas.width,i.canvas.height),j0.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),a.reset()}return{buffers:{color:o,depth:r,stencil:a},enable:r0,disable:R0,bindFramebuffer:W0,drawBuffers:b0,useProgram:$0,setBlending:pt,setMaterial:bt,setFlipSided:tt,setCullFace:St,setLineWidth:Gt,setPolygonOffset:se,setScissorTest:Tt,activeTexture:wt,bindTexture:H,unbindTexture:Zt,compressedTexImage2D:ct,compressedTexImage3D:R,texImage2D:n0,texImage3D:o0,pixelStorei:P0,getParameter:d0,updateUBOMapping:C0,uniformBlockBinding:N0,texStorage2D:a0,texStorage3D:h0,texSubImage2D:x,texSubImage3D:G,compressedTexSubImage2D:$,compressedTexSubImage3D:e0,scissor:_0,viewport:y0,reset:X0}}function z4(i,t,e,n,s,o,r){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new I0,u=new WeakMap,f=new Set,h,d=new WeakMap,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(R,x){return g?new OffscreenCanvas(R,x):Ci("canvas")}function m(R,x,G){let $=1,e0=ct(R);if((e0.width>G||e0.height>G)&&($=G/Math.max(e0.width,e0.height)),$<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let a0=Math.floor($*e0.width),h0=Math.floor($*e0.height);h===void 0&&(h=_(a0,h0));let n0=x?_(a0,h0):h;return n0.width=a0,n0.height=h0,n0.getContext("2d").drawImage(R,0,0,a0,h0),z0("WebGLRenderer: Texture has been resized from ("+e0.width+"x"+e0.height+") to ("+a0+"x"+h0+")."),n0}else return"data"in R&&z0("WebGLRenderer: Image in DataTexture is too big ("+e0.width+"x"+e0.height+")."),R;return R}function p(R){return R.generateMipmaps}function b(R){i.generateMipmap(R)}function S(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(R,x,G,$,e0,a0=!1){if(R!==null){if(i[R]!==void 0)return i[R];z0("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let h0;$&&(h0=t.get("EXT_texture_norm16"),h0||z0("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let n0=x;if(x===i.RED&&(G===i.FLOAT&&(n0=i.R32F),G===i.HALF_FLOAT&&(n0=i.R16F),G===i.UNSIGNED_BYTE&&(n0=i.R8),G===i.UNSIGNED_SHORT&&h0&&(n0=h0.R16_EXT),G===i.SHORT&&h0&&(n0=h0.R16_SNORM_EXT)),x===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(n0=i.R8UI),G===i.UNSIGNED_SHORT&&(n0=i.R16UI),G===i.UNSIGNED_INT&&(n0=i.R32UI),G===i.BYTE&&(n0=i.R8I),G===i.SHORT&&(n0=i.R16I),G===i.INT&&(n0=i.R32I)),x===i.RG&&(G===i.FLOAT&&(n0=i.RG32F),G===i.HALF_FLOAT&&(n0=i.RG16F),G===i.UNSIGNED_BYTE&&(n0=i.RG8),G===i.UNSIGNED_SHORT&&h0&&(n0=h0.RG16_EXT),G===i.SHORT&&h0&&(n0=h0.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(n0=i.RG8UI),G===i.UNSIGNED_SHORT&&(n0=i.RG16UI),G===i.UNSIGNED_INT&&(n0=i.RG32UI),G===i.BYTE&&(n0=i.RG8I),G===i.SHORT&&(n0=i.RG16I),G===i.INT&&(n0=i.RG32I)),x===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(n0=i.RGB8UI),G===i.UNSIGNED_SHORT&&(n0=i.RGB16UI),G===i.UNSIGNED_INT&&(n0=i.RGB32UI),G===i.BYTE&&(n0=i.RGB8I),G===i.SHORT&&(n0=i.RGB16I),G===i.INT&&(n0=i.RGB32I)),x===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(n0=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(n0=i.RGBA16UI),G===i.UNSIGNED_INT&&(n0=i.RGBA32UI),G===i.BYTE&&(n0=i.RGBA8I),G===i.SHORT&&(n0=i.RGBA16I),G===i.INT&&(n0=i.RGBA32I)),x===i.RGB&&(G===i.UNSIGNED_SHORT&&h0&&(n0=h0.RGB16_EXT),G===i.SHORT&&h0&&(n0=h0.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(n0=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(n0=i.R11F_G11F_B10F)),x===i.RGBA){let o0=a0?bs:nt.getTransfer(e0);G===i.FLOAT&&(n0=i.RGBA32F),G===i.HALF_FLOAT&&(n0=i.RGBA16F),G===i.UNSIGNED_BYTE&&(n0=o0===xt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&h0&&(n0=h0.RGBA16_EXT),G===i.SHORT&&h0&&(n0=h0.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(n0=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(n0=i.RGB5_A1)}return(n0===i.R16F||n0===i.R32F||n0===i.RG16F||n0===i.RG32F||n0===i.RGBA16F||n0===i.RGBA32F)&&t.get("EXT_color_buffer_float"),n0}function w(R,x){let G;return R?x===null||x===Ye||x===Wi?G=i.DEPTH24_STENCIL8:x===_e?G=i.DEPTH32F_STENCIL8:x===Gi&&(G=i.DEPTH24_STENCIL8,z0("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Ye||x===Wi?G=i.DEPTH_COMPONENT24:x===_e?G=i.DEPTH_COMPONENT32F:x===Gi&&(G=i.DEPTH_COMPONENT16),G}function E(R,x){return p(R)===!0||R.isFramebufferTexture&&R.minFilter!==Et&&R.minFilter!==Ut?Math.log2(Math.max(x.width,x.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?x.mipmaps.length:1}function C(R){let x=R.target;x.removeEventListener("dispose",C),T(x),x.isVideoTexture&&u.delete(x),x.isHTMLTexture&&f.delete(x)}function M(R){let x=R.target;x.removeEventListener("dispose",M),P(x)}function T(R){let x=n.get(R);if(x.__webglInit===void 0)return;let G=R.source,$=d.get(G);if($){let e0=$[x.__cacheKey];e0.usedTimes--,e0.usedTimes===0&&A(R),Object.keys($).length===0&&d.delete(G)}n.remove(R)}function A(R){let x=n.get(R);i.deleteTexture(x.__webglTexture);let G=R.source,$=d.get(G);delete $[x.__cacheKey],r.memory.textures--}function P(R){let x=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(x.__webglFramebuffer[$]))for(let e0=0;e0<x.__webglFramebuffer[$].length;e0++)i.deleteFramebuffer(x.__webglFramebuffer[$][e0]);else i.deleteFramebuffer(x.__webglFramebuffer[$]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[$])}else{if(Array.isArray(x.__webglFramebuffer))for(let $=0;$<x.__webglFramebuffer.length;$++)i.deleteFramebuffer(x.__webglFramebuffer[$]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let $=0;$<x.__webglColorRenderbuffer.length;$++)x.__webglColorRenderbuffer[$]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[$]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let G=R.textures;for(let $=0,e0=G.length;$<e0;$++){let a0=n.get(G[$]);a0.__webglTexture&&(i.deleteTexture(a0.__webglTexture),r.memory.textures--),n.remove(G[$])}n.remove(R)}let F=0;function D(){F=0}function I(){return F}function V(R){F=R}function W(){let R=F;return R>=s.maxTextures&&z0("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),F+=1,R}function z(R){let x=[];return x.push(R.wrapS),x.push(R.wrapT),x.push(R.wrapR||0),x.push(R.magFilter),x.push(R.minFilter),x.push(R.anisotropy),x.push(R.internalFormat),x.push(R.format),x.push(R.type),x.push(R.generateMipmaps),x.push(R.premultiplyAlpha),x.push(R.flipY),x.push(R.unpackAlignment),x.push(R.colorSpace),x.join()}function K(R,x){let G=n.get(R);if(R.isVideoTexture&&H(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&G.__version!==R.version){let $=R.image;if($===null)z0("WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)z0("WebGLRenderer: Texture marked for update but image is incomplete");else{R0(G,R,x);return}}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+x)}function X(R,x){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){R0(G,R,x);return}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+x)}function Z(R,x){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){R0(G,R,x);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+x)}function J(R,x){let G=n.get(R);if(R.isCubeDepthTexture!==!0&&R.version>0&&G.__version!==R.version){W0(G,R,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+x)}let m0={[Rn]:i.REPEAT,[Be]:i.CLAMP_TO_EDGE,[lr]:i.MIRRORED_REPEAT},A0={[Et]:i.NEAREST,[_c]:i.NEAREST_MIPMAP_NEAREST,[Js]:i.NEAREST_MIPMAP_LINEAR,[Ut]:i.LINEAR,[Ir]:i.LINEAR_MIPMAP_NEAREST,[Ue]:i.LINEAR_MIPMAP_LINEAR},ot={[Tc]:i.NEVER,[Ic]:i.ALWAYS,[Ac]:i.LESS,[ma]:i.LEQUAL,[Rc]:i.EQUAL,[ga]:i.GEQUAL,[Cc]:i.GREATER,[Pc]:i.NOTEQUAL};function j0(R,x){if(x.type===_e&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===Ut||x.magFilter===Ir||x.magFilter===Js||x.magFilter===Ue||x.minFilter===Ut||x.minFilter===Ir||x.minFilter===Js||x.minFilter===Ue)&&z0("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,m0[x.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,m0[x.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,m0[x.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,A0[x.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,A0[x.minFilter]),x.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,ot[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Et||x.minFilter!==Js&&x.minFilter!==Ue||x.type===_e&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function k0(R,x){let G=!1;R.__webglInit===void 0&&(R.__webglInit=!0,x.addEventListener("dispose",C));let $=x.source,e0=d.get($);e0===void 0&&(e0={},d.set($,e0));let a0=z(x);if(a0!==R.__cacheKey){e0[a0]===void 0&&(e0[a0]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,G=!0),e0[a0].usedTimes++;let h0=e0[R.__cacheKey];h0!==void 0&&(e0[R.__cacheKey].usedTimes--,h0.usedTimes===0&&A(x)),R.__cacheKey=a0,R.__webglTexture=e0[a0].texture}return G}function t0(R,x,G){return Math.floor(Math.floor(R/G)/x)}function r0(R,x,G,$){let a0=R.updateRanges;if(a0.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,G,$,x.data);else{a0.sort((P0,_0)=>P0.start-_0.start);let h0=0;for(let P0=1;P0<a0.length;P0++){let _0=a0[h0],y0=a0[P0],C0=_0.start+_0.count,N0=t0(y0.start,x.width,4),X0=t0(_0.start,x.width,4);y0.start<=C0+1&&N0===X0&&t0(y0.start+y0.count-1,x.width,4)===N0?_0.count=Math.max(_0.count,y0.start+y0.count-_0.start):(++h0,a0[h0]=y0)}a0.length=h0+1;let n0=e.getParameter(i.UNPACK_ROW_LENGTH),o0=e.getParameter(i.UNPACK_SKIP_PIXELS),d0=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let P0=0,_0=a0.length;P0<_0;P0++){let y0=a0[P0],C0=Math.floor(y0.start/4),N0=Math.ceil(y0.count/4),X0=C0%x.width,U=Math.floor(C0/x.width),v0=N0,s0=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,X0),e.pixelStorei(i.UNPACK_SKIP_ROWS,U),e.texSubImage2D(i.TEXTURE_2D,0,X0,U,v0,s0,G,$,x.data)}R.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,n0),e.pixelStorei(i.UNPACK_SKIP_PIXELS,o0),e.pixelStorei(i.UNPACK_SKIP_ROWS,d0)}}function R0(R,x,G){let $=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&($=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&($=i.TEXTURE_3D);let e0=k0(R,x),a0=x.source;e.bindTexture($,R.__webglTexture,i.TEXTURE0+G);let h0=n.get(a0);if(a0.version!==h0.__version||e0===!0){if(e.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let s0=nt.getPrimaries(nt.workingColorSpace),p0=x.colorSpace===Ke?null:nt.getPrimaries(x.colorSpace),S0=x.colorSpace===Ke||s0===p0?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,S0)}e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let o0=m(x.image,!1,s.maxTextureSize);o0=Zt(x,o0);let d0=o.convert(x.format,x.colorSpace),P0=o.convert(x.type),_0=y(x.internalFormat,d0,P0,x.normalized,x.colorSpace,x.isVideoTexture);j0($,x);let y0,C0=x.mipmaps,N0=x.isVideoTexture!==!0,X0=h0.__version===void 0||e0===!0,U=a0.dataReady,v0=E(x,o0);if(x.isDepthTexture)_0=w(x.format===Bn,x.type),X0&&(N0?e.texStorage2D(i.TEXTURE_2D,1,_0,o0.width,o0.height):e.texImage2D(i.TEXTURE_2D,0,_0,o0.width,o0.height,0,d0,P0,null));else if(x.isDataTexture)if(C0.length>0){N0&&X0&&e.texStorage2D(i.TEXTURE_2D,v0,_0,C0[0].width,C0[0].height);for(let s0=0,p0=C0.length;s0<p0;s0++)y0=C0[s0],N0?U&&e.texSubImage2D(i.TEXTURE_2D,s0,0,0,y0.width,y0.height,d0,P0,y0.data):e.texImage2D(i.TEXTURE_2D,s0,_0,y0.width,y0.height,0,d0,P0,y0.data);x.generateMipmaps=!1}else N0?(X0&&e.texStorage2D(i.TEXTURE_2D,v0,_0,o0.width,o0.height),U&&r0(x,o0,d0,P0)):e.texImage2D(i.TEXTURE_2D,0,_0,o0.width,o0.height,0,d0,P0,o0.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){N0&&X0&&e.texStorage3D(i.TEXTURE_2D_ARRAY,v0,_0,C0[0].width,C0[0].height,o0.depth);for(let s0=0,p0=C0.length;s0<p0;s0++)if(y0=C0[s0],x.format!==ue)if(d0!==null)if(N0){if(U)if(x.layerUpdates.size>0){let S0=j1(y0.width,y0.height,x.format,x.type);for(let l0 of x.layerUpdates){let T0=y0.data.subarray(l0*S0/y0.data.BYTES_PER_ELEMENT,(l0+1)*S0/y0.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,s0,0,0,l0,y0.width,y0.height,1,d0,T0)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,s0,0,0,0,y0.width,y0.height,o0.depth,d0,y0.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,s0,_0,y0.width,y0.height,o0.depth,0,y0.data,0,0);else z0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N0?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,s0,0,0,0,y0.width,y0.height,o0.depth,d0,P0,y0.data):e.texImage3D(i.TEXTURE_2D_ARRAY,s0,_0,y0.width,y0.height,o0.depth,0,d0,P0,y0.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{N0&&X0&&e.texStorage2D(i.TEXTURE_2D,v0,_0,C0[0].width,C0[0].height);for(let s0=0,p0=C0.length;s0<p0;s0++)y0=C0[s0],x.format!==ue?d0!==null?N0?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,s0,0,0,y0.width,y0.height,d0,y0.data):e.compressedTexImage2D(i.TEXTURE_2D,s0,_0,y0.width,y0.height,0,y0.data):z0("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N0?U&&e.texSubImage2D(i.TEXTURE_2D,s0,0,0,y0.width,y0.height,d0,P0,y0.data):e.texImage2D(i.TEXTURE_2D,s0,_0,y0.width,y0.height,0,d0,P0,y0.data)}else if(x.isDataArrayTexture)if(N0){if(X0&&e.texStorage3D(i.TEXTURE_2D_ARRAY,v0,_0,o0.width,o0.height,o0.depth),U)if(x.layerUpdates.size>0){let s0=j1(o0.width,o0.height,x.format,x.type);for(let p0 of x.layerUpdates){let S0=o0.data.subarray(p0*s0/o0.data.BYTES_PER_ELEMENT,(p0+1)*s0/o0.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,p0,o0.width,o0.height,1,d0,P0,S0)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,o0.width,o0.height,o0.depth,d0,P0,o0.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,_0,o0.width,o0.height,o0.depth,0,d0,P0,o0.data);else if(x.isData3DTexture)N0?(X0&&e.texStorage3D(i.TEXTURE_3D,v0,_0,o0.width,o0.height,o0.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,o0.width,o0.height,o0.depth,d0,P0,o0.data)):e.texImage3D(i.TEXTURE_3D,0,_0,o0.width,o0.height,o0.depth,0,d0,P0,o0.data);else if(x.isFramebufferTexture){if(X0)if(N0)e.texStorage2D(i.TEXTURE_2D,v0,_0,o0.width,o0.height);else{let s0=o0.width,p0=o0.height;for(let S0=0;S0<v0;S0++)e.texImage2D(i.TEXTURE_2D,S0,_0,s0,p0,0,d0,P0,null),s0>>=1,p0>>=1}}else if(x.isHTMLTexture){if("texElementImage2D"in i){let s0=i.canvas;if(s0.hasAttribute("layoutsubtree")||s0.setAttribute("layoutsubtree","true"),o0.parentNode!==s0){s0.appendChild(o0),f.add(x),s0.onpaint=p0=>{let S0=p0.changedElements;for(let l0 of f)S0.includes(l0.image)&&(l0.needsUpdate=!0)},s0.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,o0);else{let S0=i.RGBA,l0=i.RGBA,T0=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,S0,l0,T0,o0)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(C0.length>0){if(N0&&X0){let s0=ct(C0[0]);e.texStorage2D(i.TEXTURE_2D,v0,_0,s0.width,s0.height)}for(let s0=0,p0=C0.length;s0<p0;s0++)y0=C0[s0],N0?U&&e.texSubImage2D(i.TEXTURE_2D,s0,0,0,d0,P0,y0):e.texImage2D(i.TEXTURE_2D,s0,_0,d0,P0,y0);x.generateMipmaps=!1}else if(N0){if(X0){let s0=ct(o0);e.texStorage2D(i.TEXTURE_2D,v0,_0,s0.width,s0.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,d0,P0,o0)}else e.texImage2D(i.TEXTURE_2D,0,_0,d0,P0,o0);p(x)&&b($),h0.__version=a0.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function W0(R,x,G){if(x.image.length!==6)return;let $=k0(R,x),e0=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+G);let a0=n.get(e0);if(e0.version!==a0.__version||$===!0){e.activeTexture(i.TEXTURE0+G);let h0=nt.getPrimaries(nt.workingColorSpace),n0=x.colorSpace===Ke?null:nt.getPrimaries(x.colorSpace),o0=x.colorSpace===Ke||h0===n0?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,o0);let d0=x.isCompressedTexture||x.image[0].isCompressedTexture,P0=x.image[0]&&x.image[0].isDataTexture,_0=[];for(let l0=0;l0<6;l0++)!d0&&!P0?_0[l0]=m(x.image[l0],!0,s.maxCubemapSize):_0[l0]=P0?x.image[l0].image:x.image[l0],_0[l0]=Zt(x,_0[l0]);let y0=_0[0],C0=o.convert(x.format,x.colorSpace),N0=o.convert(x.type),X0=y(x.internalFormat,C0,N0,x.normalized,x.colorSpace),U=x.isVideoTexture!==!0,v0=a0.__version===void 0||$===!0,s0=e0.dataReady,p0=E(x,y0);j0(i.TEXTURE_CUBE_MAP,x);let S0;if(d0){U&&v0&&e.texStorage2D(i.TEXTURE_CUBE_MAP,p0,X0,y0.width,y0.height);for(let l0=0;l0<6;l0++){S0=_0[l0].mipmaps;for(let T0=0;T0<S0.length;T0++){let D0=S0[T0];x.format!==ue?C0!==null?U?s0&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0,0,0,D0.width,D0.height,C0,D0.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0,X0,D0.width,D0.height,0,D0.data):z0("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?s0&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0,0,0,D0.width,D0.height,C0,N0,D0.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0,X0,D0.width,D0.height,0,C0,N0,D0.data)}}}else{if(S0=x.mipmaps,U&&v0){S0.length>0&&p0++;let l0=ct(_0[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,p0,X0,l0.width,l0.height)}for(let l0=0;l0<6;l0++)if(P0){U?s0&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,0,0,0,_0[l0].width,_0[l0].height,C0,N0,_0[l0].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,0,X0,_0[l0].width,_0[l0].height,0,C0,N0,_0[l0].data);for(let T0=0;T0<S0.length;T0++){let _t=S0[T0].image[l0].image;U?s0&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0+1,0,0,_t.width,_t.height,C0,N0,_t.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0+1,X0,_t.width,_t.height,0,C0,N0,_t.data)}}else{U?s0&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,0,0,0,C0,N0,_0[l0]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,0,X0,C0,N0,_0[l0]);for(let T0=0;T0<S0.length;T0++){let D0=S0[T0];U?s0&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0+1,0,0,C0,N0,D0.image[l0]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+l0,T0+1,X0,C0,N0,D0.image[l0])}}}p(x)&&b(i.TEXTURE_CUBE_MAP),a0.__version=e0.version,x.onUpdate&&x.onUpdate(x)}R.__version=x.version}function b0(R,x,G,$,e0,a0){let h0=o.convert(G.format,G.colorSpace),n0=o.convert(G.type),o0=y(G.internalFormat,h0,n0,G.normalized,G.colorSpace),d0=n.get(x),P0=n.get(G);if(P0.__renderTarget=x,!d0.__hasExternalTextures){let _0=Math.max(1,x.width>>a0),y0=Math.max(1,x.height>>a0);e0===i.TEXTURE_3D||e0===i.TEXTURE_2D_ARRAY?e.texImage3D(e0,a0,o0,_0,y0,x.depth,0,h0,n0,null):e.texImage2D(e0,a0,o0,_0,y0,0,h0,n0,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),wt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,$,e0,P0.__webglTexture,0,Tt(x)):(e0===i.TEXTURE_2D||e0>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&e0<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,$,e0,P0.__webglTexture,a0),e.bindFramebuffer(i.FRAMEBUFFER,null)}function $0(R,x,G){if(i.bindRenderbuffer(i.RENDERBUFFER,R),x.depthBuffer){let $=x.depthTexture,e0=$&&$.isDepthTexture?$.type:null,a0=w(x.stencilBuffer,e0),h0=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;wt(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Tt(x),a0,x.width,x.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Tt(x),a0,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,a0,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,h0,i.RENDERBUFFER,R)}else{let $=x.textures;for(let e0=0;e0<$.length;e0++){let a0=$[e0],h0=o.convert(a0.format,a0.colorSpace),n0=o.convert(a0.type),o0=y(a0.internalFormat,h0,n0,a0.normalized,a0.colorSpace);wt(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Tt(x),o0,x.width,x.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Tt(x),o0,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,o0,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Vt(R,x,G){let $=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let e0=n.get(x.depthTexture);if(e0.__renderTarget=x,(!e0.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),$){if(e0.__webglInit===void 0&&(e0.__webglInit=!0,x.depthTexture.addEventListener("dispose",C)),e0.__webglTexture===void 0){e0.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,e0.__webglTexture),j0(i.TEXTURE_CUBE_MAP,x.depthTexture);let d0=o.convert(x.depthTexture.format),P0=o.convert(x.depthTexture.type),_0;x.depthTexture.format===sn?_0=i.DEPTH_COMPONENT24:x.depthTexture.format===Bn&&(_0=i.DEPTH24_STENCIL8);for(let y0=0;y0<6;y0++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+y0,0,_0,x.width,x.height,0,d0,P0,null)}}else K(x.depthTexture,0);let a0=e0.__webglTexture,h0=Tt(x),n0=$?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,o0=x.depthTexture.format===Bn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===sn)wt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,o0,n0,a0,0,h0):i.framebufferTexture2D(i.FRAMEBUFFER,o0,n0,a0,0);else if(x.depthTexture.format===Bn)wt(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,o0,n0,a0,0,h0):i.framebufferTexture2D(i.FRAMEBUFFER,o0,n0,a0,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Z0(R){let x=n.get(R),G=R.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==R.depthTexture){let $=R.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),$){let e0=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,$.removeEventListener("dispose",e0)};$.addEventListener("dispose",e0),x.__depthDisposeCallback=e0}x.__boundDepthTexture=$}if(R.depthTexture&&!x.__autoAllocateDepthBuffer)if(G)for(let $=0;$<6;$++)Vt(x.__webglFramebuffer[$],R,$);else{let $=R.texture.mipmaps;$&&$.length>0?Vt(x.__webglFramebuffer[0],R,0):Vt(x.__webglFramebuffer,R,0)}else if(G){x.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[$]),x.__webglDepthbuffer[$]===void 0)x.__webglDepthbuffer[$]=i.createRenderbuffer(),$0(x.__webglDepthbuffer[$],R,!1);else{let e0=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,a0=x.__webglDepthbuffer[$];i.bindRenderbuffer(i.RENDERBUFFER,a0),i.framebufferRenderbuffer(i.FRAMEBUFFER,e0,i.RENDERBUFFER,a0)}}else{let $=R.texture.mipmaps;if($&&$.length>0?e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),$0(x.__webglDepthbuffer,R,!1);else{let e0=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,a0=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,a0),i.framebufferRenderbuffer(i.FRAMEBUFFER,e0,i.RENDERBUFFER,a0)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function pt(R,x,G){let $=n.get(R);x!==void 0&&b0($.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Z0(R)}function bt(R){let x=R.texture,G=n.get(R),$=n.get(x);R.addEventListener("dispose",M);let e0=R.textures,a0=R.isWebGLCubeRenderTarget===!0,h0=e0.length>1;if(h0||($.__webglTexture===void 0&&($.__webglTexture=i.createTexture()),$.__version=x.version,r.memory.textures++),a0){G.__webglFramebuffer=[];for(let n0=0;n0<6;n0++)if(x.mipmaps&&x.mipmaps.length>0){G.__webglFramebuffer[n0]=[];for(let o0=0;o0<x.mipmaps.length;o0++)G.__webglFramebuffer[n0][o0]=i.createFramebuffer()}else G.__webglFramebuffer[n0]=i.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){G.__webglFramebuffer=[];for(let n0=0;n0<x.mipmaps.length;n0++)G.__webglFramebuffer[n0]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(h0)for(let n0=0,o0=e0.length;n0<o0;n0++){let d0=n.get(e0[n0]);d0.__webglTexture===void 0&&(d0.__webglTexture=i.createTexture(),r.memory.textures++)}if(R.samples>0&&wt(R)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let n0=0;n0<e0.length;n0++){let o0=e0[n0];G.__webglColorRenderbuffer[n0]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[n0]);let d0=o.convert(o0.format,o0.colorSpace),P0=o.convert(o0.type),_0=y(o0.internalFormat,d0,P0,o0.normalized,o0.colorSpace,R.isXRRenderTarget===!0),y0=Tt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,y0,_0,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+n0,i.RENDERBUFFER,G.__webglColorRenderbuffer[n0])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),$0(G.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(a0){e.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture),j0(i.TEXTURE_CUBE_MAP,x);for(let n0=0;n0<6;n0++)if(x.mipmaps&&x.mipmaps.length>0)for(let o0=0;o0<x.mipmaps.length;o0++)b0(G.__webglFramebuffer[n0][o0],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+n0,o0);else b0(G.__webglFramebuffer[n0],R,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+n0,0);p(x)&&b(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(h0){for(let n0=0,o0=e0.length;n0<o0;n0++){let d0=e0[n0],P0=n.get(d0),_0=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(_0=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(_0,P0.__webglTexture),j0(_0,d0),b0(G.__webglFramebuffer,R,d0,i.COLOR_ATTACHMENT0+n0,_0,0),p(d0)&&b(_0)}e.unbindTexture()}else{let n0=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(n0=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(n0,$.__webglTexture),j0(n0,x),x.mipmaps&&x.mipmaps.length>0)for(let o0=0;o0<x.mipmaps.length;o0++)b0(G.__webglFramebuffer[o0],R,x,i.COLOR_ATTACHMENT0,n0,o0);else b0(G.__webglFramebuffer,R,x,i.COLOR_ATTACHMENT0,n0,0);p(x)&&b(n0),e.unbindTexture()}R.depthBuffer&&Z0(R)}function tt(R){let x=R.textures;for(let G=0,$=x.length;G<$;G++){let e0=x[G];if(p(e0)){let a0=S(R),h0=n.get(e0).__webglTexture;e.bindTexture(a0,h0),b(a0),e.unbindTexture()}}}let St=[],Gt=[];function se(R){if(R.samples>0){if(wt(R)===!1){let x=R.textures,G=R.width,$=R.height,e0=i.COLOR_BUFFER_BIT,a0=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,h0=n.get(R),n0=x.length>1;if(n0)for(let d0=0;d0<x.length;d0++)e.bindFramebuffer(i.FRAMEBUFFER,h0.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+d0,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,h0.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+d0,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,h0.__webglMultisampledFramebuffer);let o0=R.texture.mipmaps;o0&&o0.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,h0.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,h0.__webglFramebuffer);for(let d0=0;d0<x.length;d0++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(e0|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(e0|=i.STENCIL_BUFFER_BIT)),n0){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,h0.__webglColorRenderbuffer[d0]);let P0=n.get(x[d0]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,P0,0)}i.blitFramebuffer(0,0,G,$,0,0,G,$,e0,i.NEAREST),l===!0&&(St.length=0,Gt.length=0,St.push(i.COLOR_ATTACHMENT0+d0),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&(St.push(a0),Gt.push(a0),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Gt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,St))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),n0)for(let d0=0;d0<x.length;d0++){e.bindFramebuffer(i.FRAMEBUFFER,h0.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+d0,i.RENDERBUFFER,h0.__webglColorRenderbuffer[d0]);let P0=n.get(x[d0]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,h0.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+d0,i.TEXTURE_2D,P0,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,h0.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let x=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function Tt(R){return Math.min(s.maxSamples,R.samples)}function wt(R){let x=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function H(R){let x=r.render.frame;u.get(R)!==x&&(u.set(R,x),R.update())}function Zt(R,x){let G=R.colorSpace,$=R.format,e0=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||G!==Ms&&G!==Ke&&(nt.getTransfer(G)===xt?($!==ue||e0!==be)&&z0("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):G0("WebGLTextures: Unsupported texture color space:",G)),x}function ct(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=W,this.resetTextureUnits=D,this.getTextureUnits=I,this.setTextureUnits=V,this.setTexture2D=K,this.setTexture2DArray=X,this.setTexture3D=Z,this.setTextureCube=J,this.rebindTextures=pt,this.setupRenderTarget=bt,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=se,this.setupDepthRenderbuffer=Z0,this.setupFrameBufferTexture=b0,this.useMultisampledRTT=wt,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function V4(i,t){function e(n,s=Ke){let o,r=nt.getTransfer(s);if(n===be)return i.UNSIGNED_BYTE;if(n===Dr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fr)return i.UNSIGNED_SHORT_5_5_5_1;if(n===k1)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===O1)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===N1)return i.BYTE;if(n===B1)return i.SHORT;if(n===Gi)return i.UNSIGNED_SHORT;if(n===Lr)return i.INT;if(n===Ye)return i.UNSIGNED_INT;if(n===_e)return i.FLOAT;if(n===kt)return i.HALF_FLOAT;if(n===U1)return i.ALPHA;if(n===H1)return i.RGB;if(n===ue)return i.RGBA;if(n===sn)return i.DEPTH_COMPONENT;if(n===Bn)return i.DEPTH_STENCIL;if(n===Nr)return i.RED;if(n===Br)return i.RED_INTEGER;if(n===kn)return i.RG;if(n===kr)return i.RG_INTEGER;if(n===Or)return i.RGBA_INTEGER;if(n===Qs||n===to||n===eo||n===no)if(r===xt)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Qs)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===to)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===eo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===no)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Qs)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===to)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===eo)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===no)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ur||n===Hr||n===zr||n===Vr)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===Ur)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Hr)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===zr)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Vr)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Gr||n===Wr||n===Xr||n===qr||n===jr||n===io||n===$r)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Gr||n===Wr)return r===xt?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Xr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC;if(n===qr)return o.COMPRESSED_R11_EAC;if(n===jr)return o.COMPRESSED_SIGNED_R11_EAC;if(n===io)return o.COMPRESSED_RG11_EAC;if(n===$r)return o.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Yr||n===Kr||n===Zr||n===Jr||n===Qr||n===ta||n===ea||n===na||n===ia||n===sa||n===oa||n===ra||n===aa||n===la)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(n===Yr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Kr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Zr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Jr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Qr)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ta)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ea)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===na)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ia)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===sa)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===oa)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ra)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===aa)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===la)return r===xt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ca||n===ha||n===ua)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(n===ca)return r===xt?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ha)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ua)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===fa||n===da||n===so||n===pa)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(n===fa)return o.COMPRESSED_RED_RGTC1_EXT;if(n===da)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===so)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===pa)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Wi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}function q4(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,W1(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,b,S,y){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?o(m,p):p.isMeshLambertMaterial?(o(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(o(m,p),f(m,p)):p.isMeshPhongMaterial?(o(m,p),u(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(o(m,p),h(m,p),p.isMeshPhysicalMaterial&&d(m,p,y)):p.isMeshMatcapMaterial?(o(m,p),g(m,p)):p.isMeshDepthMaterial?o(m,p):p.isMeshDistanceMaterial?(o(m,p),_(m,p)):p.isMeshNormalMaterial?o(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,b,S):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function o(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===he&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===he&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let b=t.get(p),S=b.envMap,y=b.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(X4.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(v2),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,b,S){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=S*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function f(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function h(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,b){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===he&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){let b=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function j4(i,t,e,n){let s={},o={},r=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,w){let E=w.program;n.uniformBlockBinding(y,E)}function c(y,w){let E=s[y.id];E===void 0&&(m(y),E=u(y),s[y.id]=E,y.addEventListener("dispose",b));let C=w.program;n.updateUBOMapping(y,C);let M=t.render.frame;o[y.id]!==M&&(h(y),o[y.id]=M)}function u(y){let w=f();y.__bindingPointIndex=w;let E=i.createBuffer(),C=y.__size,M=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,C,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,w,E),E}function f(){for(let y=0;y<a;y++)if(r.indexOf(y)===-1)return r.push(y),y;return G0("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(y){let w=s[y.id],E=y.uniforms,C=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let M=0,T=E.length;M<T;M++){let A=E[M];if(Array.isArray(A))for(let P=0,F=A.length;P<F;P++)d(A[P],M,P,C);else d(A,M,0,C)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(y,w,E,C){if(_(y,w,E,C)===!0){let M=y.__offset,T=y.value;if(Array.isArray(T)){let A=0;for(let P=0;P<T.length;P++){let F=T[P],D=p(F);g(F,y.__data,A),typeof F!="number"&&typeof F!="boolean"&&!F.isMatrix3&&!ArrayBuffer.isView(F)&&(A+=D.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(T,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,y.__data)}}function g(y,w,E){typeof y=="number"||typeof y=="boolean"?w[0]=y:y.isMatrix3?(w[0]=y.elements[0],w[1]=y.elements[1],w[2]=y.elements[2],w[3]=0,w[4]=y.elements[3],w[5]=y.elements[4],w[6]=y.elements[5],w[7]=0,w[8]=y.elements[6],w[9]=y.elements[7],w[10]=y.elements[8],w[11]=0):ArrayBuffer.isView(y)?w.set(new y.constructor(y.buffer,y.byteOffset,w.length)):y.toArray(w,E)}function _(y,w,E,C){let M=y.value,T=w+"_"+E;if(C[T]===void 0)return typeof M=="number"||typeof M=="boolean"?C[T]=M:ArrayBuffer.isView(M)?C[T]=M.slice():C[T]=M.clone(),!0;{let A=C[T];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return C[T]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function m(y){let w=y.uniforms,E=0,C=16;for(let T=0,A=w.length;T<A;T++){let P=Array.isArray(w[T])?w[T]:[w[T]];for(let F=0,D=P.length;F<D;F++){let I=P[F],V=Array.isArray(I.value)?I.value:[I.value];for(let W=0,z=V.length;W<z;W++){let K=V[W],X=p(K),Z=E%C,J=Z%X.boundary,m0=Z+J;E+=J,m0!==0&&C-m0<X.storage&&(E+=C-m0),I.__data=new Float32Array(X.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=E,E+=X.storage}}}let M=E%C;return M>0&&(E+=C-M),y.__size=E,y.__cache={},this}function p(y){let w={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(w.boundary=4,w.storage=4):y.isVector2?(w.boundary=8,w.storage=8):y.isVector3||y.isColor?(w.boundary=16,w.storage=12):y.isVector4?(w.boundary=16,w.storage=16):y.isMatrix3?(w.boundary=48,w.storage=48):y.isMatrix4?(w.boundary=64,w.storage=64):y.isTexture?z0("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(w.boundary=16,w.storage=y.byteLength):z0("WebGLRenderer: Unsupported uniform value type.",y),w}function b(y){let w=y.target;w.removeEventListener("dispose",b);let E=r.indexOf(w.__bindingPointIndex);r.splice(E,1),i.deleteBuffer(s[w.id]),delete s[w.id],delete o[w.id]}function S(){for(let y in s)i.deleteBuffer(s[y]);r=[],s={},o={}}return{bind:l,update:c,dispose:S}}function Y4(){return rn===null&&(rn=new Cn($4,16,16,kn,kt),rn.name="DFG_LUT",rn.minFilter=Ut,rn.magFilter=Ut,rn.wrapS=Be,rn.wrapT=Be,rn.generateMipmaps=!1,rn.needsUpdate=!0),rn}var au,lu,cu,hu,uu,fu,du,pu,mu,gu,xu,vu,yu,Mu,bu,_u,wu,Eu,Su,Tu,Au,Ru,Cu,Pu,Iu,Lu,Du,Fu,Nu,Bu,ku,Ou,Uu,Hu,zu,Vu,Gu,Wu,Xu,qu,ju,$u,Yu,Ku,Zu,Ju,Qu,tf,ef,nf,sf,of,rf,af,lf,cf,hf,uf,ff,df,pf,mf,gf,xf,vf,yf,Mf,bf,_f,wf,Ef,Sf,Tf,Af,Rf,Cf,Pf,If,Lf,Df,Ff,Nf,Bf,kf,Of,Uf,Hf,zf,Vf,Gf,Wf,Xf,qf,jf,$f,Yf,Kf,Zf,Jf,Qf,t3,e3,n3,i3,s3,o3,r3,a3,l3,c3,h3,u3,f3,d3,p3,m3,g3,x3,v3,y3,M3,b3,_3,w3,E3,S3,T3,A3,R3,C3,P3,I3,L3,D3,F3,N3,B3,k3,O3,U3,H3,z3,K0,E0,an,va,V3,d2,qi,$3,Y3,K3,oo,Wc,Y1,K1,Z1,J1,Z3,ii,Ma,ba,ld,p2,el,m2,g2,x2,$c,Yc,Kc,Zc,Jc,nl,il,sl,Q1,ji,Zd,Jd,e2,n4,ya,l4,c4,u4,d4,m4,x4,y4,w4,rl,al,I4,N4,B4,k4,O4,h2,ro,tl,G4,W4,ll,cl,X4,v2,$4,rn,_a,Kt=et(()=>{$1();$1();au=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,lu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,cu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,uu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,fu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,du=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,pu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,gu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,xu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,yu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Mu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,_u=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,wu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Eu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Su=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Au=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ru=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Cu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Pu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Iu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Lu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Du=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Nu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ku="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ou=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Uu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Hu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,zu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Vu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Gu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Wu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ju=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$u=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Yu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ku=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Zu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ju=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Qu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,tf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ef=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,of=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,rf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,af=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,cf=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hf=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,uf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ff=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,df=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,vf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_f=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ef=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Sf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Af=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Rf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,If=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Lf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Df=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ff=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Of=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Uf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,zf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Xf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,jf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,$f=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Yf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Kf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Zf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Jf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,t3=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,e3=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,n3=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,i3=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,s3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,o3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,r3=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,a3=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,l3=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,c3=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,u3=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,f3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,d3=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,p3=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,m3=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,g3=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,x3=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,v3=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,y3=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,M3=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,b3=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_3=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,w3=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,E3=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,S3=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T3=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,A3=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R3=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,C3=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,P3=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I3=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,L3=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,D3=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,F3=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,N3=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,B3=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,k3=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O3=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,U3=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,H3=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,z3=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,K0={alphahash_fragment:au,alphahash_pars_fragment:lu,alphamap_fragment:cu,alphamap_pars_fragment:hu,alphatest_fragment:uu,alphatest_pars_fragment:fu,aomap_fragment:du,aomap_pars_fragment:pu,batching_pars_vertex:mu,batching_vertex:gu,begin_vertex:xu,beginnormal_vertex:vu,bsdfs:yu,iridescence_fragment:Mu,bumpmap_pars_fragment:bu,clipping_planes_fragment:_u,clipping_planes_pars_fragment:wu,clipping_planes_pars_vertex:Eu,clipping_planes_vertex:Su,color_fragment:Tu,color_pars_fragment:Au,color_pars_vertex:Ru,color_vertex:Cu,common:Pu,cube_uv_reflection_fragment:Iu,defaultnormal_vertex:Lu,displacementmap_pars_vertex:Du,displacementmap_vertex:Fu,emissivemap_fragment:Nu,emissivemap_pars_fragment:Bu,colorspace_fragment:ku,colorspace_pars_fragment:Ou,envmap_fragment:Uu,envmap_common_pars_fragment:Hu,envmap_pars_fragment:zu,envmap_pars_vertex:Vu,envmap_physical_pars_fragment:Qu,envmap_vertex:Gu,fog_vertex:Wu,fog_pars_vertex:Xu,fog_fragment:qu,fog_pars_fragment:ju,gradientmap_pars_fragment:$u,lightmap_pars_fragment:Yu,lights_lambert_fragment:Ku,lights_lambert_pars_fragment:Zu,lights_pars_begin:Ju,lights_toon_fragment:tf,lights_toon_pars_fragment:ef,lights_phong_fragment:nf,lights_phong_pars_fragment:sf,lights_physical_fragment:of,lights_physical_pars_fragment:rf,lights_fragment_begin:af,lights_fragment_maps:lf,lights_fragment_end:cf,lightprobes_pars_fragment:hf,logdepthbuf_fragment:uf,logdepthbuf_pars_fragment:ff,logdepthbuf_pars_vertex:df,logdepthbuf_vertex:pf,map_fragment:mf,map_pars_fragment:gf,map_particle_fragment:xf,map_particle_pars_fragment:vf,metalnessmap_fragment:yf,metalnessmap_pars_fragment:Mf,morphinstance_vertex:bf,morphcolor_vertex:_f,morphnormal_vertex:wf,morphtarget_pars_vertex:Ef,morphtarget_vertex:Sf,normal_fragment_begin:Tf,normal_fragment_maps:Af,normal_pars_fragment:Rf,normal_pars_vertex:Cf,normal_vertex:Pf,normalmap_pars_fragment:If,clearcoat_normal_fragment_begin:Lf,clearcoat_normal_fragment_maps:Df,clearcoat_pars_fragment:Ff,iridescence_pars_fragment:Nf,opaque_fragment:Bf,packing:kf,premultiplied_alpha_fragment:Of,project_vertex:Uf,dithering_fragment:Hf,dithering_pars_fragment:zf,roughnessmap_fragment:Vf,roughnessmap_pars_fragment:Gf,shadowmap_pars_fragment:Wf,shadowmap_pars_vertex:Xf,shadowmap_vertex:qf,shadowmask_pars_fragment:jf,skinbase_vertex:$f,skinning_pars_vertex:Yf,skinning_vertex:Kf,skinnormal_vertex:Zf,specularmap_fragment:Jf,specularmap_pars_fragment:Qf,tonemapping_fragment:t3,tonemapping_pars_fragment:e3,transmission_fragment:n3,transmission_pars_fragment:i3,uv_pars_fragment:s3,uv_pars_vertex:o3,uv_vertex:r3,worldpos_vertex:a3,background_vert:l3,background_frag:c3,backgroundCube_vert:h3,backgroundCube_frag:u3,cube_vert:f3,cube_frag:d3,depth_vert:p3,depth_frag:m3,distance_vert:g3,distance_frag:x3,equirect_vert:v3,equirect_frag:y3,linedashed_vert:M3,linedashed_frag:b3,meshbasic_vert:_3,meshbasic_frag:w3,meshlambert_vert:E3,meshlambert_frag:S3,meshmatcap_vert:T3,meshmatcap_frag:A3,meshnormal_vert:R3,meshnormal_frag:C3,meshphong_vert:P3,meshphong_frag:I3,meshphysical_vert:L3,meshphysical_frag:D3,meshtoon_vert:F3,meshtoon_frag:N3,points_vert:B3,points_frag:k3,shadow_vert:O3,shadow_frag:U3,sprite_vert:H3,sprite_frag:z3},E0={common:{diffuse:{value:new c0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new q0},alphaMap:{value:null},alphaMapTransform:{value:new q0},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q0}},envmap:{envMap:{value:null},envMapRotation:{value:new q0},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q0}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q0}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q0},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q0},normalScale:{value:new I0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q0},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q0}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q0}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q0}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new c0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new N},probesMax:{value:new N},probesResolution:{value:new N}},points:{diffuse:{value:new c0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q0},alphaTest:{value:0},uvTransform:{value:new q0}},sprite:{diffuse:{value:new c0(16777215)},opacity:{value:1},center:{value:new I0(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q0},alphaMap:{value:null},alphaMapTransform:{value:new q0},alphaTest:{value:0}}},an={basic:{uniforms:fe([E0.common,E0.specularmap,E0.envmap,E0.aomap,E0.lightmap,E0.fog]),vertexShader:K0.meshbasic_vert,fragmentShader:K0.meshbasic_frag},lambert:{uniforms:fe([E0.common,E0.specularmap,E0.envmap,E0.aomap,E0.lightmap,E0.emissivemap,E0.bumpmap,E0.normalmap,E0.displacementmap,E0.fog,E0.lights,{emissive:{value:new c0(0)},envMapIntensity:{value:1}}]),vertexShader:K0.meshlambert_vert,fragmentShader:K0.meshlambert_frag},phong:{uniforms:fe([E0.common,E0.specularmap,E0.envmap,E0.aomap,E0.lightmap,E0.emissivemap,E0.bumpmap,E0.normalmap,E0.displacementmap,E0.fog,E0.lights,{emissive:{value:new c0(0)},specular:{value:new c0(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:K0.meshphong_vert,fragmentShader:K0.meshphong_frag},standard:{uniforms:fe([E0.common,E0.envmap,E0.aomap,E0.lightmap,E0.emissivemap,E0.bumpmap,E0.normalmap,E0.displacementmap,E0.roughnessmap,E0.metalnessmap,E0.fog,E0.lights,{emissive:{value:new c0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:K0.meshphysical_vert,fragmentShader:K0.meshphysical_frag},toon:{uniforms:fe([E0.common,E0.aomap,E0.lightmap,E0.emissivemap,E0.bumpmap,E0.normalmap,E0.displacementmap,E0.gradientmap,E0.fog,E0.lights,{emissive:{value:new c0(0)}}]),vertexShader:K0.meshtoon_vert,fragmentShader:K0.meshtoon_frag},matcap:{uniforms:fe([E0.common,E0.bumpmap,E0.normalmap,E0.displacementmap,E0.fog,{matcap:{value:null}}]),vertexShader:K0.meshmatcap_vert,fragmentShader:K0.meshmatcap_frag},points:{uniforms:fe([E0.points,E0.fog]),vertexShader:K0.points_vert,fragmentShader:K0.points_frag},dashed:{uniforms:fe([E0.common,E0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:K0.linedashed_vert,fragmentShader:K0.linedashed_frag},depth:{uniforms:fe([E0.common,E0.displacementmap]),vertexShader:K0.depth_vert,fragmentShader:K0.depth_frag},normal:{uniforms:fe([E0.common,E0.bumpmap,E0.normalmap,E0.displacementmap,{opacity:{value:1}}]),vertexShader:K0.meshnormal_vert,fragmentShader:K0.meshnormal_frag},sprite:{uniforms:fe([E0.sprite,E0.fog]),vertexShader:K0.sprite_vert,fragmentShader:K0.sprite_frag},background:{uniforms:{uvTransform:{value:new q0},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:K0.background_vert,fragmentShader:K0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q0}},vertexShader:K0.backgroundCube_vert,fragmentShader:K0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:K0.cube_vert,fragmentShader:K0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:K0.equirect_vert,fragmentShader:K0.equirect_frag},distance:{uniforms:fe([E0.common,E0.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:K0.distance_vert,fragmentShader:K0.distance_frag},shadow:{uniforms:fe([E0.lights,E0.fog,{color:{value:new c0(0)},opacity:{value:1}}]),vertexShader:K0.shadow_vert,fragmentShader:K0.shadow_frag}};an.physical={uniforms:fe([an.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q0},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q0},clearcoatNormalScale:{value:new I0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q0},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q0},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q0},sheen:{value:0},sheenColor:{value:new c0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q0},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q0},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q0},transmissionSamplerSize:{value:new I0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q0},attenuationDistance:{value:0},attenuationColor:{value:new c0(0)},specularColor:{value:new c0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q0},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q0},anisotropyVector:{value:new I0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q0}}]),vertexShader:K0.meshphysical_vert,fragmentShader:K0.meshphysical_frag};va={r:0,b:0,g:0},V3=new ut,d2=new q0;d2.set(-1,0,0,0,1,0,0,0,1);qi=4,$3=6,Y3=20,K3=256,oo=new Qn,Wc=new c0,Y1=null,K1=0,Z1=0,J1=!1,Z3=new N,ii=new N,Ma=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,o={}){let{size:r=256,position:a=Z3}=o;Y1=this._renderer.getRenderTarget(),K1=this._renderer.getActiveCubeFace(),Z1=this._renderer.getActiveMipmapLevel(),J1=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Y1,K1,Z1),this._renderer.xr.enabled=J1,t.scissorTest=!1,Xi(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Nn||t.mapping===ei?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Y1=this._renderer.getRenderTarget(),K1=this._renderer.getActiveCubeFace(),Z1=this._renderer.getActiveMipmapLevel(),J1=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ut,minFilter:Ut,generateMipmaps:!1,type:kt,format:ue,colorSpace:Ms,depthBuffer:!1},s=Xc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Xc(t,e,n);let{_lodMax:o}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=J3(o)),this._blurMaterial=td(o,t,e),this._ggxMaterial=Q3(o,t,e)}return s}_compileMaterial(t){let e=new ft(new Ct,t);this._renderer.compile(e,oo)}_sceneToCubeUV(t,e,n,s,o){let l=new ce(90,1,e,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,d=f.toneMapping;f.getClearColor(Wc),f.toneMapping=Re,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ft(new je,new Yt({name:"PMREM.Background",side:he,depthWrite:!1,depthTest:!1})));let _=this._backgroundBox,m=_.material,p=!1,b=t.background;b?b.isColor&&(m.color.copy(b),t.background=null,p=!0):(m.color.copy(Wc),p=!0);for(let S=0;S<6;S++){let y=S%3;y===0?(l.up.set(0,c[S],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x+u[S],o.y,o.z)):y===1?(l.up.set(0,0,c[S]),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y+u[S],o.z)):(l.up.set(0,c[S],0),l.position.set(o.x,o.y,o.z),l.lookAt(o.x,o.y,o.z+u[S]));let w=this._cubeSize;Xi(s,y*w,S>2?w:0,w,w),f.setRenderTarget(s),p&&f.render(_,l),f.render(t,l)}f.toneMapping=d,f.autoClear=h,t.background=b}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Nn||t.mapping===ei;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=jc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=qc());let o=s?this._cubemapMaterial:this._equirectMaterial,r=this._lodMeshes[0];r.material=o;let a=o.uniforms;a.envMap.value=t;let l=this._cubeSize;Xi(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(r,oo)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let o=1;o<s;o++)this._applyGGXFilter(t,o-1,o);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,o=this._pingPongRenderTarget,r=this._ggxMaterial,a=this._lodMeshes[n];a.material=r;let l=r.uniforms,c=n/(this._lodMeshes.length-1),u=e/(this._lodMeshes.length-1),f=Math.sqrt(c*c-u*u),h=c*1.25,d=f*h,{_lodMax:g}=this,_=this._sizeLods[n],m=3*_*(n>g-qi?n-g+qi:0),p=4*(this._cubeSize-_);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=g-e,Xi(o,m,p,3*_,2*_),s.setRenderTarget(o),s.render(a,oo),l.envMap.value=o.texture,l.roughness.value=0,l.mipInt.value=g-n,Xi(t,m,p,3*_,2*_),s.setRenderTarget(t),s.render(a,oo)}_blur(t,e,n,s){let o=this._pingPongRenderTarget,r=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,o,e,n,r),this._blurPass(o,t,n,n,r)}_blurPass(t,e,n,s,o){let r=this._renderer,a=this._blurMaterial,l=this._lodMeshes[s];l.material=a;let c=a.uniforms;c.envMap.value=t.texture,c.sigma.value=o,c.mipInt.value=this._lodMax-n;let u=this._sizeLods[s],f=3*u*(s>this._lodMax-qi?s-this._lodMax+qi:0),h=4*(this._cubeSize-u);Xi(e,f,h,3*u,2*u),r.setRenderTarget(e),r.render(l,oo)}};ba=class extends Rt{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Fs(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new je(5,5,5),o=new lt({name:"CubemapFromEquirect",uniforms:ni(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:he,blending:Oe});o.uniforms.tEquirect.value=e;let r=new ft(s,o),a=e.minFilter;return e.minFilter===Ue&&(e.minFilter=Ut),new Ar(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let o=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,s);t.setRenderTarget(o)}};ld={[Xs]:"LINEAR_TONE_MAPPING",[qs]:"REINHARD_TONE_MAPPING",[js]:"CINEON_TONE_MAPPING",[$s]:"ACES_FILMIC_TONE_MAPPING",[Ks]:"AGX_TONE_MAPPING",[ti]:"NEUTRAL_TONE_MAPPING",[Ys]:"CUSTOM_TONE_MAPPING"};p2=new Wt,el=new Pn(1,1),m2=new Es,g2=new Ss,x2=new Fs,$c=[],Yc=[],Kc=new Float32Array(16),Zc=new Float32Array(9),Jc=new Float32Array(4);nl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Cd(e.type)}},il=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Yd(e.type)}},sl=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let o=0,r=s.length;o!==r;++o){let a=s[o];a.setValue(t,e[a.id],n)}}},Q1=/(\w+)(\])?(\[|\.)?/g;ji=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let a=t.getActiveUniform(e,r),l=t.getUniformLocation(e,a.name);Kd(a,l,this)}let s=[],o=[];for(let r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(r):o.push(r);s.length>0&&(this.seq=s.concat(o))}setValue(t,e,n,s){let o=this.map[e];o!==void 0&&o.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let o=0,r=e.length;o!==r;++o){let a=e[o],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,o=t.length;s!==o;++s){let r=t[s];r.id in e&&n.push(r)}return n}};Zd=37297,Jd=0;e2=new q0;n4={[Xs]:"Linear",[qs]:"Reinhard",[js]:"Cineon",[$s]:"ACESFilmic",[Ks]:"AgX",[ti]:"Neutral",[Ys]:"Custom"};ya=new N;l4=/^[ \t]*#include +<([\w\d./]+)>/gm;c4=new Map;u4=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;d4={[Ws]:"SHADOWMAP_TYPE_PCF",[Hi]:"SHADOWMAP_TYPE_VSM"};m4={[Nn]:"ENVMAP_TYPE_CUBE",[ei]:"ENVMAP_TYPE_CUBE",[Zs]:"ENVMAP_TYPE_CUBE_UV"};x4={[ei]:"ENVMAP_MODE_REFRACTION"};y4={[D1]:"ENVMAP_BLENDING_MULTIPLY",[Mc]:"ENVMAP_BLENDING_MIX",[bc]:"ENVMAP_BLENDING_ADD"};w4=0,rl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new al(t),e.set(t,n)),n}},al=class{constructor(t){this.id=w4++,this.code=t,this.usedTimes=0}};I4=0;N4=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,B4=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,k4=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],O4=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],h2=new ut,ro=new N,tl=new N;G4=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,W4=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ll=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Bs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new lt({vertexShader:G4,fragmentShader:W4,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ft(new oe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cl=class extends on{constructor(t,e){super();let n=this,s=null,o=1,r=null,a="local-floor",l=1,c=null,u=null,f=null,h=null,d=null,g=null,_=typeof XRWebGLBinding<"u",m=new ll,p={},b=e.getContextAttributes(),S=null,y=null,w=[],E=[],C=new I0,M=null,T=null,A=new ce;A.viewport=new gt;let P=new ce;P.viewport=new gt;let F=[A,P],D=new Rr,I=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(t0){let r0=w[t0];return r0===void 0&&(r0=new Di,w[t0]=r0),r0.getTargetRaySpace()},this.getControllerGrip=function(t0){let r0=w[t0];return r0===void 0&&(r0=new Di,w[t0]=r0),r0.getGripSpace()},this.getHand=function(t0){let r0=w[t0];return r0===void 0&&(r0=new Di,w[t0]=r0),r0.getHandSpace()};function W(t0){let r0=E.indexOf(t0.inputSource);if(r0===-1)return;let R0=w[r0];R0!==void 0&&(R0.update(t0.inputSource,t0.frame,c||r),R0.dispatchEvent({type:t0.type,data:t0.inputSource}))}function z(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",K);for(let t0=0;t0<w.length;t0++){let r0=E[t0];r0!==null&&(E[t0]=null,w[t0].disconnect(r0))}I=null,V=null,m.reset();for(let t0 in p)delete p[t0];if(t.setRenderTarget(S),d=null,h=null,f=null,s=null,y=null,k0.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(C.width,C.height,!1),T!==null){let t0=T.camera;t0.fov=T.fov,t0.zoom=T.zoom,t0.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(t0){o=t0,n.isPresenting===!0&&z0("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(t0){a=t0,n.isPresenting===!0&&z0("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(t0){c=t0},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(t0){if(s=t0,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",z),s.addEventListener("inputsourceschange",K),b.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(C),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let R0=null,W0=null,b0=null;b.depth&&(b0=b.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,R0=b.stencil?Bn:sn,W0=b.stencil?Wi:Ye);let $0={colorFormat:e.RGBA8,depthFormat:b0,scaleFactor:o};f=this.getBinding(),h=f.createProjectionLayer($0),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),y=new Rt(h.textureWidth,h.textureHeight,{format:ue,type:be,depthTexture:new Pn(h.textureWidth,h.textureHeight,W0,void 0,void 0,void 0,void 0,void 0,void 0,R0),stencilBuffer:b.stencil,colorSpace:t.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let R0={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:o};d=new XRWebGLLayer(s,e,R0),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Rt(d.framebufferWidth,d.framebufferHeight,{format:ue,type:be,colorSpace:t.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(a),k0.setContext(s),k0.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(t0){for(let r0=0;r0<t0.removed.length;r0++){let R0=t0.removed[r0],W0=E.indexOf(R0);W0>=0&&(E[W0]=null,w[W0].disconnect(R0))}for(let r0=0;r0<t0.added.length;r0++){let R0=t0.added[r0],W0=E.indexOf(R0);if(W0===-1){for(let $0=0;$0<w.length;$0++)if($0>=E.length){E.push(R0),W0=$0;break}else if(E[$0]===null){E[$0]=R0,W0=$0;break}if(W0===-1)break}let b0=w[W0];b0&&b0.connect(R0)}}let X=new N,Z=new N;function J(t0,r0,R0){X.setFromMatrixPosition(r0.matrixWorld),Z.setFromMatrixPosition(R0.matrixWorld);let W0=X.distanceTo(Z),b0=r0.projectionMatrix.elements,$0=R0.projectionMatrix.elements,Vt=b0[14]/(b0[10]-1),Z0=b0[14]/(b0[10]+1),pt=(b0[9]+1)/b0[5],bt=(b0[9]-1)/b0[5],tt=(b0[8]-1)/b0[0],St=($0[8]+1)/$0[0],Gt=Vt*tt,se=Vt*St,Tt=W0/(-tt+St),wt=Tt*-tt;if(r0.matrixWorld.decompose(t0.position,t0.quaternion,t0.scale),t0.translateX(wt),t0.translateZ(Tt),t0.matrixWorld.compose(t0.position,t0.quaternion,t0.scale),t0.matrixWorldInverse.copy(t0.matrixWorld).invert(),b0[10]===-1)t0.projectionMatrix.copy(r0.projectionMatrix),t0.projectionMatrixInverse.copy(r0.projectionMatrixInverse);else{let H=Vt+Tt,Zt=Z0+Tt,ct=Gt-wt,R=se+(W0-wt),x=pt*Z0/Zt*H,G=bt*Z0/Zt*H;t0.projectionMatrix.makePerspective(ct,R,x,G,H,Zt),t0.projectionMatrixInverse.copy(t0.projectionMatrix).invert()}}function m0(t0,r0){r0===null?t0.matrixWorld.copy(t0.matrix):t0.matrixWorld.multiplyMatrices(r0.matrixWorld,t0.matrix),t0.matrixWorldInverse.copy(t0.matrixWorld).invert()}this.updateCamera=function(t0){if(s===null)return;let r0=t0.near,R0=t0.far;m.texture!==null&&(m.depthNear>0&&(r0=m.depthNear),m.depthFar>0&&(R0=m.depthFar)),D.near=P.near=A.near=r0,D.far=P.far=A.far=R0,(I!==D.near||V!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),I=D.near,V=D.far),D.layers.mask=t0.layers.mask|6,A.layers.mask=D.layers.mask&-5,P.layers.mask=D.layers.mask&-3;let W0=t0.parent,b0=D.cameras;m0(D,W0);for(let $0=0;$0<b0.length;$0++)m0(b0[$0],W0);b0.length===2?J(D,A,P):D.projectionMatrix.copy(A.projectionMatrix),T===null&&t0.isPerspectiveCamera&&(T={camera:t0,fov:t0.fov,zoom:t0.zoom}),A0(t0,D,W0)};function A0(t0,r0,R0){R0===null?t0.matrix.copy(r0.matrixWorld):(t0.matrix.copy(R0.matrixWorld),t0.matrix.invert(),t0.matrix.multiply(r0.matrixWorld)),t0.matrix.decompose(t0.position,t0.quaternion,t0.scale),t0.updateMatrixWorld(!0),t0.projectionMatrix.copy(r0.projectionMatrix),t0.projectionMatrixInverse.copy(r0.projectionMatrixInverse),t0.isPerspectiveCamera&&(t0.fov=Ii*2*Math.atan(1/t0.projectionMatrix.elements[5]),t0.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(t0){l=t0,h!==null&&(h.fixedFoveation=t0),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=t0)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(t0){return p[t0]};let ot=null;function j0(t0,r0){if(u=r0.getViewerPose(c||r),g=r0,u!==null){let R0=u.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let W0=!1;R0.length!==D.cameras.length&&(D.cameras.length=0,W0=!0);for(let Z0=0;Z0<R0.length;Z0++){let pt=R0[Z0],bt=null;if(d!==null)bt=d.getViewport(pt);else{let St=f.getViewSubImage(h,pt);bt=St.viewport,Z0===0&&(t.setRenderTargetTextures(y,St.colorTexture,St.depthStencilTexture),t.setRenderTarget(y))}let tt=F[Z0];tt===void 0&&(tt=new ce,tt.layers.enable(Z0),tt.viewport=new gt,F[Z0]=tt),tt.matrix.fromArray(pt.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(pt.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(bt.x,bt.y,bt.width,bt.height),Z0===0&&(D.matrix.copy(tt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),W0===!0&&D.cameras.push(tt)}let b0=s.enabledFeatures;if(b0&&b0.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){f=n.getBinding();let Z0=f.getDepthInformation(R0[0]);Z0&&Z0.isValid&&Z0.texture&&m.init(Z0,s.renderState)}if(b0&&b0.includes("camera-access")&&_){t.state.unbindTexture(),f=n.getBinding();for(let Z0=0;Z0<R0.length;Z0++){let pt=R0[Z0].camera;if(pt){let bt=p[pt];bt||(bt=new Bs,p[pt]=bt);let tt=f.getCameraImage(pt);bt.sourceTexture=tt}}}}for(let R0=0;R0<w.length;R0++){let W0=E[R0],b0=w[R0];W0!==null&&b0!==void 0&&b0.update(W0,r0,c||r)}ot&&ot(t0,r0),r0.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:r0}),g=null}let k0=new f2;k0.setAnimationLoop(j0),this.setAnimationLoop=function(t0){ot=t0},this.dispose=function(){}}},X4=new ut,v2=new q0;v2.set(-1,0,0,0,1,0,0,0,1);$4=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),rn=null;_a=class{constructor(t={}){let{canvas:e=Lc(),context:n=null,depth:s=!0,stencil:o=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=be}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=r;let _=d,m=new Set([Or,kr,Br]),p=new Set([be,Ye,Gi,Wi,Dr,Fr]),b=new Uint32Array(4),S=new Int32Array(4),y=new N,w=null,E=null,C=[],M=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Re,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,F=null,D=null,I=null,V=null;this._outputColorSpace=jt;let W=0,z=0,K=null,X=-1,Z=null,J=new gt,m0=new gt,A0=null,ot=new c0(0),j0=0,k0=e.width,t0=e.height,r0=1,R0=null,W0=null,b0=new gt(0,0,k0,t0),$0=new gt(0,0,k0,t0),Vt=!1,Z0=new Ls,pt=!1,bt=!1,tt=new ut,St=new N,Gt=new gt,se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Tt=!1;function wt(){return K===null?r0:1}let H=n;function Zt(v,L){return e.getContext(v,L)}let ct,R,x,G,$,e0,a0,h0,n0,o0,d0,P0,_0,y0,C0,N0,X0,U,v0,s0,p0,S0,l0;try{let v={alpha:!0,depth:s,stencil:o,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",_t,!1),e.addEventListener("webglcontextrestored",rt,!1),e.addEventListener("webglcontextcreationerror",ve,!1),H===null){let L="webgl2";if(H=Zt(L,v),H===null)throw Zt(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}T0()}catch(v){throw e.removeEventListener("webglcontextlost",_t,!1),e.removeEventListener("webglcontextrestored",rt,!1),e.removeEventListener("webglcontextcreationerror",ve,!1),G0("WebGLRenderer: "+v.message),v}function T0(){ct=new nd(H),ct.init(),p0=new V4(H,ct),R=new q3(H,ct,t,p0),x=new H4(H,ct),R.reversedDepthBuffer&&h&&x.buffers.depth.setReversed(!0),D=H.createFramebuffer(),I=H.createFramebuffer(),V=H.createFramebuffer(),G=new od(H),$=new T4,e0=new z4(H,ct,x,$,R,p0,G),a0=new ed(A),h0=new ru(H),S0=new W3(H,h0),n0=new id(H,h0,G,S0),o0=new ad(H,n0,h0,S0,G),U=new rd(H,R,e0),C0=new j3($),d0=new S4(A,a0,ct,R,S0,C0),P0=new q4(A,$),_0=new R4,y0=new F4(ct),X0=new G3(A,a0,x,o0,g,l),N0=new U4(A,o0,R),l0=new j4(H,G,R,x),v0=new X3(H,ct,G),s0=new sd(H,ct,G),G.programs=d0.programs,A.capabilities=R,A.extensions=ct,A.properties=$,A.renderLists=_0,A.shadowMap=N0,A.state=x,A.info=G}_!==be&&(T=new cd(_,e.width,e.height,a,s,o));let D0=new cl(A,H);this.xr=D0,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let v=ct.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=ct.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return r0},this.setPixelRatio=function(v){v!==void 0&&(r0=v,this.setSize(k0,t0,!1))},this.getSize=function(v){return v.set(k0,t0)},this.setSize=function(v,L,k=!0){if(D0.isPresenting){z0("WebGLRenderer: Can't change size while VR device is presenting.");return}k0=v,t0=L,e.width=Math.floor(v*r0),e.height=Math.floor(L*r0),k===!0&&(e.style.width=v+"px",e.style.height=L+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,v,L)},this.getDrawingBufferSize=function(v){return v.set(k0*r0,t0*r0).floor()},this.setDrawingBufferSize=function(v,L,k){k0=v,t0=L,r0=k,e.width=Math.floor(v*k),e.height=Math.floor(L*k),this.setViewport(0,0,v,L)},this.setEffects=function(v){if(_===be){G0("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let L=0;L<v.length;L++)if(v[L].isOutputPass===!0){z0("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(J)},this.getViewport=function(v){return v.copy(b0)},this.setViewport=function(v,L,k,B){v.isVector4?b0.set(v.x,v.y,v.z,v.w):b0.set(v,L,k,B),x.viewport(J.copy(b0).multiplyScalar(r0).round())},this.getScissor=function(v){return v.copy($0)},this.setScissor=function(v,L,k,B){v.isVector4?$0.set(v.x,v.y,v.z,v.w):$0.set(v,L,k,B),x.scissor(m0.copy($0).multiplyScalar(r0).round())},this.getScissorTest=function(){return Vt},this.setScissorTest=function(v){x.setScissorTest(Vt=v)},this.setOpaqueSort=function(v){R0=v},this.setTransparentSort=function(v){W0=v},this.getClearColor=function(v){return v.copy(X0.getClearColor())},this.setClearColor=function(){X0.setClearColor(...arguments)},this.getClearAlpha=function(){return X0.getClearAlpha()},this.setClearAlpha=function(){X0.setClearAlpha(...arguments)},this.clear=function(v=!0,L=!0,k=!0){let B=0;if(v){let O=!1;if(K!==null){let q=K.texture.format;O=m.has(q)}if(O){let q=K.texture.type,Q=p.has(q),i0=X0.getClearColor(),u0=X0.getClearAlpha(),M0=i0.r,L0=i0.g,w0=i0.b;Q?(b[0]=M0,b[1]=L0,b[2]=w0,b[3]=u0,H.clearBufferuiv(H.COLOR,0,b)):(S[0]=M0,S[1]=L0,S[2]=w0,S[3]=u0,H.clearBufferiv(H.COLOR,0,S))}else B|=H.COLOR_BUFFER_BIT}L&&(B|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),k&&(B|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&H.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),F=v},this.dispose=function(){e.removeEventListener("webglcontextlost",_t,!1),e.removeEventListener("webglcontextrestored",rt,!1),e.removeEventListener("webglcontextcreationerror",ve,!1),X0.dispose(),_0.dispose(),y0.dispose(),$.dispose(),a0.dispose(),o0.dispose(),S0.dispose(),l0.dispose(),d0.dispose(),D0.dispose(),D0.removeEventListener("sessionstart",ye),D0.removeEventListener("sessionend",Wn),Ie.stop()};function _t(v){v.preventDefault(),ws("WebGLRenderer: Context Lost."),P=!0}function rt(){ws("WebGLRenderer: Context Restored."),P=!1;let v=G.autoReset,L=N0.enabled,k=N0.autoUpdate,B=N0.needsUpdate,O=N0.type;T0(),G.autoReset=v,N0.enabled=L,N0.autoUpdate=k,N0.needsUpdate=B,N0.type=O}function ve(v){G0("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function Ee(v){let L=v.target;L.removeEventListener("dispose",Ee),ss(L)}function ss(v){So(v),$.remove(v)}function So(v){let L=$.get(v).programs;L!==void 0&&(L.forEach(function(k){d0.releaseProgram(k)}),v.isShaderMaterial&&d0.releaseShaderCache(v))}this.renderBufferDirect=function(v,L,k,B,O,q){L===null&&(L=se);let Q=O.isMesh&&O.matrixWorld.determinantAffine()<0,i0=j(v,L,k,B,O);x.setMaterial(B,Q);let u0=k.index,M0=1;if(B.wireframe===!0){if(u0=n0.getWireframeAttribute(k),u0===void 0)return;M0=2}let L0=k.drawRange,w0=k.attributes.position,f0=L0.start*M0,J0=(L0.start+L0.count)*M0;q!==null&&(f0=Math.max(f0,q.start*M0),J0=Math.min(J0,(q.start+q.count)*M0)),u0!==null?(f0=Math.max(f0,0),J0=Math.min(J0,u0.count)):w0!=null&&(f0=Math.max(f0,0),J0=Math.min(J0,w0.count));let ht=J0-f0;if(ht<0||ht===1/0)return;S0.setup(O,B,i0,k,u0);let H0,V0=v0;if(u0!==null&&(H0=h0.get(u0),V0=s0,V0.setIndex(H0)),O.isMesh)B.wireframe===!0?(x.setLineWidth(B.wireframeLinewidth*wt()),V0.setMode(H.LINES)):V0.setMode(H.TRIANGLES);else if(O.isLine){let mt=B.linewidth;mt===void 0&&(mt=1),x.setLineWidth(mt*wt()),O.isLineSegments?V0.setMode(H.LINES):O.isLineLoop?V0.setMode(H.LINE_LOOP):V0.setMode(H.LINE_STRIP)}else O.isPoints?V0.setMode(H.POINTS):O.isSprite&&V0.setMode(H.TRIANGLES);if(O.isBatchedMesh)if(ct.get("WEBGL_multi_draw"))V0.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let mt=O._multiDrawStarts,x0=O._multiDrawCounts,it=O._multiDrawCount,Y0=u0?h0.get(u0).bytesPerElement:1,Xt=$.get(B).currentProgram.getUniforms();for(let Ot=0;Ot<it;Ot++)Xt.setValue(H,"_gl_DrawID",Ot),V0.render(mt[Ot]/Y0,x0[Ot])}else if(O.isInstancedMesh)V0.renderInstances(f0,ht,O.count);else if(k.isInstancedBufferGeometry){let mt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,x0=Math.min(k.instanceCount,mt);V0.renderInstances(f0,ht,x0)}else V0.render(f0,ht)};function os(v,L,k,B){F!==null&&v.isNodeMaterial&&F.setObject(B,v),pt===!0&&C0.setState(v,k,!1),v.transparent===!0&&v.side===Ft&&v.forceSinglePass===!1?(v.side=he,v.needsUpdate=!0,_n(v,L,B),v.side=$e,v.needsUpdate=!0,_n(v,L,B),v.side=Ft):_n(v,L,B)}this.compile=function(v,L,k=null){k===null&&(k=v),F!==null&&F.renderStart(v,L,k),E=y0.get(k),E.init(L),M.push(E),k.traverseVisible(function(O){O.isLight&&O.layers.test(L.layers)&&(E.pushLight(O),O.castShadow&&E.pushShadow(O))}),v!==k&&v.traverseVisible(function(O){O.isLight&&O.layers.test(L.layers)&&(E.pushLight(O),O.castShadow&&E.pushShadow(O))}),E.setupLights(),F!==null&&F.updateLights(E.state.lightsArray),bt=this.localClippingEnabled,pt=C0.init(this.clippingPlanes,bt),pt===!0&&C0.setGlobalState(this.clippingPlanes,L),F!==null&&N0.render(E.state.shadowsArray,k,L);let B=new Set;return v.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let q=O.material;if(q)if(Array.isArray(q))for(let Q=0;Q<q.length;Q++){let i0=q[Q];os(i0,k,L,O),B.add(i0)}else os(q,k,L,O),B.add(q)}),E=M.pop(),F!==null&&F.renderEnd(),B},this.compileAsync=function(v,L,k=null){let B=this.compile(v,L,k);return new Promise(O=>{function q(){if(B.forEach(function(Q){let u0=$.get(Q).currentProgram;(u0===void 0||u0.isReady())&&B.delete(Q)}),B.size===0){O(v);return}setTimeout(q,10)}ct.get("KHR_parallel_shader_compile")!==null?q():setTimeout(q,10)})};let Vn=null;function Gn(v){Vn&&Vn(v)}function ye(){Ie.stop()}function Wn(){Ie.start()}let Ie=new f2;Ie.setAnimationLoop(Gn),typeof self<"u"&&Ie.setContext(self),this.setAnimationLoop=function(v){Vn=v,D0.setAnimationLoop(v),v===null?Ie.stop():Ie.start()},D0.addEventListener("sessionstart",ye),D0.addEventListener("sessionend",Wn),this.render=function(v,L){if(L!==void 0&&L.isCamera!==!0){G0("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;F!==null&&F.renderStart(v,L);let k=D0.enabled===!0&&D0.isPresenting===!0,B=T!==null&&(K===null||k)&&T.begin(A,K);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),D0.enabled===!0&&D0.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(D0.cameraAutoUpdate===!0&&D0.updateCamera(L),L=D0.getCamera()),v.isScene===!0&&v.onBeforeRender(A,v,L,K),E=y0.get(v,M.length),E.init(L),E.state.textureUnits=e0.getTextureUnits(),M.push(E),tt.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),Z0.setFromProjectionMatrix(tt,Xe,L.reversedDepth),bt=this.localClippingEnabled,pt=C0.init(this.clippingPlanes,bt),w=_0.get(v,C.length),w.init(),C.push(w),D0.enabled===!0&&D0.isPresenting===!0){let Q=A.xr.getDepthSensingMesh();Q!==null&&bn(Q,L,-1/0,A.sortObjects)}bn(v,L,0,A.sortObjects),w.finish(),F!==null&&F.updateLights(E.state.lightsArray),A.sortObjects===!0&&w.sort(R0,W0),Tt=D0.enabled===!1||D0.isPresenting===!1||D0.hasDepthSensing()===!1,Tt&&X0.addToRenderList(w,v),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),pt===!0&&C0.beginShadows();let O=E.state.shadowsArray;if(N0.render(O,v,L),pt===!0&&C0.endShadows(),(B&&T.hasRenderPass())===!1){let Q=w.opaque,i0=w.transmissive;if(E.setupLights(),L.isArrayCamera){let u0=L.cameras;if(i0.length>0)for(let M0=0,L0=u0.length;M0<L0;M0++){let w0=u0[M0];tn(Q,i0,v,w0)}Tt&&X0.render(v);for(let M0=0,L0=u0.length;M0<L0;M0++){let w0=u0[M0];Le(w,v,w0,w0.viewport)}}else i0.length>0&&tn(Q,i0,v,L),Tt&&X0.render(v),Le(w,v,L)}K!==null&&z===0&&(e0.updateMultisampleRenderTarget(K),e0.updateRenderTargetMipmap(K)),B&&T.end(A),v.isScene===!0&&v.onAfterRender(A,v,L),S0.resetDefaultState(),X=-1,Z=null,M.pop(),M.length>0?(E=M[M.length-1],e0.setTextureUnits(E.state.textureUnits),pt===!0&&C0.setGlobalState(A.clippingPlanes,E.state.camera)):E=null,C.pop(),C.length>0?w=C[C.length-1]:w=null,F!==null&&F.renderEnd()};function bn(v,L,k,B){if(v.visible===!1)return;if(v.layers.test(L.layers)){if(v.isGroup)k=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(L);else if(v.isLightProbeGrid)E.pushLightProbeGrid(v);else if(v.isLight)E.pushLight(v),v.castShadow&&E.pushShadow(v);else if(v.isSprite){if(!v.frustumCulled||v.intersectsFrustum(Z0)){B&&Gt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(tt);let Q=o0.update(v),i0=v.material;i0.visible&&w.push(v,Q,i0,k,Gt.z,null,L)}}else if((v.isMesh||v.isLine||v.isPoints)&&(!v.frustumCulled||v.intersectsFrustum(Z0))){let Q=o0.update(v),i0=v.material;if(B&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),Gt.copy(v.boundingSphere.center)):(Q.boundingSphere===null&&Q.computeBoundingSphere(),Gt.copy(Q.boundingSphere.center)),Gt.applyMatrix4(v.matrixWorld).applyMatrix4(tt)),Array.isArray(i0)){let u0=Q.groups;for(let M0=0,L0=u0.length;M0<L0;M0++){let w0=u0[M0],f0=i0[w0.materialIndex];f0&&f0.visible&&w.push(v,Q,f0,k,Gt.z,w0,L)}}else i0.visible&&w.push(v,Q,i0,k,Gt.z,null,L)}}let q=v.children;for(let Q=0,i0=q.length;Q<i0;Q++)bn(q[Q],L,k,B)}function Le(v,L,k,B){let{opaque:O,transmissive:q,transparent:Q}=v;E.setupLightsView(k),pt===!0&&C0.setGlobalState(A.clippingPlanes,k),B&&x.viewport(J.copy(B)),O.length>0&&De(O,L,k),q.length>0&&De(q,L,k),Q.length>0&&De(Q,L,k),x.buffers.depth.setTest(!0),x.buffers.depth.setMask(!0),x.buffers.color.setMask(!0),x.setPolygonOffset(!1)}function tn(v,L,k,B){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[B.id]===void 0){let f0=ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[B.id]=new Rt(1,1,{generateMipmaps:!0,type:f0?kt:be,minFilter:Ue,samples:Math.max(4,R.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}let q=E.state.transmissionRenderTarget[B.id],Q=B.viewport||J;q.setSize(Q.z*A.transmissionResolutionScale,Q.w*A.transmissionResolutionScale);let i0=A.getRenderTarget(),u0=A.getActiveCubeFace(),M0=A.getActiveMipmapLevel();A.setRenderTarget(q),A.getClearColor(ot),j0=A.getClearAlpha(),j0<1&&A.setClearColor(16777215,.5),A.clear(),Tt&&X0.render(k);let L0=A.toneMapping;A.toneMapping=Re;let w0=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),E.setupLightsView(B),pt===!0&&C0.setGlobalState(A.clippingPlanes,B),De(v,k,B),e0.updateMultisampleRenderTarget(q),e0.updateRenderTargetMipmap(q),ct.has("WEBGL_multisampled_render_to_texture")===!1){let f0=!1;for(let J0=0,ht=L.length;J0<ht;J0++){let H0=L[J0],{object:V0,geometry:mt,material:x0,group:it}=H0;if(x0.side===Ft&&V0.layers.test(B.layers)){let Y0=x0.side;x0.side=he,x0.needsUpdate=!0,rs(V0,k,B,mt,x0,it),x0.side=Y0,x0.needsUpdate=!0,f0=!0}}f0===!0&&(e0.updateMultisampleRenderTarget(q),e0.updateRenderTargetMipmap(q))}A.setRenderTarget(i0,u0,M0),A.setClearColor(ot,j0),w0!==void 0&&(B.viewport=w0),A.toneMapping=L0}function De(v,L,k){let B=L.isScene===!0?L.overrideMaterial:null;for(let O=0,q=v.length;O<q;O++){let Q=v[O],{object:i0,geometry:u0,group:M0}=Q,L0=Q.material;L0.allowOverride===!0&&B!==null&&(L0=B),i0.layers.test(k.layers)&&rs(i0,L,k,u0,L0,M0)}}function rs(v,L,k,B,O,q){F!==null&&O.isNodeMaterial&&F.setObject(v,O),v.onBeforeRender(A,L,k,B,O,q),v.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),O.onBeforeRender(A,L,k,B,v,q),O.transparent===!0&&O.side===Ft&&O.forceSinglePass===!1?(O.side=he,O.needsUpdate=!0,A.renderBufferDirect(k,L,B,O,v,q),O.side=$e,O.needsUpdate=!0,A.renderBufferDirect(k,L,B,O,v,q),O.side=Ft):A.renderBufferDirect(k,L,B,O,v,q),v.onAfterRender(A,L,k,B,O,q)}function _n(v,L,k){L.isScene!==!0&&(L=se);let B=$.get(v),O=E.state.lights,q=E.state.shadowsArray,Q=O.state.version,i0=d0.getParameters(v,O.state,q,L,k,E.state.lightProbeGridArray),u0=d0.getProgramCacheKey(i0),M0=B.programs;B.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?L.environment:null,B.fog=L.fog;let L0=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;B.envMap=a0.get(v.envMap||B.environment,L0),B.envMapRotation=B.environment!==null&&v.envMap===null?L.environmentRotation:v.envMapRotation,M0===void 0&&(v.addEventListener("dispose",Ee),M0=new Map,B.programs=M0);let w0=M0.get(u0);if(w0!==void 0){if(B.currentProgram===w0&&B.lightsStateVersion===Q)return as(v,i0),w0}else i0.uniforms=d0.getUniforms(v),F!==null&&v.isNodeMaterial&&F.build(v,k,i0),v.onBeforeCompile(i0,A),w0=d0.acquireProgram(i0,u0),M0.set(u0,w0),B.uniforms=i0.uniforms;let f0=B.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(f0.clippingPlanes=C0.uniform),as(v,i0),B.needsLights=U0(v),B.lightsStateVersion=Q,B.needsLights&&(f0.ambientLightColor.value=O.state.ambient,f0.lightProbe.value=O.state.probe,f0.sunLights.value=O.state.sun,f0.sunLightShadows.value=O.state.sunShadow,f0.directionalLights.value=O.state.directional,f0.directionalLightShadows.value=O.state.directionalShadow,f0.spotLights.value=O.state.spot,f0.spotLightShadows.value=O.state.spotShadow,f0.rectAreaLights.value=O.state.rectArea,f0.ltc_1.value=O.state.rectAreaLTC1,f0.ltc_2.value=O.state.rectAreaLTC2,f0.pointLights.value=O.state.point,f0.pointLightShadows.value=O.state.pointShadow,f0.hemisphereLights.value=O.state.hemi,f0.sunShadowMatrix.value=O.state.sunShadowMatrix,f0.sunShadowCascade.value=O.state.sunShadowCascade,f0.directionalShadowMatrix.value=O.state.directionalShadowMatrix,f0.spotLightMatrix.value=O.state.spotLightMatrix,f0.spotLightMap.value=O.state.spotLightMap,f0.pointShadowMatrix.value=O.state.pointShadowMatrix),B.lightProbeGrid=E.state.lightProbeGridArray.length>0,B.currentProgram=w0,B.uniformsList=null,w0}function en(v){if(v.uniformsList===null){let L=v.currentProgram.getUniforms();v.uniformsList=ji.seqWithValue(L.seq,v.uniforms)}return v.uniformsList}function as(v,L){let k=$.get(v);k.outputColorSpace=L.outputColorSpace,k.batching=L.batching,k.batchingColor=L.batchingColor,k.instancing=L.instancing,k.instancingColor=L.instancingColor,k.instancingMorph=L.instancingMorph,k.skinning=L.skinning,k.morphTargets=L.morphTargets,k.morphNormals=L.morphNormals,k.morphColors=L.morphColors,k.morphTargetsCount=L.morphTargetsCount,k.numClippingPlanes=L.numClippingPlanes,k.numIntersection=L.numClipIntersection,k.vertexAlphas=L.vertexAlphas,k.vertexTangents=L.vertexTangents,k.toneMapping=L.toneMapping}function Y(v,L){if(v.length===0)return null;if(v.length===1)return v[0].texture!==null?v[0]:null;y.setFromMatrixPosition(L.matrixWorld);for(let k=0,B=v.length;k<B;k++){let O=v[k];if(O.texture!==null&&O.boundingBox.containsPoint(y))return O}return null}function j(v,L,k,B,O){L.isScene!==!0&&(L=se),e0.resetTextureUnits();let q=L.fog,Q=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?L.environment:null,i0=K===null?A.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:nt.workingColorSpace,u0=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,M0=a0.get(B.envMap||Q,u0),L0=B.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,w0=!!k.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),f0=!!k.morphAttributes.position,J0=!!k.morphAttributes.normal,ht=!!k.morphAttributes.color,H0=Re;B.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(H0=A.toneMapping);let V0=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,mt=V0!==void 0?V0.length:0,x0=$.get(B),it=E.state.lights;if(pt===!0&&(bt===!0||v!==Z)){let O0=v===Z&&B.id===X;C0.setState(B,v,O0)}let Y0=!1;B.version===x0.__version?(x0.needsLights&&x0.lightsStateVersion!==it.state.version||x0.outputColorSpace!==i0||O.isBatchedMesh&&x0.batching===!1||!O.isBatchedMesh&&x0.batching===!0||O.isBatchedMesh&&x0.batchingColor===!0&&O._colorsTexture===null||O.isBatchedMesh&&x0.batchingColor===!1&&O._colorsTexture!==null||O.isInstancedMesh&&x0.instancing===!1||!O.isInstancedMesh&&x0.instancing===!0||O.isSkinnedMesh&&x0.skinning===!1||!O.isSkinnedMesh&&x0.skinning===!0||O.isInstancedMesh&&x0.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&x0.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&x0.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&x0.instancingMorph===!1&&O.morphTexture!==null||x0.envMap!==M0||B.fog===!0&&x0.fog!==q||x0.numClippingPlanes!==void 0&&(x0.numClippingPlanes!==C0.numPlanes||x0.numIntersection!==C0.numIntersection)||x0.vertexAlphas!==L0||x0.vertexTangents!==w0||x0.morphTargets!==f0||x0.morphNormals!==J0||x0.morphColors!==ht||x0.toneMapping!==H0||x0.morphTargetsCount!==mt||!!x0.lightProbeGrid!=E.state.lightProbeGridArray.length>0)&&(Y0=!0):(Y0=!0,x0.__version=B.version);let Xt=x0.currentProgram;Y0===!0&&(Xt=_n(B,L,O),F&&B.isNodeMaterial&&F.onUpdateProgram(B,Xt,x0));let Ot=!1,He=!1,cn=!1,vt=Xt.getUniforms(),It=x0.uniforms;if(x.useProgram(Xt.program)&&(Ot=!0,He=!0,cn=!0),B.id!==X&&(X=B.id,He=!0),x0.needsLights){let O0=Y(E.state.lightProbeGridArray,O);x0.lightProbeGrid!==O0&&(x0.lightProbeGrid=O0,He=!0)}if(Ot||Z!==v){x.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),vt.setValue(H,"projectionMatrix",v.projectionMatrix),vt.setValue(H,"viewMatrix",v.matrixWorldInverse);let yt=vt.map.cameraPosition;yt!==void 0&&yt.setValue(H,St.setFromMatrixPosition(v.matrixWorld)),R.logarithmicDepthBuffer&&vt.setValue(H,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&vt.setValue(H,"isOrthographic",v.isOrthographicCamera===!0),Z!==v&&(Z=v,He=!0,cn=!0)}if(x0.needsLights&&(it.state.sunShadowMap.length>0&&vt.setValue(H,"sunShadowMap",it.state.sunShadowMap,e0),it.state.directionalShadowMap.length>0&&vt.setValue(H,"directionalShadowMap",it.state.directionalShadowMap,e0),it.state.spotShadowMap.length>0&&vt.setValue(H,"spotShadowMap",it.state.spotShadowMap,e0),it.state.pointShadowMap.length>0&&vt.setValue(H,"pointShadowMap",it.state.pointShadowMap,e0)),O.isSkinnedMesh){vt.setOptional(H,O,"bindMatrix"),vt.setOptional(H,O,"bindMatrixInverse");let O0=O.skeleton;O0&&(O0.boneTexture===null&&O0.computeBoneTexture(),vt.setValue(H,"boneTexture",O0.boneTexture,e0))}O.isBatchedMesh&&(vt.setOptional(H,O,"batchingTexture"),vt.setValue(H,"batchingTexture",O._matricesTexture,e0),vt.setOptional(H,O,"batchingIdTexture"),vt.setValue(H,"batchingIdTexture",O._indirectTexture,e0),vt.setOptional(H,O,"batchingColorTexture"),O._colorsTexture!==null&&vt.setValue(H,"batchingColorTexture",O._colorsTexture,e0));let F0=k.morphAttributes;if((F0.position!==void 0||F0.normal!==void 0||F0.color!==void 0)&&U.update(O,k,Xt),(He||x0.receiveShadow!==O.receiveShadow)&&(x0.receiveShadow=O.receiveShadow,vt.setValue(H,"receiveShadow",O.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&L.environment!==null&&(It.envMapIntensity.value=L.environmentIntensity),It.dfgLUT!==void 0&&(It.dfgLUT.value=Y4()),He){if(vt.setValue(H,"toneMappingExposure",A.toneMappingExposure),x0.needsLights&&g0(It,cn),q&&B.fog===!0&&P0.refreshFogUniforms(It,q),P0.refreshMaterialUniforms(It,B,r0,t0,E.state.transmissionRenderTarget[v.id]),x0.needsLights&&x0.lightProbeGrid){let O0=x0.lightProbeGrid;It.probesSH.value=O0.texture,It.probesMin.value.copy(O0.boundingBox.min),It.probesMax.value.copy(O0.boundingBox.max),It.probesResolution.value.copy(O0.resolution)}ji.upload(H,en(x0),It,e0)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(ji.upload(H,en(x0),It,e0),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&vt.setValue(H,"center",O.center),vt.setValue(H,"modelViewMatrix",O.modelViewMatrix),vt.setValue(H,"normalMatrix",O.normalMatrix),vt.setValue(H,"modelMatrix",O.matrixWorld),B.uniformsGroups!==void 0){let O0=B.uniformsGroups;for(let yt=0,At=O0.length;yt<At;yt++){let Lt=O0[yt];l0.update(Lt,Xt),l0.bind(Lt,Xt)}}return Xt}function g0(v,L){v.ambientLightColor.needsUpdate=L,v.lightProbe.needsUpdate=L,v.sunLights.needsUpdate=L,v.sunLightShadows.needsUpdate=L,v.directionalLights.needsUpdate=L,v.directionalLightShadows.needsUpdate=L,v.pointLights.needsUpdate=L,v.pointLightShadows.needsUpdate=L,v.spotLights.needsUpdate=L,v.spotLightShadows.needsUpdate=L,v.rectAreaLights.needsUpdate=L,v.hemisphereLights.needsUpdate=L}function U0(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(v,L,k){let B=$.get(v);B.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),$.get(v.texture).__webglTexture=L,$.get(v.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:k,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,L){let k=$.get(v);k.__webglFramebuffer=L,k.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(v,L=0,k=0){K=v,W=L,z=k;let B=null,O=!1,q=!1;if(v){let i0=$.get(v);if(i0.__useDefaultFramebuffer!==void 0){x.bindFramebuffer(H.FRAMEBUFFER,i0.__webglFramebuffer),J.copy(v.viewport),m0.copy(v.scissor),A0=v.scissorTest,x.viewport(J),x.scissor(m0),x.setScissorTest(A0),X=-1;return}else if(i0.__webglFramebuffer===void 0)e0.setupRenderTarget(v);else if(i0.__hasExternalTextures)e0.rebindTextures(v,$.get(v.texture).__webglTexture,$.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let L0=v.depthTexture;if(i0.__boundDepthTexture!==L0){if(L0!==null&&$.has(L0)&&(v.width!==L0.image.width||v.height!==L0.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");e0.setupDepthRenderbuffer(v)}}let u0=v.texture;(u0.isData3DTexture||u0.isDataArrayTexture||u0.isCompressedArrayTexture)&&(q=!0);let M0=$.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(M0[L])?B=M0[L][k]:B=M0[L],O=!0):v.samples>0&&e0.useMultisampledRTT(v)===!1?B=$.get(v).__webglMultisampledFramebuffer:Array.isArray(M0)?B=M0[k]:B=M0,J.copy(v.viewport),m0.copy(v.scissor),A0=v.scissorTest}else J.copy(b0).multiplyScalar(r0).floor(),m0.copy($0).multiplyScalar(r0).floor(),A0=Vt;if(k!==0&&(B=D),x.bindFramebuffer(H.FRAMEBUFFER,B)&&x.drawBuffers(v,B),x.viewport(J),x.scissor(m0),x.setScissorTest(A0),O){let i0=$.get(v.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+L,i0.__webglTexture,k)}else if(q){let i0=L;for(let u0=0;u0<v.textures.length;u0++){let M0=$.get(v.textures[u0]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+u0,M0.__webglTexture,k,i0)}}else if(v!==null&&k!==0){let i0=$.get(v.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,i0.__webglTexture,k)}X=-1};function B0(v){let L=$.get(v);return(L.__readFormat!==v.format||L.__readType!==v.type)&&(L.__readFormat=v.format,L.__readType=v.type,L.__formatReadable=R.textureFormatReadable(v.format),L.__typeReadable=R.textureTypeReadable(v.type)),L}this.readRenderTargetPixels=function(v,L,k,B,O,q,Q,i0=0){if(!(v&&v.isWebGLRenderTarget)){G0("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let u0=$.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Q!==void 0&&(u0=u0[Q]),u0){x.bindFramebuffer(H.FRAMEBUFFER,u0);try{let M0=v.textures[i0],L0=M0.format,w0=M0.type;v.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+i0);let f0=B0(M0);if(f0.__formatReadable===!1){G0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(f0.__typeReadable===!1){G0("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=v.width-B&&k>=0&&k<=v.height-O&&H.readPixels(L,k,B,O,p0.convert(L0),p0.convert(w0),q)}finally{let M0=K!==null?$.get(K).__webglFramebuffer:null;x.bindFramebuffer(H.FRAMEBUFFER,M0)}}},this.readRenderTargetPixelsAsync=async function(v,L,k,B,O,q,Q,i0=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let u0=$.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&Q!==void 0&&(u0=u0[Q]),u0)if(L>=0&&L<=v.width-B&&k>=0&&k<=v.height-O){x.bindFramebuffer(H.FRAMEBUFFER,u0);let M0=v.textures[i0],L0=M0.format,w0=M0.type;v.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+i0);let f0=B0(M0);if(f0.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(f0.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let J0=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,J0),H.bufferData(H.PIXEL_PACK_BUFFER,q.byteLength,H.STREAM_READ),H.readPixels(L,k,B,O,p0.convert(L0),p0.convert(w0),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let ht=K!==null?$.get(K).__webglFramebuffer:null;x.bindFramebuffer(H.FRAMEBUFFER,ht);let H0=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Fc(H,H0,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,J0),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,q),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(J0),H.deleteSync(H0),q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,L=null,k=0){let B=Math.pow(2,-k),O=Math.floor(v.image.width*B),q=Math.floor(v.image.height*B),Q=L!==null?L.x:0,i0=L!==null?L.y:0;e0.setTexture2D(v,0),H.copyTexSubImage2D(H.TEXTURE_2D,k,0,0,Q,i0,O,q),x.unbindTexture()},this.copyTextureToTexture=function(v,L,k=null,B=null,O=0,q=0){let Q,i0,u0,M0,L0,w0,f0,J0,ht,H0=v.isCompressedTexture?v.mipmaps[q]:v.image;if(k!==null)Q=k.max.x-k.min.x,i0=k.max.y-k.min.y,u0=k.isBox3?k.max.z-k.min.z:1,M0=k.min.x,L0=k.min.y,w0=k.isBox3?k.min.z:0;else{let It=Math.pow(2,-O);Q=Math.floor(H0.width*It),i0=Math.floor(H0.height*It),v.isDataArrayTexture?u0=H0.depth:v.isData3DTexture?u0=Math.floor(H0.depth*It):u0=1,M0=0,L0=0,w0=0}B!==null?(f0=B.x,J0=B.y,ht=B.z):(f0=0,J0=0,ht=0);let V0=p0.convert(L.format),mt=p0.convert(L.type),x0;L.isData3DTexture?(e0.setTexture3D(L,0),x0=H.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(e0.setTexture2DArray(L,0),x0=H.TEXTURE_2D_ARRAY):(e0.setTexture2D(L,0),x0=H.TEXTURE_2D),x.activeTexture(H.TEXTURE0),x.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,L.flipY),x.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),x.pixelStorei(H.UNPACK_ALIGNMENT,L.unpackAlignment);let it=x.getParameter(H.UNPACK_ROW_LENGTH),Y0=x.getParameter(H.UNPACK_IMAGE_HEIGHT),Xt=x.getParameter(H.UNPACK_SKIP_PIXELS),Ot=x.getParameter(H.UNPACK_SKIP_ROWS),He=x.getParameter(H.UNPACK_SKIP_IMAGES);x.pixelStorei(H.UNPACK_ROW_LENGTH,H0.width),x.pixelStorei(H.UNPACK_IMAGE_HEIGHT,H0.height),x.pixelStorei(H.UNPACK_SKIP_PIXELS,M0),x.pixelStorei(H.UNPACK_SKIP_ROWS,L0),x.pixelStorei(H.UNPACK_SKIP_IMAGES,w0);let cn=v.isDataArrayTexture||v.isData3DTexture,vt=L.isDataArrayTexture||L.isData3DTexture;if(v.isDepthTexture){let It=$.get(v),F0=$.get(L),O0=$.get(It.__renderTarget),yt=$.get(F0.__renderTarget);x.bindFramebuffer(H.READ_FRAMEBUFFER,O0.__webglFramebuffer),x.bindFramebuffer(H.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let At=0;At<u0;At++)cn&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,$.get(v).__webglTexture,O,w0+At),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,$.get(L).__webglTexture,q,ht+At)),H.blitFramebuffer(M0,L0,Q,i0,f0,J0,Q,i0,H.DEPTH_BUFFER_BIT,H.NEAREST);x.bindFramebuffer(H.READ_FRAMEBUFFER,null),x.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(O!==0||v.isRenderTargetTexture||$.has(v)){let It=$.get(v),F0=$.get(L);x.bindFramebuffer(H.READ_FRAMEBUFFER,I),x.bindFramebuffer(H.DRAW_FRAMEBUFFER,V);for(let O0=0;O0<u0;O0++)cn?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,It.__webglTexture,O,w0+O0):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,It.__webglTexture,O),vt?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,F0.__webglTexture,q,ht+O0):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,F0.__webglTexture,q),O!==0?H.blitFramebuffer(M0,L0,Q,i0,f0,J0,Q,i0,H.COLOR_BUFFER_BIT,H.NEAREST):vt?H.copyTexSubImage3D(x0,q,f0,J0,ht+O0,M0,L0,Q,i0):H.copyTexSubImage2D(x0,q,f0,J0,M0,L0,Q,i0);x.bindFramebuffer(H.READ_FRAMEBUFFER,null),x.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else vt?v.isDataTexture||v.isData3DTexture?H.texSubImage3D(x0,q,f0,J0,ht,Q,i0,u0,V0,mt,H0.data):L.isCompressedArrayTexture?H.compressedTexSubImage3D(x0,q,f0,J0,ht,Q,i0,u0,V0,H0.data):H.texSubImage3D(x0,q,f0,J0,ht,Q,i0,u0,V0,mt,H0):v.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,q,f0,J0,Q,i0,V0,mt,H0.data):v.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,q,f0,J0,H0.width,H0.height,V0,H0.data):H.texSubImage2D(H.TEXTURE_2D,q,f0,J0,Q,i0,V0,mt,H0);x.pixelStorei(H.UNPACK_ROW_LENGTH,it),x.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Y0),x.pixelStorei(H.UNPACK_SKIP_PIXELS,Xt),x.pixelStorei(H.UNPACK_SKIP_ROWS,Ot),x.pixelStorei(H.UNPACK_SKIP_IMAGES,He),q===0&&L.generateMipmaps&&H.generateMipmap(x0),x.unbindTexture()},this.initRenderTarget=function(v){$.get(v).__webglFramebuffer===void 0&&e0.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?e0.setTextureCube(v,0):v.isData3DTexture?e0.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?e0.setTexture2DArray(v,0):e0.setTexture2D(v,0),x.unbindTexture()},this.resetState=function(){W=0,z=0,K=null,x.reset(),S0.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xe}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(t),e.unpackColorSpace=nt._getUnpackColorSpace()}}});function y2({walls:i,wet:t,clip:e=null}){let n=[],s=[],o=[],r=[];for(let b of lo.layers)for(let{a:S,b:y,n:w}of i){let E=y[0]-S[0],C=y[1]-S[1],M=Math.hypot(E,C),T=E/M,A=C/M,P=S[0]-T*b.off+w[0]*b.off,F=S[1]-A*b.off+w[1]*b.off,D=y[0]+T*b.off+w[0]*b.off,I=y[1]+A*b.off+w[1]*b.off,V=n.length/3,W=M+2*b.off;for(let[z,K,X]of[[P,F,0],[D,I,W]])n.push(z,t-lo.under,K,z,t,K,z,t+b.h,K),s.push(-1,0,1),o.push(X,W,X,W,X,W);for(let z=0;z<2;z++)r.push(V+z,V+3+z,V+z+1,V+z+1,V+3+z,V+4+z)}let a=new Ct;a.setAttribute("position",new Q0(n,3)),a.setAttribute("up",new Q0(s,1)),a.setAttribute("along",new Q0(o,2)),a.setIndex(r);let l=i.length*12,c={value:new c0(1,1,1)},u={value:0},f=lo.layers.map((b,S)=>(a.addGroup(S*l,l,S),new lt({vertexShader:K4,fragmentShader:Z4,transparent:!0,depthWrite:!1,side:Ft,clipping:!!e,clippingPlanes:e,uniforms:{uCol:c,uTime:u,uLit:{value:b.a}}}))),h=new ft(a,f);h.renderOrder=2,h.frustumCulled=!1;let d=new $t;d.add(h);let g=new c0(1712176),_=new c0(16756874),m=new c0(15922682);return{group:d,tick:(b,S)=>{let y=b.y,w=Ht.smoothstep(y,-.15,.05),E=1-Ht.smoothstep(y,.02,.35);c.value.copy(m).lerp(_,E*.5).lerp(g,1-w),u.value=S}}}var lo,K4,Z4,M2=et(()=>{Kt();lo={layers:[{off:.05,h:2.4,a:.5},{off:.9,h:1.7,a:.35},{off:2,h:1,a:.25}],under:.4,drift:.12,ends:1.5},K4=`
#include <clipping_planes_pars_vertex>
varying vec3 vP; varying float vUp; varying vec2 vS;
attribute float up; attribute vec2 along;
void main() {
  vP = position; vUp = up; vS = along;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  #include <clipping_planes_vertex>
  gl_Position = projectionMatrix * mvPosition;
}`,Z4=`
#include <clipping_planes_pars_fragment>
uniform vec3 uCol; uniform float uTime, uLit;
varying vec3 vP; varying float vUp; varying vec2 vS;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  #include <clipping_planes_fragment>
  float t = uTime * ${lo.drift.toFixed(3)};
  vec3 q = vec3(vP.x * 0.35 + t, vP.y * 0.7 - t * 0.6, vP.z * 0.35 - t * 0.4);
  float n = 0.55 * noise(q) + 0.3 * noise(q * 2.1 + 7.0) + 0.15 * noise(q * 4.3 + 13.0);
  float a = vUp < 0.0 ? 1.0 : pow(clamp(1.0 - vUp, 0.0, 1.0), 1.6);   // (full at the water and under it, nothing at its top)
  float ends = smoothstep(0.0, ${lo.ends.toFixed(2)}, min(vS.x, vS.y - vS.x));   // (thinning out at its ends: no edge)
  gl_FragColor = vec4(uCol, a * ends * smoothstep(0.2, 0.75, n) * uLit);
  #include <colorspace_fragment>
}`});var Sa,Ta,A8,R8,C8,b2=et(()=>{Sa=39,Ta=12,A8={x:Sa+1,y:Ta-1,d:0},R8={[`97/${Sa+1}/${Ta+1}`]:[{gangd:3,label:"Instandsetzung",label_source:"blender/corridor.py"}]},C8={[`${Sa}/${Ta+1}/2`]:{set:"gmod01",name:"_OSKAR"},[`${Sa+2}/${Ta}/0`]:{set:"gmod02",name:"_AMPH1"}}});var _2=et(()=>{b2()});var w2=et(()=>{});var H8,J4,z8,V8,G8,W8,X8,Q4,tp,q8,j8,$8,Y8,E2=et(()=>{w2();H8=7.95/Math.round(7.95/(8/250)),J4=.03,z8=J4+.1,V8=1.13+.051,G8=[97/128,94/128],W8=58.5/112,X8=2.88/80,Q4=1.6,tp=10,q8=2*Q4/(2*tp+1),j8=[[.5,103],[.5,106],[8,108],[.5,[107,108],2],[.5,107],[1,14,1],[5,106],[.5,[104,106],2],[.5,104],[1,103],[2,[102,103],2],[2,102],[1/3,101],[2/3,[99,101],2],[1,99],[1,98],[1/3,101],[1/3,103],[1/3,108]],$8=[[1/3,98],[1/3,96],[1/3,97],[2/3,98],[1/3,99],[9,[99,101]],[.5,99],[.5,98],[1,96],[1,98],[.25,101],[.25,102],[.25,103],[.25,106]],Y8=[98,38,[38,96],[38,96],96,98].map(i=>[1,i])});var hl=et(()=>{});function ep(i){return i<11||i>70?[226,52,52]:i<=30?[52,200,60]:i<=50?[126,52,196]:[214,200,44]}var J8,S2=et(()=>{J8=[80,20,40,60].map(i=>ep(i))});function Ze(i,{srgb:t=!0,mag:e=null,min:n=null,mips:s=!0,anisotropy:o=null}={}){let r=new Ns(i);return t&&(r.colorSpace=jt),e&&(r.magFilter=T2[e]),n&&(r.minFilter=T2[n]),s||(r.generateMipmaps=!1),o&&(r.anisotropy=o),r}var T2,On=et(()=>{Kt();T2={nearest:Et,linear:Ut,mipmap:Ue}});var ip,Pe,dt,x9,sp,Aa,op,rp,v9,y9,M9,b9,_9,w9,ap,E9,lp,S9,co,dl,cp,Ki,de,A2,Zi,hp,Je,T9,A9,R2,R9,C9,Ia,up,P9,Pa,I9,L9,fp,C2,P2,ho,pl,dp,pp,Yi,mp,D9,F9,B2,I2,La,N9,B9,gp,k2,ml,O2,uo,ul,xp,vp,yp,k9,O9,U9,U2,fo,po,mo,H9,H2,z9,V9,fl,L2,Mp,G9,bp,_p,wp,Ep,Sp,W9,X9,q9,Tp,Ap,Rp,j9,D2,F2,zt,N2,si,$9,Y9,Ra,oi,K9,Z9,J9,Q9,tg,eg,ng,ig,Cp,sg,og,Ca,rg,ag,lg,cg,gl=et(()=>{Kt();_2();E2();hl();S2();On();ip="../assets/kit/",Pe={table:!/[?&]notable\b/.test(globalThis.location?.search??""),exposure:1,bloomRadius:.5,threshold:1.8,halo:0,nicheDebug:0,grain:0,doorBlend:.02,doorStep:.2,panels:0,sectors:1,floorRough:.5,aGap:.15,tone:0};for(let i of(new URLSearchParams(location.search).get("baked")||"").split(",").filter(Boolean)){let[t,e]=i.split(":");t in Pe&&(Pe[t]=Number(e))}dt=(()=>{let e=[15,26,17],n=.35,s=.85,o=e.map(l=>(3-2*.05)*l/e.reduce((c,u)=>c+u)),r=[0,o[0],o[0]+.05,o[0]+.05+o[1],o[0]+2*.05+o[1],3],a=r[4]+.7*(r[5]-r[4])-.05/2;return{wall:3,gap:.05,cuts:r,stripBottom:a,floor:-.05-n,doorBase:-.05-n-.05,base:[-.05-n,-.05],top:[3+.05,3+.05+s],gaps:[[-.05,0],[r[1],r[2]],[r[3],r[4]],[3,3+.05]],niche:[2.655-(.05-.02),3.445+(.05-.02),((8-.05-2*.2-2*.4)/3-2*(.015+3*.008)+2*.005)/2]}})(),x9={kitLight:{value:new c0},kitStripe:{value:new c0},kitYellow:{value:new c0}},sp=[[1,0,0],[0,1,0],null,[1,1,0]],Aa=[.8,.8,.8,.8],op=sp.map(()=>({value:new c0})),rp=[[79,74],[47,44],[52,55],[94,88]],v9={value:rp.map(()=>new c0)},y9={value:[68,67].map(()=>new c0)},M9={value:op.map(i=>i.value)},b9=`
  uniform vec3 kitSectorCols[4]; uniform vec4 kitSides;   // (the sides N -z, E +x, S +z, W -x: their sectors; an open one 4 + the cell's own; a wall a border runs through the middle of 8 + 4 its -along half's + its +along half's)
  float kitSideSec(float s, float along) { if (s < 7.5) return mod(s, 4.0); float c = s - 8.0; float lo = floor(c / 4.0); return along < 0.0 ? lo : c - 4.0 * lo; }
  vec4 kitSideSecs() { return vec4(kitSideSec(kitSides.x, vKitObj.x), kitSideSec(kitSides.y, vKitObj.z), kitSideSec(kitSides.z, vKitObj.x), kitSideSec(kitSides.w, vKitObj.z)); }
  vec4 kitSideClosed() { return step(kitSides, vec4(3.5)) + step(vec4(7.5), kitSides); }
  vec3 kitSectorCol(float k) { return k < 0.5 ? kitSectorCols[0] : k < 1.5 ? kitSectorCols[1] : k < 2.5 ? kitSectorCols[2] : kitSectorCols[3]; }
  uniform vec3 kitSectorLights[4]; uniform vec3 kitStripEdge[2];
  float kitSideK() {                               // (the sector of the nearest wall -- across the corridor, not along it)
    vec4 d = vec4(4.0 + vKitObj.z, 4.0 - vKitObj.x, 4.0 - vKitObj.z, 4.0 + vKitObj.x);
    vec4 closed = kitSideClosed();
    vec4 dd = mix(vec4(99.0), d, closed);
    vec4 k = kitSideSecs();
    if (min(min(dd.x, dd.y), min(dd.z, dd.w)) > 98.0) return k.x;   // (no wall: every side open, the cell's own)
    float m = min(min(dd.x, dd.y), min(dd.z, dd.w));
    return dd.x == m ? k.x : dd.y == m ? k.y : dd.z == m ? k.z : k.w;
  }
  vec3 kitYellowAt() {                             // (the stripe's colour at this height: dark red 1 cm, main 3, light 1)
    float k = kitSideK();
    float t = clamp((${(dt.stripBottom+.05).toFixed(4)} - vKitObj.y) / 0.05, 0.0, 0.9999);   // (0 its top, 1 its foot)
    int r = int(floor(t * 5.0));                   // (1 cm rows: red 1, main 3, light 1)
    vec3 main = kitSectorCol(k);
    vec3 light = k < 0.5 ? kitSectorLights[0] : k < 1.5 ? kitSectorLights[1] : k < 2.5 ? kitSectorLights[2] : kitSectorLights[3];
    return r == 0 ? kitStripEdge[0] : r == 4 ? light : main;
  }
  // (the strip's glow: its colour times the material's glow, but where a sector's peak is set, to that)
  vec3 kitGlowCol(float k, float glow) {
    vec3 c = kitSectorCol(k); float p = k < 0.5 ? ${(Aa[0]??0).toFixed(3)} : k < 1.5 ? ${(Aa[1]??0).toFixed(3)} : k < 2.5 ? ${(Aa[2]??0).toFixed(3)} : ${(Aa[3]??0).toFixed(3)};
    return p > 0.0 ? c * (p / max(max(c.r, c.g), max(c.b, 1e-3))) : c * glow;
  }
  vec3 kitGlowAt(float glow) {
    vec4 d = vec4(4.0 + vKitObj.z, 4.0 - vKitObj.x, 4.0 - vKitObj.z, 4.0 + vKitObj.x);
    vec4 closed = kitSideClosed();
    vec4 w = closed * exp(-max(d, 0.0) / 1.2);
    float sum = dot(w, vec4(1.0));
    vec4 k = kitSideSecs();
    if (sum < 1e-4) return kitGlowCol(k.x, glow);
    return (w.x * kitGlowCol(k.x, glow) + w.y * kitGlowCol(k.y, glow) + w.z * kitGlowCol(k.z, glow) + w.w * kitGlowCol(k.w, glow)) / sum;
  }`,_9=`
  float kitGrainHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float kitGrainNoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(kitGrainHash(i), kitGrainHash(i + vec3(1, 0, 0)), f.x), mix(kitGrainHash(i + vec3(0, 1, 0)), kitGrainHash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(kitGrainHash(i + vec3(0, 0, 1)), kitGrainHash(i + vec3(1, 0, 1)), f.x), mix(kitGrainHash(i + vec3(0, 1, 1)), kitGrainHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  vec3 kitGrain(vec3 n) {
    vec3 p = vKitWorld * 160.0;                    // (about 6 mm)
    float fade = 1.0 - smoothstep(0.4, 1.0, length(fwidth(p)));
    float h = (kitGrainNoise(p) + 0.5 * kitGrainNoise(p * 2.1)) * ${(6e-4*Pe.grain).toFixed(5)} * fade;
    vec3 pos = -vViewPosition;
    vec3 sx = dFdx(pos); vec3 sy = dFdy(pos);
    vec2 dh = vec2(dFdx(h), dFdy(h));
    vec3 r1 = cross(sy, n); vec3 r2 = cross(n, sx);
    float det = dot(sx, r1);
    vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
    return normalize(abs(det) * n - grad);
  }`,w9=`
  // Inside a lamp's frame on the top block (corridor.py's lamps: the frame
  // 20 cm either side of the face's middle up it, 1.2 m either side of each
  // lamp along the cell), 2 mm to 20 cm behind the face, in the cell's own
  // frame -- whichever lights are in the pool: the tubes, niches, separator.
  // (the variant's walls, N S along x and E W along z -- its key, BakedKit
  // adopt: N is Blender's +y, the export's -z): a lamp niche is looked for in
  // each wall there is, along it, its lamps at the middle and 2.67 m either
  // way -- but for one at an end that is walled (a corner's: dropped)
  uniform vec4 kitWalls;                           // (N, E, S, W)
  bool kitNicheIn(float across, float up, float along, float lo, float hi) {
    vec2 d = vec2(across - ${dt.niche[0].toFixed(4)}, up - ${dt.niche[1].toFixed(4)});   // (the top block 10 cm back: corridor.py FACE_BACK)
    float u = dot(d, vec2(-0.70711, 0.70711));
    float depth = dot(d, vec2(0.70711, 0.70711));
    float a = min(abs(along), min(hi > 0.5 ? 9.0 : abs(along - 2.6667), lo > 0.5 ? 9.0 : abs(along + 2.6667)));
    return abs(u) < 0.2 && depth > 0.002 && depth < 0.2 && a < ${(dt.niche[2]+.02).toFixed(3)};   // (behind the face only: where a lamp is
    //  left out, at a corner, the face runs on -- dark patches there otherwise)
  }
  bool kitNicheAt() {
    vec3 p = vKitObj;
    // (E +x, W -x: along z, from N at -z to S at +z; N -z, S +z: along x, from W to E)
    if (p.x > 0.0 && kitWalls.y > 0.5 && kitNicheIn(p.x, p.y, p.z, kitWalls.x, kitWalls.z)) return true;
    if (p.x < 0.0 && kitWalls.w > 0.5 && kitNicheIn(-p.x, p.y, p.z, kitWalls.x, kitWalls.z)) return true;
    if (p.z < 0.0 && kitWalls.x > 0.5 && kitNicheIn(-p.z, p.y, p.x, kitWalls.w, kitWalls.y)) return true;
    if (p.z > 0.0 && kitWalls.z > 0.5 && kitNicheIn(p.z, p.y, p.x, kitWalls.w, kitWalls.y)) return true;
    return false;
  }
`,ap=dt.gaps,E9=`
  // (the wall blocks' horizontal gaps dark, as the bake had them: the light
  // there aGap of it -- corridor.py's z, the 2 cm gaps between the blocks)
  float kitGapShade(float z) {
    float inGap = 0.0;
    ${ap.map(([i,t])=>`inGap = max(inGap, step(${(i-.001).toFixed(3)}, z) * step(z, ${(t+.001).toFixed(3)}));`).join(`
    `)}
    return mix(1.0, ${Pe.aGap.toFixed(3)}, inGap);
  }`,lp=[1,.95,0],S9={Corridor_base:{slot:96,rough:.8,grain:1,kind:"bands",bands:"base"},Corridor_lower:{slot:98,rough:.8,grain:1,kind:"bands",bands:"lower"},Corridor_middle:{slot:108,rough:.8,grain:1,kind:"bands",bands:"middle"},Corridor_band:{slot:104,rough:.8,grain:1,kind:"bands",bands:"band"},Corridor_upper:{slot:108,rough:.35,coat:.12,coatWeight:.3,kind:"bands",bands:"upper"},Corridor_cut_side:{slot:106,rough:.45},Corridor_upper_plain:{slot:108,rough:.35,coat:.12,coatWeight:.3,kind:"bands",bands:"upperPlain"},Corridor_ceiling:{slot:108,rough:.45,kind:"ceiling",dist:"ceiling"},Corridor_floor:{slot:103,rough:.3,floor:1,kind:"dist",dist:"floor"},Corridor_trim:{slot:5,shade:Pe.aGap,rough:.45,both:1},Corridor_frame_line:{slot:106,rough:.45},Corridor_corner_side:{slot:5,rough:.45},Corridor_glow:{rgb:lp,rough:.35,coat:.03,glow:1.5},Corridor_stripe:{slot:109,rough:.35,coat:.03,glow:1.5,kind:"bands",bands:"stripe"},Corridor_line_light:{slot:38,rough:.45,glow:1,kind:"linelight"},Corridor_ceiling_light:{slot:38,rough:.45,glow:.5},Corridor_line_floor:{slot:101,rough:.3,glow:.1,floor:1,kind:"dist",dist:"strip"},Corridor_line_floor_edge:{slot:99,rough:.3,floor:1},Corridor_floor_foot_108:{slot:108,rough:.3,floor:1},Corridor_floor_foot_99:{slot:99,rough:.3,floor:1},Corridor_floor_foot_98:{slot:98,rough:.3,floor:1},Corridor_floor_foot_97:{slot:97,rough:.3,floor:1},Corridor_floor_foot_96:{slot:96,rough:.3,floor:1},Corridor_floor_foot_103:{slot:103,rough:.3,floor:1},Corridor_floor_foot_101:{slot:101,rough:.3,floor:1},Corridor_floor_foot_102:{slot:102,rough:.3,floor:1},Corridor_door_floor:{slot:110,rough:.3,floor:1},Corridor_plant_frame:{slot:16,rough:.45,kind:"plantframe",both:1},Corridor_bed_front:{slot:23,rough:.45,kind:"bedfront"},Corridor_plant_back:{slot:15,rough:.45,kind:"plantback"},Corridor_bed_side:{slot:21,rough:.45,kind:"bedfront",flat:1},Corridor_plant_chamfer:{slot:11,rough:.45,both:1},Corridor_stair_tread:{slot:101,rough:.5},Corridor_stair_riser:{slot:97,rough:.5},Corridor_stair_soffit:{slot:99,rough:.5},Corridor_stair_wall:{slot:98,rough:.5},Corridor_terminal:{slot:107,rough:.5},Corridor_terminal_107:{slot:107,rough:.5},Corridor_terminal_103:{slot:103,rough:.5},Corridor_terminal_7:{slot:7,rough:.5},Corridor_terminal_4:{slot:4,rough:.5},Corridor_terminal_100:{slot:100,rough:.5},Corridor_stair_side:{slot:98,rough:.5},Corridor_stair_ceiling:{slot:96,rough:.5,kind:"ceiltilt"},Corridor_stair_rightwall:{slot:98,rough:.5,kind:"tilt"},Corridor_stair_backwall:{slot:98,rough:.5,kind:"tilt",back:!0},Corridor_stair_leftwall:{slot:98,rough:.5,kind:"tilt",left:!0},Corridor_door_line_79:{slot:79,rough:.3,floor:1},Corridor_door_line_81:{slot:81,rough:.3,floor:1},Corridor_door_line_82:{slot:82,rough:.3,floor:1},Corridor_door_line_85:{slot:85,rough:.3,floor:1},Corridor_line_orange:{slot:78,rough:.3,floor:1,kind:"dist",dist:"orange"},Corridor_door:{slot:52,rough:.45,kind:"door"},Corridor_alcove_wall:{slot:52,rough:.45,kind:"doorbands"},Corridor_door_frame:{slot:61,rough:.45,kind:"frame"},Corridor_door_rim:{slot:63,rough:.45,kind:"rim"},Corridor_door_groove:{slot:63,rough:.45,kind:"groove"},Corridor_door_plate:{rgb:[1,1,1],rough:.5,kind:"bell"},Corridor_lift_steel:{slot:23,rough:.65},Corridor_lift_frame:{slot:32,rough:.35},Corridor_lift_dark:{slot:6,rough:.45},Corridor_lift_cabin:{slot:8,rough:.5},Corridor_lift_rib:{slot:14,rough:.5}},co=.025,dl=.27,cp=.945,Ki=[[0,63],[1.0434,[62,63]],[1.0666,62],[1.2059,[61,62]],[1.2291,61],[1.2755,60],[1.3916,[59,60]],[1.438,59],[1.5077,110],[1.6934,57],[1.7863,56],[1.8095,109],[1.972,53],[2.3898,52],[2.5988,[102,52]],[2.6684,102],[2.7613,101],[2.8077,99],[2.8309,98]].map(([i,t])=>[i?i*(co/(1.3/56))-dl:0,t]),de=(()=>{let i=dt.doorBase,t=dt.stripBottom,e=(i+t)/2+.2675,n=1.25,s=.01,o=(n-.002)/2,r=1,a=e-r-.1,l=[a,(a+e-o/2)/2,e,e+r+.3-.1-.25],c=Pe.doorBlend,u=Pe.doorStep,f=[61,58,55,52,98],h=[];f.forEach((g,_)=>{h.push([_?l[_-1]+u/2+c/2:i,_<l.length?l[_]-u/2-c/2:t,g,g]),_<l.length&&h.push([l[_]-u/2+c/2,l[_]+u/2-c/2,g,f[_+1]])});let d=n-.002;return{segs:h,mid:e,size:o,edge:d,squares:[[-(d+.4*o+d-o)/2,1.4*o],[0,1.4*o],[(d+.4*o+d-o)/2,1.4*o]],sqStops:[[0,72],[10/28,75],[12/28,76],[13/28,78],[14/28,79],[17/28,81]],sqSide:72,frame:[63,62,61,60,59,57]}})(),A2=dt.cuts,Zi=(A2[3]-A2[2])/56,hp=[18,17,16,15,13,11,8,5],Je={lo:dt.floor,top:dt.stripBottom+.3,light:21,dark:8,hw:3.35};Je.rows=Math.round((Je.top-Je.lo)/(8/250));Je.py=(Je.top-Je.lo)/Je.rows;Je.px=2*Je.hw/Math.round(2*Je.hw/Je.py);T9={value:Array.from({length:34},()=>new c0)},A9={value:hp.map(()=>new c0)},R2=8-.05,R9=R2/Math.round(R2/(8/250)),C9=2*1.6/21,Ia={upper:{z:dt.top,bands:[[.8,108],[.2,5]]},stripe:{z:[dt.top[1],dt.top[1]+.05],bands:[[.5,109],[.5,13]]}};for(let i of Object.values(Ia))if(i.above!==void 0){let[t,e]=i.z,n=(e-t)/(dt.wall-t);i.bands=[[1-n,i.above],...i.bands.map(([s,o])=>[s*n,o])],i.z=[t,dt.wall]}for(let i of Object.values(Ia))i.cols={value:i.bands.map(()=>new c0)},i.cols2={value:i.bands.map(()=>new c0)};up=1.75,P9=14*(up/47)-3*((dt.cuts[3]-dt.cuts[2])/56),Pa=[38,96,98,101,103],I9={value:Pa.map(()=>new c0)},L9=`
  uniform vec3 tubeCols[${Pa.length}];
  vec3 tubePaint(float across) {                   // (0 at the core, 1 at the edge as seen)
    float k = floor(clamp(across, 0.0, 0.9999) * ${Pa.length.toFixed(1)});
    vec3 c = tubeCols[0];
    ${Pa.slice(1).map((i,t)=>`c = mix(c, tubeCols[${t+1}], step(${(t+1).toFixed(1)}, k));`).join(`
    `)}
    return c;
  }`,fp=.85*Math.SQRT2,C2=[.22,.97],P2=.03+4*.205,ho={wall:8-.05,edge:.03+.1,gap:.1};ho.group=(ho.wall-2*ho.edge-2*ho.gap)/3;pl={length:ho.group,between:.03},dp={lampUp:{value:0},lampHalf:{value:.205}},pp={above:[[108,.015],[109,.015],[107,.015]],below:[[108,.015],[109,.015]]};{let[i,t]=dt.top,e=t-i,n=fp*(C2[0]+C2[1])/2,s=pl.between/2+2*dp.lampHalf.value,o=[];for(let[u,f]of[["above",1],["below",-1]]){let h=0;for(let[d,g]of pp[u]){let _=[n+f*(s+h),n+f*(s+h+g)];if(h+=g,d===108)continue;let[m,p]=_.map(b=>(t-(i+b/Math.SQRT2))/e).sort((b,S)=>b-S);o.push([m,p,d])}}let r=Ia.upper,a=[];Ia.upperPlain={z:r.z,bands:r.bands,cols:r.cols,cols2:r.cols2};let l=0;for(let[u,f]of r.bands)a.push([l,l+u,f]),l+=u;let c=[...new Set([0,1,...a.map(([,u])=>u),...o.flatMap(([u,f])=>[u,f])])].sort((u,f)=>u-f);r.bands=c.slice(0,-1).map((u,f)=>{let h=(u+c[f+1])/2,d=o.find(([_,m])=>h>_&&h<m),g=d?d[2]:a.find(([_,m])=>h>=_&&h<m)[2];return[c[f+1]-u,g]}),r.cols={value:r.bands.map(()=>new c0)},r.cols2={value:r.bands.map(()=>new c0)}}Yi=[106,103,101,98,96,98,103],mp=52,D9={value:[...Yi,mp].map(()=>new c0)},F9=`
  uniform float lampUp; uniform float lampHalf; uniform vec3 lampCols[${Yi.length+1}];
  vec3 lampPaint(vec2 uv) {                        // (uv: the variant's own, v up -- vKitUv)
    float y = (1.0 - uv.y) * ${P2.toFixed(4)} - ${(P2/2).toFixed(4)} - lampUp;   // (m up the face, from the group's middle)
    float ay = abs(y);
    float reach = ${(pl.between/2).toFixed(4)} + 2.0 * lampHalf;   // (the tubes' outer edges)
    if (ay < ${(pl.between/2).toFixed(4)}) return lampCols[${Yi.length}];   // (between the tubes)
    int k = int(clamp(floor((reach - ay) / (2.0 * lampHalf) * ${Yi.length.toFixed(1)}), 0.0, ${(Yi.length-1).toFixed(1)}));
    vec3 c = lampCols[0];
    ${Yi.slice(1).map((i,t)=>`if (k == ${t+1}) c = lampCols[${t+1}];`).join(`
    `)}
    return c;
  }`,B2={floor:[[0,103],[6.2,[102,103]],[6.6,102],[9.5,[101,102]],[9.9,101],[18,[99,101]],[20.5,99],[24,[98,99]],[30,98]],strip:[[0,102],[6,101],[6.9,[99,101]],[7.3,99],[8,[98,99]],[8.7,98],[13,[97,98]],[15,97],[17,[96,97]],[19,96],[21,[38,96]],[23,38]],orange:[[0,78],[11,79],[13,81]],ceiling:[[0,108],[14,[107,108]],[16,107],[18,[107,109]],[20,109],[22,[52,109]],[24,52]]},I2=512,La=new Cn(new Float32Array(I2*4),I2,1,ue,_e);La.minFilter=La.magFilter=Et;La.generateMipmaps=!1;La.needsUpdate=!0;for(let i of Object.values(B2))i.froms={value:i.map(([t])=>t)},i.cols={value:i.map(()=>new c0)},i.cols2={value:i.map(()=>new c0)};N9={value:new I0(1,0)},B9={value:new I0(0,0)},gp=[62,60,60,110,109,109,53,53,53,53,53,53,109,109,109,56,57,110,110,110,110,110,110,110,110,110,110,110,110,60,60,60,62,62],k2=de.mid-.2675-.88,ml=k2-2*Zi,O2=[...[[0,59],[3/11,60],[4/11,61],[6/11,62]].map(([i,t])=>[dt.floor+i*(ml-dt.floor),t]),[ml,[62,63]],[k2,63]],uo=[...O2,[de.mid-de.size/2,62],[de.mid+de.size/2,60]],ul=[14,4],xp={cols:[108,107,106,104,103,102,101,100,99,97],deg:25,lo:.2,hi:4,front:4.06,square:.08,rightSquare:.1,layerH:.2,rightLayerH:.1,rightDown:5,rightWidths:{},backFrom:20*1.6/21,backFirst:32,steps:4,depth:3},vp={cols:[98,97,96,38],layerW:.24,half:1.5,deg:60,widths:{4:.08,5:.08,6:.08}},yp={cols:[108,107,106,104,103,102,101,100,99,98,97,96],layerH:.1,square:.1,top:3.2,up:8,backRows:2},k9={leftCols:{value:yp.cols.map(()=>new c0)},ceilCols:{value:vp.cols.map(()=>new c0)},tiltCols:{value:xp.cols.map(()=>new c0)},doorBand:{value:Ki.map(()=>new c0)},doorBand2:{value:Ki.map(()=>new c0)},doorRim:{value:[96,101,110,110,62].map(()=>new c0)},doorEdge:{value:gp.map(()=>new c0)},doorSq:{value:Array.from({length:6},()=>new c0)},doorSide:{value:new c0},doorFrame:{value:Array.from({length:6},()=>new c0)},jambBand:{value:uo.map(()=>new c0)},jambBand2:{value:uo.map(()=>new c0)},jambCorner:{value:[59,110].map(()=>new c0)},jambUp:{value:new c0}},O9=`
  uniform vec3 doorBand[${Ki.length}]; uniform vec3 doorBand2[${Ki.length}]; uniform vec3 doorSq[6]; uniform vec3 doorSide; uniform float doorTurn;
  vec2 doorLocal(vec2 b) {                         // corridor.py's (x, y) in the cell -> the door's frame
    float a = -doorTurn * 1.5707963; return vec2(b.x * cos(a) - b.y * sin(a), b.x * sin(a) + b.y * cos(a));
  }
  vec3 doorBands(vec3 o, vec3 n) {                 // (the door's bands alone, no squares: a niche's back -- along
    float y = abs(n.x) > abs(n.z) ? o.z : o.x; float z = o.y;   // the wall by its facing, not the door's frame)
    vec3 c = doorBand[0]; vec3 c2 = doorBand2[0];
    ${Ki.slice(1).map(([i],t)=>`{ float s = step(${(dt.doorBase+i).toFixed(4)}, z); c = mix(c, doorBand[${t+1}], s); c2 = mix(c2, doorBand2[${t+1}], s); }`).join(`
    `)}
    vec2 pp = vec2(y, ${(dt.doorBase+3.005*(co/(1.3/56))-dl).toFixed(4)} - z) / ${co.toFixed(6)} + vec2(0.0, 0.5);
    float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
    return mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w)));
  }
  vec3 doorPaint(vec3 o, vec3 n, out float glowing) {
    vec2 p = doorLocal(vec2(o.x, -o.z)); vec2 q = doorLocal(vec2(n.x, -n.z));
    float y = p.y; float z = o.y;
    vec3 c = doorBand[0]; vec3 c2 = doorBand2[0];   // (the original's bands, floor up: DOOR_LAYERS -- a pair a checkerboard)
    ${Ki.slice(1).map(([i],t)=>`{ float s = step(${(dt.doorBase+i).toFixed(4)}, z); c = mix(c, doorBand[${t+1}], s); c2 = mix(c2, doorBand2[${t+1}], s); }`).join(`
    `)}
    { vec2 pp = vec2(y, ${(dt.doorBase+3.005*(co/(1.3/56))-dl).toFixed(4)} - z) / ${co.toFixed(6)} + vec2(0.0, 0.5);   /* (rows from the panel's top, half a row in: the original's -- DOOR_PX's, scaled and lowered as the bands) */ float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
      c = mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w))); }
    float inside = 0.0;
    ${de.squares.map(([i,t])=>`inside = max(inside, step(abs(y - ${i.toFixed(4)}), ${(t/2).toFixed(4)}) * step(abs(z - ${de.mid.toFixed(4)}), ${(de.size/2).toFixed(4)}));`).join(`
    `)}
    float t = clamp((z - ${(de.mid-de.size/2).toFixed(4)}) / ${de.size.toFixed(4)}, 0.0, 1.0);
    // (towards the door's sides through the same ramp, 0.65 to 0.35 from 0.3x to 0.15x off the side: corridor.py)
    t = min(t, mix(0.65, 0.0, clamp((abs(y) - ${(de.edge-.25*de.size).toFixed(4)}) / ${(.1*de.size).toFixed(4)}, 0.0, 1.0)));   // (its outer end red: the original's 4 px)
    vec3 face = doorSq[0];
    ${de.sqStops.slice(1).map(([i],t)=>`face = mix(face, doorSq[${t+1}], step(${i.toFixed(4)}, t));`).join(`
    `)}
    vec3 paint = abs(q.x) > 0.5 ? face : doorSide; // facing the corridor, or turned aside
    glowing = inside;
    return mix(c, paint, inside);
  }`,U9=`
  uniform vec3 doorFrame[6];
  vec3 framePaint(float facing) {                  // 0 head on .. 1 edge on
    float f = clamp(facing, 0.0, 1.0) * 5.0; int i = int(min(floor(f), 4.0));
    vec3 a = doorFrame[0]; vec3 b = doorFrame[1];
    for (int k = 0; k < 5; k++) if (k == i) { a = doorFrame[k]; b = doorFrame[k + 1]; }
    return mix(a, b, fract(f));
  }
  uniform vec3 jambBand[${uo.length}]; uniform vec3 jambBand2[${uo.length}]; uniform vec3 jambCorner[2]; uniform vec3 jambUp;
  vec3 frameRamp(vec3 o, float up) {              // (the door's jamb: JAMB_BANDS)
    if (up > 0.5) return jambUp;
    if (up < -0.5 || o.y > ${(dt.stripBottom-.004).toFixed(4)}) return jambBand[${O2.length-1}];   /* (the opening's top, and its last few mm: the chamfers' corners) */
    float y = o.y; vec3 c = jambBand[0]; vec3 c2 = jambBand2[0];
    ${uo.slice(1).map(([i],t)=>`if (y >= ${i.toFixed(4)}) { c = jambBand[${t+1}]; c2 = jambBand2[${t+1}]; }`).join(`
    `)}
    vec2 pp = vec2(max(abs(o.x), abs(o.z)), y - ${ml.toFixed(4)}) / ${Zi.toFixed(6)};   /* (across the jamb its depth; rows from the checkerboard's bottom) */
    float w = max(length(vec2(dFdx(pp.x), dFdy(pp.x))), length(vec2(dFdx(pp.y), dFdy(pp.y))));
    c = mix(c, c2, mix(mod(floor(pp.x) + floor(pp.y), 2.0), 0.5, smoothstep(0.5, 1.0, w)));
    /* (the upper corner by the door: off the door's side parts, corridor.py x -4.01 -- door_back + 0.12 -- in px) */
    float s = clamp((y - ${dt.cuts[4].toFixed(4)}) / ${(dt.stripBottom-dt.cuts[4]).toFixed(4)}, 0.0, 1.0);
    float off = (4.01 - max(abs(o.x), abs(o.z))) / ${Zi.toFixed(6)};
    if (s > 0.0 && off < ${ul[0].toFixed(1)} * s + ${ul[1].toFixed(1)}) c = off < ${ul[0].toFixed(1)} * s ? jambCorner[1] : jambCorner[0];
    return c;
  }`,U2=["102 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 108 102","108 102 102 48 48 48 48 48 48 96 38 38 96 48 48 48 48 48 48 102 102 108","108 48 48 101 104 104 104 104 104 104 104 104 104 104 104 104 104 104 101 48 48 108","108 48 48 101 104 104 104 104 104 104 104 104 104 104 104 104 104 104 101 48 48 108","108 101 101 101 1 1 1 1 1 1 1 1 1 1 1 1 1 1 101 101 101 108","108 101 101 101 1 1 1 1 57 110 110 110 110 57 1 1 1 1 101 101 101 108","108 101 101 101 1 1 1 110 110 1 1 1 1 110 110 1 1 1 101 101 101 108","108 101 101 101 1 1 1 110 110 1 1 1 1 110 110 1 1 1 101 101 101 108","108 101 101 101 3 3 3 54 54 1 43 43 1 54 54 3 3 3 101 101 101 108","108 101 101 102 63 63 63 72 72 1 1 1 1 72 72 63 63 63 102 101 101 108","108 102 102 103 63 63 63 63 67 72 74 74 72 67 63 63 63 63 103 102 102 108","108 102 102 103 63 63 63 63 63 63 63 63 63 63 63 63 63 63 103 102 102 108","108 102 102 103 8 8 8 8 8 8 8 8 8 8 8 8 8 8 103 102 102 108","108 103 103 104 101 101 101 48 48 96 38 38 96 48 48 101 101 101 104 103 103 108","108 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 108","108 104 104 48 48 48 48 48 48 48 107 107 48 48 48 48 48 48 48 104 104 108","108 104 104 48 48 48 48 48 48 48 107 107 48 48 48 48 48 48 48 104 104 108","108 104 104 102 102 102 102 102 102 102 108 108 102 102 102 102 102 102 102 104 104 108","108 104 104 102 102 102 102 102 102 102 8 8 102 102 102 102 102 102 102 104 104 108","108 53 53 108 107 107 108 107 107 108 107 107 108 107 107 108 107 107 108 53 53 108","108 53 53 108 107 107 108 107 107 108 107 107 108 107 107 108 107 107 108 53 53 108"].map(i=>i.split(" ").map(Number)),fo=U2[0].length,po=U2.length,mo=new Cn(new Uint8Array(fo*po*4),fo,po);mo.colorSpace=jt;mo.magFilter=Et;mo.minFilter=Ue;mo.generateMipmaps=!0;mo.anisotropy=8;H9=`
  uniform sampler2D bellColor; uniform float doorTurn;
  vec3 bellPaint(vec3 o) {
    float a = -doorTurn * 1.5707963;
    vec2 b = vec2(o.x, -o.z);
    float y = b.x * sin(a) + b.y * cos(a);
    vec2 uv = vec2(y / ${(fo*Zi).toFixed(4)} + 0.5, (o.y - ${de.mid.toFixed(4)}) / ${(po*Zi).toFixed(4)} + 0.5);
    return texture2D(bellColor, clamp(uv, vec2(0.5 / ${fo}.0, 0.5 / ${po}.0), vec2(1.0 - 0.5 / ${fo}.0, 1.0 - 0.5 / ${po}.0))).rgb;
  }`,H2=Pe.panels?new Vs().load(`${ip}wall_panels.png`):new Wt;H2.colorSpace=Ke;H2.anisotropy=8;z9={value:new gt(0,1,0,1)},V9={value:[0,1,2,3].map(()=>new gt)},fl=[-.4,3.05],L2=[.9,2.1],Mp=.003,G9=`
  uniform sampler2D wallPanels; uniform vec4 panelTiles[4];
  vec2 panelsUv(vec3 o, vec3 n) {
    // (which wall: by the way it faces -- near a cell's end its side wall is
    // nearer the end than the side; by where it is only for a face up or down)
    bool ew = abs(n.y) < 0.9 ? abs(n.x) > abs(n.z) : abs(o.x) > abs(o.z);
    int side = ew ? (o.x > 0.0 ? 1 : 3) : (o.z > 0.0 ? 2 : 0);
    float along = ew ? o.z : o.x;
    float k = clamp(floor((along + 4.0) / 2.0), 0.0, 3.0);
    float local = along + 4.0 - 2.0 * k;
    vec4 t = panelTiles[side];
    float tile = floor((k < 0.5 ? t.x : k < 1.5 ? t.y : k < 2.5 ? t.z : t.w) + 0.5);
    float mid = floor(tile / 4.0); float low = tile - 4.0 * mid;
    float col = o.y < ${L2[0].toFixed(2)} ? low : (o.y < ${L2[1].toFixed(2)} ? mid : 0.0);
    return vec2((col * 2.0 + local) / 8.0, (o.y - ${fl[0].toFixed(3)}) / ${(fl[1]-fl[0]).toFixed(3)});
  }
  vec3 panelsBump(vec3 n, vec3 o, vec3 viewPos) {
    float h = (texture2D(wallPanels, panelsUv(o, vKitObjN)).g - 0.5) * 2.0 * ${Mp.toFixed(4)};
    vec3 sx = dFdx(-viewPos); vec3 sy = dFdy(-viewPos);
    float hx = dFdx(h); float hy = dFdy(h);
    vec3 r1 = cross(sy, n); vec3 r2 = cross(n, sx);
    float det = dot(sx, r1);
    vec3 grad = sign(det) * (hx * r1 + hy * r2);
    return normalize(abs(det) * n - grad);
  }`,bp=4.6,_p={value:new c0(1,1,1)},wp={value:0},Ep=`
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }`,Sp=i=>new lt({uniforms:{fogColour:_p,fogTime:wp},defines:{LAYER:i,FOG_HEIGHT:bp.toFixed(2)},vertexShader:`
    varying vec2 vAt;
    void main() {
      vAt = vec2(position.x * length(modelMatrix[0].xyz), (position.y + 0.5) * length(modelMatrix[1].xyz));   // (metres: across, up)
      gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
    }`,fragmentShader:`
    uniform vec3 fogColour; uniform float fogTime;
    varying vec2 vAt;
    ${Ep}
    void main() {
      vec2 p = vAt * 0.35;
      float t = fogTime;
    #if LAYER == 0
      // (the wall: opaque, a slow swirl of light over it)
      vec2 w = vec2(fbm(p * 0.6 + vec2(t * 0.03, 0.0)), fbm(p * 0.6 + vec2(5.2, t * 0.025)));
      float v = fbm(p * 0.8 + 2.0 * w);
      gl_FragColor = vec4(fogColour * (0.42 + 0.35 * v), 1.0);   // (dimmer than the clouds: they show on it)
    #else
      // (a layer of cloud: drifting, warped by a slower field, thin where the noise is low)
      float k = float(LAYER);
      vec2 drift = vec2(cos(k * 2.1), sin(k * 1.7) * 0.4) * t * (0.10 + 0.06 * k);
      vec2 w = vec2(fbm(p * 0.7 + drift * 0.5 + k * 3.1), fbm(p * 0.7 - drift * 0.4 + k * 7.3));
      float v = fbm(p * (1.0 + 0.25 * k) + drift + 1.6 * w);
      float a = smoothstep(0.38, 0.72, v) * (0.75 - 0.12 * k);
      a *= smoothstep(0.0, 0.6, vAt.y) * smoothstep(FOG_HEIGHT, FOG_HEIGHT - 0.9, vAt.y);   // (thin at the floor, the ceiling)
      if (a < 0.004) discard;
      gl_FragColor = vec4(fogColour * (0.85 + 0.35 * v), a);
    #endif
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,transparent:i>0,depthWrite:i===0,side:Ft,fog:!1}),W9=[0,1,2,3].map(Sp),X9=new oe(1,1),q9={1:0,0:Math.PI,2:Math.PI/2,3:-Math.PI/2},Tp=[97/128,94/128],Ap=0,Rp=.004,j9={travel:Tp.map((i,t)=>i*(dt.stripBottom-dt.floor)-Ap-(t?Rp:0)),leaves:1.1,cabin:.8,slide:2.53},D2=1.5,F2=.6,zt=(()=>{let o=.1523809523809524,r=10,a=4.061+.5,l=4.061+.5+2;return{w:3,mid:.04,front:4.061,L:.5,r:o,top:(2*r+1)*o,arrowOff:.25*3,flights:[{right:!0,x0:a,y0:0,x1:l,y1:r*o,dir:1,arrowUp:D2+F2},{right:!1,x0:l,y0:-r*o,x1:a,y1:0,dir:-1,arrowUp:D2-F2}]}})(),N2=zt.w/2+.03+zt.mid/2,si={x:zt.front+zt.L-.005,top:zt.top-zt.r,hide:2,stretch:.43},$9={treppeo:{...si,cols:[0,55],left:-zt.w/2-.03,right:zt.mid/2},treppesL:{...si,cols:[0,55],lower:-zt.r,stretch:si.stretch+zt.r-.3,wall:{a:-zt.w/2+.005,from:zt.front-.13,to:zt.front-.13+1.5*N2,cut:zt.front-.05}},treppesR:{...si,cols:[0,55],lower:-zt.r,stretch:si.stretch+zt.r-.3,wall:{a:zt.w/2-.005,from:zt.front-.13,to:zt.front-.13+1.5*N2,cut:zt.front-.05}},treppeu:{...si,cols:[51],left:-zt.mid/2,right:zt.w/2+.06,lower:.05,stretch:si.stretch-.085}},Y9=(()=>{let i=dt.cuts[3]-dt.cuts[2],t=2.88/80*i,e=i/28,n=.02,s=80*t,o=c=>-s/2+c*t,r=dt.cuts[3]-dt.floor,a=c=>r-c*e,l=3.78+.015;return{cols:[36,57],rows:[4,17],s0:o(36),s1:o(57),y0:a(17),y1:a(4),x:l+.02-.001,disc:{s:o(19),y:a(14.5),r:(24*t+23*e)/4,x:l-n-.003},buttons:[0,1,2,3].map(c=>({s0:o(35.5+5.5*c)+n,s1:o(35.5+5.5*(c+1))-n,y0:a(20.5)+n,y1:a(18)-n,x:l-n-.002})),floors:[-1,1].map(c=>{let u=o(1.5),f=o(19)-(24*t+23*e)/4-t,h=(u+f)/2,d=(f-u)/4,g=3.25,_=c<0?14.5-.25-g/2:14.5+.25+g/2;return{s0:h-d,s1:h+d,y0:a(_+g/2),y1:a(_-g/2),x:l-n-.002,up:c<0}})}})(),Ra={metal:[3.88,4],black:[4,4.01]},oi=4,K9={ltM:{value:[...Array(oi)].map(()=>new ut)},ltS:{value:[...Array(oi)].map(()=>new gt)},ltH:{value:[...Array(oi)].map(()=>new gt)},ltN:{value:0},ltMetal:{value:new c0},ltBlack:{value:new c0(0)}},Z9=`uniform mat4 ltM[${oi}]; uniform vec4 ltS[${oi}]; uniform vec4 ltH[${oi}]; uniform int ltN; uniform vec3 ltMetal; uniform vec3 ltBlack;
bool kitTrackAt( out vec3 col, vec3 nW ) {
  for ( int i = 0; i < ${oi}; i++ ) {
    if ( i >= ltN ) break;
    vec3 q = ( ltM[i] * vec4( vKitWorld, 1.0 ) ).xyz;   // (a across the door, y up, x out from the cell's middle)
    vec3 n = mat3( ltM[i] ) * nW;   // (the face's way, in the same terms: only faces turned so -- not round the corners,
    // the wall's front and the gaps between the blocks within its 4 mm, the user's)
    bool under = abs( q.y - ltS[i].z ) < 0.004 && abs( q.x ) <= ltS[i].w && n.y < -0.9;   // (under the doorway's top, facing down)
    bool side = abs( abs( q.x ) - ltS[i].w ) < 0.004 && q.y >= 0.0 && q.y <= ltS[i].z && abs( n.x ) > 0.9;   // (its two sides, facing across)
    if ( !under && !side ) continue;
    // (the high leaf's slot: the frame and the glow band not there -- the leaf's own top seen, flush, as the low one's foot
    // in the floor; over it they stood in its plane, the leaf standing out, the user's)
    if ( under && q.x > ltH[i].x && q.x < ltH[i].y && q.z > ltH[i].z && q.z < ltH[i].w ) discard;
    if ( q.z >= ${Ra.metal[0].toFixed(3)} && q.z < ${Ra.metal[1].toFixed(3)} ) { col = ltMetal; return true; }   // (the metal all round: grey round the high leaf too, as round the low one -- the user's)
    // (its black all the way across, and 4 mm on: under it the cabin's first black cm reaches 3 mm forward into this plane
    // (BIG_CABIN.sill.edge, cabinFront) -- over the frame's own colour it fought there, a dotted line, the user's)
    if ( q.z >= ${Ra.black[0].toFixed(3)} && q.z < ${(Ra.black[1]+.004).toFixed(3)} ) { col = ltBlack; return true; }
  }
  return false;
}
`,J9=new ut,Q9=new ut,tg=new N,eg=new N,ng=new N(NaN,NaN,NaN),ig={w:3,d:4,h:3.5,t:.05,open:2.5,openH:3.118,reach:.11,groove:{d:.05,gaps:[[.35,.4],[1.15,1.2],[2.5,2.55]],shade:{face:1,top:.82,under:.58,end:.7,back:.45}},colours:{floor:"#1c201c",ceiling:"#dadace",left:"#ffffff",right:"#ffffff",back:"#ffffff",front:"#959991"},greys:[[0,.35,"#555d55","#656d61"],[.4,1.15,"#656d61","#858981"],[1.2,2.5,"#858981","#a5aa9d"],[2.55,3.5,"#a5aa9d","#cacabe"]],floor:{base:"#656d61",foot:[[1,"#1c201c"],[1,"#656d61"],[1,"#858981"],[1,"#cacabe"],[3,"#b6baae"],[1,"#a5aa9d"],[1,"#858981"]],stripe:[[1,"#ffa50c"]],w:.32,len:2.5,bar:.32,barW:.81},light:{w:42*(1.75/47),len:2.5,px:1.75/47,middle:"#ffffff",stand:.05,flat:1,side:"#004061",frames:[[1,"#004061"],[1,"#656d61"],[1,"#858981"],[1,"#b6baae"],[1,"#cacabe"],[2,"#dadace"],[2,["#ffffff","#dadace"]]]},pixels:[{rows:["#656d61","#555d55"],top:"#757d71",foot:"#484c44"},{rows:["#858981","#757d71","#656d61"],top:"#959991",foot:"#555d55"},{rows:["#a5aa9d","#959991","#858981"],top:"#b6baae",foot:"#757d71"},{rows:["#cacabe","#b6baae","#a5aa9d"],top:"#959991",foot:"#959991"}],display:{w:.9,h:.22},decor:{metal:"#2a2d33",poster:{at:1.6,w:2.6,h:1.04,frame:.035,deep:.04}},sill:{front:.22,lineW:.008,h:5e-4,colour:7304315,lineColour:2040100,edge:.01},panel:{at:1.6,w:1.5,y0:.95,y1:2.15,plate:5,screen:0,frame:101,button:101,lit:78}},sg=new Promise(i=>{Cp=i}),og=[{name:"screen",x:[8,232],y:[38,136]},...[0,1,2].flatMap(i=>[0,1].map(t=>({name:`button${i*2+t+1}`,x:[242+t*34,273+t*34],y:[40+i*21,59+i*21]}))),{name:"card",x:[242,307],y:[110,134]}],Ca=.95/.75,rg=new c0(1,1,1),ag={pixel:.0098*Ca,pad:.02*Ca,border:.015*Ca,front:-4-.13+.02+.12,maxW:2*cp-.1-2*(.015+.02)*Ca},lg=new Yt({color:9079952,side:Ft}),cg=new Yt({color:131587,side:Ft})});function Pp(i){let t=V2,e=t.len,n=[],s=[],o=28,r=b=>.55+.45*Math.max(0,b.dot(t.light)),a=(b,S)=>{n.push(b.x,b.y,b.z),s.push(S.r,S.g,S.b)},l=(b,S)=>{let y=-.15-.25*b+.12*Math.sin(b*9);return t.belly.clone().lerp(t.top,Ht.smoothstep(S,y-.12,y+.12))},c=([b,S,y])=>Array.from({length:o},(w,E)=>{let C=E/o*2*Math.PI,M=Math.sin(C),T=Math.cos(C),A=(M>0?S:S*.8)*1.2,P=y*1.2,F=new N(e/2-b*e,A*M,P*T),D=new N(0,M/A,T/P).normalize();return{p:F,c:l(b,M).multiplyScalar(r(D))}}),u=t.body,f=b=>{let S=0;for(;S<u.length-2&&u[S+1][0]<b;)S++;let y=C=>u[Math.max(0,Math.min(u.length-1,C))],w=(b-u[S][0])/(u[S+1][0]-u[S][0]),E=C=>{let M=y(S-1)[C],T=y(S)[C],A=y(S+1)[C],P=y(S+2)[C];return .5*(2*T+(A-M)*w+(2*M-5*T+4*A-P)*w*w+(3*T-M-3*A+P)*w*w*w)};return[b,Math.max(.008,E(1)),Math.max(.008,E(2))]},h=Array.from({length:41},(b,S)=>c(f(S/40)));for(let b=0;b<h.length-1;b++)for(let S=0;S<o;S++){let y=h[b][S],w=h[b][(S+1)%o],E=h[b+1][(S+1)%o],C=h[b+1][S];for(let M of[y,w,E,y,E,C])a(M.p,M.c)}let d=(b,S,y,w=0)=>{let E=Jn.triangulateShape(b.map(([A,P])=>new I0(A,P)),[]),C=([A,P])=>y*Math.max(.15,1-Math.abs(P-w)/.5),M=(A,P)=>A.map(F=>S(F[0],F[1],P*C(F))),T=A=>{let P=new N().crossVectors(A[1].clone().sub(A[0]),A[2].clone().sub(A[0])).normalize(),F=t.top.clone().multiplyScalar(r(P)*.9);for(let D of A)a(D,F)};for(let A of E){let P=A.map(F=>b[F]);T(M(P,.5)),T(M([P[0],P[2],P[1]],-.5))}for(let A=0;A<b.length;A++){let P=b[A],F=b[(A+1)%b.length],[D,I]=[S(P[0],P[1],.5*C(P)),S(P[0],P[1],-.5*C(P))],[V,W]=[S(F[0],F[1],.5*C(F)),S(F[0],F[1],-.5*C(F))];T([D,I,W]),T([D,W,V])}},g=(b,S,y)=>new N(b,S,y);d([[.1,.22],[-.04,.31],[-.19,.4],[-.26,.42],[-.24,.35],[-.25,.27],[-.34,.2]],(b,S,y)=>g(b,S,y),.06,.22);for(let b of[-1,1])d([[.6,0],[.48,0],[.28,.3],[.22,.34],[.3,.22],[.42,.06]],(S,y,w)=>g(S,-.1-.35*y+w,b*(.14+.62*y)),.05,0);let _=-e/2+.04;d([[_+.14,0],[_+.02,.14],[_-.14,.3],[_-.3,.4],[_-.34,.37],[_-.27,.24],[_-.22,.1],[_-.25,0],[_-.22,-.1],[_-.27,-.24],[_-.34,-.37],[_-.3,-.4],[_-.14,-.3],[_+.02,-.14]],(b,S,y)=>g(b,y,S),.08,0);{let b=t.eye,S=e/2-b.t*e,[,y]=f(b.t),w=y*1.2*b.up,E=Math.cos(b.tilt),C=Math.sin(b.tilt),M=(A,P)=>{let[F,D,I]=f(Ht.clamp((e/2-A)/e,0,1)),V=(P>0?D:D*.8)*1.2,W=I*1.2,z=Ht.clamp(P/V,-1,1),K=W*Math.sqrt(1-z*z);return{t:F,s:z,z:K,n:new N(0,P/(V*V),K/(W*W)).normalize()}},T=(A,P,F,D,I=7,V=28)=>{let W=(K,X)=>{let Z=X/V*2*Math.PI,J=K*Math.cos(Z),m0=K*Math.sin(Z),A0=S-(J*A*E-m0*P*C),ot=w+J*A*C+m0*P*E,j0=M(A0,ot);return{x:A0,y:ot,z:j0.z+F(K),c:D(K,J,m0,j0).multiplyScalar(r(j0.n))}},z=Array.from({length:I+1},(K,X)=>Array.from({length:V},(Z,J)=>W(X/I,J)));for(let K of[-1,1])for(let X=0;X<I;X++)for(let Z=0;Z<V;Z++){let J=[z[X][Z],z[X][(Z+1)%V],z[X+1][(Z+1)%V],z[X+1][Z]];for(let m0 of[J[0],J[1],J[2],J[0],J[2],J[3]])a(new N(m0.x,m0.y,K*m0.z),m0.c.clone())}};T(b.a*b.patch,b.b*b.patch*1.15,()=>.0015,(A,P,F,D)=>l(D.t,D.s).lerp(t.lid,.85*(1-Ht.smoothstep(A,.35,1)))),T(b.a,b.b,A=>.002+b.bulge*(1-A*A),(A,P,F)=>{let D=t.iris.clone().lerp(t.pupil,1-Ht.smoothstep(A,.3,.55)).lerp(t.lid,Ht.smoothstep(A,.82,1)),I=Math.hypot(P+.3,F-.35);return D.lerp(t.glint,.9*(1-Ht.smoothstep(I,.1,.22)))},10,32)}let m=new Ct;m.setAttribute("position",new Q0(n,3)),m.setAttribute("color",new Q0(s,3));let p=new ft(m,i);return p.scale.setScalar(t.size/t.len),p.userData.rest=Float32Array.from(n),p}function Ip(i,t,e=0){let n=i.userData.rest,s=i.geometry.attributes.position,o=s.array,r=V2.len,a=Math.abs(t)>1e-4?1/t:1e4,l=(h,d)=>{let g=t*h;return[(a+d)*Math.sin(g),(a+d)*Math.cos(g)-a]},c=-r*.2,[u,f]=l(c,0);for(let h=0;h<n.length;h+=3){let d=n[h],g=n[h+1],_=Math.max(0,(c-d)/(r*.3)),[m,p]=l(d,g);if(_>0&&e){let b=-e*Math.min(1,_),S=Math.cos(b),y=Math.sin(b),w=m-u,E=p-f;m=u+w*S-E*y,p=f+w*y+E*S}o[h]=m,o[h+1]=p,o[h+2]=n[h+2]}s.needsUpdate=!0,i.geometry.computeBoundingSphere()}function z2(i){let e=document.createElement("canvas");e.width=e.height=256;let n=e.getContext("2d"),s=n.createImageData(256,256),o=i==="foam"?101:202,r=()=>(o=o*16807%2147483647)/2147483647,a=Array.from({length:6},()=>[r()*6.28,2+Math.floor(r()*9),r()]),l=f=>a.reduce((h,[d,g,_])=>h+Math.sin(f*g+d)*(.3+.7*_),0)/a.length,c=Array.from({length:90},()=>{let f=r()*6.28,h=Math.sqrt(r())*.85;return[Math.cos(f)*h,Math.sin(f)*h,.03+r()*.09]});for(let f=0;f<256;f++)for(let h=0;h<256;h++){let d=(h+.5)/256*2-1,g=(f+.5)/256*2-1,_=Math.hypot(d,g),m=Math.atan2(g,d),p=0;if(i==="foam"){let S=.75+.18*l(m),y=Math.max(0,1-Math.pow(_/S,2.2)),w=0;for(let[E,C,M]of c){let T=Math.hypot(d-E,g-C)/M;T<1&&(w=Math.max(w,1-T*T))}p=y*(.45+.55*w)*(.8+.2*Math.sin(d*37+g*23)*Math.sin(d*17-g*41))}else{let S=.035+.03*(.5+.5*l(m*1.3+1)),y=Math.max(0,.35+.65*l(m));p=Math.exp(-(((_-.88)/S)**2))*y}let b=(f*256+h)*4;s.data[b]=s.data[b+1]=s.data[b+2]=255,s.data[b+3]=Math.round(Math.max(0,Math.min(1,p))*255)}return n.putImageData(s,0,0),Ze(e)}function Lp({sea:i,clip:t=[]}){let e=new $t,n=900,s=16,o=new Float32Array(n*3),r=new Float32Array(n),a=new Float32Array(n),l=new Float32Array(n*3),c=new Float32Array(n),u=new Float32Array(n).fill(1e9),f=new Ct;f.setAttribute("position",new Qt(o,3)),f.setAttribute("alpha",new Qt(r,1)),f.setAttribute("size",new Qt(a,1));let h={value:400},d=new lt({transparent:!0,depthWrite:!1,clipping:!0,clippingPlanes:t,uniforms:{halfH:h,col:{value:new c0(15660538)}},vertexShader:`attribute float alpha; attribute float size; uniform float halfH; varying float vA;
      #include <clipping_planes_pars_vertex>
      void main() { vA = alpha; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = alpha > 0.0 ? size * projectionMatrix[1][1] * halfH / max(0.05, -mvPosition.z) : 0.0;   // (its size in metres)
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,fragmentShader:`uniform vec3 col; varying float vA;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;   // (round, soft at its edge)
        gl_FragColor = vec4(col, vA * (1.0 - r * r));
        #include <colorspace_fragment>
      }`}),g=new Ds(f,d);g.frustumCulled=!1,e.add(g),g.onBeforeRender=P=>{let F=P.getDrawingBufferSize(new I0);h.value=F.y/2};let _=z2("foam"),m=z2("ripple"),p=(P,F,D)=>{let I=new ft(new oe(2,2),new Yt({map:P,color:F,transparent:!0,depthWrite:!1,opacity:0,clippingPlanes:t}));return I.rotation.x=-Math.PI/2,I.position.y=i+D,I.visible=!1,e.add(I),I},b=Array.from({length:s},()=>({foam:p(_,16054522,.025),ripples:[0,1,2].map(P=>p(m,14478324,.015+.002*P)),age:1e9,life:1,big:!1})),S=0,y=0,w=null,E=11,C=()=>(E=E*16807%2147483647)/2147483647;return{group:e,burst:(P,F,D,I)=>{let V=I?110:60;for(let z=0;z<V;z++){let K=S;S=(S+1)%n;let X=C()*2*Math.PI,Z=(I?.6:.3)+C()*(I?1.8:1),J=(I?2.2:1.4)+C()*(I?3.2:2),m0=(I?.8:1.8)*(.4+C());o[3*K]=P+Math.cos(X)*.25,o[3*K+1]=i+.02,o[3*K+2]=F+Math.sin(X)*.25,l[3*K]=Math.cos(X)*Z+D[0]*m0,l[3*K+1]=J,l[3*K+2]=Math.sin(X)*Z+D[1]*m0,a[K]=.025+C()*(I?.06:.045),u[K]=0,c[K]=.6+C()*.6}let W=b[y];y=(y+1)%s,W.age=0,W.life=I?2.6:1.9,W.big=I;for(let z of[W.foam,...W.ripples])z.position.x=P,z.position.z=F,z.rotation.z=C()*2*Math.PI,z.visible=!0},tick:P=>{let F=w===null?0:Math.max(0,Math.min(.1,P-w));w=P;for(let D=0;D<n;D++){if(u[D]>c[D]){r[D]&&(r[D]=0);continue}if(u[D]+=F,l[3*D+1]-=9.81*F,o[3*D]+=l[3*D]*F,o[3*D+1]+=l[3*D+1]*F,o[3*D+2]+=l[3*D+2]*F,o[3*D+1]<i&&l[3*D+1]<0){u[D]=1e9,r[D]=0;continue}r[D]=.75*(1-u[D]/c[D])}f.attributes.position.needsUpdate=f.attributes.alpha.needsUpdate=f.attributes.size.needsUpdate=!0;for(let D of b){if(D.age>D.life){if(D.foam.visible)for(let z of[D.foam,...D.ripples])z.visible=!1;continue}D.age+=F;let I=D.life*.75,V=Math.min(1,D.age/I),W=(D.big?1.1:.7)*(.6+.4*Math.min(1,D.age/.25)+.5*V);D.foam.scale.setScalar(W),D.foam.material.opacity=.85*(1-V)*(1-V),D.foam.visible=V<1,D.ripples.forEach((z,K)=>{let X=D.age-.18*K,Z=D.life-.18*K;if(X<=0||X>=Z){z.visible=!1;return}let J=X/Z,m0=.35+(1.9-.25*K)*X*(D.big?1:.8);z.scale.setScalar(m0),z.material.opacity=(D.big?.55:.4)*(1-J)*Math.min(1,X/.12),z.visible=!0})}},reset:()=>{u.fill(1e9),r.fill(0);for(let P of b){P.age=1e9;for(let F of[P.foam,...P.ripples])F.visible=!1}w=null}}}function G2({mat:i,sea:t,n:e=6,from:n=[-40,-45],to:s=[40,-45],speed:o=4.5,high:r=1.5,above:a=.4,wave:l=9}){let c=new $t,u=new N(n[0],t,n[1]),h=new N(s[0],t,s[1]).clone().sub(u),d=h.length();h.normalize();let g=Math.atan2(-h.z,h.x),_=new N(-h.z,0,h.x),m=Math.sin(Math.PI*(.5-a)),p=r/(1-m),b=-p*m,S=2*Math.PI/l,y=7,w=()=>(y=y*16807%2147483647)/2147483647,E=Array.from({length:e},(F,D)=>{let I=Pp(i);return I.visible=!1,c.add(I),{m:I,lane:(D%3-1)*2.2+(w()-.5)*.4,ahead:Math.floor(D/3)*-5+(D%3-1)*1.2,phase:w()*2*Math.PI}}),C=Lp({sea:t,clip:i.clippingPlanes??[]});c.add(C.group);let M=null,T=null;return{group:c,tick:(F,D=!0,I=!1)=>{M??=I?0:F,D?T??=F:T=null;let V=T===null?0:Math.min(1,(F-T)/1.5),W=(F-M)*o;for(let z of E){let K=((W+z.ahead)%d+d)%d,X=S*K+z.phase,Z=Math.sin(X),J=u.clone().addScaledVector(h,K).addScaledVector(_,z.lane);J.y=t-1.5+V*(b+p*Z+1.5);let m0=J.y-t;z.h!==void 0&&Math.sign(m0)!==Math.sign(z.h)&&Math.abs(K-z.along)<5&&V>.5&&C.burst(J.x,J.z,[h.x,h.z],m0<0),z.h=m0,z.along=K,z.m.position.copy(J),z.m.rotation.set(0,g,Math.atan(V*p*S*Math.cos(X))),Ip(z.m,.12+.38*Math.max(0,(Z-m)/(1-m)),.35*Math.sin(X*3)),z.m.visible=!0}C.tick(F)},reset:()=>{M=null,T=null;for(let F of E)F.m.visible=!1,F.h=void 0;C.reset()}}}var V2,W2=et(()=>{Kt();On();V2={len:2.4,size:3,body:[[0,.012,.012],[.05,.035,.032],[.09,.05,.045],[.12,.1,.085],[.2,.17,.14],[.35,.21,.17],[.5,.2,.16],[.65,.155,.115],[.8,.105,.065],[.9,.08,.04],[.96,.055,.028],[1,.035,.02]],top:new c0(4015698),belly:new c0(12962770),light:new N(.3,1,.2).normalize(),eye:{t:.15,up:.12,a:.024,b:.014,tilt:.18,patch:2.3,bulge:.005},iris:new c0(2759956),pupil:new c0(460293),lid:new c0(1975081),glint:new c0(15922680)}});function Dp(i){let e=document.createElement("canvas");e.width=e.height=64;let n=e.getContext("2d"),s=n.createImageData(64,64),o=i,r=()=>(o=o*16807%2147483647)/2147483647,a=Array.from({length:9},()=>[.3+.4*r(),.3+.4*r(),.14+.16*r()]);for(let c=0;c<64;c++)for(let u=0;u<64;u++){let f=(u+.5)/64,h=(c+.5)/64,d=0;for(let[_,m,p]of a){let b=Math.hypot(f-_,h-m)/p;d=Math.max(d,1-b*b)}d=Math.max(0,Math.min(1,d))**1.5;let g=(c*64+u)*4;s.data[g]=s.data[g+1]=s.data[g+2]=255,s.data[g+3]=Math.round(d*255)}return n.putImageData(s,0,0),Ze(e)}function X2({sea:i,from:t,clip:e=null,layers:n=Fp}){let s=new $t,o=[],r=[],a=[1,2,3].map(S=>Dp(S*7919)),l=4242,c=()=>(l=l*16807%2147483647)/2147483647;for(let S of n){let y=2.9*S.dist+60;for(let w=0;w<S.n;w++){let E=(w+c()*.7)/S.n*y-y/2,C=t-S.dist+(c()-.5)*.2*S.dist,M=i+S.dist*(S.up[0]+(S.up[1]-S.up[0])*c()),T=S.dist*(.22+.2*c()),A=8+Math.floor(c()*6),P={x0:E,span:y,sprites:[]};for(let F=0;F<A;F++){let D=c()**1.6,I=(.45-.2*D)*T*(.7+.6*c()),V=new Ni({map:a[F%3],transparent:!0,depthWrite:!1,fog:!1,clippingPlanes:e}),W=new Ps(V),z=(c()-.5)*T;W.position.set(E+z,M+I*.3+D*T*.35,C+(c()-.5)*T*.4),W.scale.set(I,I*.7,1),W.renderOrder=1,s.add(W),o.push({sp:W,up:D}),P.sprites.push([W,z])}r.push(P)}}let u=S=>{for(let y of r){let w=((y.x0-S+y.span/2)%y.span+y.span)%y.span-y.span/2;for(let[E,C]of y.sprites)E.position.x=S+w+C}},f=new c0(329226),h=new c0(16751210),d=new c0(16766624),g=new c0(16054010),_=new c0(7305868),m=new c0,p=new c0;return{group:s,tick:(S,y=null,w=null)=>{let E=S.y,C=Ht.smoothstep(E,-.15,.05),M=1-Ht.smoothstep(E,.02,.35);y&&w&&p.copy(w.col.value).convertLinearToSRGB();for(let{sp:T,up:A}of o)m.copy(g).lerp(d,M*.6).lerp(h,M*M*.7*(1-A)),m.lerp(_,(1-A)*.45),m.lerp(f,1-C),y&&w&&m.lerp(p,1-Math.exp(-T.position.distanceTo(y)/w.dist.value)),T.material.color.copy(m),T.material.opacity=.25+.65*C},drift:u}}var Fp,q2=et(()=>{Kt();On();Fp=[{dist:120,n:9,up:[.03,.07]},{dist:80,n:8,up:[.05,.12]},{dist:50,n:7,up:[.09,.18]}]});function Y2(i){let t=Ht.smoothstep(i.y,-.15,.05),e=1-Ht.smoothstep(i.y,0,.3);go.col.value.copy(Np).lerp(Bp,e*.8).lerp(kp,1-t)}function Fa(i){let t=i.onBeforeCompile;i.onBeforeCompile=(n,s)=>{t?.call(i,n,s),n.uniforms.hazeCol=go.col,n.uniforms.hazeDist=go.dist,n.vertexShader=`varying float vHazeD;
`+n.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
  vHazeD = -mvPosition.z;`),n.fragmentShader=`uniform vec3 hazeCol; uniform float hazeDist; varying float vHazeD;
`+n.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol, 1.0 - exp(-max(vHazeD, 0.0) / hazeDist));`)};let e=t?i.customProgramCacheKey!==qe.prototype.customProgramCacheKey?i.customProgramCacheKey():String(t):"";return i.customProgramCacheKey=()=>`haze|${e}`,i.needsUpdate=!0,i}function j2(i,t,e=null){let n=Fa(new Yt({vertexColors:!0,side:Ft,clippingPlanes:t})),s=new Map,o=new N,r=new N,a=new N,l=new N,c=f=>{if(!s.has(f)){let h=2166136261;for(let d of f)h=Math.imul(h^d.charCodeAt(0),16777619)>>>0;s.set(f,new c0().setHSL(h%360/360,.55,.45+(h>>>9)%20/100))}return s.get(f)};i.updateMatrixWorld(!0);let u=new ut().copy(i.matrixWorld).invert();i.traverse(f=>{if(!f.isMesh)return;let h=f.geometry.index?f.geometry.toNonIndexed():f.geometry.clone(),d=h.attributes.position,g=[],_=new ut().multiplyMatrices(u,f.matrixWorld);h.computeBoundingBox();let m=h.boundingBox.getCenter(new N).applyMatrix4(_),p=new N;for(let b=0;b<d.count;b+=3){o.fromBufferAttribute(d,b).applyMatrix4(_),r.fromBufferAttribute(d,b+1).applyMatrix4(_),a.fromBufferAttribute(d,b+2).applyMatrix4(_),l.subVectors(a,r).cross(r.clone().sub(o)).normalize(),p.copy(o).add(r).add(a).divideScalar(3),l.dot(p.sub(m))<0&&l.negate();let S=`${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)},${l.dot(o).toFixed(2)}`,y=e?e(l,o.clone().add(r).add(a).divideScalar(3)):c(S);g.push(y.r,y.g,y.b,y.r,y.g,y.b,y.r,y.g,y.b)}h.setAttribute("color",new Q0(g,3)),f.geometry=h,f.material=n})}function Op(i,t,e){let n=new Yt({side:Ft,clippingPlanes:i}),s=o=>o.toFixed(4);return n.onBeforeCompile=o=>{o.uniforms.fPal=t,o.uniforms.fSlot=e.big.slot,o.uniforms.fBack=e.big.back,o.uniforms.fFace=e.big.face,o.uniforms.fPanel=e.big.panel,o.uniforms.fSeg=e.big.seg,o.uniforms.fLamp=e.big.lamp,o.uniforms.fSideLamp=e.big.sideLamp,o.vertexShader=`attribute vec3 aN; attribute float aEntry; varying vec3 vFPos; varying vec3 vFN; varying float vFEntry;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  vFPos = position; vFN = aN; vFEntry = aEntry;`),o.fragmentShader=`uniform vec3 fPal[128]; uniform float fSlot; uniform float fBack; uniform float fFace; uniform vec2 fPanel; uniform vec4 fSeg[5]; uniform vec4 fLamp[2]; uniform vec4 fSideLamp[2]; varying vec3 vFPos; varying vec3 vFN; varying float vFEntry;
const float BAY[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
const int PANEL[3] = int[3](50, 52, 54);   /* (the door wall's five panels, top to bottom: blue, deeper blue, blue-violet -- the user's, 2026-12-21) */
const int LIT[15] = int[15](96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 109, 110, 111, 62, 63);   /* (palette 5, lit to shadow: peach to brown, then violet to navy -- darker all along; 14, the mauve-brown, not: a grey band between) */
`+o.fragmentShader.replace("vec4 diffuseColor = vec4( diffuse, opacity );",`
  /* (lit from the sea -- the user's, 2026-12-20: one light, one ramp, LIT, dithered, no bands. By height -- lightest under
     the ceiling -- and by depth: the front in the browns (0..9 down its height), the back -- the door wall -- in the
     violets and navies (10..14), the hall between them a mix of the two, along the ramp; the ceiling, in shadow, its dark
     end -- brown over the front, navy over the back; the chamfers 1 darker than a wall there; the cuts toward black:
     their backs black, their sides the wall's colour dithered three quarters black; the platform's top one warm brown) */
  float h = clamp((vFPos.y - ${s(e.wet)}) / ${s(e.high)}, 0.0, 1.0);          /* (up the hall: 0 at the water) */
  float d = clamp((vFPos.z - ${s(e.zS)}) / (fFace - ${s(e.zS)}), 0.0, 1.0);    /* (in: 0 at the open side, 1 at the door wall) */
  float wall = mix(9.0 * (1.0 - h), 10.0 + 4.0 * (1.0 - h), d);
  float fe = vFEntry, t = -1.0, dark = 0.0; bool pan = false;
  bool halfBlack = fe > 999.5; if (halfBlack) fe -= 1000.0;   /* (a cut's wall: its face's entry, half black -- below) */       /* (t: a place on LIT; fe >= 0 an entry as it is; dark: toward black) */
  if (fe < -0.5 && fe > -1.5) t = wall;                                       /* (a wall's face, the platform's) */
  else if (fe < -3.5 && fe > -4.5) { t = wall; dark = 0.75; }                  /* (a cut's sides) */
  else if (fe < -4.5 && fe > -5.5) t = wall + 1.0;                            /* (the chamfers) */
  else if (fe < -5.5 && fe > -6.5) t = wall;                                  /* (the door wall's face) */
  else if (fe < -7.5 && fe > -8.5) t = mix(8.0, 13.0, d);                     /* (the ceiling) */
  else if (fe < -10.5 && fe > -11.5) {                                        /* (the platform's top: its lines, the stripe into the door) */
    float z = vFPos.z, x = vFPos.x; fe = ${e.deck?56:0}.0;
    ${e.deck?`float w = min(min(fFace - z, ${s(e.deck.xw)} - abs(x)), z - ${s(e.deck.kerb)});   /* (from the door wall, a side wall or the ledge along the edge, the nearest: its foot's strip, a rectangle round the platform -- the user's, 2026-12-21 -- the door wall's fitted face, fFace, not zN: 22 cm before it, its strip was that much narrower than the side walls') */
    ${e.deck.foot.slice().reverse().map(([r,a])=>`if (w < ${s(r)}) fe = ${a}.0;`).join(" ")}
    if (((z > ${s(e.deck.a[0])} && z < ${s(e.deck.a[1])}) || (z > ${s(e.deck.b[0])} && z < ${s(e.deck.b[1])})) && abs(x) < ${s(e.deck.x1)}) fe = 78.0;
    if (abs(x) >= ${s(e.deck.x0)} && abs(x) < ${s(e.deck.x1)} && z > ${s(e.deck.a[0])} && z < ${s(e.deck.b[1])}) fe = 78.0;   /* (the lines' ends joined before the side walls: a rectangle) */
    if (abs(x) < ${s(e.deck.dx)} && z >= ${s(e.deck.b[0])} && z < ${s(e.deck.z1)}) {
      float u = (z - ${s(e.deck.b[1])}) / ${s(e.deck.z1-e.deck.b[1])};
      fe = 78.0;
      ${e.deck.cut.slice(0,-1).map(([r,a],l)=>`if (u >= ${s(r)}) fe = ${e.deck.cut[l+1][1]}.0;`).join(" ")}
    }`:""}
  }
  else if (fe < -11.5 && fe > -13.5) {                                       /* (a ceiling panel, a side wall's: the corridor's ceiling lamp -- CEIL_BANDS) */
    bool side = fe < -12.5;   /* (a side wall's: in its plane z, y; the ceiling's x, z) */
    vec2 p = side ? vFPos.zy : vFPos.xz;
    /* (across, then along the hall -- the ceiling's x, z; a side wall's y, z: fSideLamp y0 y1 z0 z1 -- the nearer of the two by the second) */
    vec4 A = side ? fSideLamp[0] : fLamp[0], B = side ? fSideLamp[1] : fLamp[1];
    vec2 pp = side ? vec2(p.y, p.x) : p;
    vec4 L = abs(pp.y - 0.5 * (B.z + B.w)) < abs(pp.y - 0.5 * (A.z + A.w)) ? B : A;
    float d = min(min(pp.x - L.x, L.y - pp.x), min(pp.y - L.z, L.w - pp.y)) / ${(Un*xl.px).toFixed(6)};
    vec2 g = floor(p / ${Un.toFixed(6)});
    fe = ${xl.middle}.0;
    ${(()=>{let r=0;return xl.bands.map(([a,l])=>(r+=a,`if (d < ${r.toFixed(1)}) fe = ${Array.isArray(l)?`(mod(g.x + g.y, 2.0) < 0.5 ? ${l[0]}.0 : ${l[1]}.0)`:`${l}.0`};`)).reverse().join(" ")})()}
  }
  else if (fe < -9.5) { pan = true; t = 0.0; }                                /* (the door wall's panels: PANEL, top down -- below, on their own squares) */
  else if (fe < -8.5) t = 14.0;                                               /* (under the platform) */
  else if (fe < -0.5) fe = 0.0;                                               /* (a cut's back: black) */
  vec3 col = fPal[int(fe + 0.5)];
  if (t >= 0.0) {
    t = clamp(t, 0.0, pan ? 2.0 : 14.0);
    vec3 an = abs(vFN);
    vec2 q = (an.x > 0.7 ? vFPos.zy : an.y > 0.7 ? vFPos.xz : vFPos.xy) / ${Un.toFixed(6)};
    if (pan) {
      /* (a panel's squares fitted to it -- the user's, 2026-12-21: across, a whole number of them from groove to groove
         (fSeg: x0, x1, n), up, a whole number from the outline's foot to its top (fPanel: y0, y1; its count in fSeg[0].w);
         each row one place on the gradient, its middle's: the dither's rows on the panel's) */
      vec4 sg = fSeg[0];
      for (int k = 1; k < 5; k++) if (vFPos.x >= fSeg[k].x) sg = fSeg[k];
      float ny = fSeg[0].w;
      q = vec2((vFPos.x - sg.x) / (sg.y - sg.x) * sg.z, (vFPos.y - fPanel.x) / (fPanel.y - fPanel.x) * ny);
      t = 2.0 * (1.0 - clamp((floor(q.y) + 0.5) / ny, 0.0, 1.0));
    }
    float fr = floor(fract(t) * 4.0) / 4.0;        /* (a quarter, half, three quarters of the next) */
    int i0 = int(floor(t)), i1 = min(i0 + 1, pan ? 2 : 14);
    vec3 cA = fPal[pan ? PANEL[i0] : LIT[i0]], cB = fPal[pan ? PANEL[i1] : LIT[i1]];
    vec2 g = floor(q); float b = BAY[int(mod(g.y, 4.0)) * 4 + int(mod(g.x, 4.0))] / 16.0;
    float w = max(fwidth(q.x), fwidth(q.y));
    /* (from the dither to the blend over a range of square sizes, not at one -- a hard line across a wall seen at a slant
       where it switched at 0.6, the user's, 2026-12-21) */
    float sm = smoothstep(0.4, 0.8, w);
    col = mix(b < fr ? cB : cA, mix(cA, cB, fr), sm);
    if (dark > 0.0) col = mix(fract(b + 0.53125) < dark ? fPal[0] : col, mix(col, fPal[0], dark), sm);   /* (black over it, dithered: the threshold shifted, not the ramp's pattern) */
  }
  if (halfBlack) col = pow(pow(col, vec3(1.0 / 2.2)) * 0.5, vec3(2.2));   /* (half way to black as the screen shows it: in its gamma) */
  vec4 diffuseColor = vec4(col, opacity);`)},n.customProgramCacheKey=()=>"pierPixel|lit",Fa(n)}function $2(i,t,e,n=()=>0){i.updateMatrixWorld(!0);let s=new ut().copy(i.matrixWorld).invert(),o=new N,r=new N,a=new N,l=new N,c=new N,u=[];i.traverse(d=>{d.isMesh&&u.push(d)});let f=new Map,h=[];for(let d of u){let g=new ut().multiplyMatrices(s,d.matrixWorld),_=new ut().copy(d.parent.matrixWorld).invert().multiply(i.matrixWorld),m=(d.geometry.index?d.geometry.toNonIndexed():d.geometry.clone()).applyMatrix4(g);m.computeBoundingBox();let p=m.boundingBox.getCenter(new N),b=m.attributes.position,S=[];for(let y=0;y<b.count;y+=3){o.fromBufferAttribute(b,y),r.fromBufferAttribute(b,y+1),a.fromBufferAttribute(b,y+2),l.subVectors(a,r).cross(r.clone().sub(o));let w=l.length()/2;l.normalize(),c.copy(o).add(r).add(a).divideScalar(3),l.dot(c.clone().sub(p))<0&&l.negate();let E=`${d.id}|${l.x.toFixed(2)},${l.y.toFixed(2)},${l.z.toFixed(2)},${l.dot(o).toFixed(2)}`;f.has(E)||f.set(E,{n:l.clone(),sum:new N,area:0});let C=f.get(E);C.sum.addScaledVector(c,w),C.area+=w,S.push(E)}h.push({o:d,g:m,tris:S,toParent:_})}for(let d of f.values())d.mid=d.sum.divideScalar(Math.max(d.area,1e-9)),d.role=e(d.n,d.mid),d.entry=n(d.role,d.mid,d.n);for(let{o:d,g,tris:_,toParent:m}of h){let p=[],b=[],S=[];for(let y of _){let w=f.get(y);for(let E=0;E<3;E++)p.push(w.role),b.push(w.n.x,w.n.y,w.n.z),S.push(w.entry)}g.setAttribute("aRole",new Q0(p,1)),g.setAttribute("aN",new Q0(b,3)),g.setAttribute("aEntry",new Q0(S,1)),g.deleteAttribute("color"),d.geometry.dispose(),d.geometry=g,d.material=t,d.matrix.copy(m),d.matrix.decompose(d.position,d.quaternion,d.scale)}}function K2(i,t,e){let n=Na,s=new $t,o=-i,r=o-n.deck,a=r+n.h,l=n.stand-.1,c=l-n.d,u=-n.w/2,f=n.w/2,h=l-.8,d=[0,1,2,3,4].map(()=>new Me(new N(0,0,-1),1e9)),g={x0:-1.35,x1:1.35,y0:o-.05,y1:o+3.15,z:n.stand},_=Y=>{let j=new Yt({color:Y,side:Ft,clippingPlanes:d});return Fa(j)},m=(Y,j,g0,U0,B0,v,L)=>{let k=new ft(new je(j-Y,U0-g0,v-B0),L);return k.position.set((Y+j)/2,(g0+U0)/2,(B0+v)/2),s.add(k),k},p=Y=>new c0(Y),b=[p(5913897),p(7227953),p(8608058)],S=[p(4938356),p(6053747),p(6182e3),p(5462630)],y=(Y,j)=>{let g0=Math.max(0,Math.min(1,j))*(Y.length-1),U0=Math.min(Y.length-2,Math.floor(g0));return Y[U0].clone().lerp(Y[U0+1],g0-U0)},w=_(16777215);w.vertexColors=!0;let E=(Y,j,g0,U0,B0,v,L)=>{let k=i0=>Math.max(1,Math.min(64,Math.ceil(Math.abs(i0)))),B=new ft(new je(j-Y,U0-g0,v-B0,k(j-Y),k(U0-g0),k(v-B0)),w);B.position.set((Y+j)/2,(g0+U0)/2,(B0+v)/2),s.add(B);let O=B.geometry,q=O.attributes.position,Q=[];for(let i0=0;i0<q.count;i0++){let u0=L(q.getX(i0)+B.position.x,q.getY(i0)+B.position.y,q.getZ(i0)+B.position.z);Q.push(u0.r,u0.g,u0.b)}return O.setAttribute("color",new Q0(Q,3)),B},C=Y=>(Y-c)/(l-c),M=(Y,j,g0)=>y(b,.25+.6*(1-C(g0))*Math.max(0,(j-r)/n.h)),T=(Y,j,g0)=>{let U0=C(g0);return U0<.3?y(b,1-U0/.3*.6):b[1].clone().lerp(y(S,(U0-.3)/.7),Math.min(1,(U0-.3)/.35))},A=(Y,j)=>y(S,1-(j-D)/(a-D)),P=_(7040626),F=.5,D=r,I=2,V=n.stand+.65,W={deep:.1,frame:.1,cornerDown:2,cornerIn:4,side:2,from:4.5,under:2,blocks:{gap:2,wide:5}},z=n.stand-.01,K=new $t;s.add(K);let X=null,Z=null,J={light:p(15454975),mid:p(8806802),dark:p(5587277)},m0={wall:J.mid,cut:J.dark,ceiling:J.mid.clone().lerp(J.dark,.3),chamfer:J.mid.clone().lerp(J.light,.15),deck:J.mid.clone().lerp(J.light,.35),deckFace:J.mid.clone().lerp(J.dark,.35)},A0=l,ot=null,j0={value:Array.from({length:128},()=>new c0)},k0={slot:{value:-1e9},back:{value:1e9},face:{value:1e9},panel:{value:new I0(0,1)},seg:{value:[0,1,2,3,4].map(()=>new gt(0,1,1,1))},lamp:{value:[0,1].map(()=>new gt(0,0,0,0))},sideLamp:{value:[0,1].map(()=>new gt(0,0,0,0))}},t0={half:Da.walk.floor/2,lines:Da.walk.lines,door:.32,kerb:Da.walk.kerb,top:Da.walk.top,ramp:[[16,78],[4,79],[5,81],[2,82],[3,85]],end:1.4,apart:.16,foot:[[1,61],[1,56],[1,54],[2,49],[1,50],[3,51],[1,52],[1,54]],footPx:2},r0=Y=>Math.round(Y/Un)*Un,R0=(()=>{let Y=t0,j=r0((Y.lines[1]-Y.lines[0])*Y.half),g0=r0((Y.lines[0]+Y.lines[1])/2*Y.half),U0=r0(g0-j/2)+r0(Y.apart),B0=U0+j,v=Y.ramp.reduce((Q,[i0])=>Q+i0,0),L=0,k=0,B=Y.foot.map(([Q,i0])=>[k+=Q*Y.footPx*Un,i0]),O=r0(f-Y.end),q=O-j;return{a:[-B0,-U0],b:[U0,B0],x0:q,x1:O,xw:f,kerb:l-n.platform+Y.top,dx:r0(Y.door/2),z0:B0,z1:l,edge:l-n.platform,foot:B,cut:Y.ramp.map(([Q,i0])=>[(L+=Q)/v,i0])}})(),W0=Op(d,j0,{big:k0,wet:r,high:n.h,zS:c,deck:R0}),b0=(Y,j)=>Math.abs(Y-j)<.005,$0=(Y,j)=>{let g0=Math.abs(Y.x),U0=Math.abs(Y.y),B0=Math.abs(Y.z),v=j.y>a-a0.down-.01;if(j.y>o-.01&&j.y<o+t0.kerb+.01&&j.z>R0.edge-.01&&j.z<R0.edge+t0.top+.01){if(Y.y>.99)return 12;if(Y.z<-.99)return 9;if(Y.y>-.99)return 13}return g0>.99?b0(Math.abs(j.x),f)||Math.abs(j.x)>f+I-.01?0:Math.abs(j.x)>f-.5?1:4:U0>.99?b0(j.y,a)?5:b0(j.y,o)&&Y.y>0?8:b0(j.y,o-n.slabThick)&&Y.y<0?10:j.y>a&&Y.y<0?6:Y.y<0&&b0(j.y,a-W.under)&&j.z>A0-.01?11:Y.y<0?2:3:B0>.99?b0(j.z,A0)||b0(j.z,c)?0:b0(j.z,l-n.platform)?9:j.z>A0+.01&&Y.z<0?1:4:B0<.01&&j.z<l-.5&&v&&Math.abs(j.z-k0.back.value)<h0.high/2-.01||B0<.01&&v&&Math.abs(j.z-(A0-h0.high/2))<h0.high/2-.01?1:B0<.01&&j.z<l-.5&&v?7:Y.y<-.2?2:Y.y>.2?3:4},Vt={F:{wall:19,chamfer:22,ceil:24},M:{wall:17,chamfer:20,ceil:22},B:{wall:109,chamfer:110,ceil:111}},Z0=12,pt=56,bt=59,tt=54,St=58,Gt=Y=>Vt[Y<k0.slot.value?"F":Y<k0.back.value?"M":"B"],se=15,Tt=13,wt=[],H=18,Zt=20,ct=[],R=(Y,j)=>{let g0=ot;if(!g0||Y<=g0.x0||Y>=g0.x1||j<=g0.y0||j>=g0.y1||Y>g0.frame.x0&&Y<g0.frame.x1&&j<g0.frame.y1)return!1;let U0=(B0,v)=>-g0.CD*v*(Y-B0)+g0.CI*(j-(g0.y1-g0.CD))>0;return!(Y<g0.x0+g0.CI&&U0(g0.x0,1)||Y>g0.x1-g0.CI&&U0(g0.x1,-1))},x=Y=>1e3+Y,G=Y=>{let j=(Y-k0.panel.value.x)/(k0.panel.value.y-k0.panel.value.x);return j>2/3?50:j>1/3?52:54},$=(Y,j,g0)=>{let U0=Gt(j.z);if(Y===1||Y===6)return 0;if(Y===10)return 63;if(Y===8)return-11;if(Y===12)return tt;if(Y===13)return St;if(Y===9)return bt;if(Y===5&&ct.some(q=>j.x>q.x0&&j.x<q.x1&&j.z>q.z0&&j.z<q.z1))return-12;if(Y===5&&j.z>k0.back.value&&!ct.some(q=>j.x>q.x0&&j.x<q.x1&&j.z>q.z0&&j.z<q.z1))return Zt;if(Y===5)return U0.ceil;if(Y===7&&j.z>k0.back.value)return H;if(Y===7)return U0.chamfer;if(Y===0&&Math.abs(g0.z)>.99&&b0(j.z,A0))return R(j.x,j.y)?-10:Z0;if(Y===0&&Math.abs(g0.x)>.99&&wt.some(q=>q.lamp&&j.z>q.z0&&j.z<q.z1&&j.y>q.y0&&j.y<q.y1))return-13;if(Y===0&&Math.abs(g0.x)>.99&&j.z>k0.back.value&&!wt.some(q=>j.z>q.z0&&j.z<q.z1&&j.y>q.y0&&j.y<q.y1))return se;let B0=(q,Q)=>wt.some(i0=>!i0.lamp&&q>i0.z0&&q<i0.z1&&Q>i0.y0&&Q<i0.y1);if(Y===0&&Math.abs(g0.x)>.99&&B0(j.z,j.y))return Tt;if(Y===0)return U0.wall;let v=j.x-g0.x*.05,L=j.y-g0.y*.05,k=j.z-g0.z*.05,B=Gt(k),O=k>k0.back.value;return j.y>a-.005?ct.some(q=>v>q.x0&&v<q.x1&&k>q.z0&&k<q.z1)?x(109):x(O?Zt:B.ceil):Math.abs(g0.z)>.99&&j.y>a-a0.down-.01&&Math.abs(j.x)>f-a0.in-.01&&j.z<A0-.005?x(O?H:B.chamfer):j.z>A0-.005?R(j.x-g0.x*.05,j.y-g0.y*.05)?x(G(L)):x(Z0):Math.abs(j.x)>f-.5&&B0(k,L)?x(Tt):Math.abs(j.x)>f-.5&&wt.some(q=>q.lamp&&k>q.z0&&k<q.z1&&L>q.y0&&L<q.y1)?x(109):Math.abs(j.x)>f-.5&&O?x(se):x(B.wall)},e0=(Y,j)=>{let g0=Math.abs(Y.x),U0=Math.abs(Y.y),B0=Math.abs(Y.z);return g0>.99?b0(Math.abs(j.x),f)?m0.wall:m0.cut:U0>.99?b0(j.y,a)?m0.ceiling:b0(j.y,o)?m0.deck:m0.cut:B0>.99?b0(j.z,A0)||b0(j.z,c)?m0.wall:b0(j.z,l-n.platform)?m0.deckFace:m0.cut:B0<.01&&j.z<l-.5&&j.y>a-a0.down-.01?m0.chamfer:m0.cut},a0={down:2.5,in:5},h0={at:[2,7],high:.1,deep:.1},n0=(Y,j,g0=l)=>{for(let F0 of[...K.children])K.remove(F0),F0.geometry.dispose();let U0=F0=>(s.remove(F0),K.add(F0),F0),B0=-Y,v=Y,L=o+j,k=Math.min(l,g0-.002),B=V;Object.assign(g,{x0:B0-.05,x1:v+.05,y1:L+.05});let O=k+W.deep,q=W.frame,Q={x0:u+W.side,x1:f-W.side,y0:r+W.from,y1:a-W.under},i0=F0=>[...new Set(F0.map(O0=>Math.round(O0*1e4)/1e4))].sort((O0,yt)=>O0-yt),u0=(F0,O0,yt)=>F0>yt.x0&&F0<yt.x1&&O0>yt.y0&&O0<yt.y1,M0=(F0,O0,yt,At=()=>!1)=>{let Lt=i0([u-I,f+I,...yt.flatMap(at=>[at.x0,at.x1])]),Dt=i0([D,a,...yt.flatMap(at=>[at.y0,at.y1])]);for(let at=0;at+1<Dt.length;at++){let re=(Dt[at]+Dt[at+1])/2,Jt=null;for(let Fe=0;Fe+1<Lt.length;Fe++){let ls=(Lt[Fe]+Lt[Fe+1])/2,Xa=At(ls,re)||!yt.some(qa=>u0(ls,re,qa));if(Xa&&Jt===null&&(Jt=Lt[Fe]),(!Xa||Fe+2===Lt.length)&&Jt!==null){let qa=Xa?Lt[Fe+1]:Lt[Fe];U0(E(Jt,qa,Dt[at],Dt[at+1],F0,O0,A)),Jt=null}}}},L0={x0:B0,x1:v,y0:o,y1:L},w0=W.blocks,f0=.1,ht=[[B0-w0.gap-w0.wide,B0-w0.gap],[v+w0.gap,v+w0.gap+w0.wide]].flatMap(([F0,O0])=>[{x0:F0,x1:F0+f0,y0:Q.y0,y1:Q.y1},{x0:O0-f0,x1:O0,y0:Q.y0,y1:Q.y1}]),H0={x0:B0-q-f0,x1:v+q+f0,y1:L+q+f0},V0=[{x0:Q.x0,x1:Q.x1,y0:Q.y1-f0,y1:Q.y1},{x0:Q.x0,x1:H0.x0,y0:Q.y0,y1:Q.y0+f0},{x0:H0.x1,x1:Q.x1,y0:Q.y0,y1:Q.y0+f0},{x0:Q.x0,x1:Q.x0+f0,y0:Q.y0+f0,y1:Q.y1-f0},{x0:Q.x1-f0,x1:Q.x1,y0:Q.y0+f0,y1:Q.y1-f0}],mt=[{x0:H0.x0,x1:H0.x0+f0,y0:Q.y0,y1:H0.y1},{x0:H0.x1-f0,x1:H0.x1,y0:Q.y0,y1:H0.y1},{x0:H0.x0,x1:H0.x1,y0:H0.y1-f0,y1:H0.y1}],x0=W.cornerDown,it=W.cornerIn,Y0=.3,Xt=[{x0:Q.x0,x1:Q.x0+it+Y0,y0:Q.y1-x0-Y0,y1:Q.y1},{x0:Q.x1-it-Y0,x1:Q.x1,y0:Q.y1-x0-Y0,y1:Q.y1}];M0(k,O,[L0,...V0,...mt,...ht,...Xt]),M0(O,B,[L0]);let Ot=(F0,[O0,yt,At])=>{let Lt=[];for(let Dt=0;Dt<F0.length;Dt++){let at=F0[Dt],re=F0[(Dt+1)%F0.length],Jt=O0*at[0]+yt*at[1]-At,Fe=O0*re[0]+yt*re[1]-At;if(Jt<=0&&Lt.push(at),Jt<0&&Fe>0||Jt>0&&Fe<0){let ls=Jt/(Jt-Fe);Lt.push([at[0]+ls*(re[0]-at[0]),at[1]+ls*(re[1]-at[1])])}}return Lt},He=F0=>{if(F0.length<3)return;let O0=[],yt=[],At=([Dt,at],re)=>{O0.push(Dt,at,re);let Jt=A(Dt,at);yt.push(Jt.r,Jt.g,Jt.b)};for(let Dt of[k,O])for(let at=1;at+1<F0.length;at++)At(F0[0],Dt),At(F0[at],Dt),At(F0[at+1],Dt);for(let Dt=0;Dt<F0.length;Dt++){let at=F0[Dt],re=F0[(Dt+1)%F0.length];At(at,k),At(at,O),At(re,O),At(at,k),At(re,O),At(re,k)}let Lt=new Ct;Lt.setAttribute("position",new Q0(O0,3)),Lt.setAttribute("color",new Q0(yt,3)),Lt.computeVertexNormals(),K.add(new ft(Lt,w))};for(let[F0,O0]of[[Xt[0],1],[Xt[1],-1]]){let yt=O0>0?Q.x0:Q.x1,At=-x0*O0,Lt=it,Dt=Math.hypot(At,Lt),at=At*yt+Lt*(Q.y1-x0),re=[[F0.x0,F0.y0],[F0.x1,F0.y0],[F0.x1,F0.y1],[F0.x0,F0.y1]];He(Ot(re,[-At,-Lt,-at]));let Jt=Ot(re,[At,Lt,at-f0*Dt]);Jt=Ot(Jt,O0>0?[-1,0,-(Q.x0+f0)]:[1,0,Q.x1-f0]),He(Ot(Jt,[0,1,Q.y1-f0]))}U0(E(B0-.3,v+.3,o-.3,L+.3,n.stand+.6,n.stand+.65,A));let cn=Q.y0+f0,vt=Q.y1-f0,It=[Q.x0+f0,...ht.flatMap(F0=>[F0.x0,F0.x1]).sort((F0,O0)=>F0-O0),Q.x1-f0];for(let F0=0;F0<5;F0++){let O0=It[2*F0],yt=It[2*F0+1];k0.seg.value[F0].set(O0,yt,Math.max(1,Math.round((yt-O0)/Un)),Math.max(1,Math.round((vt-cn)/Un)))}k0.panel.value.set(cn,vt),X?.(k),A0=k,k0.face.value=k,ot={...Q,frame:{x0:B0-q,x1:v+q,y1:L+q},CD:x0,CI:it},n.surfaces==="pixel"&&s.userData.hall?$2(K,W0,$0,$):n.surfaces&&s.userData.hall&&j2(K,d,n.surfaces==="palette"?e0:null),Z?.(k,L+q+f0)},o0={behind:4},d0={from:3.5,to:4.5},P0={high:4,long:6,ceilWide:24},_0={at:1,wide:.5,deep:1},y0=c+_0.at,C0=y0+_0.wide;for(let Y of[-1,1]){let j=Y<0?u:f,g0=j+Y*I,U0=j+Y*_0.deep,B0=(i0,u0)=>Math.min(i0,u0),v=(i0,u0)=>Math.max(i0,u0),L=j+Y*h0.deep,k=(i0,u0,M0)=>{E(B0(L,g0),v(L,g0),D,a,i0,u0,M);let L0=D;for(let[w0,f0]of M0.slice().sort((J0,ht)=>J0[0]-ht[0]))E(B0(j,L),v(j,L),L0,w0,i0,u0,M),L0=f0;E(B0(j,L),v(j,L),L0,a,i0,u0,M)},B=[a-a0.down-h0.high,a-a0.down];k(c,y0,[...h0.at.map(i0=>[r+i0-h0.high/2,r+i0+h0.high/2]),B]);let O=C0+o0.behind,q=O+h0.high,Q=a-a0.down;k0.slot.value=(y0+C0)/2,k0.back.value=(O+q)/2;{let i0=r+d0.to-h0.high/2,u0=i0-h0.high/2,M0=i0+h0.high/2,L0=B0(j,L),w0=v(j,L);E(B0(L,g0),v(L,g0),D,a,C0,O,M),E(L0,w0,Q,a,C0,O,M),E(L0,w0,M0,B[0],C0,O,M),E(L0,w0,D,u0,C0,O,M)}E(B0(L,g0),v(L,g0),D,a,O,q,M);{let i0=r+d0.to,u0=B[0],M0=(i0+u0-P0.high)/2,L0=(l-q-2*P0.long)/3,w0=h0.high,f0=[{z0:q,z1:h,y0:B[0],y1:B[1]},{z0:q,z1:h,y0:r+d0.to-w0,y1:r+d0.to},{z0:q,z1:h,y0:r+d0.from,y1:r+d0.from+w0}];for(let V0=0;V0<2;V0++){let mt=q+L0+V0*(P0.long+L0),x0=mt+P0.long,it=M0+P0.high;f0.push({z0:mt,z1:x0,y0:it-w0,y1:it},{z0:mt,z1:x0,y0:M0,y1:M0+w0},{z0:mt,z1:mt+w0,y0:M0+w0,y1:it-w0},{z0:x0-w0,z1:x0,y0:M0+w0,y1:it-w0}),Y<0&&(wt.push({z0:mt+w0,z1:x0-w0,y0:M0+w0,y1:it-w0,lamp:!0}),k0.sideLamp.value[V0].set(M0+w0,it-w0,mt+w0,x0-w0))}Y<0&&wt.push({z0:q,z1:l,y0:r+d0.from+w0,y1:r+d0.to-w0}),E(B0(L,g0),v(L,g0),D,a,q,l,M);let J0=V0=>[...new Set(V0.map(mt=>Math.round(mt*1e4)/1e4))].sort((mt,x0)=>mt-x0),ht=J0([q,h,...f0.flatMap(V0=>[V0.z0,V0.z1])]),H0=J0([D,a,...f0.flatMap(V0=>[V0.y0,V0.y1])]);for(let V0=0;V0+1<ht.length;V0++){let mt=(ht[V0]+ht[V0+1])/2,x0=null;for(let it=0;it+1<H0.length;it++){let Y0=(H0[it]+H0[it+1])/2,Xt=!f0.some(Ot=>mt>Ot.z0&&mt<Ot.z1&&Y0>Ot.y0&&Y0<Ot.y1);if(Xt&&x0===null&&(x0=H0[it]),(!Xt||it+2===H0.length)&&x0!==null){let Ot=Xt?H0[it+1]:H0[it];E(B0(j,L),v(j,L),x0,Ot,ht[V0],ht[V0+1],M),x0=null}}}}E(B0(U0,g0),v(U0,g0),D,a+_0.deep,y0,C0,M)}let N0=u+a0.in,X0=f-a0.in,U=[[N0,N0+h0.high],[X0-h0.high,X0]],v0=C0+o0.behind+h0.high,s0=(l-v0-2*P0.long)/3,p0=P0.ceilWide/2,S0=[0,1].map(Y=>{let j=v0+s0+Y*(P0.long+s0);return[j,j+P0.long]}),l0=(Y,j,g0=[])=>{E(u-I,f+I,a+h0.deep,a+I,Y,j,T);let U0=[...U.map(([k,B])=>({x0:k,x1:B,z0:Y,z1:j})),...g0],B0=k=>[...new Set(k.map(B=>Math.round(B*1e4)/1e4))].sort((B,O)=>B-O),v=B0([u-I,f+I,...U0.flatMap(k=>[k.x0,k.x1])]),L=B0([Y,j,...U0.flatMap(k=>[k.z0,k.z1])]);for(let k=0;k+1<L.length;k++){let B=(L[k]+L[k+1])/2,O=null;for(let q=0;q+1<v.length;q++){let Q=(v[q]+v[q+1])/2,i0=!U0.some(u0=>Q>u0.x0&&Q<u0.x1&&B>u0.z0&&B<u0.z1);if(i0&&O===null&&(O=v[q]),(!i0||q+2===v.length)&&O!==null){let u0=i0?v[q+1]:v[q];E(O,u0,a,a+h0.deep,L[k],L[k+1],T),O=null}}}};l0(c,y0);let T0=h0.high;S0.forEach(([Y,j],g0)=>{ct.push({x0:-p0+T0,x1:p0-T0,z0:Y+T0,z1:j-T0}),k0.lamp.value[g0].set(-p0+T0,p0-T0,Y+T0,j-T0)});let D0=h0.deep*Math.hypot(a0.in,a0.down)/a0.down,_t=[{x0:u+a0.in-D0,x1:f-a0.in+D0,z0:v0-h0.high,z1:v0}];l0(C0,v0,_t),l0(v0,h,S0.flatMap(([Y,j])=>[{x0:-p0,x1:p0,z0:Y,z1:Y+T0},{x0:-p0,x1:p0,z0:j-T0,z1:j},{x0:-p0,x1:-p0+T0,z0:Y+T0,z1:j-T0},{x0:p0-T0,x1:p0,z0:Y+T0,z1:j-T0}])),E(u-I,f+I,a,a+I,l,V,T),E(u-I,f+I,a+_0.deep,a+I,y0,C0,T);let rt=(Y,j,g0,U0,B0=!0)=>{let v=Y<0?u:f,L=v-Y*a0.in,k=a-a0.down,B=[],O=[],q=(u0,M0,L0)=>{B.push(u0,M0,L0);let w0=T(u0,M0,L0);O.push(w0.r,w0.g,w0.b)},Q=Math.max(1,Math.ceil(g0-j));for(let u0=0;u0<Q;u0++){let M0=j+(g0-j)*u0/Q,L0=j+(g0-j)*(u0+1)/Q;q(v,k,M0),q(L,a,M0),q(L,a,L0),q(v,k,M0),q(L,a,L0),q(v,k,L0)}B0&&(q(v,k,j),q(v,a,j),q(L,a,j)),U0&&(q(v,k,g0),q(v,a,g0),q(L,a,g0));let i0=new Ct;i0.setAttribute("position",new Q0(B,3)),i0.setAttribute("color",new Q0(O,3)),i0.computeVertexNormals(),s.add(new ft(i0,w))},ve=v0-h0.high,Ee=(Y,j,g0)=>{let U0=Y<0?u:f,B0=U0-Y*a0.in,v=a-a0.down,L=a0.down/a0.in,k=Math.hypot(a0.in,a0.down),B=U0+Y*h0.deep,O=B0+Y*(h0.deep*k)/a0.down,q=v+h0.deep*k/a0.in-h0.deep*L,Q=[],i0=[],u0=(f0,J0,ht)=>{Q.push(f0,J0,ht);let H0=T(f0,J0,ht);i0.push(H0.r,H0.g,H0.b)},M0=O-Y*h0.deep/L,L0=a+h0.deep;u0(B,q,j),u0(M0,L0,j),u0(M0,L0,g0),u0(B,q,j),u0(M0,L0,g0),u0(B,q,g0);let w0=new Ct;w0.setAttribute("position",new Q0(Q,3)),w0.setAttribute("color",new Q0(i0,3)),w0.computeVertexNormals(),s.add(new ft(w0,w))};for(let Y of[-1,1])rt(Y,c,y0,!0),rt(Y,C0,ve,!0),Ee(Y,ve,v0),rt(Y,v0,h,!1,!0);m(u,f,o-n.slabThick,o,l-n.platform,l,P),m(u,f,o,o+t0.kerb,R0.edge,R0.edge+t0.top,P);let ss=t?t(200):null;ss&&s.add(ss);let So=new Me(new N(0,1,0),0),os=new Yt({vertexColors:!0,side:Ft,clippingPlanes:[...d,So]});Fa(os);let Vn=G2({mat:os,sea:r,from:[-264,c-9],to:[2400,c-9],speed:8,wave:28.8,above:.22,high:.8});s.add(Vn.group);let Gn=2.5*320/(168*1.2),ye=Gn*1.2/320,Wn=l-.012,Ie=.35,bn=0,Le=new ft(new oe(Gn,32*ye+Ie),_(0));Le.position.set(bn,o+.004+168*ye+(32*ye+Ie)/2,Wn),Le.rotation.y=Math.PI,Le.visible=!1,s.add(Le);let tn=new ft(new oe(Gn,112*ye),_(1053720));tn.position.set(bn,o+.004+112*ye,Wn),tn.rotation.y=Math.PI,tn.visible=!1,s.add(tn);let De=new ft(new oe(Gn,56*ye),_(0));De.position.set(bn,o+.004+28*ye,Wn),De.rotation.y=Math.PI,De.visible=!1,s.add(De),s.userData.screen={mesh:tn,back:Le,low:De,w:Gn,px:ye,x:bn,z:Wn-.002,foot:o+.004};let rs=o+.004+168*ye;Z=(Y,j)=>{for(let U0 of[Le,tn,De])U0.position.z=Y-.012;s.userData.screen.z=Y-.014;let g0=Math.max(32*ye+Ie,(j??0)+.05-rs);Le.scale.y=g0/(32*ye+Ie),Le.position.y=rs+g0/2};let _n=X2({sea:r,from:c,clip:d});s.add(_n.group),s.userData.pod=Vn,s.userData.seaClip=So,s.userData.clouds=_n,X=Y=>{let j=h0.high,g0=Y-j,U0=new Set(s.children),B0=[a-a0.down-j,a-a0.down],v=[D,r+d0.from,r+d0.from+j,r+d0.to-j,r+d0.to,B0[0],B0[1],a],L=new Set([1,3,5]);for(let B of[-1,1]){let O=B<0?u:f,q=O+B*h0.deep;for(let Q=0;Q+1<v.length;Q++)L.has(Q)||E(Math.min(O,q),Math.max(O,q),v[Q],v[Q+1],h,g0,M);rt(B,h,g0,!0,!1),Ee(B,g0,Y)}let k=h0.deep*Math.hypot(a0.in,a0.down)/a0.down;l0(h,g0),l0(g0,Y,[{x0:u+a0.in-k,x1:f-a0.in+k,z0:g0,z1:Y}]),l0(Y,l);for(let B of[...s.children])U0.has(B)||(s.remove(B),K.add(B))},n0(1.35,3.15);let en=new $t;s.add(en);for(let Y of[...s.children])Y!==en&&Y!==ss&&Y!==Vn.group&&Y!==_n.group&&Y!==tn&&Y!==Le&&Y!==De&&en.add(Y);s.userData.hall=en,n.surfaces==="pixel"?$2(en,W0,$0,$):n.surfaces&&j2(en,d,n.surfaces==="palette"?e0:null);let as=y2({wet:r,clip:d,walls:[{a:[u,c],b:[u,l],n:[1,0]},{a:[f,l],b:[f,c],n:[-1,0]},{a:[f,l],b:[u,l],n:[0,-1]},{a:[u-I,c],b:[u,c],n:[0,-1]},{a:[f,c],b:[f+I,c],n:[0,-1]},{a:[u-I,l],b:[u-I,c],n:[-1,0]},{a:[f+I,c],b:[f+I,l],n:[1,0]}]});return en.add(as.group),s.userData.mist=as,s.userData.setPalette=Y=>{for(let j=0;j<128;j++)j0.value[j].setRGB(Y[3*j]/255,Y[3*j+1]/255,Y[3*j+2]/255,jt)},s.userData.portal={clip:d,doorway:g},s.userData.fitDoor=n0,s.userData.inside=n.stand,s.userData.closed=!0,s.userData.pier={wet:r,foot:o,zN:l,zS:c},s}var Da,go,Np,Bp,kp,bg,_g,Na,Un,xl,Z2=et(()=>{M2();Kt();gl();W2();q2();hl();On();Da={picture:50,glass:[52,52],pillar:[10,52],flare:{above:3,power:2.6},landing:15,edge:.3,floorShade:{strip:.169},liftDoor:{w:2.5,h:3.12,deep:1,set:.8},kerbEntries:{face:100,top:99,side:103,under:102},pal:null,walk:{floor:5.3,lines:[.476,.596],kerb:.2,top:.2,parts:6,joint:.1,first:1.2},horizon:90,stand:2.5,outlook:200},go={col:{value:new c0(.6,.7,.8)},dist:{value:900}},Np=new c0(12176864),Bp=new c0(14263436),kp=new c0(724504);bg={eyeY:{value:0},range:{value:100},col:{value:new c0(12043216)},sky:{value:1},tint:{value:new N(1,1,1)}},_g={value:new N(1,1,1)},Na={w:36,d:21,h:12,deck:3,platform:7,slabThick:1,slab:.5,stand:3.66,surfaces:"pixel",palette:"5"};Un=8/250,xl={bands:[[1,109],[1,22],[1,25],[1,28],[1,31],[2,33]],middle:37,px:4}});var J2=et(()=>{});var Q2,vl,th=et(()=>{Kt();On();Q2={_BLUM1:"alcove",_BLUM5:"alcove",_BLUM7:"alcove",_BLUM8:"alcove",_BLUM9:"alcove",_BLUME2:"alcove"},vl={gmod02:{...Q2,_AMPH2:"alcove",_ASCHE:"alcove",_FEUER:"stand",_BLUM3:"stand",_TEIL1:"stand",_SEULE:"pole",_BLUM6:"wall",_OSKAR:"wall",_AQUA:"window",SNACK:"box",TUSSI:"niche"},gmod01:{...Q2,_BLUM6:"alcove",_AMPH1:"alcove",_AMPH2:"alcove",_OSKAR:"alcove",TUSSI:"window",_ISCHE:"window",_FEUER:"wall",_AQUA:"wall",_ASCHE:"wall",_SEULE:"wall",_BLUM3:"wall",_TEIL1:"stand",SNACK:"box"}}});var eh=et(()=>{});var Ji,nh=et(()=>{Ji=[233,-996,461,500,249,2338,551,550,276,-8565,570,590,281,11204,559,1200,352,-5852,568,485,366,5077,206,1400,400,10324,227,720,394,3179,553,510,408,-4885,542,720,411,-7984,388,500,438,1945,551,1200,450,8041,503,720,438,-14351,528,520,492,-2700,489,645,505,-4852,541,425,512,-6132,525,690,531,-3131,525,425,578,2650,283,2600,590,7162,572,750,637,3527,480,320,631,-1358,512,305,581,-14834,577,350,639,-3304,444,305,654,1540,579,750,650,-1670,575,1200,705,-5488,567,425,740,10740,574,520,746,6751,461,950,800,6420,452,950,848,-1540,356,485,876,-11323,423,615,906,5744,579,425,899,1429,537,455,922,6627,518,675,901,-12152,551,1200,939,-5058,518,550,950,-3501,512,275,1059,9079,557,2e3,1082,10792,540,1200,1095,9258,574,1200,1108,339,577,550,1124,-13483,280,580,1147,-7384,239,500,1143,-7624,394,825,1224,3123,506,305,1232,7748,517,950,1219,-5761,481,290,1241,-6966,543,350,1314,5193,523,825,1311,-691,572,350,1326,-4152,519,875,1328,-8415,569,720,1386,9516,473,1400,1383,9222,560,470,1371,-8518,477,1e3,1376,-10988,437,1200,1377,-10990,454,950,1440,10984,416,2800,1422,3542,538,500,1414,1214,567,1200,1428,-11001,509,1e3,1470,-5159,555,470,1504,-9141,557,705,1538,-627,520,630,1577,9454,508,1600,1591,10529,579,900,1557,-8378,551,660,1605,7765,513,425,1613,9407,366,2600,1609,5885,436,2e3,1630,6178,548,580,1629,-4323,557,520,1682,5116,437,540,1709,8614,543,395,1716,5386,327,455,1742,3742,536,500,1768,9868,223,500,1794,6887,533,520,1835,8816,480,2600,1803,-8043,459,520,1823,-9861,570,875,1897,8207,494,875,1853,-11426,539,660,1902,-3139,204,510,1939,8354,567,2e3,1892,-10029,436,1e3,1992,13088,566,950,1951,8427,454,2e3,1928,-1852,476,500,1976,9638,542,950,1952,-3841,524,735,2084,13063,541,1400,1997,-8299,580,590,2016,-3931,550,570,2031,2701,538,290,2052,2090,550,520,2066,4235,406,485,2082,-3152,570,455,2142,10091,344,615,2095,-3791,557,1200,2111,922,575,470,2131,8896,489,1200,2124,1324,443,440,2137,2957,507,630,2174,7170,453,2e3,2157,-2367,559,425,2213,11213,539,600,2187,-1858,519,645,2120,-13077,507,425,2395,14610,562,900,2212,-8899,522,720,2316,10668,482,630,2298,-4190,546,470,2313,-200,477,350,2400,10293,483,470,2382,3349,574,975,2340,-10973,570,290,2398,4124,547,485,2474,10597,247,3e3,2472,10329,463,520,2478,10535,555,1200,2445,-1966,531,440,2476,6719,387,875,2400,-12135,545,470,2496,4087,442,520,2524,5060,542,540,2563,-1986,561,530,2557,-5124,431,1600,3e3,15055,425,470,2675,-6792,559,500,2741,5551,550,1200,2724,-5507,550,950,2746,1377,428,500,2751,-844,543,500,2741,-8098,536,520,2840,2609,568,690,2866,3748,534,975,2866,3746,556,1e3,2884,-1717,558,975,2979,9585,517,550,2883,-8154,331,520,2968,7669,503,925,2991,10169,579,1400,2965,3620,555,925,2983,986,552,750,2958,-7241,521,925,2937,-10782,537,550,3154,13906,564,925,2993,-1777,345,485,3033,8245,425,1600,3083,12004,529,1e3,3043,6217,206,350,2984,-9642,392,1800,3046,3431,555,600,3068,7345,565,630,3068,4443,580,395,3117,11205,555,1200,3102,9625,433,825,3128,11348,557,1200,3103,5485,516,750,3118,3671,466,520,3127,5252,451,500,3218,4291,465,500,3217,1322,524,825,3246,-1383,513,675,3265,-170,570,675,3281,-7947,496,630,3343,-436,541,550,3306,-12021,486,660,3395,631,516,925,3494,10163,498,750,3467,4758,476,925,3540,5016,523,425,3593,7946,488,500,3651,6583,558,950,3750,11891,474,500,3666,-1428,360,500,3744,10513,268,875,3695,-7242,542,500,3736,-2548,490,470,3764,3346,538,720,3783,3358,550,485,3825,7925,483,675,3790,-2279,566,750,3795,-5680,579,360,6624,15580,202,645,3856,-7560,341,350,3931,8204,527,500,3910,-3775,512,975,3935,1072,484,440,3992,2678,362,530,4077,10180,570,500,3982,-8565,395,500,4099,10338,471,510,4055,-6434,551,500,4089,-1226,576,580,4129,-2736,563,925,4299,12748,528,520,4185,3043,580,750,4224,7227,409,630,4188,-2688,542,470,4282,10119,556,550,4195,-5220,569,720,4237,2119,557,750,4276,8487,357,455,4335,7747,498,520,4264,-9990,46,2400,4314,-3713,558,900,4392,7557,561,775,4389,7082,494,1400,4465,11876,559,1e3,4491,12326,518,1200,4441,7437,495,590,4354,-9808,576,425,4426,958,444,455,4453,6152,564,1200,4509,10568,578,1400,4439,-1977,575,675,4472,3538,524,485,4523,8847,407,2600,4457,-5642,525,500,4453,-6428,572,975,4482,-644,499,455,4442,-10610,571,470,4472,-9379,552,615,4541,-2782,350,520,4599,1598,426,520,4701,11144,563,500,4625,-1001,534,440,4610,-4372,531,735,4629,-8869,549,305,4630,-9341,504,975,4743,5706,579,630,4253,-14795,569,520,4782,-1865,467,705,4886,9625,552,2800,4894,8865,579,1200,4863,-1804,373,500,4991,11113,338,2400,4943,7109,540,485,4934,5162,341,660,4954,3368,483,1200,4954,3367,475,975,4925,-2955,580,750,5061,11988,499,1400,4955,556,462,500,5002,3632,264,875,4959,-8081,441,290,5068,6502,567,500,4990,-7417,511,925,5055,4115,574,485,5120,3110,510,485,5091,-3932,485,440,5060,-9007,370,520,5220,11279,526,1e3,5173,8588,569,500,5146,4118,479,750,5015,-11807,469,520,5112,-8270,483,520,5321,12376,454,925,5386,12640,398,950,5460,13488,538,750,5226,-3635,541,335,5236,-3679,400,350,5256,-1488,551,305,5221,-7336,557,485,5367,11238,558,1400,5336,9510,504,1400,5182,-10746,286,750,5477,13285,522,520,5290,-5236,535,550,5325,482,523,925,5325,482,433,1e3,5365,5809,550,950,5310,-7804,514,425,5406,7388,226,455,5407,7388,484,1400,5395,4527,563,630,5375,22,543,875,5396,-716,562,425,5432,-5113,469,1200,5522,3953,503,950,5549,4095,200,470,5615,10197,567,975,5606,6608,482,875,5652,6106,300,875,5647,4527,498,720,5711,6814,563,1200,5700,3403,570,305,5731,1496,563,600,5776,5289,494,550,5813,7720,483,455,5830,8913,531,520,5795,3702,527,675,5806,2667,571,350,5803,1544,437,540,5794,-418,554,630,5799,-5362,528,1200,5931,5822,528,1e3,5924,4500,579,660,5922,4371,558,660,5980,5973,487,600,6021,10105,575,455,5991,5907,401,975,5977,-1121,551,520,5858,-11841,555,335,6027,3473,562,975,6077,8269,530,975,6022,307,558,600,5956,-8991,356,1400,6063,4999,503,950,5911,-11824,569,470,6080,-520,304,245,6151,8753,559,1200,6211,9747,517,950,6193,69,528,320,6205,-154,542,750,6197,-1881,546,750,6301,8728,519,520,6220,-4157,520,600,6354,8775,471,440,6319,1852,547,1600,6185,-11983,409,925,6504,11764,452,875,6368,-2145,489,1200,6434,5550,554,485,6322,-10526,535,720,6234,-12854,501,485,6465,5178,529,750,6465,1477,428,1200,6413,-8326,425,2e3,6459,-5901,514,950,6637,6309,515,425,6611,396,525,455,6639,-181,535,570,6636,-2661,475,690,6896,12709,516,520,6877,11475,578,425,6791,6512,571,455,6713,-4928,490,1200,6797,6054,535,305,6751,-1372,575,440,6801,976,486,520,6852,5980,530,290,6807,-1367,553,350,6834,2172,568,645,6814,-5244,575,520,6881,-593,565,550,6849,-6035,579,550,6930,3833,543,825,7321,14215,578,520,6618,-13807,528,520,6868,-9170,531,850,6959,57,407,2600,6962,-2072,484,675,7011,4723,530,925,6990,-1650,578,660,7114,9618,577,1600,7079,7015,491,615,6973,-7486,475,950,7035,-121,571,645,7085,3493,569,1e3,7010,-6956,411,500,7165,8592,412,630,7160,7731,543,600,7132,4836,466,2400,7010,-9521,521,690,7125,565,347,925,6963,-11915,411,1200,7180,2672,577,1200,7093,-8866,541,600,7161,-2419,425,1600,7198,2172,518,825,7197,1765,427,750,7204,-3242,447,660,7326,5105,451,485,7504,12023,580,675,7219,-11119,574,520,7448,9756,376,455,7387,3048,522,1800,7223,-11801,484,950,7417,4758,363,1400,7443,6688,423,720,7378,-5656,446,500,7484,6119,453,425,7413,-4877,539,1e3,7483,2632,549,1600,7463,-3666,475,500,7447,-6227,547,425,7375,-10962,526,950,7603,9209,395,560,7580,6691,533,690,7677,10737,559,690,7587,-8707,400,245,7698,3146,563,660,7438,-13102,475,455,7736,5574,511,1200,7698,-1553,389,485,7707,-648,517,975,7770,3607,580,675,7800,6922,470,950,8121,13861,549,335,7813,6141,493,470,7740,-4165,545,875,7847,8242,547,550,7820,3725,463,950,7820,3725,463,950,7892,9137,528,1600,7797,-486,523,950,7842,1555,470,1800,7778,-7035,324,900,7779,-7034,435,975,7840,-430,556,1200,7837,-4411,571,720,7905,-1337,575,500,7801,-11183,499,925,7958,760,561,1600,7953,714,253,335,8063,9339,293,520,7972,-1341,532,500,8096,9897,476,510,7958,-4123,409,900,8080,6779,339,290,8040,-1327,526,800,8133,2302,562,455,8375,12984,487,950,8012,-10426,511,750,8140,-1063,527,305,8210,7148,212,1400,8250,8659,405,600,7952,-12549,553,2400,8268,7829,380,500,8273,5075,572,1400,8347,6914,463,485,8361,3443,435,470,8388,4757,579,1200,8397,1163,556,485,8741,13567,545,850,8411,-209,506,630,8381,-5059,387,630,8543,9973,579,1e3,9265,14820,561,570,8561,8890,503,540,8523,5333,552,975,8504,3673,489,975,8402,-10005,574,400,8183,-13786,557,720,8630,7684,547,1400,8545,-1539,480,875,8726,11458,484,2600,8667,8765,515,2400,8689,8743,503,2e3,8671,5973,482,470,8656,-162,538,510,8655,-3929,488,540,8699,588,483,550,8669,-3239,571,750,8741,5070,447,470,8790,7562,495,925,8706,-3797,369,305,8708,-4210,561,320,8780,3691,528,2e3,8629,-10921,554,580,8775,642,569,520,8724,-7517,427,520,8931,11272,523,350,8649,-10909,524,590,8867,8589,529,2e3,8823,4818,552,550,8847,3620,509,455,8788,-4125,552,540,8915,8702,179,675,8923,5853,561,1e3,8915,4315,550,440,8550,-13507,552,690,8937,1576,360,540,9078,8563,498,2e3,9122,10462,421,1200,9114,8700,558,1800,9039,1699,374,1200,9159,10276,454,1e3,9091,5901,561,950,9135,8641,467,2400,9163,9678,509,975,9076,-1970,573,470,9188,8377,436,455,9056,-6228,571,470,9181,1979,514,1e3,9146,-2212,559,875,9256,8382,547,1400,9201,2258,411,500,9269,8038,531,690,9190,-886,473,1200,9159,-7441,578,875,9276,1636,577,1200,9136,-10985,472,675,9291,-1651,373,470,9446,8411,423,2e3,9328,-3776,427,1400,9276,-8793,568,470,9423,-1954,557,530,9459,103,571,510,9437,-3049,523,1200,9463,70,428,615,9693,11033,510,305,9473,-7029,458,485,9162,-13675,570,520,9718,10467,576,455,9649,6559,557,1600,9593,534,557,540,9627,-909,553,1200,9727,8340,301,2e3,9703,5928,497,3e3,9862,11729,580,750,9700,3438,569,1200,9863,11056,480,600,9788,5635,383,2800,9797,6363,559,950,9697,-5574,500,2e3,9826,7431,377,675,9741,-1704,354,500,10002,12369,544,950,9755,-1830,560,875,9809,4239,546,1600,9861,7973,566,1800,9812,4209,370,1800,9723,-6512,459,470,9825,4335,564,1400,9827,4270,430,1800,9796,-203,525,1600,10051,12450,463,950,9854,4253,387,1400,9815,-52,555,440,9857,4286,576,1400,9847,1056,535,2400,10015,11436,447,320,9875,4180,418,1800,9867,-2112,442,320,9926,4207,287,1600,9829,-8266,573,485,9964,4088,545,1400,9898,-4058,423,705,9960,1945,507,2400,9783,-11311,385,470,10039,7848,566,580,10016,5776,511,925,9999,4198,363,1400,1e4,4213,509,1400,9934,-4167,524,950,9945,-5265,554,540,10049,4464,526,950,9974,-6566,540,975,9974,-6566,473,1200,10118,5997,577,2800,10198,10119,580,875,10012,-6318,417,510,10195,8491,576,500,10123,1141,567,2e3,10153,-936,548,1400,10216,5565,285,2800,10360,11008,503,1200,10347,10666,500,455,10296,8355,537,1800,9915,-12957,324,320,10324,8848,528,675,10223,-516,479,520,10198,-4296,465,1800,10195,-6062,511,1800,10318,6123,549,2800,10335,3923,563,720,10227,-7044,571,500,10378,6983,289,3e3,10427,6247,404,3900,10910,14085,510,520,10386,-2358,295,350,10450,-2195,560,425,10502,2180,347,2400,10469,-4192,466,1800,10666,10325,506,750,10549,1745,567,2e3,10539,-270,528,2e3,10417,-10716,456,320,10586,-47,538,675,10610,1045,391,975,10662,4207,547,600,10635,949,533,2400,10644,1431,546,720,10677,3854,436,500,10654,493,536,660,10759,8788,429,1e3,10511,-10849,451,290,10663,-2233,561,500,10529,-10660,497,440,10760,4817,520,1200,10778,5062,523,735,10850,8327,404,2400,10717,-4826,559,735,10848,6639,551,645,10872,3422,550,470,10951,5862,572,485,10945,4622,541,720,10878,-2860,537,2200,11703,14627,557,2e3,10925,-1208,544,520,10967,964,572,690,10943,-1539,570,510,10990,-1193,404,720,10978,-3553,579,950,10945,-7329,493,775,11122,8449,414,600,11781,14546,546,520,11209,10795,570,2e3,11122,7066,471,550,11063,1347,529,720,11080,1617,484,550,11220,10099,571,485,11201,9357,519,950,11109,1747,522,1200,11652,14106,543,540,11100,-1790,487,455,11150,1552,429,2400,11268,8778,461,950,11138,-1336,443,485,11083,-7382,386,485,11374,11369,527,550,11225,3592,494,925,11311,8735,545,825,11274,3766,565,750,11353,8887,555,2800,11423,10600,539,350,11101,-10904,335,520,11171,-8986,425,690,11320,3690,535,1200,11118,-10855,545,500,11328,3800,538,1e3,11363,6033,493,520,11336,2728,365,500,11253,-5899,356,1200,11360,4774,495,485,11412,8116,485,2200,11343,2450,559,750,11191,-10350,444,470,11371,2635,526,750,11375,1070,577,520,11313,-7726,534,470,11373,-3602,538,950,11434,2457,572,925,11457,4473,537,1200,11473,3062,376,500,11494,2928,564,975,11540,5957,573,1400,11546,5927,576,690,11523,3045,480,825,11513,1651,512,925,11505,-654,517,950,11579,3891,422,825,11581,3875,528,825,11584,3129,429,950,11611,5487,528,485,11620,3982,428,800,11521,-5937,396,440,11622,2726,449,750,11427,-11063,524,520,11633,2568,469,530,11663,4014,553,1600,11694,3773,572,875,11713,2855,497,470,11721,3348,353,510,11719,2786,384,500,11723,2770,340,825,11730,2277,503,825,11717,241,555,2400,11870,9409,577,3e3,11787,2729,558,750,11742,-2277,560,2800,11257,-14e3,569,470,11805,2826,478,850,11809,2739,548,875,11808,2395,540,750,11683,-10912,575,500,11863,-8,491,455,11817,-7846,507,2600,11949,2591,465,800,11962,972,568,950,11952,-1176,572,1200,11964,-1437,511,305,11964,-1566,526,440,11934,-5195,451,500,12073,7202,425,440,11387,-14238,579,750,12039,2881,85,425,12028,1773,425,875,12057,-585,393,2600,12023,-5334,382,520,11955,-9607,327,1e3,12216,9333,535,800,12213,9264,505,500,12096,174,531,1600,12137,2798,579,750,12137,2184,427,850,12113,-432,523,750,11937,-10965,579,485,12180,2758,507,900,12186,2778,469,875,12178,1374,539,875,12138,-2496,387,470,12278,8430,567,1e3,12169,-2116,501,950,12220,2129,546,1400,12188,-2506,545,485,12275,4994,578,950,12076,-10835,540,230,12344,7569,529,975,12222,-4273,558,540,12237,-3433,432,290,12315,4007,428,2400,12242,-7307,445,720,12307,-6483,505,735,12411,1945,540,750,12355,-5370,568,470,12567,9906,530,925,12398,-3258,553,925,12338,-8811,531,500,12480,2043,537,950,12457,-568,402,2e3,12439,-3715,572,470,13105,14171,507,455,12745,11084,544,305,12619,5487,558,470,12407,-10425,527,800,12549,-2956,551,580,12650,6543,488,455,12704,8507,566,510,12593,-990,578,630,12590,-2850,577,660,12351,-12380,554,1400,12830,11579,429,3300,12647,1215,319,660,12680,1553,436,975,12714,3288,510,825,12662,-2830,503,500,12776,7433,571,925,12769,6406,478,470,12706,978,369,2600,12874,9645,552,1200,12764,2487,474,305,12780,-952,439,690,12921,9227,575,950,12801,438,533,335,12694,-9331,561,750,12839,426,372,2400,12972,9382,447,975,12862,1994,519,925,12867,1772,465,1e3,12863,1358,533,485,12959,5789,269,455,12877,-2922,570,510,12932,2359,407,470,12885,-2865,572,560,12933,-903,551,1800,12975,2994,548,485,12994,4180,579,520,13058,6613,494,975,13027,299,447,470,13239,10549,403,590,13047,-2858,566,705,13176,7649,299,750,13083,-1791,538,560,13087,-2188,479,750,13198,7169,375,440,13153,-1252,481,2400,13225,3768,464,825,13152,-3500,491,1200,13358,10293,508,2600,13184,-4586,502,485,12880,-13079,547,440,13210,-3978,575,485,13381,9006,500,750,13289,2689,468,1e3,13374,7197,317,2400,13630,12906,543,1200,13260,-4256,561,925,13213,-8579,538,720,13282,-6193,455,455,13328,-3904,319,425,13320,-4564,573,470,13415,3254,500,560,13385,-812,512,1200,13431,3564,530,875,13444,4235,550,2600,13307,-8653,503,425,13434,1483,534,875,13432,-888,279,925,13557,8196,568,675,13454,-1512,578,1400,13497,1716,543,950,13471,-778,512,720,13330,-10031,472,645,13513,2722,482,720,13209,-12447,531,520,13489,-1528,427,2600,13885,12788,574,1e3,13600,2800,518,425,14074,13828,505,660,13676,6717,486,900,13587,-2068,568,260,13420,-11065,520,305,13627,-2072,445,1400,13670,499,446,500,13654,-2828,331,1200,13667,-2259,436,1200,13762,5705,502,775,13818,8028,8,550,13733,900,550,440,13724,-1431,12,1400,13791,1979,556,1e3,13979,10935,561,440,13722,-6279,576,520,13887,7469,548,290,13762,-4702,507,1200,13883,5824,454,470,13925,6999,471,590,13919,5890,541,1e3,13858,-1195,360,2e3,13861,-2360,550,510,13973,7171,552,925,13931,3857,494,520,13963,5927,503,875,13853,-6090,483,500,13690,-11726,483,470,13927,453,534,675,14041,7296,523,2400,14114,10043,528,1e3,14016,5161,576,975,13944,-2300,429,3e3,13962,-2149,530,1600,14086,7161,554,925,13982,-3707,471,1e3,14038,1471,580,2800,14029,-73,568,2400,14040,-67,473,2600,13935,-8832,545,645,14086,619,500,2800,14040,-4324,506,530,14166,6525,499,440,14156,3034,499,630,14124,-28,570,2800,14115,-2431,525,2600,14135,-1363,414,520,14158,-156,508,510,14158,-418,336,2800,14170,322,495,2800,14187,1108,164,2600,14237,4993,165,1600,14158,-2963,565,975,14111,-6925,571,335,14182,-1803,561,425,14406,11007,542,335,14274,5272,574,1200,14296,6017,507,455,14275,3135,542,2e3,14296,3829,488,2600,14261,540,459,2600,14301,2771,550,1200,14313,3009,577,335,14367,4390,547,1400,14322,-3623,284,550,14372,-602,579,485,14395,312,578,2600,14387,-191,471,425,14323,-6498,557,975,14238,-10282,514,540,14433,1038,420,2e3,14453,575,546,2800,14518,5619,476,2e3,14496,3245,438,320,14497,2977,546,1600,14448,-3641,555,1e3,14487,-52,223,3300,14483,-1274,462,3e3,14406,-8217,546,570,14553,3236,569,2600,14516,-278,535,2800,14452,-6191,387,485,14569,2497,564,2400,14518,-3111,258,750,14686,9500,573,350,14553,-202,534,2800,14586,657,536,950,14637,4196,538,2600,14609,1656,441,3e3,14524,-6722,548,470,14623,1734,354,3600,14623,1734,561,3e3,14535,-6133,578,500,14627,1787,560,1200,14618,-1049,567,2800,14619,-1048,478,3e3,14634,-844,459,2800,14629,-941,513,4200,14634,-945,508,3300,14636,-1031,277,3300,14646,-848,526,750,14670,-210,170,3e3,14707,2974,554,750,14700,1622,409,500,14628,-5774,578,470,14733,3690,300,2200,14687,-1059,572,2800,14776,5322,540,615,14942,11466,560,425,14530,-11210,534,520,14557,-10907,376,660,14824,4520,518,2400,14781,-454,381,3300,14800,719,457,2400,14737,-5007,531,690,14787,-1259,480,900,14892,2886,486,2400,14868,-339,205,3300,14868,-339,421,3e3,14872,-197,495,2600,14481,-13324,519,470,14820,-5947,264,1600,14828,-5695,545,540,14943,257,491,485,14606,-12870,578,305,15093,8696,547,950,14934,-6051,529,1200,14982,-3239,573,1e3,15030,-3918,360,660,15135,1662,579,520,15150,2529,572,925,15160,3094,549,750,15172,2426,529,2600,15236,6838,452,520,15097,-5639,517,3300,15139,-2587,355,925,15185,1126,527,875,15229,4288,486,520,15174,-1688,206,3e3,15117,-8133,531,500,15252,2208,491,1200,15317,6511,474,350,15337,6833,397,510,15314,4881,556,530,15274,1723,580,520,15044,-11473,435,825,15293,2497,552,510,15153,-8913,385,875,15255,-2528,549,540,14712,-14045,565,590,15488,10452,520,950,15483,9723,499,950,15331,-1312,535,2600,15375,2473,559,1200,15417,4819,458,1e3,15329,-3644,381,500,15378,324,478,485,15314,-6243,312,470,15264,-9803,451,485,15463,3539,441,600,15310,-9095,517,520,15383,-6568,563,485,15408,-5899,487,2e3,15497,1293,50,335,15526,3521,540,260,15267,-11676,511,1800,15478,-2055,566,425,15687,9474,372,500,15484,-6974,557,350,15620,4530,482,3e3,15551,-2473,371,735,15512,-6479,497,485,15687,7845,190,950,15705,8018,426,305,15549,-5477,550,720,15483,-9187,529,750,15696,6495,262,1e3,15659,2236,570,470,15751,8360,573,1200,15451,-11011,465,485,15657,97,522,975,15600,-6158,436,2600,15667,-1668,503,850,15710,-537,453,485,15671,-7473,396,500,15812,1684,412,950,15284,-13851,547,1200,15788,-1850,495,2e3,15859,3437,514,1400,15764,-5919,555,425,15888,4060,416,530,15879,3515,463,2600,15744,-8939,567,875,15850,-4588,504,455,15892,-1171,521,2600,15995,6717,536,900,15925,946,567,530,15925,726,563,560,15925,-2877,493,950,15897,-5615,565,2600,16144,10286,536,520,15998,-732,538,2e3,15977,-2607,467,975,16038,2578,442,2400,15946,-6198,580,975,15993,-4034,547,875,16269,11470,532,485,16012,-3807,578,290,16044,-3345,531,320,16133,4034,575,2600,16099,436,573,925,16036,-6502,502,1200,16099,-3914,550,1e3,16052,-7357,550,1e3,16126,-2545,556,470,16211,4262,580,500,16135,-3975,571,660,16246,5706,578,320,16233,3454,575,1200,15977,-11526,571,1e3,16016,-10848,505,470,16234,2815,495,2e3,16229,2480,448,2400,16169,-4739,572,485,16392,10472,535,455,16152,-7043,558,320,16226,-1143,505,2600,16530,12099,480,1e3,16157,-9594,481,2400,16490,10736,498,305,16357,3928,328,305,16379,5148,435,520,16356,3343,520,660,16089,-12015,506,1400,16381,2817,530,1600,16356,-1095,398,485,16395,2191,533,1200,16387,-89,565,660,16564,10299,448,950,16425,2142,504,675,16395,-2394,501,1200,16199,-11448,501,320,16455,1735,539,950,16461,890,571,615,16430,-6133,437,500,16480,-2935,514,455,16155,-13047,509,540,16451,-6586,553,485,16658,9329,536,675,16503,-3485,552,2600,16530,-1639,536,485,16584,2557,569,455,16568,-1365,527,2600,16580,-514,490,335,16567,-6003,578,1200,16594,-5247,302,2600,16642,-2055,564,2800,16710,3929,288,305,16607,-5959,553,2800,16794,8602,491,425,16861,9824,564,925,16878,10196,521,440,16698,-3134,198,2800,16673,-5836,385,530,16745,802,444,875,16763,-2012,522,455,16752,-4464,563,425,16756,-6407,562,540,16708,-9838,561,875,16753,-9197,-72,750,16954,5322,555,630,16901,508,555,510,16896,52,520,485,16897,-48,555,425,16972,3528,415,1800,16928,-831,506,2600,16765,-10521,580,1e3,16831,-8409,576,1200,16696,-12215,556,425,16965,-1227,460,2400,16966,-1228,540,2400,16966,-1228,560,2400,16957,-3048,577,550,16937,-5686,448,2200,17474,13613,573,425,16958,-5650,574,2200,17096,2015,523,925,16820,-12163,538,520,17077,-2163,515,455,17097,-1424,543,470,17009,-8768,527,720,17144,1280,450,1e3,17121,-1024,560,750,17098,-4087,433,3e3,16994,-9923,522,500,17174,2471,553,470,17175,-213,510,2e3,17133,-5590,569,2600,17244,4891,527,1e3,17120,-6579,524,520,17074,-9045,560,630,17725,13887,545,630,17303,6710,529,400,17247,155,580,1400,17184,-6324,542,455,17103,-10255,570,1200,17238,-4008,454,1e3,17217,-5710,562,1400,17304,-910,552,1400,17395,6875,569,425,17402,6964,520,1400,17353,2862,193,1e3,17295,-3257,570,520,17253,-6419,559,1e3,17383,5059,579,1200,17424,7416,479,455,17309,-3361,395,485,17234,-9246,439,1e3,17361,-3183,443,485,17332,-6456,571,1600,17357,-5644,527,470,17422,-2469,482,470,17356,-7539,317,1400,17496,1727,466,3900,17588,7771,502,425,17441,-5318,571,500,17501,86,579,1400,17393,-8416,493,520,17558,3080,521,950,17538,-1600,519,350,17725,10375,487,925,17625,4386,298,520,17751,9978,535,500,17627,2309,449,500,17661,5056,544,440,17747,7606,525,600,17684,2251,336,675,17788,8515,522,500,17931,11794,514,2200,17678,-2918,-146,975,17648,-5423,520,2600,17715,-2582,532,950,17694,-5402,580,2600,17743,-1764,566,1200,17773,1403,477,440,17752,-2518,529,1200,17796,421,447,500,17786,-1571,507,335,18051,12023,512,1600,17876,5691,571,455,17816,-230,575,735,17711,-9147,580,455,17923,7292,502,455,17774,-6620,526,1200,18024,10376,533,560,17858,-397,574,1400,17844,-2643,539,1800,17753,-8948,540,485,17908,2341,565,455,17772,-9694,561,425,18329,13435,455,440,17957,3798,527,950,17926,-94,577,720,17977,4119,565,425,17906,-2982,579,500,17883,-5674,396,2800,18011,5927,360,925,17907,-5534,570,1800,17886,-8136,514,675,17928,-5998,499,425,17811,-10811,327,825,18013,1463,577,750,17887,-8834,293,485,17883,-9359,440,540,17455,-14105,564,875,18207,10197,435,550,18092,2300,465,750,18034,-3322,564,735,18121,4429,573,600,18044,-3530,483,2800,18082,-197,545,900,18072,-2101,407,440,18070,-4221,387,470,18385,12358,568,440,18222,7870,490,950,18110,-3561,574,925,18135,-3514,468,720,18156,-2451,500,550,18142,-4004,530,2400,18157,-2977,437,2400,17953,-12385,540,1600,18220,-4299,546,750,18163,-8503,495,335,20093,15188,507,320,18337,2806,568,455,18265,-4436,559,2400,18266,-5057,150,2600,18257,-5954,506,2400,18431,4226,518,550,18426,2677,574,485,18411,-999,520,320,18374,-4401,563,2600,18401,-4876,347,395,18453,-740,499,2800,18484,1911,513,455,18505,3590,379,645,18363,-8971,514,335,18458,-4160,302,2400,18504,-929,562,455,18490,-2729,412,1400,18596,6017,555,520,18319,-11854,517,455,18573,1603,578,350,18503,-7389,520,875,18499,-7611,554,570,18496,-8654,493,900,18468,-10329,550,1200,18617,-1971,539,3e3,18667,1304,575,500,18514,-9905,517,1e3,18691,2780,544,520,18176,-13861,545,1200,18648,-4161,571,2600,18637,-7137,579,2400,18692,-4607,184,630,18835,6863,490,440,18812,5279,441,470,18823,4687,578,900,18772,-740,492,500,18712,-6921,483,2600,18910,8976,547,305,18750,-4404,569,2600,18823,-53,545,800,18776,-4798,546,520,18844,-86,415,950,19020,10409,520,470,18909,2820,500,290,18797,-8540,514,470,19017,8245,558,600,18898,-1964,578,500,18861,-7068,531,925,18961,2115,562,540,18951,543,535,470,18945,-681,575,425,18706,-12304,569,720,18708,-12304,378,500,19022,4869,571,335,18874,-8161,449,750,19682,14384,496,290,18948,-4599,466,2400,18903,-7886,489,1e3,18917,-7791,510,275,18972,-4673,385,2600,18974,-4719,558,440,19135,8633,505,900,19113,7135,578,875,18996,-5356,536,2400,19035,-2720,546,950,18970,-8177,572,1e3,18965,-8425,476,1400,19115,2887,358,925,19051,-4069,479,455,19050,-4866,464,305,19047,-6688,580,2200,19060,-6387,503,2600,19035,-8164,566,440,19074,-6475,270,455,19255,7894,577,825,19204,3837,353,720,19141,-4286,498,3900,19142,-4355,440,3300,19324,9648,545,1400,19149,-4640,528,580,19125,-6411,466,2600,19175,-2861,570,735,19139,-6413,511,2600,19136,-6843,525,975,19288,6416,513,500,19284,3568,510,350,19241,-2506,545,550,19060,-11861,398,660,19415,9056,580,425,19379,7099,519,485,19350,4372,503,520,19296,-3319,496,1600,19227,-9091,539,1200,19397,4824,576,722,19492,8589,464,975,19330,-5572,543,2e3,19415,2037,530,875,19448,4852,379,510,19351,-4858,538,470,19353,-5620,539,2400,19402,-2828,533,2600,19377,-5114,245,2e3,19445,1619,499,540,19673,11949,564,470,19423,-2400,578,750,19405,-5552,535,520,19435,-4401,578,1600,19585,8410,572,1200,19511,1447,290,1400,19536,3743,522,675,19632,8669,536,660,19549,1212,525,750,19596,5547,418,750,19510,-3118,563,875,19555,1558,432,455,19504,-4029,561,3e3,19606,4908,505,900,19542,-2017,579,520,19627,4872,501,470,19476,-8904,510,500,19547,-5089,554,1200,19626,2096,454,485,19605,-333,559,425,19607,-1802,575,425,19595,-5490,577,2600,19629,-4019,485,875,19595,-6774,543,2e3,19714,2982,542,470,19601,-7558,325,425,19727,334,525,750,19666,-5404,465,570,19792,2762,525,975,19774,574,559,720,19836,5566,288,950,19836,5566,198,975,19859,5404,533,500,19780,-3388,566,455,19801,-2535,497,320,19920,8060,565,350,19893,4694,406,350,19812,-3891,445,660,19803,-6342,554,2400,19835,-4714,577,485,19444,-13805,553,470,19900,-2529,570,2600,19870,-4951,464,1400,20008,6117,556,500,19953,-718,513,660,19927,-3439,574,2600,20035,6036,490,705,19882,-9169,494,455,20082,6692,573,350,19956,-6103,453,1400,20048,3085,505,425,20124,8401,556,500,19929,-8522,572,1200,20041,912,38,675,19997,-4427,470,1400,20202,10247,499,925,20020,-4678,450,1800,20020,-4678,462,2e3,20016,-6370,580,2600,19997,-8482,568,690,20088,-2664,494,455,20048,-6686,484,2600,20060,-6657,573,2e3,20062,-6678,576,2600,20153,2353,577,320,20161,2480,556,305,20249,8802,527,1e3,20126,-1667,393,500,20216,5041,428,485,20126,-6725,542,2e3,20251,4500,531,440,20265,4258,357,520,20194,-4599,564,485,20303,4891,114,500,20226,-4959,459,455,20211,-6292,560,2e3,20237,-5054,396,950,20200,-7884,506,540,20362,6548,518,320,20233,-7144,517,485,20338,3231,488,440,20271,-4306,562,2800,20253,-6294,580,720,20345,1879,530,975,20399,5832,514,335,20335,-1182,549,425,20331,-2542,504,750,20301,-6627,361,470,20315,-5964,537,600,20151,-12672,395,500,20418,-2128,548,675,20424,-4527,450,3e3,20395,-6721,508,2600,20400,-8135,523,2800,20465,-4348,533,600,20494,-3007,518,455,20477,-4339,334,540,20435,-8217,471,500,20515,-1603,561,455,20490,-5810,560,425,20474,-8094,411,3e3,20582,308,514,1400,20469,-9845,559,550,20585,-2426,517,600,20713,8302,545,440,20660,4672,497,925,20582,-3696,563,520,20473,-10521,578,735,20630,-947,576,675,20609,-2591,569,735,20952,12901,541,455,20606,-6057,501,675,20604,-7082,373,485,20494,-11553,579,1200,21153,13872,542,1e3,20623,-6783,449,2600,20641,-6347,543,500,20755,3470,535,1e3,20616,-9489,570,2800,20641,-8659,463,2800,20652,-8396,424,3e3,20690,-6262,549,2600,20813,2756,578,455,20807,-3993,420,645,20721,-10001,563,455,21003,10306,577,693,20872,388,529,500,20842,-5294,479,950,20812,-7592,535,2600,20826,-7699,509,2600,20803,-9247,347,2400,20783,-10564,574,455,20851,-7955,517,470,20932,-642,493,470,20904,-4068,511,470,20978,3021,555,455,20867,-8595,441,2800,20938,-3211,461,950,20998,852,565,975,20847,-10525,560,600,20921,-6859,524,675,20997,-243,468,440,21043,407,439,470,21097,4851,494,485,20928,-10574,517,335,20958,-11095,482,2400,21064,-7210,552,1200,21165,2290,512,975,21100,-6982,225,4500,21130,-5703,531,335,21313,8990,484,950,21283,3767,530,590,21165,-9269,553,455,21503,11951,532,530,21262,-3587,538,875,21273,-4242,281,660,21235,-7900,505,455,21319,-521,434,580,21400,4452,573,530,21338,-3359,440,2e3,21357,-2836,568,2600,21409,-2408,554,660,21344,-8497,570,1400,21363,-7701,521,2600,21358,-8263,427,2800,21360,-8262,178,1409,21477,3080,563,630,21436,-2256,472,510,21448,-1357,536,540,21368,-8367,523,2800,21518,5176,564,1200,21796,13222,554,520,21361,-9789,566,925,21337,-10699,476,675,21290,-11976,435,1800,21440,-6915,445,455,21443,-7503,475,875,21526,-2756,499,550,21468,-8141,576,645,21722,10397,564,825,21533,-6266,478,2800,21554,-6339,508,2800,21564,-6194,578,485,21557,-7042,444,485,21538,-8202,513,2600,21786,10910,571,520,21536,-8761,551,335,21665,1603,352,440,21610,-10981,516,950,21819,4750,514,660,21742,-6187,558,470,21754,-6398,445,825,21940,7538,425,440,21983,9289,551,925,21876,-3504,558,580,21743,-11452,507,485,21900,-3069,575,485,21877,-5769,483,470,21876,-6368,520,2600,21927,-8463,482,2800,22017,-655,561,705,21809,-12482,537,1200,21817,-12480,565,1e3,22099,4868,557,425,22061,367,573,425,22075,1320,513,530,21926,-10386,186,455,22031,-4041,568,950,22064,-682,390,1e3,22037,-4197,528,425,21752,-13425,407,675,22110,2209,550,305,22098,-696,559,875,22265,10597,336,550,22109,-2188,554,470,22073,-7357,547,2400,22057,-9028,517,2600,21907,-12811,529,1e3,21845,-13524,435,470,22165,-6129,575,2400,22067,-11543,377,485,22149,-9266,509,775,22454,11370,547,950,22319,4203,575,750,22215,-7707,579,2600,22323,3158,535,425,22213,-8365,533,2600,22229,-7806,499,2600,22274,-5613,565,470,22371,3568,533,455,22319,-3417,542,1e3,22134,-12234,553,1e3,22459,6356,578,950,22344,-9287,569,500,22654,11348,564,590,22006,-14122,569,520,22492,-1393,572,975,22618,9320,566,520,22699,11227,460,485,22459,-8717,501,485,22587,995,416,975,22509,-8896,580,1400,22485,-10125,486,500,22482,-10162,526,2400,22635,583,444,485,22596,-4582,527,1e3,22734,8e3,537,520,22587,-7503,414,850,22651,-3955,505,540,22690,-2177,498,440,22572,-10970,547,500,22677,-5159,489,560,22694,-6162,397,530,22703,-7027,520,1200,22663,-9327,548,2e3,22764,-2783,488,510,22688,-9260,519,2200,22715,-7887,571,350,22717,-8142,384,705,22702,-9237,362,2400,22702,-9253,561,1600,22833,3747,466,975,22829,2213,564,925,22742,-8258,477,875,22830,593,430,2400,22774,-7926,523,1800,22716,-10430,433,2800,22850,-1263,462,590,22649,-12285,520,1e3,22894,3168,394,500,22788,-8395,551,2800,22897,1760,566,975,22790,-9268,552,1400,22795,-9270,486,2400,22846,-5792,368,2800,22981,5020,402,530,22849,-8696,516,3e3,22881,-7444,407,550,22953,-358,570,500,22902,-6483,576,2600,22985,1120,338,550,22967,-2365,432,520,22895,-9548,196,975,23006,-331,529,925,22952,-8036,391,975,23057,1019,436,1e3,22973,-8013,546,2400,23008,-8056,575,720,22982,-9908,449,2400,23098,-601,531,1200,22747,-13782,547,1400,23273,10814,573,720,23211,7632,515,500,23119,-5721,521,550,23110,-7037,548,950,23149,-4836,401,455,23238,5668,566,800,23117,-7908,493,950,23194,-1253,554,900,23150,-8121,510,3e3,23415,11276,558,530,23311,5337,539,530,23196,-10059,559,1400,23151,-11658,535,675,23373,4874,522,520,22948,-13876,579,425,23424,7964,574,485,23361,1038,311,510,23384,2029,541,425,23293,-8294,533,775,23353,-3184,575,470,23429,5744,545,825,23367,-4831,489,925,23292,-10534,578,2e3,23442,2674,520,875,23457,2719,567,750,23527,8385,314,825,23352,-9593,571,660,23346,-10585,384,1400,23496,2070,425,875,23402,-9202,469,2e3,23542,5658,520,520,23673,11804,476,305,23590,7292,397,675,23430,-10337,492,2600,23513,-8244,518,875,23566,-7200,445,520,23737,9474,575,950,23720,8230,360,975,23681,4268,545,1e3,23648,-84,567,500,23536,-10312,516,705,23621,-7307,555,2e3,23595,-10640,579,520,23638,-9109,523,1200,23928,11672,514,425,23847,6711,456,530,23823,889,497,470,23743,-8220,375,470,23669,-11588,400,950,24015,11717,480,660,23949,9007,448,750,23911,5176,543,520,23900,1862,524,1400,24038,11085,467,705,23970,3848,514,510,23913,-4513,458,440,23942,-1499,560,1200,23911,-7580,221,440,23963,-2157,577,540,23958,-3199,573,950,23980,-1534,546,520,23808,-12311,471,2600,23787,-12672,448,615,23996,-5300,559,900,24188,10720,513,615,24164,7543,532,1400,24085,-3447,573,510,24045,-7831,500,2e3,24066,-8130,579,2600,24040,-10292,344,2600,24253,9903,527,425,24108,-7612,557,1400,24268,9429,483,875,24054,-10876,397,2400,24189,404,388,1200,24226,2608,534,485,24126,-10370,554,540,24191,-7545,525,2200,23417,-14951,542,800,24186,-9699,527,520,24290,-1109,524,470,24243,-6732,494,500,24290,-1526,547,1200,24249,-6530,462,675,24138,-12168,168,950,24366,6172,575,800,24384,6423,382,925,24277,-7726,512,455,24302,-6877,533,425,24269,-10043,434,335,24510,9896,547,290,24308,-10345,225,800,24352,-8910,526,1600,24415,-2764,578,440,24481,6003,313,395,24425,-2090,479,520,24456,-1668,480,520,24316,-11989,539,690,24500,-4532,472,335,24322,-13072,529,975,24515,-7364,558,335,24476,-10892,481,540,24539,-8037,575,540,24638,4570,446,470,24515,-9689,563,925,24574,-5032,469,520,24527,-9601,250,2600,24670,-893,559,425,24813,7959,541,500,24766,-1511,198,455,24753,-3900,469,470,24774,-1060,538,580,25180,14194,429,455,24672,-10812,577,900,24710,-9316,511,1800,24804,1581,541,615,24805,1429,571,500,24938,11006,367,750,24834,-483,460,660,24836,-3621,566,335,24838,-6275,451,455,25084,12602,572,645,24938,6127,537,335,24867,-4641,548,455,25066,12188,456,560,24946,4009,431,425,24996,9019,317,660,24745,-12497,547,470,24956,1696,507,470,24956,1972,497,500,24875,-8991,545,1400,24901,-7063,360,705,24957,-207,457,925,24616,-14100,536,705,24973,-3386,574,875,25081,9085,450,950,25055,6353,455,520,24924,-9954,313,425,24972,-7095,535,520,25011,-3685,501,500,25092,6915,481,510,25069,-1032,556,485,25118,6250,541,520,25034,-8553,512,2200,25052,-8946,501,2800,25164,5439,556,320,24941,-12755,547,440,25065,-10337,408,2e3,25178,2869,569,485,25186,1193,500,485,25236,7023,525,750,25177,-4415,570,485,25184,-5616,563,500,25240,811,468,455,25169,-8614,435,875,25405,12084,569,510,25436,12610,517,500,25185,-9367,545,950,25221,-7538,550,520,25301,-199,391,470,25321,-2501,506,2e3,25395,6939,562,520,25357,1727,352,660,25279,-10704,452,1200,25363,-4118,477,1800,25041,-14127,511,2e3,25462,5232,564,950,25405,-4174,494,615,25338,-10120,532,925,25353,-9994,580,500,25470,2447,535,320,25592,9971,520,305,25491,-4847,479,800,25563,4149,298,590,25469,-9406,556,1e3,25576,1171,579,335,25586,2061,563,440,25586,312,565,690,25682,8032,509,600,25536,-10910,369,550,25591,-7811,555,2600,25787,10304,380,720,25617,-11357,301,850,25836,9436,459,925,25741,-7982,508,1600,25826,4258,532,875,25584,-13400,545,520,25808,-2591,412,530,25774,-8192,573,500,25864,4539,388,470,25853,-1415,505,975,25802,-8062,562,470,25817,-8124,458,550,25796,-10372,579,470,25784,-10951,557,485,25993,8695,527,925,25927,-4526,488,470,25956,-3318,494,335,25931,-7904,571,2400,25955,-8769,572,1e3,26079,7166,514,660,26102,2172,526,1200,26174,9916,548,425,26043,-9524,354,2e3,26163,5174,573,510,26131,-6264,523,735,26189,1404,470,320,26224,5572,536,570,26303,3831,566,2600,26381,9406,574,675,26370,-4239,570,800,26404,-2280,460,1200,26504,6151,448,825,26500,2926,352,1e3,26450,-8268,508,485,26492,-2992,560,395,26525,1745,437,455,26526,-65,449,1e3,26545,2089,135,1600,26212,-14349,552,1e3,26570,-9043,486,2400,26621,-2237,531,675,26642,-2156,361,500,26560,-11487,528,500,26657,-1469,565,470,26589,-10742,560,320,26739,805,577,500,26694,-10133,572,2600,26764,-8942,528,825,26768,-9033,578,925,26823,-7352,385,950,26889,5116,535,1e3,26769,-11584,516,875,26908,4087,344,750,26926,7490,345,950,26908,2396,541,335,26857,-7525,560,440,26779,-12224,332,1400,26949,-1408,524,720,26971,-5060,534,1e3,26925,-10704,340,455,27041,3398,479,660,27051,3463,261,485,27052,3463,380,530,27475,14705,550,750,27036,-9604,457,455,27012,-11288,567,975,27065,-8325,565,425,27148,7196,576,645,27154,7243,305,350,27233,11443,497,1e3,27092,-9781,450,2400,27154,-7269,483,485,27233,5885,550,485,27536,14409,526,720,27205,-6634,533,800,27282,1533,561,305,27182,-11677,499,1400,27311,5899,474,750,27303,-1232,557,425,27318,-2939,381,440,27397,6407,421,510,27244,-12921,400,720,27365,-5422,425,440,27350,-9578,558,455,27376,-10060,466,775,27516,9770,484,630,27494,6794,577,900,27396,-10252,382,720,27466,-478,521,1200,27466,-5177,558,425,27471,-5342,556,1200,27502,-111,509,1800,27440,-11200,529,350,27532,-2372,558,1200,27711,13214,484,520,27585,2467,546,335,27630,7056,475,825,27612,1624,385,2800,27548,-9375,489,660,27574,-7866,574,1800,27642,6107,558,950,27504,-12565,474,975,27577,-10766,332,2200,27714,9963,516,735,27534,-12780,493,440,27618,-8204,502,440,27664,-4144,508,440,27698,1214,508,520,27709,1510,567,950,27716,-6905,538,246,27774,-2135,570,645,27733,-10046,445,455,27804,-4784,489,320,27819,-2336,482,400,27765,-10396,508,485,27886,9367,552,455,27869,5581,471,580,27808,-8417,384,690,27814,-10251,545,1e3,27863,-2946,491,520,27728,-13720,411,350,28004,11946,575,455,27871,-10329,466,440,28010,11470,512,470,27895,-9705,428,580,28059,12056,500,455,27933,-11362,552,1200,28088,9983,580,1e3,28057,4595,551,900,28080,8064,518,675,28074,4047,508,925,28071,829,579,455,28044,-5710,564,1e3,28023,-11252,482,2200,28042,-10335,538,2600,28054,-11239,276,3e3,28080,-10571,457,440,28181,5355,524,975,28093,-11214,577,2600,28105,-11163,482,2e3,28205,3297,549,455,28205,2477,548,560,28225,-3019,542,925,28221,-8625,269,550,28199,-11260,534,1800,28209,-11216,523,1600,28229,-9906,523,1400,28224,-11237,485,2400,28329,1840,534,950,28155,-14045,547,500,28345,-2826,311,470,28177,-14057,445,2600,28413,9875,567,470,28422,10353,558,470,28375,-1553,579,925,28359,-5944,561,975,28518,9527,510,455,28506,5972,383,500,28535,7538,471,975,28471,-9990,525,1200,28514,-3515,524,660,28524,-372,545,520,28549,-2401,566,560,28578,5940,572,530,28514,-10272,378,485,28612,5848,503,485,28607,4320,450,975,28655,-6482,460,485,28775,7056,505,590,28809,7946,547,425,28764,-5888,571,720,28788,-3194,408,500,28835,6844,508,750,28822,631,484,485,28805,-7370,439,925,28831,1065,499,875,28878,9841,237,975,28878,-434,474,350,28900,3522,442,975,28961,10778,179,500,28940,-1973,550,530,29017,1280,463,720,28995,-8322,567,800,29012,-6249,543,950,29031,-4764,494,705,29058,-4763,571,1e3,29099,341,552,510,29083,-10895,461,520,29115,-7442,515,875,29096,-12371,557,2600,29183,4304,568,925,29205,6337,574,305,29179,-4901,544,975,29220,7766,301,485,29173,-10293,391,560,29172,-10812,513,1200,29307,-3984,448,950,29346,-8570,536,925,29348,-10527,460,850,29376,-7744,580,425,29354,-11200,523,1400,29398,-12,542,1e3,29414,3582,256,900,29410,1407,579,455,29419,2693,334,950,29394,-9291,576,470,29388,-10406,574,2800,29461,4031,463,305,29490,2323,532,455,29525,-637,447,825,29552,351,518,350,29591,5503,487,600,29591,5503,441,600,29604,5776,348,455,29633,6665,478,975,29642,-2579,356,520,29720,1052,405,1200,29715,-9510,389,2e3,29794,7589,499,530,29817,-3278,509,675,29811,-6312,500,410,29807,-9910,579,900,29842,1838,394,690,29847,246,539,520,29817,-11337,511,2e3,29872,-1895,483,425,29888,1995,580,440,29884,-3086,408,875,29853,-12611,559,2600,29930,9748,575,500,29915,2872,557,720,29910,-6294,522,500,29920,-11165,517,645,29958,-10667,530,2400,30017,498,495,530,30066,6866,531,950,30045,-7448,508,1200,30094,2690,574,440,30091,-4270,576,1e3,30121,-524,477,455,30128,3213,552,500,30168,12101,384,350,30209,10661,548,630,30184,-10375,513,570,30186,-10387,515,950,30206,-5107,564,630,30229,-7057,564,410,30234,-5426,504,320,30238,-5560,354,530,30265,-7084,539,950,30297,534,577,675,30329,9562,563,500,30315,-9471,462,1200,30371,12099,520,500,30323,-8576,550,485,30335,-8268,571,305,30382,4849,580,750,30366,-8315,525,825,30359,-10999,313,1200,30398,-1711,470,1200,30394,-5859,574,500,30410,-144,430,520,30413,-10696,515,500,30437,-8333,544,470,30471,7614,559,720,30424,-13246,565,735,30476,1420,536,290,30461,-10791,515,875,30485,-2304,548,645,30521,-11414,517,580,30553,-6064,470,1200,30578,3727,526,485,30589,5969,533,520,30582,-10837,494,570,30612,5541,573,690,30601,-7522,555,1e3,30619,-5672,522,425,30651,11649,530,455,30697,-10906,503,600,30751,-3203,473,520,30774,1441,485,900,30799,1140,403,335,30807,8339,371,500,30793,-7974,529,1800,30788,-11646,364,825,30845,9709,527,470,30827,-10678,411,550,30828,-7069,491,570,30863,-10070,541,425,30892,3529,453,550,30889,1439,532,975,30903,-11661,472,440,30925,-4669,511,290,30939,2543,214,925,30966,6097,570,675,30966,-11133,432,2400,30977,-12257,497,540,31010,308,361,615,30999,-10934,570,950,31025,-931,564,500,31030,-7884,446,455,31060,-11381,490,2200,31074,-9946,557,950,31107,-5918,428,1200,31147,9371,244,1e3,31185,-4488,530,560,31200,1474,558,500,31227,2731,553,925,31242,-2993,518,1e3,31314,-10899,557,2400,31340,-9829,544,1400,31363,-11229,561,925,31399,-13652,491,1200,31414,638,537,975,31448,-1823,555,520,31454,1154,466,875,31453,-3431,526,2800,31488,6291,559,500,31508,7513,521,750,31548,-11050,433,875,31576,-7406,515,660,31604,-11024,472,2600,31619,-11926,535,1e3,31624,-13355,504,440,31643,1524,412,520,31645,13423,580,510,31716,-11277,415,720,31758,-13154,518,470,31769,-8842,447,1800,31776,-8498,534,1200,31781,-8853,260,2600,31783,-4316,402,720,31804,-7736,575,950,31805,-7196,548,2400,31855,1014,572,720,31858,-3948,300,470,31899,-4119,546,950,31924,-9140,396,2400,31933,4515,566,440,31946,3585,557,500,31948,13547,514,875,32002,-6794,576,2200,32029,-7980,531,455,32077,-10254,280,2600,32077,12252,571,470,32089,9954,331,925,32106,-3062,259,1400,32114,2600,510,925,32120,7097,566,335,32129,4179,495,520,32136,5770,500,500,32182,-11861,411,275,32180,5050,570,900,32216,-13843,426,2e3,32220,-11171,404,2600,32245,-9624,500,335,32238,13118,538,975,32285,-116,389,950,32280,8549,529,350,32303,4646,554,470,32304,578,496,500,32313,-3877,521,1400,32320,3105,474,520,32329,-2368,514,485,32348,-10542,359,455,32326,10099,555,425,32381,-11785,515,875,32385,-11922,574,500,32412,-10066,539,1200,32398,4511,481,600,32435,-4335,568,485,32445,-6181,532,1200,32452,-6791,579,1200,32464,8999,480,540,32477,4555,518,925,32523,-6141,573,1200,32544,6810,502,510,32573,-11017,486,2200,32576,-11013,133,3e3,32577,-11013,173,2800,32573,-8980,482,2400,32568,4759,495,750,32588,-5730,555,1200,32591,4934,436,485,32594,4682,500,900,32615,-10296,550,290,32639,-8767,391,2600,32620,9724,570,320,32654,-6814,544,1400,32677,4523,529,975,32701,4208,548,675,32720,-9865,580,335,32713,3647,569,925,32719,-2883,295,1200,32738,-4136,563,350,32723,10194,535,875,32776,-9968,163,305,32730,12078,495,305,32769,4288,546,950,32798,-10371,548,645,32833,-12590,387,2e3,32815,-2827,431,720,32838,-2419,574,720,32881,-2239,558,520,32890,-1650,548,1e3,32884,5803,542,500,32888,7218,426,600,32916,-4083,265,550,32877,12180,387,1800,32930,-7797,577,590,32937,3950,481,1e3,32949,3207,502,470,32976,-7160,513,825,32931,12221,494,455,32988,-6959,580,1e3,33038,-12066,269,2600,33004,10382,550,290,33029,2983,568,425,33061,-8472,386,950,33061,-4737,545,735,33090,324,571,305,33128,-1395,466,470,33123,3676,546,510,33156,-6979,464,1400,33227,-8545,217,975,33246,-10417,493,1800,33234,-253,365,750,33234,-253,368,750,33244,1786,488,1e3,33246,1188,559,950,33285,-11006,531,2800,33274,-8519,466,500,33336,-4943,548,440,33407,-10643,469,500,33435,-11887,305,2600,33385,7931,499,320,33406,1339,522,750,33440,-9859,465,2400,33439,1665,567,485,33451,2893,512,455,33498,-10418,125,3e3,33530,-4817,566,550,33587,-12564,555,520,33492,11657,543,425,33550,2465,570,975,33567,4809,578,950,33815,-14857,546,500,33640,-9213,573,875,33628,-5934,491,1e3,33654,-10530,572,950,33672,4807,494,600,33744,-10529,576,1200,33734,-8542,433,455,33748,-7013,427,825,33564,14558,528,975,33741,3708,490,520,33801,-10323,462,2200,33798,-9979,403,2600,33799,-9978,517,2e3,33788,-1665,479,305,33773,9767,177,1e3,33830,-7490,547,350,33857,-9920,532,3300,33842,593,338,305,33906,-8936,516,1400,33860,6687,560,750,33861,6688,290,1e3,33836,11421,524,750,33987,3039,478,335,34019,-665,579,925,34133,-12488,362,470,34046,5373,490,510,34030,11623,532,470,34066,9838,493,720,34129,1913,283,520,34189,-8644,485,1e3,34198,-3592,558,645,34308,-8458,471,2e3,34321,-7259,559,500,34335,-8710,427,2800,34284,6248,525,1200,34290,7901,563,485,34312,3947,560,275,34367,-9330,571,1400,34388,-11398,551,3e3,34347,4821,480,425,34378,-1875,519,470,34407,-1568,555,455,34429,-4035,495,485,34436,1749,578,500,34468,-967,438,975,34470,3059,522,675,34470,3059,522,675,34520,-7371,579,645,34531,-7569,525,485,34570,-10458,460,1400,34560,-6598,485,570,34560,-2827,504,675,34552,4866,426,615,34581,2017,577,350,34656,-10315,492,645,34699,-11850,480,1400,34653,-3479,533,540,34632,7008,492,520,34668,1978,567,350,34731,-3481,522,485,34785,-11656,487,470,34712,7131,579,825,34771,-5499,510,485,34766,1645,522,600,34787,2387,533,455,34802,955,480,335,34799,7081,473,705,34837,-3196,474,540,34860,-4044,300,520,34830,8671,515,1e3,34934,-9206,548,1800,34933,-6407,275,950,34949,-8182,577,485,34920,7008,560,485,35021,-10644,453,2400,34980,364,569,950,35081,-11264,453,540,35130,-13070,505,500,35038,-3095,537,425,35135,-11255,531,720,35161,-12327,567,875,35105,-901,575,705,35078,9586,227,975,35078,9586,395,975,35133,-1948,98,2800,35130,4163,578,925,35174,-6939,509,500,35209,-7243,569,455,35135,9597,401,875,35200,-2218,525,350,35232,-2788,476,500,35318,-8930,506,975,35274,2405,498,560,35174,12635,579,335,35330,-4063,497,245,35309,1888,565,500,35820,-14973,558,875,35275,10463,540,975,35389,-6878,388,510,35210,13726,577,580,35429,-1092,469,320,35456,-5008,569,975,35468,-2681,555,485,35472,-1774,521,500,35523,639,494,975,35548,-104,337,925,35523,9660,560,1e3,35552,6490,498,720,35584,-942,573,540,35537,8555,470,875,35657,-10767,563,660,35640,-4624,578,825,35648,4296,574,320,35668,6335,482,825,35787,-11271,579,705,35774,-9332,230,2800,35771,-6990,560,470,35761,1876,557,750,35656,12434,550,470,35867,-10260,538,1200,35855,-9523,501,1400,35758,9237,546,925,35809,3483,575,975,35825,3926,562,510,35850,-1519,501,335,35811,9544,466,320,35913,618,536,470,35975,-2824,560,600,36027,-5767,423,705,36070,-8977,465,520,36038,-2169,551,520,36082,-6327,515,1e3,36113,-8783,545,470,36103,-3117,543,320,36096,3047,450,660,36085,6727,550,500,36067,9500,570,1200,36194,-7276,341,2600,36108,8607,186,2400,36191,-6013,419,290,36199,-7413,304,2600,36294,-12113,575,425,36156,5444,562,500,36210,-3165,497,500,36193,2757,407,425,36203,3711,491,440,36294,-8185,577,2600,36306,-9217,525,1200,36295,-5759,456,2e3,36426,-11808,571,470,36294,6012,474,425,36356,-5572,473,2200,36370,-6225,554,690,36356,3130,570,550,36278,11296,465,305,36443,-9104,571,1200,36457,-8253,255,2600,36421,-262,515,470,36420,3211,268,600,36384,9377,570,1e3,36549,-11115,471,485,36502,4798,501,455,36577,-7348,383,2600,36594,-7820,387,2600,36587,-4358,515,1400,36593,3787,576,1e3,36652,-4365,577,645,36727,-7959,434,660,36884,-13404,550,260,36724,270,426,925,36756,-4787,548,455,36819,-10537,61,2800,36916,-7187,436,2600,36930,-4657,327,470,36944,-6348,206,500,36945,-1625,546,720,36843,11236,365,1e3,37084,-9327,475,510,36998,7654,527,290,37014,8632,525,335,37125,-2845,491,320,37447,-14139,491,950,37106,4379,483,615,37231,-9366,556,425,37209,-4758,508,455,37187,421,501,1e3,37215,-1793,419,470,37304,-9963,507,2200,37294,-7302,561,520,37378,-11622,575,2800,37038,13535,482,455,37267,2262,554,660,37240,9039,454,800,37300,1763,529,485,37324,-3177,543,975,37178,12118,524,320,37628,-13982,506,2200,37351,-1047,408,660,37826,-14603,432,470,37335,3348,-4,485,37518,-10694,523,875,37357,8965,475,775,37367,8044,418,1e3,37414,2664,580,305,37499,-8039,355,2600,37539,-9841,433,1800,37486,-2334,452,950,37437,6198,481,500,37532,-7515,556,520,37555,-7887,477,750,37493,2270,541,675,37505,-395,514,510,37549,-6612,405,1e3,37514,2846,486,455,37639,-10203,492,520,37626,-6071,556,1400,37657,-6896,442,1600,37747,-11902,561,925,37660,-4844,477,440,37672,1474,512,1e3,37734,-4330,532,520,37707,1016,510,875,37792,-7893,456,2600,37794,-7920,435,690,37751,9050,405,645,37806,3356,539,750,37881,-5147,497,1400,37882,-389,481,580,37904,-1204,542,425,37967,-7910,550,1400,37976,-8643,537,975,37901,8700,559,570,38075,-8806,442,2600,38041,5301,358,455,37853,13211,425,440,38052,6686,303,825,38201,-7358,231,2800,38071,9669,576,425,38237,-8071,555,455,38165,5191,446,720,38255,-7018,574,1400,38281,-8052,541,520,38164,8616,574,335,38305,-8626,405,2e3,38380,-10618,-1,580,38380,-10618,133,485,38507,-11340,319,875,38319,7617,570,470,38442,-6307,567,1e3,38346,7750,539,975,38481,-8271,230,2800,38740,-13796,383,455,38483,-6596,400,2400,38429,2866,494,1200,38447,2396,483,950,38447,2396,443,950,38469,1424,486,530,38473,2035,556,520,38628,-10974,536,775,38538,-4363,573,1200,38557,-6139,405,455,38531,-988,388,720,38615,-6142,492,1e3,38547,4630,481,305,38560,7061,573,440,38680,-8280,574,975,38704,-9143,521,520,38659,-4441,494,720,38637,125,569,1200,38626,2961,460,520,38615,4725,512,950,38615,4725,270,500,38670,330,372,1e3,38663,2641,563,275,38719,-4472,563,1e3,38735,-4553,524,550,38744,-4651,577,1200,38974,-12774,560,530,38804,-4233,568,485,38804,-2469,531,975,39350,-14526,565,520,38846,-4880,441,440,38905,-7605,432,2e3,38864,-2792,515,690,38872,-2800,275,925,38832,4994,580,900,38804,8049,574,645,38878,-401,494,520,38820,8503,569,660,39177,-13380,534,440,38855,6505,548,500,38958,-6598,503,1600,38894,3334,455,520,39478,-14493,565,520,39077,-10492,520,470,39023,-4301,530,470,39127,-10957,511,2200,38896,10349,546,440,39025,-2077,580,530,39108,-9217,538,950,39084,-5909,532,1e3,39119,-8356,564,1200,38864,12943,208,440,39129,-1991,546,440,39105,2521,577,1e3,39159,-3738,574,440,39147,-759,449,750,39206,-7528,268,2600,39163,-29,553,485,39148,2860,571,550,39233,-7349,313,2600,39211,-4827,565,900,39112,8662,563,645,39312,-1487,492,1200,39253,6853,564,750,39164,11507,460,290,39328,-481,552,350,39479,-11176,517,520,39349,-25,571,350,39400,-5697,544,2400,38848,14401,564,615,39362,4365,481,440,39396,365,440,500,39355,7049,350,520,39447,-4413,329,305,39493,-8212,472,2e3,39493,-8212,482,2e3,39502,-7168,515,520,39405,6145,551,520,39464,4703,454,470,39594,-8568,577,520,39435,8317,476,615,39684,-11708,576,660,39559,-2837,520,425,39628,-7083,579,1400,39656,-7903,405,2400,39507,8404,557,975,39589,4340,493,675,39544,9522,525,530,39762,-9660,554,580,39636,4590,567,470,39720,-4596,576,500,39791,-8506,387,1200,39792,-8507,569,925,39806,-9093,341,520,39830,-7767,482,2400,39803,-3454,454,1e3,39908,-5501,491,735,39995,-10630,573,3e3,40009,-10639,509,3600,40040,-11102,486,470,39971,-7242,516,550,40034,-10263,407,925,40095,-11987,289,975,39933,862,533,500,39902,5090,526,950,39985,-3909,550,425,39960,65,563,900,40091,-10559,546,3900,39946,5815,347,520,40079,-8356,427,1400,40012,-1638,261,1400,40048,-5262,434,510,40096,-7119,559,1600,39909,11754,513,615,40073,3591,570,520,40113,308,506,630,40202,-7094,322,2800,40236,-8365,500,630,40221,-8433,565,570,40281,-10587,567,645,40290,-10353,451,2e3,40221,-6329,356,425,40192,-1017,554,485,40260,-7800,337,2600,40149,5169,551,500,40188,125,535,455,40280,-6433,454,2200,40016,12536,502,440,40146,9068,566,900,40222,5748,537,1200,40350,-6931,537,1e3,40311,-2159,572,540,40326,-1802,494,675,40375,-6760,460,1e3,40472,-11263,571,425,40257,6908,550,440,40282,5286,558,600,41158,-14742,557,950,40645,-12809,549,2400,40338,6524,431,720,40174,12537,305,925,40461,-6417,545,2200,40258,11055,579,440,40395,2693,517,335,40417,5993,546,440,40553,-8156,524,440,40503,-2918,564,425,40358,10292,329,470,40519,322,517,800,40484,5080,368,750,40693,-3433,552,950,40619,7127,502,440,40706,-2941,550,2600,40872,-11574,411,485,40708,-207,551,500,40657,7138,502,875,40781,-4895,515,440,40803,-7185,278,2600,40761,-1757,462,485,40707,5473,414,1800,40773,-1603,517,1800,40836,-7847,454,2400,41031,-12819,565,1600,40850,-7749,543,440,40619,11207,579,500,40820,-2581,391,520,40788,1839,380,750,40788,1839,380,750,40783,4663,223,1e3,40885,-4910,358,455,40930,-7429,433,440,40964,-9141,544,1e3,40808,6809,511,335,40862,1747,526,500,40919,-4039,578,500,40957,-5197,366,2600,40968,-3369,538,520,40839,9535,574,950,41005,-6006,467,520,40920,7043,524,530,41028,-4157,496,455,41067,-7795,464,675,40641,13500,496,425,40940,8168,575,720,40988,6394,507,1600,41130,-6532,524,520,41100,-3435,474,350,41132,-6058,475,2e3,41083,3433,452,975,41093,2242,533,1e3,40913,12092,562,425,41193,-2735,541,750,41135,4589,384,1200,41201,1121,265,470,41189,5675,556,510,41139,9139,551,1200,41250,951,558,1e3,41309,-6053,561,1600,41281,-315,540,1400,41285,2692,367,950,41296,1283,443,600,41457,-9287,577,1200,41333,2464,571,925,41500,-9609,573,2600,41406,-666,553,875,41397,3166,409,350,41435,-599,353,1e3,41493,-5869,395,1200,41494,-4494,464,2400,41306,10926,519,950,41464,383,523,520,41434,4550,463,570,41691,-11973,509,550,41487,782,371,950,41482,2641,520,245,41507,-539,511,925,41676,-11071,285,720,41507,3661,476,425,41693,-10503,577,550,41505,6223,482,485,41597,-3520,503,2600,41192,13578,432,925,41609,-4420,459,2600,41718,-10556,576,925,41622,-4282,539,1800,41623,-4185,542,2600,41618,-2920,415,520,41568,7409,462,630,41692,-4584,562,925,41843,-11351,575,1600,41651,3545,544,350,41752,-5928,512,925,41753,-5928,562,1200,41752,-5099,388,2600,41772,-6315,580,500,41654,7529,537,305,41733,2733,385,660,41704,6623,545,750,41692,7429,575,1200,41768,2516,554,485,41809,-2492,488,2e3,41826,-4334,543,2e3,41866,-7286,499,500,41838,-4558,289,2800,41783,4691,415,470,41893,-6702,341,2600,41902,-3948,232,3e3,41902,-2886,547,630,42147,-12636,570,485,41843,6396,562,425,41866,4524,200,2400,41923,-1468,555,1e3,41791,9556,495,750,42042,-10084,463,825,42028,-8592,465,520,41942,3110,512,520,42036,-6737,489,1800,41933,5813,541,600,42034,-4514,500,425,41951,5210,499,1e3,41988,3980,483,925,42079,-1985,507,675,42079,-1985,477,675,42171,-7884,472,875,42010,8035,476,1200,42125,-3457,262,2800,42125,-3456,492,2600,41970,10222,401,630,42176,-6423,423,2600,42205,-6415,573,735,42185,-3607,396,2800,42294,-10111,557,1200,42211,-3642,432,570,42242,-4595,538,320,42220,-2225,578,1200,42221,1726,563,825,42319,-5855,554,1400,42240,2975,500,520,42257,1489,573,305,42317,-605,537,440,42369,-5134,513,455,42279,6369,476,485,42776,-13735,468,275,42780,-13730,527,455,42271,7843,426,1200,42476,-9535,494,520,42164,11835,544,1e3,42411,-3397,401,2400,42425,-4874,459,2600,42423,-4960,567,1200,42562,-11115,385,580,42412,-1757,494,925,42417,-1492,543,900,42042,13403,556,925,42634,-11858,575,900,42396,4101,570,290,42579,-10108,563,925,42554,-8268,514,1400,42403,6357,563,455,42466,876,548,425,42492,-2066,522,455,42617,-9392,544,320,42514,-645,274,350,42630,-8739,499,615,42570,-1461,550,580,42528,5909,564,600,42563,3283,569,455,42686,-4994,478,1e3,42730,-7448,545,925,42754,-8754,402,520,42779,-9624,577,500,42619,5088,578,925,42687,-819,324,510,42741,-5394,549,660,42360,13243,548,1400,42788,-4218,455,875,42868,-8652,533,1800,42812,-4467,289,2800,42641,10429,540,290,42757,6930,546,705,42749,8083,389,2e3,42851,180,482,750,42936,-6840,540,550,42844,3343,375,775,43130,-12232,491,615,42958,-6556,542,1400,43347,-13770,389,520,42852,5392,485,500,42940,-3497,450,500,42863,5899,520,320,42869,5882,539,425,43108,-11180,527,690,43004,-4092,502,2600,43121,-10228,569,1200,43074,-8300,447,2200,42652,13222,495,675,42997,2449,457,1200,43067,-3221,442,2600,43120,-6489,579,485,42996,6526,554,875,43233,-10757,520,500,42840,12062,525,470,42953,9635,574,950,43098,-1326,523,305,43101,-1461,463,925,42926,10768,567,520,43184,-8071,535,2800,42935,10736,274,520,43171,-4613,96,335,43385,-12390,550,485,43134,116,539,440,43187,-2540,568,580,43206,-4383,479,2600,43271,-7298,533,2800,43257,-6057,423,2600,43138,7310,504,260,43247,-2899,428,520,43206,3751,277,530,43237,346,382,1e3,43448,-11431,552,520,43221,3574,525,520,43290,-3747,445,825,43250,3874,576,425,43375,-7687,494,3e3,43310,964,563,1200,43311,2005,484,395,43109,12002,500,1e3,43275,7958,565,900,43767,-13529,424,500,43475,-7480,547,3300,43454,-4925,282,3e3,43475,-6153,416,410,43376,7407,420,1200,43474,-406,575,470,43010,13782,556,750,43509,-1844,256,3300,43467,8136,579,520,43467,9233,553,1200,43469,9237,508,1200,43692,-8511,565,4500,43706,-8666,565,2800,43661,736,577,975,43702,-3097,496,530,43546,9777,529,485,43579,8540,490,320,43716,-3477,557,690,43924,-11713,513,875,43708,206,574,720,43689,5516,281,600,43839,-7128,571,2400,43910,-10211,574,2600,44011,-12048,192,470,43953,-10182,558,3e3,43760,6793,353,530,43930,-6873,548,500,43673,11273,483,500,43868,2748,556,305,43888,1498,515,425,44060,-10305,376,425,43972,916,524,1200,43864,9910,485,720,44077,-5985,229,470,44062,-1882,465,645,44138,-7196,522,3600,44151,-6641,308,2800,44084,1265,549,925,44171,-6635,357,2600,44036,8026,482,950,44131,212,551,950,44098,5202,572,335,44245,-7297,545,3e3,44244,-7394,473,2800,44146,4303,504,500,44270,-7393,362,440,44287,-7182,577,3600,44487,-12090,579,875,44199,5533,532,750,44270,-1074,525,470,44244,1774,438,1400,44446,-9772,313,455,44284,3658,541,520,44383,-5805,548,425,44432,-8839,555,1200,44366,-4040,558,1e3,44304,3217,535,440,44488,-9278,406,440,44510,-9529,565,875,44404,1636,320,470,44513,-4361,575,690,44643,-9292,529,660,44333,11368,489,660,44588,-5610,503,1400,44552,-737,482,440,44698,-10073,573,2e3,43894,14318,423,550,44519,5398,392,1e3,44548,3950,565,455,44576,5859,525,925,44607,4452,575,530,44716,-5956,487,2800,44642,2460,498,305,44748,-156,564,2800,44741,2224,491,900,44781,3854,556,455,44738,9507,580,645,44973,-7777,508,520,44934,-1837,556,675,44856,6272,539,875,44959,-2744,243,950,45036,-7547,333,705,45041,-6895,567,975,44923,7117,508,455,45050,1847,533,320,44889,11469,317,1800,45174,-5855,553,3900,45176,-4643,511,485,45176,-4643,507,500,45145,2512,348,275,45145,2512,539,550,45250,-5701,555,660,45162,4335,314,925,45470,-12239,541,1200,45231,-78,473,470,45337,-8139,548,520,45465,-11828,478,470,45162,6424,316,455,45326,-7702,576,1200,45053,10974,556,750,45292,-4239,520,500,45262,5777,482,2800,45318,1896,503,440,45277,6509,465,950,45554,-10972,570,2600,45514,-9866,580,520,45327,5031,565,500,45422,-3685,439,735,45415,-2242,433,950,45567,-10590,577,1400,45521,-8285,525,2600,45392,3152,500,320,45466,-4363,327,2600,45386,4457,538,925,45418,4276,512,950,45407,5667,539,600,45525,-4912,535,425,45563,-7708,512,1600,45610,-9692,285,455,45614,-9840,334,2800,45394,8071,559,350,45640,-8837,523,520,45454,6977,551,615,45551,1545,577,485,45678,-8001,529,1600,45455,9324,567,440,45558,4007,574,750,45576,2845,571,925,45726,-9128,575,470,45539,6483,547,1e3,45539,6483,452,1200,45657,-4219,417,925,45699,-5213,429,675,45668,-888,454,705,45663,723,434,470,45863,-10591,362,1400,45676,3505,554,2e3,45764,58,544,800,45848,-6509,269,2600,45895,-8705,295,2600,45627,10480,565,975,45832,-185,531,510,45877,-4182,481,1200,45874,476,559,520,45847,4557,441,455,45972,-6476,163,2600,45855,5438,561,520,45362,13986,572,425,45895,4958,562,975,45968,-1003,562,875,46020,-5687,570,3900,45834,9128,279,580,46062,-8117,459,1e3,45962,3361,564,660,45974,2848,569,500,46023,-1962,555,1400,46101,-6743,429,500,46168,-9512,525,875,45951,7198,574,485,46134,-7505,187,735,45910,9631,488,850,45914,9630,487,900,46030,2192,208,875,46146,-2688,354,750,45901,11892,505,500,46157,-1417,462,1400,46171,-1907,575,500,46268,-8625,477,705,46143,4243,577,950,46307,-8189,579,1e3,46033,10799,523,600,46104,8480,537,485,46360,-6812,241,2800,46313,-2247,426,950,46501,-11296,362,470,46376,-6448,554,425,46432,-9047,515,570,46228,8030,380,2400,46338,2784,552,690,46401,-3784,487,660,46118,12001,480,675,46359,4287,552,440,46403,797,277,470,46398,4246,571,580,46582,-7003,303,720,46581,-4857,454,645,46425,9390,575,950,46533,4838,342,550,46757,-10501,578,500,46562,3089,572,975,46652,-5533,483,1400,46596,472,375,1e3,46681,-6465,321,470,46696,-6997,481,950,46336,12592,458,675,46337,12594,579,600,46618,3589,569,550,46636,4472,512,470,46704,5118,550,485,46647,8863,502,950,46835,-6090,560,455,46829,1065,577,705,46984,-7739,486,470,46832,6983,516,485,46980,-4898,580,825,47028,-7281,488,350,46924,4547,546,720,46984,-712,547,510,46943,3921,558,455,46842,9926,375,470,47077,-6433,574,520,47084,-5280,516,335,46960,6501,386,485,47081,-1706,334,500,47115,-4157,476,1200,46664,13433,504,660,47026,5105,370,520,46976,8987,223,425,47059,5269,441,720,47145,-644,462,720,47135,762,464,2600,47126,2924,467,500,47152,512,397,2e3,47207,-3976,577,3e3,49514,-15290,528,455,47200,228,445,950,47248,-4238,534,705,46914,12567,545,720,47121,7941,567,350,47189,3769,518,520,47190,3769,496,875,47258,-1428,524,720,47228,3636,528,2400,47343,-5163,469,690,47413,-8743,366,2600,47498,-11112,435,825,47377,-5310,299,500,47422,-7579,577,875,47422,-7579,577,875,47362,436,403,500,47397,-829,577,485,47579,-10821,549,600,47387,3878,506,305,47477,-4967,457,530,47378,5625,571,500,47465,-2994,552,485,47443,1524,464,520,47445,1669,373,900,47430,5334,504,645,47453,5020,383,1200,47564,-5363,553,485,47614,-8021,453,500,47506,3633,436,2600,45912,15112,436,975,47450,7585,500,520,47475,6353,548,470,47511,3499,510,800,47541,697,573,720,47556,544,569,675,47590,580,551,470,47635,-4137,498,500,47700,-7215,547,2600,47808,-11005,560,500,47559,6365,558,520,47131,13963,568,645,45850,15179,579,950,47724,-3675,386,1400,47643,5481,497,305,47746,-3790,544,455,47817,-7716,546,520,47871,-9778,533,2400,47788,-3618,538,3e3,48154,-13098,547,1e3,47893,-6416,311,305,47874,-3032,575,440,47912,-4720,465,455,47807,7358,559,1600,47730,11239,503,675,48137,-10733,436,440,47960,1267,539,470,48003,-2763,539,440,48040,-5206,270,455,47961,4267,527,455,48097,-6747,510,440,48057,-3292,575,630,48034,589,486,520,48010,3833,495,335,48054,-506,326,500,48122,-6400,534,875,47991,6294,433,470,48148,-6325,555,500,48184,-7699,525,2600,48038,5211,563,875,48041,5039,512,825,48179,-6001,185,1200,48136,-2097,573,1400,48090,4064,541,350,48156,-1559,468,510,48119,3111,525,455,48216,-5368,560,500,48064,8573,505,320,48298,-8398,546,500,48158,3800,384,470,48230,-3585,481,470,48301,-8023,351,2400,48243,1402,565,520,48181,6895,512,925,48382,-8564,413,520,48430,-10040,576,500,48365,-6806,564,950,48344,-4437,281,485,48493,-10870,464,1600,48311,34,521,600,48030,12451,422,1e3,48430,-8241,570,470,48167,10263,498,975,48043,12694,357,645,48345,1081,573,1400,48398,-2542,470,925,48442,-3269,566,500,48510,-8014,496,1800,48419,-346,539,500,48480,-5758,534,925,48517,-7594,572,470,48522,-7986,507,2400,48536,-6930,516,925,48496,-3212,514,1e3,48258,11443,482,485,48495,-1884,572,2600,48586,-7385,464,520,48581,-6759,565,1200,48480,2955,577,950,48552,-2595,550,455,48606,-5762,528,2600,48603,-4194,549,440,48592,-2592,576,950,48556,5333,548,1400,48653,-1916,514,520,48660,-1439,385,455,48660,3177,578,1e3,48545,9956,477,645,48673,4120,561,510,49002,-12467,401,500,48605,9137,536,500,48715,1592,539,675,48723,1164,545,705,48851,-7537,537,320,48764,-54,575,975,48722,5841,542,1400,48736,6769,3,1e3,49027,-11266,578,500,48422,13534,564,440,49107,-11322,479,875,48763,10913,574,1e3,48968,-1580,472,720,49034,-6689,513,950,49058,-6221,487,2600,49085,-6927,543,455,49023,-1444,490,520,49246,-11358,573,800,49116,-4711,317,1400,49080,360,502,1200,49038,5572,570,735,49146,-3908,537,440,48984,9693,504,1200,49207,-7052,524,550,49059,6924,506,900,49060,6914,514,800,49060,6914,537,750,49163,-1767,571,720,49077,6563,436,900,49079,6561,573,750,49116,3586,419,660,49255,-7624,549,925,49182,-829,422,560,49134,4653,483,455,49196,-996,520,500,49287,-7581,561,1200,49176,3173,436,875,49402,-10854,422,2600,49291,-3547,524,440,49422,-9094,517,520,49413,-8132,554,350,49300,5681,525,925,49309,5823,345,1400,49609,-11734,444,675,49405,3739,548,1200,49480,-3728,569,485,49488,-3970,483,470,49121,12930,527,500,49511,-2723,510,2e3,49529,-3957,499,455,49535,-4590,202,2600,49580,-7454,536,500,49375,9246,551,510,49147,13166,535,975,49358,10365,466,510,49546,-2858,579,690,49681,-10507,514,470,49597,-6518,538,1400,49468,6453,558,2600,49490,4871,562,440,49513,3952,459,560,49675,-9240,487,1e3,49544,1155,557,500,49446,8850,492,530,49502,6440,430,290,49577,734,462,875,49578,733,498,875,49626,-3605,508,1e3,49518,7261,544,500,49572,3160,569,485,49614,-1020,483,470,49643,-3684,351,485,49686,-6476,487,720,49514,8528,577,705,49538,7670,404,275,49623,442,557,1200,49612,5742,522,615,49665,3030,538,630,49716,-2241,553,2e3,49702,2378,523,630,49600,10091,566,485,49725,2630,402,485,49696,5705,324,1200,49497,12444,482,500,49731,4578,527,470,49586,11390,563,520,49878,-7347,475,1200,49743,5610,493,470,49815,-1002,402,485,49856,-5215,260,950,49849,-4337,565,455,49886,-6676,574,750,49798,4589,569,2e3,49869,-646,542,975,49752,8820,538,2600,49935,-5419,550,1e3,50018,-9135,516,645,49805,8192,501,825,49946,-3795,377,510,49773,9714,548,550,50173,-11942,533,520,49958,-704,542,485,50022,-6469,493,630,50022,-6469,499,630,55361,-15526,547,750,50045,-4829,332,485,49978,2420,299,1e3,50015,-852,344,1200,49959,5540,556,350,50106,-7068,459,485,50046,1932,509,1400,50103,-3367,554,2600,50032,4233,577,900,49957,9319,538,1e3,50031,4997,555,750,50155,-6616,411,950,50179,-6866,411,500,50066,5673,523,750,50060,6301,528,1800,50168,-3669,289,720,50135,1060,522,750,50319,-4522,580,485,50492,-11635,553,875,50295,-1386,534,2400,50320,-2144,551,440,50340,400,515,1400,50456,-7935,540,455,50420,-4408,485,520,50251,9924,512,520,50342,6832,439,2600,50411,2633,557,520,50409,3706,564,900,50463,844,559,925,50511,-3308,496,520,50449,3733,477,2200,50460,2539,563,1200,50349,10071,499,470,50290,11809,307,510,50142,13362,513,775,50456,6656,436,500,50519,2024,528,750,50600,-6182,559,2400,50515,4019,543,3e3,50551,189,510,470,50642,-3910,558,750,50488,9315,377,510,50739,-9499,505,1e3,50599,2160,553,750,50638,-945,501,520,50641,-156,549,1200,50730,-7760,401,1200,50688,-3115,393,750,50690,-2785,461,2600,50755,-7819,429,720,50784,-7089,397,1400,50420,12803,445,470,50739,4584,518,1800,50845,-4278,503,875,50854,-4182,543,440,50848,-2425,569,455,50955,-9482,569,440,50644,11469,459,950,50795,5170,497,2400,50831,2085,516,520,50890,-3801,559,455,50854,544,336,705,50884,-2627,572,1400,50917,-5191,567,1200,50854,3456,516,500,50899,59,466,720,50894,2273,574,660,50886,3508,563,1e3,51025,-7583,571,875,50883,6339,515,1200,51045,-4710,552,455,51008,340,580,1e3,50994,4305,444,350,51023,2547,556,500,50939,9132,575,975,51177,-9283,575,675,51080,-487,503,335,51197,-7901,561,875,51082,4880,308,455,51084,4881,511,1400,51038,9029,379,875,51279,-8395,490,500,51128,6013,474,2400,51109,8780,553,485,51229,1288,445,455,51274,-1843,512,510,51314,-4314,565,825,51251,3451,500,1400,51344,-4343,460,1200,51262,5142,538,630,51359,-3182,564,455,51255,7402,535,950,51352,-1227,495,3e3,51344,-225,436,2e3,51240,8942,573,645,51381,-2496,547,675,51391,-811,546,705,51154,12158,468,500,51369,2873,566,520,51340,7801,517,510,51332,8765,448,690,51452,942,517,2400,51460,5263,469,520,51491,3144,437,590,51519,-108,567,925,51463,7473,540,1200,51533,3050,437,520,51597,-2814,506,735,51524,7946,506,675,51642,-2700,549,675,51599,2064,527,600,51898,-12654,541,900,51649,4498,549,520,51750,-5569,552,1400,51837,-9837,535,825,51765,-3449,486,485,51674,6520,489,530,51760,1852,272,455,51704,7877,287,1200,51956,-10331,542,1e3,51768,5887,499,645,51810,3235,382,320,51813,6703,577,1400,51867,2062,572,580,51879,3341,500,925,52038,-9594,574,520,52004,-6959,533,1e3,51958,-1879,539,750,51958,1548,77,825,51968,1818,511,630,51948,5745,423,260,51970,3946,495,2600,51948,6758,512,320,51951,7086,569,2800,52031,176,390,660,52012,4362,557,975,52068,-544,565,875,51951,9248,503,455,52303,-12071,575,875,52153,-7307,413,500,51844,12264,383,530,52104,-1496,579,425,52233,-10280,526,1200,52010,8208,562,3300,52386,-12725,396,1e3,52075,4203,458,1200,52125,-1436,571,1600,52109,1477,471,510,52131,48,561,1e3,52178,-4590,470,550,52121,4245,552,1e3,52155,1118,371,520,52377,-11685,576,500,52227,-4742,452,470,52133,6457,576,590,52067,10040,514,2e3,52186,2903,536,550,52196,1994,528,975,52442,-11684,531,470,52179,6717,494,2e3,52270,-2704,502,925,52199,6123,389,500,52314,-4572,483,540,52169,9152,492,900,52262,2930,553,1200,52348,-6157,437,2400,52354,-6056,530,900,52436,-10363,513,260,52239,7046,545,2e3,52375,-5882,566,645,52182,10271,496,425,52306,3402,347,350,52300,5408,549,1200,52324,4032,567,750,52362,3057,537,290,52356,6465,519,2400,52446,-2380,571,925,52476,-4836,458,290,52515,-6622,477,425,52408,4844,464,900,52448,4353,522,720,52549,-5595,499,485,52419,8745,505,485,52513,2798,567,1200,52741,-11551,356,540,52551,-124,568,440,52540,1270,552,500,52518,5218,571,540,52539,2979,580,590,52682,-9229,494,335,52424,11313,527,335,52561,5623,564,2800,52585,3489,510,470,52483,11846,451,455,52661,4121,507,2400,52638,6278,536,500,52602,10820,539,455,52848,-6301,532,455,52771,6430,493,2600,52853,-143,323,1200,52821,4696,552,925,52985,-9153,565,440,52875,4679,549,455,52937,-176,547,425,53027,-4718,573,500,52983,2652,495,950,52865,10835,575,675,52940,8171,483,875,52981,5008,518,825,52955,8158,379,470,52994,6424,497,950,53026,4467,478,2400,52944,9873,430,925,53036,4103,515,570,52947,10584,579,425,53032,5887,566,500,53048,4854,452,455,53130,-2183,424,570,52748,13563,439,1200,53035,8328,398,455,53092,4306,532,520,53148,-2189,357,520,53098,7045,524,455,53206,-3337,528,455,53136,6638,481,2600,53166,6458,558,950,53174,6106,517,675,53261,-2227,476,1200,53277,-2580,308,630,53340,-7339,559,1e3,53248,3105,580,425,53163,9669,576,950,53813,-14131,577,540,53402,-7404,564,875,53322,4267,554,1400,53479,-9902,194,2600,53216,10866,572,1200,53371,933,531,520,53330,7026,220,630,53324,7993,558,500,53237,12022,555,290,53284,11167,569,425,53401,5618,443,470,53480,3737,566,540,53552,-3179,525,1400,53619,-3109,478,720,53563,6709,562,925,53540,8619,569,750,53654,-504,491,470,53642,5300,401,675,53671,8544,495,2600,53773,-1720,565,580,53840,-7770,511,500,53912,-10573,476,735,53651,10995,422,825,53726,8591,544,320,53809,1973,403,1800,53841,2274,538,925,54e3,-10739,488,675,53839,6152,461,470,53999,-8254,311,500,53840,8150,578,1200,53900,2561,468,925,53962,-445,489,425,54107,-10568,512,630,53735,13082,520,1e3,53978,4618,559,1200,54190,-11652,515,1200,53998,2547,363,675,54010,1986,543,950,54033,-193,432,530,54073,-2610,522,1800,54041,3700,482,1e3,54050,2324,572,455,54120,-5835,547,485,54041,4209,504,2e3,54067,1760,505,580,54080,85,516,485,54107,-3166,510,320,53592,14211,546,510,54061,5294,568,470,54129,-2814,580,530,54089,2777,377,1200,54166,-5515,576,350,54322,-11555,342,825,54281,-9062,451,825,54151,5639,551,520,54168,7903,125,950,54190,7281,567,1400,54256,2631,443,825,54202,8786,539,2600,54382,-6842,550,1400,54511,-12004,541,500,54371,-4411,414,690,54318,4411,491,470,54352,5362,422,510,54476,-7677,511,735,54296,9859,578,305,54244,11634,558,800,54395,2814,514,645,54396,2814,427,485,54376,5929,246,500,54440,-1657,377,975,54443,-878,442,305,54519,-8068,489,425,54446,1049,558,1e3,54339,10050,451,630,54418,5999,492,455,54336,10793,343,500,54428,6369,453,2e3,54540,-5896,490,530,54607,-9007,505,485,54446,8348,557,425,54586,-6617,552,455,54495,8048,484,2400,54621,-4698,411,350,54545,7690,504,900,54635,-961,555,1200,54751,-10202,365,485,54702,-6948,535,470,54606,4931,577,675,54657,-1568,473,925,54634,4729,459,530,54751,-3128,578,500,54683,7747,478,2e3,54218,14404,575,1e3,54686,7886,545,500,54712,5836,547,425,54741,4897,501,440,54786,2395,517,500,54788,2194,558,900,54838,-4590,570,645,54843,-1693,551,425,54435,14059,539,485,54796,8276,567,1400,55184,-13443,515,825,54994,-8947,576,675,54855,7185,394,975,54909,1892,548,540,54903,3897,531,455,54937,749,523,660,54905,7762,555,500,55034,-5630,467,540,54912,8807,561,2e3,54998,3374,565,305,54970,8294,474,2800,55107,-6742,530,705,54953,10374,551,440,55029,8056,537,2800,55206,-9552,516,470,55170,-3465,484,875,55387,-12771,568,630,55178,960,561,425,55258,-7223,553,455,55241,-5258,568,500,55351,-11158,576,500,55237,-3008,407,975,55258,-5645,518,470,55193,7667,372,440,55289,-4364,450,350,55279,6762,521,425,55351,-3699,530,1e3,55266,8316,455,440,55560,-12239,502,335,55397,-1985,451,520,55355,5272,559,1200,55429,1768,469,750,55547,-6881,526,675,55426,9349,573,1200,55558,-4821,542,425,55666,-9296,575,850,55542,5276,320,520,55493,10470,564,3e3,55610,1747,449,675,55660,-3604,524,510,55665,-2648,528,305,55623,6640,372,720,55668,916,392,600,55761,-5615,471,975,55761,-3139,543,1400,55845,-9329,439,875,55738,6876,423,1200,55760,6091,443,2600,55884,-7123,482,875,55783,7670,500,3900,55828,8641,576,1800,55789,10923,244,825,55818,10232,566,335,55897,4164,557,485,55887,5664,568,520,55949,-2938,428,530,55823,11322,518,2400,55982,-3956,560,335,55942,3457,408,485,55977,1189,516,925,56043,-7157,577,1e3,56132,-11409,422,660,56032,-3639,541,500,55938,8620,569,500,56033,-2248,549,735,56024,4237,571,735,56078,-1701,570,750,56232,-12131,534,275,56050,4568,568,800,56081,-621,549,440,56129,-6602,563,470,56157,-7426,551,875,56141,-3912,374,560,56167,-3699,578,425,56083,8153,560,750,56231,-3806,451,550,56172,6478,531,2400,56150,8523,531,850,56185,4819,541,975,56206,5624,580,750,56285,4126,457,335,56189,11660,544,1600,56263,8123,524,500,56378,-7187,529,500,56355,-972,291,600,56435,-7828,557,485,56228,12315,323,2800,56330,10552,553,2800,56498,-3505,569,735,56415,8723,575,1e3,56518,-695,577,510,56461,7957,402,520,56557,-4568,573,825,56788,-13507,376,500,56495,6725,490,500,56596,-3397,468,2600,56550,7919,553,275,56625,-1371,469,825,56590,7054,501,875,56625,3372,545,735,56659,1007,567,775,56704,392,510,500,56727,-2908,368,750,56632,10835,473,2600,57199,-14437,529,520,56678,10034,562,4200,56791,-2452,518,590,56731,7553,511,335,56811,-4060,524,510,56818,224,567,470,56839,-3293,473,520,56822,991,530,320,56827,7169,569,1e3,56815,8934,467,2400,56939,-5764,434,1e3,56859,7183,549,320,56873,6682,565,1e3,56906,1724,239,470,56904,5017,473,660,56942,-1585,509,520,56920,3028,434,550,56926,4476,413,675,56876,10259,408,320,56807,12446,456,485,57008,-1984,558,975,56988,4005,529,500,57030,-2815,287,875,57084,-8256,558,600,56857,12622,517,500,57061,-5393,501,950,57039,469,564,975,57160,-11294,562,500,57194,-12153,553,470,56961,10668,429,950,57020,8606,423,2400,57047,10593,552,335,57153,5266,504,975,57166,3017,529,720,57228,3460,577,1400,57303,-2365,508,735,57331,-6521,301,1400,57269,5025,553,660,57293,4525,508,2400,57248,9738,571,1800,57318,3433,568,1e3,57342,-746,571,470,57438,-6502,546,950,57505,-9598,440,750,57373,9881,580,1400,57462,2108,554,950,57565,-6701,550,500,57450,11105,491,320,57632,-4966,542,1400,57742,-9911,469,440,57643,106,558,440,57643,2290,560,690,57646,1441,565,425,57563,12772,503,675,57739,-1138,554,500,57741,-376,469,1600,57676,9230,578,2e3,57741,1987,580,1200,57686,10123,556,3300,57724,7793,560,1e3,57851,-10408,562,440,57805,-158,530,875,57863,-6902,446,455,57844,883,484,440,57848,-56,296,580,57822,4655,578,470,57765,11016,529,275,57761,11280,429,925,57877,-2421,427,1200,57839,5055,570,1200,57859,7857,514,425,57955,-8196,174,1600,57814,10958,527,440,57821,10870,511,3300,57902,4424,376,675,57962,-5758,450,950,57964,-5942,499,335,57922,3399,575,720,57938,3788,578,1600,58029,-5937,537,875,58039,-5681,492,660,57998,5790,558,520,58041,1082,353,950,58059,-2018,546,1600,58032,5791,429,675,58059,2029,578,335,58083,8870,540,875,58070,10158,335,485,58024,12626,479,530,58098,10370,504,4200,58195,-4395,558,660,58374,-13528,551,705,58111,9920,524,630,58060,12240,550,720,58154,6040,533,470,58220,-4846,543,1400,58121,10605,535,485,58220,-3678,532,500,58470,-14039,510,275,58136,11046,579,305,58201,6932,449,455,58277,-7216,479,520,58199,7931,553,1e3,58313,-7265,510,520,58239,7497,571,950,58252,9956,419,750,58329,-2239,534,500,58293,6588,413,455,58330,-1358,416,520,58332,-1578,579,455,58393,-9360,537,570,58403,-10517,286,455,58342,-940,575,540,58976,-15004,577,500,58390,10961,575,455,58477,-1365,537,1400,58489,1010,537,2e3,58670,-12611,529,925,58538,-3770,513,470,58541,-242,384,1e3,58535,2130,501,2600,58526,4945,481,1200,58513,8122,457,1800,58605,-8016,562,705,58694,-12293,578,705,58622,-4322,553,510,58684,-10088,532,570,58648,-844,578,1e3,58663,-2361,576,540,58624,9116,443,520,58699,240,466,2800,58789,-11339,448,1200,58666,8635,457,1200,58171,15029,527,1200,58845,-11779,555,900,58758,767,575,645,58811,820,479,500,58846,-6830,547,510,58873,-7591,397,540,58731,12352,547,470,58854,-4,459,660,58854,-3,442,705,58894,-7636,411,290,58778,11368,546,3e3,58867,1593,558,425,58869,4671,579,470,58903,773,548,720,58869,10195,375,675,58884,8326,436,350,58933,-1864,482,1e3,58906,5685,565,1200,58971,-5645,429,1e3,58926,7526,451,2600,59036,-10818,481,290,58961,8776,377,975,58900,13757,550,925,59110,-3614,520,690,59065,9883,571,520,59139,-21,402,1200,59004,13304,568,950,59161,6917,573,2600,59243,-738,503,470,59227,8996,463,800,59157,12853,508,705,59291,-5774,566,950,59281,9913,521,290,59309,6816,488,3300,59220,13155,579,335,59282,11098,519,925,59370,-4720,417,1400,59605,-14204,415,775,59380,2539,571,560,59364,7728,446,470,59405,1890,340,1400,59458,-8183,210,275,59406,7021,525,2600,59418,5115,479,975,59494,-7228,485,500,59498,-3287,469,440,59472,5275,294,580,59587,-9338,485,470,59520,7299,508,500,59589,-8124,551,470,59794,-13984,535,1800,59633,2125,419,660,59610,7775,576,750,59626,4113,395,520,59671,-3423,526,530,59678,-2453,566,1e3,59714,-8956,349,925,59760,-2372,401,350,59778,4294,348,520,59823,-6834,542,350,59767,9757,543,485,59764,11554,352,500,59888,-5738,446,1e3,59838,10768,560,520,59882,1717,516,645,59892,-1323,374,320,59866,7559,494,350,59668,14513,474,455,59910,2939,564,485,59929,-2027,580,1200,59980,-2761,327,925,59985,-2840,556,470,60004,-871,572,500,60006,1539,490,975,60037,-5679,421,520,60074,-8372,570,875,60028,6345,574,1600,60056,7261,559,2600,60058,8680,495,425,60111,-5170,116,925,60103,3625,549,580,60086,8497,543,2200,60179,2047,575,800,60196,-5142,551,875,60190,168,543,485,60218,-4392,565,500,60252,-9207,412,520,59970,14721,471,440,60263,-8892,568,455,60218,9939,500,560,60272,-5036,555,455,60298,7387,362,1800,60328,7463,510,925,60366,-6065,511,750,60426,-12011,552,690,60388,-7239,579,500,60383,667,453,1800,60417,-9419,537,425,60379,4901,242,320,60369,11730,524,455,60396,8736,465,500,60422,2654,249,1200,60439,-1343,543,720,60514,-7596,428,675,60505,-4144,447,510,60515,-6788,561,975,60520,1642,452,335,60524,4445,476,520,60502,10371,485,3e3,60578,-5031,560,510,60548,8096,533,425,60552,8604,570,675,60593,371,540,520,60626,-3695,366,485,60629,1514,512,290,60646,-3920,469,580,60558,13158,441,580,60666,-7897,390,485,60651,1714,539,1200,60639,10356,570,875,60681,3071,571,440,60726,1522,516,875,60761,8623,452,750,60793,9978,556,455,60839,-1056,422,335,60867,-7174,577,470,60893,-610,555,925,60907,-1586,421,500,60954,-10821,566,645,60974,-10164,399,735,60949,-1349,506,305,60896,12372,556,750,60963,573,369,510,60943,9288,554,645,60995,-1603,439,2e3,61006,-7125,553,675,60988,8555,485,320,61438,-15269,549,470,61035,-5678,441,485,61041,-1677,498,1e3,61048,-2349,508,550,61060,-894,555,705,61027,11888,475,500,61065,8487,544,500,61081,7344,579,350,61102,939,505,470,61114,4143,460,875,61123,5308,559,350,61141,-4710,564,560,61125,6664,577,675,61170,5552,532,1800,61202,-2625,520,925,61216,-3508,397,500,61221,2149,508,455,61197,10495,556,455,61271,-9057,575,350,61319,-9922,559,500,61298,5652,557,1200,61298,10870,498,335,61321,4085,440,630,61350,-3603,439,425,61375,-9202,552,690,61403,-10206,563,520,61389,219,494,1e3,61397,7490,575,1200,61434,1113,428,485,61404,12280,560,850,61480,-11015,568,875,61486,2227,455,530,61524,10219,491,2400,61579,6848,522,500,61653,-6601,437,1200,61393,15238,558,825,61666,-3650,471,975,61674,3927,532,275,61695,5467,498,440,61725,7023,559,975,61725,5846,563,500,61744,-7438,471,950,61802,367,568,660,61857,-2279,565,510,61865,-7940,474,950,61853,8108,382,520,61852,7754,580,1400,61870,3212,553,975,61878,7552,429,1400,61922,8809,530,1200,61950,-2482,500,750,61957,982,413,645,61931,13549,321,485,61987,-5598,531,485,61977,7738,414,1200,62028,-3146,534,425,62036,-3110,482,600,62048,311,450,825,62067,-2696,528,440,62078,-2539,449,1200,62106,1803,506,320,62163,-13752,575,485,62142,-11241,572,470,62133,5125,493,500,62143,-3190,524,1200,62222,-3260,529,720,62223,8102,495,550,62238,609,504,400,62276,-8766,518,2400,62267,10237,487,485,62276,-2079,573,485,62266,10027,551,455,62306,-482,549,520,62304,11835,504,975,62349,-4910,457,1e3,62345,10858,543,925,62372,188,577,875,62420,-2514,572,440,62455,1625,579,305,62455,-3300,518,1200,62487,-14315,511,530,62481,511,555,440,62504,3337,508,320,62510,1911,530,900,62520,-1570,575,500,62587,10036,454,580,62604,19,561,275,62707,9723,555,735,62725,-14341,573,500,62727,-11222,500,975,62734,4388,466,305,62763,8969,480,245,62774,-621,486,510,62785,-9206,513,500,62789,9731,488,2800,62802,1198,401,690,62809,-5146,562,425,62828,-11445,450,1200,47,-8519,571,520,58,-8786,553,320,70,-13451,478,455,70,10685,555,750,80,-528,510,1600,95,4727,575,550,86,-1050,441,305,102,-5187,501,2200,109,1481,563,750,163,-3026,455,1200,189,-2885,578,470,196,-1834,494,455,205,11723,567,485,205,-12468,559,1400,223,10701,580,1400]});var ih=et(()=>{});var sh=et(()=>{});var oh={};Rl(oh,{STATUES:()=>Up});var Up,rh=et(()=>{Up={}});function Wp(i){let t=performance.now(),e=(t-Hn.at)/1e3;if(!i||e<.03)return;uh(i,yl);let n=yl.x+pe.seaShift.value.x,s=yl.z+pe.seaShift.value.y;e<.5?Hn.v+=(Math.hypot(n-Hn.x,s-Hn.z)/e-Hn.v)*Math.min(1,e*4):Hn.v=0,Object.assign(Hn,{at:t,x:n,z:s});let o=Gp,r=Ht.smoothstep(Hn.v,o.slow,o.fast);pe.starRefl.value=o.still+(o.moving-o.still)*r}function bl(){let i=new Date(Date.now()-252e5),t=ts.hour!==null?Number(ts.hour):i.getUTCHours()+i.getUTCMinutes()/60+i.getUTCSeconds()/3600;return Xp+(t+7)*36e5}function qp(){let i=Math.PI/180,e=bl()/864e5+24405875e-1-2451545,n=(357.529+.98560028*e)*i,o=(280.459+.98564736*e+1.915*Math.sin(n)+.02*Math.sin(2*n))*i,r=(23.439-36e-8*e)*i,a=Math.atan2(Math.cos(r)*Math.sin(o),Math.cos(o)),l=Math.asin(Math.sin(r)*Math.sin(o)),u=((18.697374558+24.06570982441908*e)%24*15+yo.lon)*i-a,f=yo.lat*i,h=Math.asin(Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(u)),d=Math.atan2(-Math.sin(u),Math.tan(l)*Math.cos(f)-Math.sin(f)*Math.cos(u));return{el:h,az:d}}function jp(){return((18.697374558+24.06570982441908*(bl()/864e5+24405875e-1-2451545))%24*15+yo.lon)*Math.PI/180}function $p(){if(Qi)return Qi;let i=4096,t=2048,e=document.createElement("canvas");e.width=i,e.height=t;let n=e.getContext("2d");n.fillStyle="#000",n.fillRect(0,0,i,t);let s=o=>o>9e3?[170,191,255]:o>7e3?[202,215,255]:o>5800?[248,247,255]:o>5e3?[255,244,234]:o>4e3?[255,210,161]:[255,180,120];for(let o=0;o<Ji.length;o+=4){let r=Ji[o]/1e4,a=Ji[o+1]/1e4,l=Ji[o+2]/100,c=Ji[o+3]*10,u=Math.min(1,Math.pow(10,-.4*(l-1))),f=r/(2*Math.PI)*i,h=(.5-a/Math.PI)*t,d=.75+1*u,g=1/Math.max(.15,Math.cos(a)),[_,m,p]=s(c),b=n.createRadialGradient(f,h,0,f,h,d),S=Math.min(1,.55+.45*Math.sqrt(u));b.addColorStop(0,`rgba(${_},${m},${p},${S})`),b.addColorStop(.75,`rgba(${_},${m},${p},${S})`),b.addColorStop(1,`rgba(${_},${m},${p},0)`),n.fillStyle=b,n.save(),n.translate(f,h),n.scale(g,1),n.translate(-f,-h),n.beginPath(),n.arc(f,h,d,0,2*Math.PI),n.fill(),n.restore()}return Qi=Ze(e,{min:"linear",mips:!1}),Qi.wrapS=Rn,Qi.anisotropy=4,Qi}function Yp(){let i=Math.PI/180,e=bl()/864e5+24405875e-1-2451545,n=218.316+13.176396*e,s=(134.963+13.064993*e)*i,o=(93.272+13.22935*e)*i,r=(n+6.289*Math.sin(s))*i,a=5.128*Math.sin(o)*i,l=23.439*i,c=Math.atan2(Math.sin(r)*Math.cos(l)-Math.tan(a)*Math.sin(l),Math.cos(r)),u=Math.asin(Math.sin(a)*Math.cos(l)+Math.cos(a)*Math.sin(l)*Math.sin(r)),h=((18.697374558+24.06570982441908*e)%24*15+yo.lon)*i-c,d=yo.lat*i,g=Math.asin(Math.sin(d)*Math.sin(u)+Math.cos(d)*Math.cos(u)*Math.cos(h)),_=Math.atan2(-Math.sin(h),Math.tan(u)*Math.cos(d)-Math.sin(d)*Math.cos(h));return{el:g,az:_}}function dh(i,t,e=.75,n=null){let s=new lt({uniforms:{...pe,calm:{value:e},surface:{value:1}},clipping:!!n,clippingPlanes:n,vertexShader:`#include <common>
      #include <clipping_planes_pars_vertex>
      varying vec3 vWorld;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,fragmentShader:`#include <clipping_planes_pars_fragment>
${fh.replace("void main() {",`void main() {
    #include <clipping_planes_fragment>`)}`,side:Ft}),o=new ft(new oe(i,t),s);return o.rotation.x=-Math.PI/2,o}function mh(i,t,e=null){lh??=new lt({uniforms:pe,vertexShader:"varying vec3 vWorld; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:fh,side:Ft});let n=new ft(new Hs(i,48,24),lh.clone());n.material.uniforms=e?{...pe,aSky:e.sky,aHazeCol:e.col}:pe,n.material.depthWrite=!1,n.renderOrder=-1,n.frustumCulled=!1;let s=new N,o=new N,r=new N;return n.onBeforeRender=(a,l,c)=>{n.matrixWorld.makeTranslation(uh(c,r));let u=t(),f=performance.now();pe.time.value=f/1e3,Wp(c),pe.above.value=u.above??10+5*u.etage+1.6,(f-xo.at>1e4||xo.hour!==ts.hour)&&(xo={at:f,hour:ts.hour,v:qp(),moon:Yp()});let{el:h,az:d}=xo.v;n.parent?.getWorldPosition(s),o.set(0,0,-1).transformDirection(n.parent?.matrixWorld??n.matrixWorld);let g=Math.atan2(o.x,-o.z),_=g-Kp(u.gx,u.d),m=d+_;pe.turn.value=_,pe.lst.value=jp(),pe.stars.value=$p(),pe.sun.value.set(Math.sin(m)*Math.cos(h),Math.sin(h),-Math.cos(m)*Math.cos(h));let p=xo.moon,b=p.az+_;pe.moon.value.set(Math.sin(b)*Math.cos(p.el),Math.sin(p.el),-Math.cos(b)*Math.cos(p.el))},n}var uh,Hp,zg,zp,Vp,ah,pe,Gp,Hn,yl,yo,ts,Xp,Qi,xo,Kp,fh,lh,ph,Zp,ch,Xg,Ba,we,Jp,ie,vo,hh,ri,Qp,qg,jg,$g,Yg,Ml,Kg,Zg,Jg,gh=et(()=>{Kt();J2();th();eh();nh();ih();sh();On();uh=(i,t)=>t.setFromMatrixPosition(i.matrixWorld),Hp={},zg=Promise.resolve().then(()=>(rh(),oh)).then(i=>{Object.assign(Hp,i.STATUES)}),zp={gmod02:{...vl.gmod02,_ISCHE:"pole",TUSSI:"pole",_BLUM3:"stand"},gmod01:{...vl.gmod01}};for(let i of Object.values(zp))for(let t of["_TREPPO","_TREPPU","_TREPPOU"])i[t]="window";Vp={"gmod01:_BLUM3":{scale:.8,bottom:1.25}};for(let i of["gmod01","gmod02"])for(let t of["_TREPPO","_TREPPU","_TREPPOU"])Vp[`${i}:${t}`]={down:.5};ah={"gmod02:_FEUER":{cols:[0,29],drop:{rows:[80,88],entries:[99,101]},rod:{from:88,cols:[12,17]},scale:1.25,dome:73,rodScale:.5,rodPlus:.1,out:.1,bodyWidth:.5,bodyHeight:1.5,rodWidth:.08,rodPaint:[[.14,9,107],[.4,107,102],[.3,107,28],[.16,107,102]],fire:{rows:[9,74],ramp:[68,70,73,76,78,81,84,86,94,95],steps:40,speed:1.2,bright:.75,embers:14,glass:{colour:14216944,opacity:.04,edge:.35},pixel:.02,capDark:.75,size:.12,reach:2}},"gmod01:_TEIL1":{side:{cols:[0,14],match:[21,13],base:{from:45,cyl:.05,cone:.05},head:15,headScale:.85,taller:.2,poleUp:.2,turn:90},out:.25}};ah["gmod02:_TEIL1"]=ah["gmod01:_TEIL1"];pe={stars:{value:null},lst:{value:0},lat:{value:41.25*Math.PI/180},turn:{value:0},time:{value:0},sun:{value:new N(0,.5,.86)},moon:{value:new N(0,-1,0)},above:{value:600},seaShift:{value:new I0},aSky:{value:0},aHazeCol:{value:new c0},calm:{value:0},surface:{value:0},starRefl:{value:1}},Gp={still:.5,moving:.12,slow:.3,fast:3},Hn={at:0,x:0,z:0,v:0},yl=new N;yo={lat:41.25,lon:-141.75},ts={hour:new URLSearchParams(location.search).get("sunhour")},Xp=Date.UTC(1985,5,21);Qi=null;xo={at:-1e9,v:null},Kp=(i,t)=>(i-.5)/80*2*Math.PI+{0:0,1:Math.PI,3:-Math.PI/2,2:Math.PI/2}[t],fh=`
  uniform float time; uniform vec3 sun; uniform vec3 moon; uniform float above;
  uniform vec2 seaShift;   // (the sea and the clouds where the eye is, moved by this: the intro's hall put behind the camera, no jump in them -- vr/main.js)
  uniform float calm; uniform float surface; uniform float starRefl;
  float starK = 1.0;   // (the stars' share: in the sea's reflections starRefl)   // (makeCalmWater's: its waves that much smaller, no foam; drawn on itself -- 0 elsewhere)
  uniform float aSky; uniform vec3 aHazeCol;   // (the Erlebniswelt's: its sky and sea through the picture a little hazed, aSky at most -- 0 elsewhere)
  uniform sampler2D stars; uniform float lst; uniform float lat; uniform float turn;
  varying vec3 vWorld;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  // (the noises' corner values: a hash with no sine -- fract(sin(x) * 43758) blew up the driver's rounding (\`i + vec2(1, 0)\`
  // folded to a sum, one corner two values in the cells either side of it): a step at every cell's edge, blocky clouds
  // -- E21's, the user's. Dave Hoskins' hash12, its error not magnified)
  float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float cnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = h21(i), b = h21(i + vec2(1, 0));
    float c = h21(i + vec2(0, 1)), d = h21(i + vec2(1, 1));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  // (the clouds, in three layers: low heaps of cumulus 1.5 km over the eye, smaller puffs of altocumulus
  // at 4 km -- each drifting with its own wind; the cirrus at 9 km gone: the user's)
  float fbm4(vec2 q) { return cnoise(q) * 0.5 + cnoise(q * 2.1 + 3.3) * 0.27 + cnoise(q * 4.3 - 1.7) * 0.15 + cnoise(q * 8.7 + 9.1) * 0.08; }
  float cloudCover(vec2 p) {                               // (the low layer's: also their shadows, the stars hidden)
    vec2 q = p / 2600.0 + vec2(time * 0.0012, time * 0.0004);
    return smoothstep(0.52, 0.78, fbm4(q));
  }
  float altoCover(vec2 p) {
    vec2 q = p / 1100.0 + vec2(time * 0.0007, -time * 0.0003);
    float puffs = smoothstep(0.50, 0.78, cnoise(q * 1.6) * 0.65 + cnoise(q * 3.4) * 0.35);   // (small puffs, in fields)
    return puffs * smoothstep(0.45, 0.65, fbm4(q * 0.25 + 11.0));
  }
  float moonLight() {                                      // (how bright the moon is: its phase, its height)
    return clamp(0.5 - 0.5 * dot(moon, sun), 0.0, 1.0) * smoothstep(-0.02, 0.1, moon.y);
  }
  vec3 skyCol(vec3 d) {
    float h = clamp(d.y, 0.0, 1.0);   // (not over 1: straight up a hair over it after normalize -- pow(1 - h) NaN, a black disc)
    float day = smoothstep(-0.12, 0.10, sun.y);           // (1 by day, 0 at night, between: dusk and dawn)
    // (a clear sky as it is: deep blue overhead, paling to a whitish band at the horizon; brighter round
    // the sun -- its haze -- and toward it and away from it, darker blue at right angles to it)
    float cosT = dot(d, sun);
    vec3 zenith = vec3(0.04, 0.22, 0.66), horizon = vec3(0.70, 0.85, 1.0);
    vec3 c = mix(horizon, zenith, pow(h, 0.32));
    c *= 0.82 + 0.30 * cosT * cosT;                          // (the scattering's: toward and away from the sun lighter)
    c += vec3(1.0) * pow(1.0 - h, 14.0) * 0.18;             // (the haze over the horizon)
    float lowSun = 1.0 - smoothstep(0.0, 0.35, sun.y);
    c += mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.70, 0.45), lowSun) * (pow(max(cosT, 0.0), 6.0) * 0.28 + pow(max(cosT, 0.0), 48.0) * 0.45);
    c *= day;
    vec3 night = mix(vec3(0.0030, 0.0040, 0.0085), vec3(0.0004, 0.0006, 0.0018), pow(h, 0.4));   // (a dark night: a faint glow at the horizon)
    c += night * (1.0 - day);
    // (dusk, dawn: the horizon toward the sun warm)
    float toward = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
    float tw = exp(-abs(sun.y) * 10.0) * pow(1.0 - h, 6.0);
    c += vec3(1.0, 0.45, 0.15) * tw * (0.25 + 0.9 * pow(toward, 4.0));
    // (the clouds: highest first, the lower over them; each lit toward the sun, grey under it,
    // thinning toward the horizon)
    if (d.y > 0.003) {
      vec3 sc0 = mix(vec3(1.0, 0.62, 0.40), vec3(1.0, 0.98, 0.95), smoothstep(0.0, 0.3, sun.y));
      vec3 dark = (c * 0.9 + vec3(0.03, 0.033, 0.04) * moonLight()) * (1.0 - day);   // (at night about as dark as the sky
      // -- seen only by the stars they hide -- unless the moon lights them)
      vec2 toS = normalize(sun.xz + 1e-5);
      vec2 cp = (cameraPosition.xz + seaShift) + d.xz * (4000.0 / d.y);   // (no cirrus: the user's)
      float al = altoCover(cp) * smoothstep(0.003, 0.09, d.y);
      float alLit = altoCover(cp - toS * 150.0) < altoCover(cp) ? 1.0 : 0.75;
      c = mix(c, mix(vec3(0.62, 0.66, 0.74), sc0, alLit) * day + dark, al * 0.9);
      cp = (cameraPosition.xz + seaShift) + d.xz * (1500.0 / d.y);
      vec2 q = cp / 2600.0 + vec2(time * 0.0012, time * 0.0004);
      float n0 = fbm4(q);
      float cov = smoothstep(0.52, 0.78, n0);
      // (shaded as heaps: thicker in the middle, darker underneath; the side toward the sun lit, the far
      // side grey; their thin edges bright against the sun -- the silver lining)
      float nS = fbm4(q - toS * 0.12);
      float lit = clamp(0.62 + (n0 - nS) * 4.0, 0.25, 1.0);
      float thick = smoothstep(0.62, 0.95, n0);
      float cosT2 = max(dot(d, sun), 0.0);
      // (their dark bellies seen from the side, toward the horizon; overhead -- the Erlebniswelt looks straight up, a
      // window never -- light through them, not a grey patch: a shadow in the sky, the user's)
      vec3 belly = mix(vec3(0.50, 0.55, 0.64), vec3(0.80, 0.83, 0.88), smoothstep(0.25, 0.85, d.y));
      vec3 base = mix(belly, vec3(0.78, 0.81, 0.86), 1.0 - thick);
      vec3 cloud = mix(base, sc0 * 1.05, lit * (1.0 - 0.45 * thick));
      cloud += sc0 * pow(cosT2, 6.0) * cov * (1.0 - cov) * 2.5;
      cloud = cloud * day + dark;
      c = mix(c, cloud, cov * smoothstep(0.003, 0.12, d.y) * 0.95);
    }
    // (the stars, at night: the real ones (vr/stars.js) -- the direction's compass bearing and height, then its
    // declination and hour angle there, its right ascension by the sidereal time)
    if (d.y > 0.0 && day < 0.98) {
      float el = asin(clamp(d.y, -1.0, 1.0));
      float az = atan(d.x, -d.z + 1e-7) - turn;   // (straight up: atan(0, 0) none -- a black dot at the zenith)
      float sd = sin(lat) * sin(el) + cos(lat) * cos(el) * cos(az);
      float dec = asin(clamp(sd, -1.0, 1.0));
      float ha = atan(-sin(az) * cos(el), cos(lat) * sin(el) - sin(lat) * cos(el) * cos(az));
      float ra = lst - ha;
      vec3 sc = texture2D(stars, vec2(fract(ra / 6.2831853), 0.5 - dec / 3.1415927)).rgb;
      float seen = (1.0 - day) * smoothstep(0.0, 0.08, h);           // (dimmed near the horizon: the haze)
      if (d.y > 0.003) seen *= 1.0 - cloudCover((cameraPosition.xz + seaShift) + d.xz * (1500.0 / d.y));   // (behind the clouds none)
      c += sc * seen * 2.6 * starK;                                  // (brighter: the user's)
    }
    // (the moon: a disk, its phase by where the sun is -- its side toward the sun lit -- some darker seas
    // on it; a soft halo at night)
    if (moon.y > -0.02) {
      float mr = 0.0085;                                     // (its radius as seen, rad: a little larger than true)
      float md = dot(d, moon);
      vec3 rt = normalize(cross(moon, vec3(0.0, 1.0, 0.0)) + 1e-5); vec3 up2 = cross(rt, moon);
      vec2 uv = vec2(dot(d, rt), dot(d, up2)) / mr;
      if (md > 0.0 && dot(uv, uv) < 1.0) {
        vec3 nrm = rt * uv.x + up2 * uv.y - moon * sqrt(1.0 - dot(uv, uv));
        float lit = smoothstep(-0.05, 0.12, dot(nrm, sun));
        float maria = 0.78 + 0.22 * cnoise(uv * 3.0 + 5.0);
        vec3 mc = vec3(0.95, 0.94, 0.88) * maria;
        c = mix(c, mc * lit * 1.4 + c * 0.15, mix(0.35, 1.0, 1.0 - day));
      }
      float halo = pow(max(md, 0.0), 2200.0) * 0.25 + pow(max(md, 0.0), 120.0) * 0.06;
      c += vec3(0.75, 0.80, 0.90) * halo * (1.0 - day) * moonLight();
    }
    // (the sun, its glow -- warmer near the horizon)
    float s = max(dot(d, sun), 0.0);
    vec3 sc = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.95, 0.85), smoothstep(0.0, 0.3, sun.y));
    c += sc * (pow(s, 1500.0) * 22.0 + pow(s, 14.0) * 0.30 * day) * smoothstep(-0.03, 0.01, sun.y);
    return c;
  }
  // (patches over the sea, kilometres across, slowly moving: where the wind is stronger the wavelets
  // rougher (the sky's light in them mixed differently), the water a little darker or lighter -- the sea
  // not one even sheet)
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = h21(i), b = h21(i + vec2(1, 0));
    float c = h21(i + vec2(0, 1)), d = h21(i + vec2(1, 1));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float patches(vec2 p) {
    vec2 q = p / 1400.0 + vec2(time * 0.006, time * 0.004);
    return vnoise(q) * 0.55 + vnoise(q * 2.3 + 7.1) * 0.30 + vnoise(q * 5.1 - 3.7) * 0.15;
  }
  // (the waves: Gerstner's -- sharp crests, broad troughs -- 40 of them, around the wind's way (spread
  // either side), from long swells 90 m long down to ripples of half a metre, each as steep as its kind;
  // each faded out where it gets smaller than a couple of the screen's pixels on the sea (no shimmer).
  // Returns the normal; crest: how much the surface is bunched up there -- where foam gathers)
  vec3 waves(vec2 p, float px, float rough, out float crest) {
    vec3 n = vec3(0.0, 1.0, 0.0);
    crest = 0.0;
    float L = 90.0;
    float wind = 0.7;                                        // (the wind's way, rad)
    for (int i = 0; i < 40; i++) {
      float fi = float(i);
      float r = fract(sin(fi * 12.9898 + 4.1) * 43758.5453);
      float ang = wind + (r - 0.5) * 2.2;                      // (around the wind's way)
      vec2 D = vec2(cos(ang), sin(ang));
      float k = 6.2832 / L;
      float w = sqrt(9.81 * k);
      float A = L * 0.012 * rough;                              // (steepness: calm)
      float Q = 0.7;
      float seen = clamp(L / (px * 2.0) - 1.0, 0.0, 1.0);
      float th = dot(D, p) * k - w * time + r * 6.2832;
      float S = sin(th), C = cos(th);
      float WA = k * A * seen;
      n.x -= D.x * WA * C;
      n.z -= D.y * WA * C;
      n.y -= Q * WA * S;
      crest += Q * WA * S;
      L *= 0.86;
    }
    return normalize(n);
  }
  void main() {
    vec3 d = normalize(vWorld - cameraPosition);
    vec3 c;
    float day = smoothstep(-0.12, 0.10, sun.y);
    if (d.y > 0.0 && surface < 0.5) c = skyCol(d);
    else {
      float t = surface > 0.5 ? length(vWorld - cameraPosition) : above / -d.y;   // (the sea "above" m below the eye -- or
      vec2 p = surface > 0.5 ? vWorld.xz + seaShift : (cameraPosition.xz + seaShift) + d.xz * t;             // the water's own surface, where it is)
      float pt = patches(p);
      float px = length(fwidth(p));
      float rough = mix(0.45, 1.5, smoothstep(0.2, 0.8, pt)) * (1.0 - calm);   // (calmer and rougher stretches)
      float crest;
      vec3 n = waves(p, px, rough, crest);
      vec3 r = reflect(d, n);
      starK = starRefl;
      vec3 sky = skyCol(normalize(vec3(r.x, max(r.y, 0.004), r.z)));   // (what it mirrors: the sky just over the horizon -- 7 degrees up
      // once, the clouds there mirrored down to the horizon, streaks)
      float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(-d, n), 0.0, 1.0), 5.0);   // (straight down: not over 1 -- NaN, a black disc)
      vec3 water = mix(vec3(0.0, 0.09, 0.28), vec3(0.03, 0.24, 0.52), smoothstep(0.15, 0.85, pt)) * (0.015 + 0.985 * day);
      water *= 1.0 - 0.45 * cloudCover(p + normalize(sun.xz + 1e-5) * (1500.0 + above) / max(sun.y, 0.15) * 0.25) * day;   // (their shadows)   // (deep, clear, sunlit blue -- by patch; dark at night)
      c = mix(water, sky * vec3(0.75, 0.9, 1.0), min(fres, 0.28));
      // (the light through the crests, turquoise, toward the sun)
      float toSun = max(dot(normalize(d.xz + 1e-5), normalize(sun.xz + 1e-5)), 0.0);
      c += vec3(0.0, 0.35, 0.32) * max(crest, 0.0) * 0.6 * toSun * day;
      // (the sun's glitter: its smooth path, and sparkles -- each little facet a glint now and then)
      float sg = max(dot(normalize(vec3(r.x, abs(r.y), r.z)), sun), 0.0);
      vec3 sc = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.96, 0.86), smoothstep(0.0, 0.3, sun.y));
      float sunUp = smoothstep(-0.02, 0.03, sun.y);
      c += sc * (pow(sg, 1200.0) * 10.0 + pow(sg, 90.0) * 0.45) * sunUp;
      vec2 cell = floor(p * 2.5 / max(px * 2.5, 1.0));
      float spk = fract(sin(dot(cell + floor(time * 6.0 + hash(vec3(cell, 1.0)) * 6.0), vec2(41.3, 289.1))) * 43758.5453);
      float facet = pow(sg, 40.0);                              // (the band where a tilted facet can catch it)
      c += sc * step(0.985, spk) * facet * 6.0 * sunUp;
      // (foam: where the surface bunches up most, in the rougher stretches, white streaks -- sparse)
      float fn = cnoise(p * 0.35 + vec2(time * 0.3, 0.0)) * 0.6 + cnoise(p * 1.3) * 0.4;
      float foam = smoothstep(0.55, 0.9, crest * 3.0 + fn * 0.6 - 0.35) * smoothstep(0.35, 0.8, pt) * (1.0 - calm);
      foam *= clamp(1.0 - px / 8.0, 0.0, 1.0);                    // (far off too small to see)
      c = mix(c, vec3(0.92, 0.95, 0.97) * (0.02 + 0.06 * moonLight() + 0.92 * day), foam * 0.85);
      float mg = max(dot(normalize(vec3(r.x, abs(r.y), r.z)), moon), 0.0);
      c += vec3(0.80, 0.85, 0.95) * (pow(mg, 900.0) * 3.0 + pow(mg, 60.0) * 0.08) * moonLight() * (1.0 - day);   // (the moon's path on it)
      starK = 1.0;
      float haze = 1.0 - exp(-t / 160000.0);
      c = mix(c, skyCol(normalize(vec3(d.x, 0.0005, d.z))), haze * 0.75);   // (toward the horizon: the sky's there)
    }
    // (never NaN or endless: straight up or down -- the Erlebniswelt's sphere sees those, a window not -- a NaN the
    // bloom spreads over the whole screen, black)
    if (!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(0.0);
    // (seen from inside the Erlebniswelt: as hazed as the picture there, by the height the ray passes it at -- some 45 m
    // out, where the picture's sky is cut out -- at most aSky: from the lower floors all of it, the sky over the tower's
    // top as far as its top; from the upper ones a little -- the user's)
    if (aSky > 0.0) { float hh = abs(d.y) / max(length(d.xz), 1e-3) * 45.0, aq = clamp(hh / 100.0, 0.0, 1.0); c = mix(c, aHazeCol, aSky * aq * aq); }
    c = clamp(c, 0.0, 16.0);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`,lh=null;ph=()=>({sun:pe.sun.value,moon:pe.moon.value});Zp={at:1.15,size:.05,len:1,apart:1},ch={...Zp,at:[1.15,2.5]},Xg={"gmod01:_ASCHE":{picCrop:{right:1,bottom:1},w:1.9,h:1.3,bottom:1,out:.1},"gmod01:_AQUA":{picCrop:{right:1,bottom:1},w:1.9,h:1.3,bottom:1,out:.1},"gmod01:_FEUER":{picCrop:{right:1},w:102/65,h:2,bottom:.7,out:.3,struts:ch,edge:{top:32,sides:27,back:17}},"gmod01:_SEULE":{w:104/66,h:2,bottom:.7,out:.3,struts:ch,edge:{top:118,sides:116,back:112}}},Ba={px:.0244,bottom:117.7,back:.8,around:96,light:[-.5,.6,-.6],outline:[[0,117.7,"foot"],[9.43,117.7,"foot"],[9.74,117.64,"foot"],[10.01,117.46,"foot"],[10.18,117.19,"foot"],[10.25,116.88,"foot"],[10.18,116.57,"foot"],[10.01,116.3,"foot"],[9.74,116.12,"foot"],[9.43,116.06,"foot"],[8.2,116.06,"foot"],[8.2,114.83,"foot"],[9.43,114.83,"foot"],[9.74,114.77,"foot"],[10.01,114.59,"foot"],[10.18,114.33,"foot"],[10.25,114.01,"foot"],[10.18,113.7,"foot"],[10.01,113.43,"foot"],[9.74,113.25,"foot"],[9.43,113.19,"foot"],[9.63,113.19,"body"],[10.5,111.6,"body"],[11.6,110.3,"body"],[12.5,109.5,"body"],[14.5,107.5,"body"],[16.5,105.5,"body"],[17.8,103.5,"body"],[18.8,101,"body"],[19.5,98,"body"],[19.7,94.5,"body"],[21,93,"body"],[21.8,91.6,"body"],[22,89.8,"body"],[21.7,88.2,"body"],[21,86.8,"body"],[19.5,85.6,"body"],[17.6,83.5,"body"],[16.1,81.6,"body"],[15.5,80,"body"],[15.6,78.8,"body"],[16.6,77.6,"rim"],[18.6,76.6,"rim"],[19.6,75.4,"rim"],[19.7,73.6,"rim"],[18.7,72.1,"rim"],[16,71.2,"rim"],[13.2,71,"rim"],[12.6,72.6,"inside"],[12.2,76.5,"inside"],[0,77.5,"inside"]],ramps:{body:[112,114,116,118,120,122,124,126],rim:[114,116,118,120,122,124,126],foot:[112,114,116,118],inside:[4,6],beads:[112,114,116,118,120,122,124,126],paint:[11,12,16,18]},beads:{n:24,r:2.6,row:89.6,in:.72,segs:[10,7],paint:[86.6,92.6]},drip:null},we={...Ba,bottom:122,outline:[[0,122,"foot"],[7.2,122,"foot"],[6.8,121.2,"foot"],[4.8,120,"foot"],[4,118,"foot"],[4.4,116,"foot"],[5.2,114,"body"],[5.8,112.6,"body"],[6.4,111.3,"body"],[7,110,"body"],[8,108.5,"body"],[9.4,106.3,"body"],[11.5,104.6,"body"],[13,102.6,"body"],[14,100.6,"body"],[15,98.6,"body"],[16,96,"body"],[17,93.5,"body"],[17.5,90,"body"],[17.6,84,"body"],[17.6,78,"body"],[18,74,"body"],[17.6,71.6,"body"],[16.6,70,"body"],[14.6,68.8,"body"],[13.2,67.6,"body"],[12.6,66.6,"body"],[12.6,64.2,"body"],[11.6,63.8,"body"],[10.6,63.4,"body"],[10.6,60.6,"body"],[11.4,60.2,"body"],[13,59.6,"rim"],[13,58.8,"rim"],[12.4,57.4,"rim"],[11.4,56.4,"rim"],[10.4,55.4,"rim"],[9.4,54.4,"rim"],[8.4,53.4,"rim"],[7.4,52.4,"rim"],[6.4,51.2,"rim"],[5.8,50,"rim"],[5.4,49,"rim"],[5.6,47.8,"rim"],[5.2,46.8,"rim"],[4.2,46.2,"rim"],[3.4,45,"rim"],[2.6,43.6,"rim"],[2,41.5,"rim"],[1.2,39.6,"rim"],[0,38.8,"rim"]],ramps:{body:[112,113,114,115,116,118,120,122,124,126],rim:[112,113,114,116,118,120,122,124,126],foot:[112,113,114,116,118,120],inside:[4,6]},shine:{at:.93,entry:35},flute:{rows:[71.6,104],n:16,depth:.035,ease:3},handles:{along:!0,w:1.6,path:[[16.4,70.4],[18.4,69.4],[19.8,67.4],[20.2,65],[19.6,62.8],[18,61.6],[16.2,61.8],[14.4,62.3],[12.4,62.5],[10,62.5]]},beads:null,drip:null},Jp={...Ba,bottom:120.5,outline:[[0,120.5,"foot"],[10.25,120.5,"foot"],[10.33,119.54,"foot"],[10.56,118.75,"foot"],[10.91,118.11,"foot"],[11.35,117.56,"foot"],[11.85,117.09,"foot"],[12.38,116.65,"foot"],[12.9,116.21,"foot"],[13.4,115.74,"foot"],[13.84,115.19,"foot"],[14.19,114.55,"foot"],[14.42,113.76,"foot"],[14.5,112.8,"body"],[14.5,110.5,"body"],[14.1,110.1,"body"],[14.5,109.7,"body"],[14.5,103,"body"],[14.6,102.6,"rim"],[13.6,101.5,"rim"],[11.6,100.4,"rim"],[8.8,99.4,"rim"],[7.4,98.9,"rim"],[6.5,98.7,"rim"],[6.1,99.5,"inside"],[0,99.9,"inside"]],ramps:{body:[4,7,7,9,9,11,12,13,15],rim:[4,7,7,9,9,11,12,13,15],foot:[4,7,7,9,9,11,12,13],inside:[3,112,113]},shine:null,beads:null,drip:null,flute:null,handles:null},ie={name:"_BLUM1",col:60,rowShift:22,cell:3,seed:5,perCell:2.6,depth:.8,split:50,dark:{entries:[39,40,41,42],ramp:[40,41,42,43,44,45],size:[.11,.16],lobes:5,fold:.25},light:{back:.1,entries:[43,44,45,46,47],ramp:[43,44,45,46,47],fronds:80,leaflets:12,len:[.16,.26],w:.055,rise:.25},flowers:{entries:[69,72,75,78,79,82,85,86,88],ramp:[72,75,78,79,82],heart:88,r:[.035,.065]},blue:{entries:[50,52,53,55,56],colour:52,light:50,heart:88,r:.03},stems:{ramp:[112,113,114,115,116,118],lines:[[[57,93,.016],[53,82,.014],[49,70,.012],[46.5,58,.01],[44,46,.008],[41,37,.006],[39,31,.004]],[[59,93,.016],[61,81,.014],[64,68,.012],[65.5,58,.01],[64.5,48,.008],[62,38,.006],[60,28,.004]],[[56,92,.012],[50,84,.01],[44,74,.008],[40.5,64,.006],[38,58,.004]],[[60,92,.012],[66,86,.01],[72,80,.008],[77,74,.005]],[[49,70,.006],[45,64,.005],[40,60,.003]],[[64,68,.006],[70,62,.005],[74,56,.003]]]},soil:{row:74,r:12.4,ramp:[3,112,113]},grown:{name:"blum1",top:14,sides:6,thin:.006,stalk:[.035,.06],fruitR:[.035,.055]}},vo={...ie,name:"_BLUM5",col:55,rowShift:-3,split:0,grown:null,perCell:1,light:{...ie.light,entries:[39,40,41,42,43,44,45,46,47],ramp:[40,41,42,43,44,45,46],fronds:90,leaflets:14,len:[.14,.22],w:.045,rise:.22,hang:.25,spread:1.35,stalk:.003,stalkE:43,back:null},flowers:{...ie.flowers,entries:[]},blue:{...ie.blue,entries:[]},stems:{...ie.stems,lines:[[[54,77,.022],[53.5,70,.019],[52.5,64,.016],[52,61,.015],[53,56,.013],[53.5,48,.011]]]},palm:{from:.45,rim:.25}},hh={...vo,name:"_BLUM6",col:55,rowShift:-5.7,depth:.7,depthRange:[-.85,.65],ground:{r:.35,h:.05,ramp:[3,112,113,112],pan:{h:.08,wall:.018,soil:.06,ramp:[112,114,116,118,120,122,124]}},light:{...vo.light,fronds:260,leaflets:13,len:[.16,.28],w:.05,rise:.25,hang:.3,spread:1},flowers:{...ie.flowers},blue:{...ie.blue},stems:{...ie.stems,lines:[[[55,112,.035],[53,95,.028],[46,72,.02],[38,50,.014],[30,30,.009]],[[55,112,.035],[55,92,.028],[52,65,.02],[50,40,.014],[47,18,.009]],[[55,112,.035],[57,92,.028],[62,62,.02],[70,35,.014],[74,12,.009]],[[55,112,.035],[58,95,.026],[70,75,.018],[82,55,.012],[92,40,.008]],[[55,112,.03],[52,100,.024],[38,88,.016],[24,75,.01],[14,66,.007]]]},stemDepth:[-.25,.3,-.1,.2,-.3],palm:{from:.3,rim:.12,all:!0}},ri=.7,Qp={...we,outline:[...we.outline.filter(i=>i[1]>=74&&i[2]!=="rim"),[18.3,73.2,"rim"],[17.9,72.5,"rim"],[17.1,72.6,"inside"],[16.8,74.5,"inside"],[0,75.5,"inside"]].map(([i,t,e])=>[i*ri,we.bottom-(we.bottom-t)*ri,e]),flute:{...we.flute,rows:we.flute.rows.map(i=>we.bottom-(we.bottom-i)*ri),ease:we.flute.ease*ri},handles:null,shine:{...we.shine,parts:["body","rim"]}},qg={...ie,name:"_BLUM8",pot:Qp,col:53,rowShift:72-(we.bottom-(we.bottom-72.5)*ri),split:200,grown:null,perCell:6,dark:{...ie.dark,entries:[39,40,41,42,43,44,45,46,47],ramp:[39,40,41,42,43,44,45,46],size:[.07,.11]},light:{...ie.light,fronds:0},flowers:{...ie.flowers,entries:[]},blue:{...ie.blue,entries:[]},stems:{...ie.stems,lines:[[[53,74,.016],[51,64,.012],[46,54,.008],[40,47,.005]],[[53,74,.016],[53.5,60,.012],[53,46,.008],[54,36,.005]],[[53,74,.016],[56,63,.012],[62,54,.008],[67,47,.005]],[[53,74,.012],[48,69,.009],[42,64,.005]],[[53,74,.012],[59,69,.009],[65,64,.005]]]},soil:{row:we.bottom-(we.bottom-74)*ri,r:16.5*ri,ramp:[3,112,113]}},jg={...vo,name:"_BLUM9",pot:Jp,col:57.5,rowShift:7,mouth:{row:99.6,r:6},light:{...vo.light,fronds:0},pine:{from:.2,every:.065,per:6,reach:.4,up:.25,dip:.2,branchR:[.009,.003],tuft:.018,perTuft:9,needle:[.07,.11],needleW:.01,needleOn:.6,ramp:[39,40,41,42,43,44,45]},stems:{...vo.stems,lines:[[[56.5,106.5,.02],[56,96,.017],[55.5,86,.014],[56,76,.012],[56.5,66,.01]]]},palm:{from:.4,rim:.3},soil:null},$g={...ie,name:"_BLUME2",col:54,rowShift:-5.7,split:86,depth:.7,ground:hh.ground,soil:{row:Ba.bottom-hh.ground.pan.soil/Ba.px,r:0,ramp:[3]},grown:{...ie.grown,top:43,lift:.25,low:.55,thick:1.8},light:{...ie.light,fronds:0,back:null},blue:{...ie.blue,entries:[]},hearts:{every:1,size:[.18,.26],cup:.18,up:.35,ramp:[40,41,42,44,45,46,47],vein:95}},Yg={w:1.66,h:2.2,y0:.52,front:[0,.35],back:.3,fit:.02,backCut:{angle:30,depth:1,out:.136,lower:{angle:20,out:-.218}},round:.07,topRound:.08,arc:8,recess:{w:1.38,h:2,d:.5,round:.07,box:{h:.6,d:.43,cut:.1,image:{src:"../assets/png/ROCKDATA/grafix/gmod02_gra.SNACK.M.png",box:[13,0,112,34],rows:[0,25,34]},light:{glow:!0,at:[.69,.1,.15],top:16,perHalving:1.8,px:1.1/230,steps:["#8d1814","#991c18","#b62420","#c62820","#d22c24","#e23028","#ea3c1c","#f25010","#ff6904","#ff750c","#ff8118","#ff8d14","#ff9910","#ffa50c","#ffb60c","#ffd204","#ffff00"]}},foot:{h:.2,d:.43,readerTop:{shift:2,under:["#855034","#89593c","#915d44","#956548","#996955"]},wood:!0,frameShades:!0},shelves:[{y:.35,h:.2,d:.4,cutRight:.502,lit:"wood",frameShades:!0},{y:.28,h:.07,d:.25,round:0,solid:"#442c14"},{y:.2,h:.08,d:.41,slant:.16,round:0,fromWalls:{darken:2,spots:{px:.005,base:5,at:.62,fadeTop:4,fadeBottom:5,n:7,top:13,rx:.045,ry:.00875,steps:["#442c14","#5d3c20","#7d1414","#8d1814","#991c18","#b62420","#c62820","#d22c24","#ea3c1c","#ff6904","#ff8118","#ff9910","#ffb60c","#ffd204"]}}},{y:.69,h:.1,d:.2,cutRight:.502,endRight:!1,cutLeft:.263,round:.05,line:["#8d1814",.01],lit:{hi:7,perHalving:4,steps:["#402000","#442400","#4c2400","#502800","#592c04","#5d3004","#653404","#693808","#713c08","#75400c","#7d4410","#814814"]}}],reader:{y:.35,w:.502,d:.4,h:.5,slot:{px:.502/92,pxY:.4/92,top:8,left:37,w:31,h:2,taper:60,slit:.001,highlight:{bright:1.35},card:{w:.125,l:.2,t:8e-4,body:[[0,"#9db28d"],[.5,"#b6d299"],[1,"#91a185"]],stripe:"#f2a50c",edge:"#f2f2b2",bend:.004,hand:{tilt:0,light:[-.3,.7,-.6],skin:["#590000","#690400","#790c00","#851804","#95240c","#a53014","#b23c1c","#c24c28","#d6613c","#ea7155","#ff8971"],chains:[[.0105,[.058,-.017,-.03],[.024,-.011,.008],[.004,-.019,-.004],[.016,-.028,-.024]],[.0105,[.06,-.037,-.034],[.028,-.033,0],[.01,-.041,-.012],[.022,-.05,-.03]],[.01,[.06,-.055,-.038],[.032,-.053,-.008],[.016,-.06,-.018],[.027,-.067,-.034]],[.009,[.058,-.071,-.042],[.036,-.071,-.018],[.024,-.077,-.026],[.031,-.082,-.038]],[.0115,[.072,-.008,-.052],[.044,.007,-.02],[.02,.012,.01]]],blobs:[[[.08,-.044,-.05],[.04,.046,.046]],[[.064,-.008,-.042],[.024,.017,.024]]],sleeve:{from:[.085,-.045,-.085],dir:[.45,-.3,-1],len:.02,r:.04,ramp:["#18101c","#241c28","#342c44","#404865","#485975","#506d81","#598591","#659d9d","#6daea1"]}}},colours:["#592c04","#a57561"]},image:{src:"../assets/png/ROCKDATA/grafix/snack_pi.png",top:{rows:[109,111],left:[194,196,198],right:[281,287,289],edge:"#c29d91",steps:["#a17159","#a57561","#aa7d6d","#b28575","#b68d7d","#ba9585","#c29d91"],smooth:6,depth:1.5},front:[199,113,290,143],end:[192,118,198,122],endBand:[198,113,117],endEdge:"#e69d61",sideLit:!0,body:{steps:["#714020","#754424","#794828","#814c30","#855034","#89593c","#915d44","#956548","#996955"],profile:[123,128],smooth:4,rows:[[118,.15,136,-.93],[139,-.39,143,-.82]],below:-.02,floor:-3,groove:[137,"#714020"],lip:[138,.5]},sideBody:{steps:["#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140","#ca8548"],rows:[[118,4.3,122,3]],below:-.03,floor:1,depth:.5,shadow:{y:.74,bottom:.55,front:.2,foot:.24,soft:.015,steps:7,top:.85,px:.4/92,d:.4}}}},pockets:[{a:.188,w:.477,y:.87,h:.33,d:.3,colour:"#404040",image:["../assets/png/ROCKDATA/grafix/snack_pi.png",[192,57,270,105]],sides:{left:"#91a185",top:"#c2e2a1",bottom:"#aac295",right:"#91a185"},inside:"#9db28d"},{a:-.289,w:.439,y:.81,h:.39,d:0,colour:"#710000",image:["../assets/png/ROCKDATA/grafix/snack_pi.png",[110,57,182,116]],imageOn:["../assets/png/ROCKDATA/grafix/snack_pi.png",[110,57,182,116],[116,63,176,92,"#000000",!0]],screen:!0,text:{colour:"#e23028",lines:[[[120,65,8],"Kontostand"],[[120,75,8],"0 Rocks"]]}},{a:-.665,w:.364,y:.81,h:.39,d:0,colour:"#202020",image:["../assets/png/ROCKDATA/grafix/snack_pi.png",[49,57,108,116]],grooves:{rows:60,cols:60,n:4,w:56,h:12,gap:2,top:3,left:2,r:12,buttons:{at0:[[1,20],[22,33]],r:5,at:0,back:.02,hole:{clear:.002,deep:.07,wall:"#181818",back:"#000000"},ramp:["#181818","#202020","#303030","#404040","#4c504c","#5d6159","#697165"]}}}],ledge:{y:.79,a:[-.69,.188],d:.4,gradient:{src:"../assets/png/ROCKDATA/grafix/snack_pi.png",cols:[41,192],rows:[123,126],top:0,trend:1,fade:1,w:146,h:84,smooth:3,lit:{under:.41,at:.1,ref:.1,perHalving:1.8,px:.4/84},steps:["#75400c","#7d4410","#814814","#895018","#8d5518","#95591c","#995d20","#a16124","#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140","#ca8548","#d2894c","#da9155"]}},lowerTop:{y:.55,a:[-.69,.188],d:.4,lit:{lo:0,hi:11,lamp:{shadow:5},steps:["#855034","#89593c","#915d44","#956548","#996955","#a17159","#a57561","#aa7d6d","#b28575","#b68d7d","#ba9585","#c29d91"]}},say:{y:.68,out:.05,px:.0125},burger:{at:[.4265,-.15],floor:.87,preview:!1,lift:.02,pick:{tilt:40,r:.145,y:.018,grip:.045,chains:[.031,.01,-.012,-.032].map((i,t)=>[.0105-5e-4*t,[i,-.022,-.035],[i*.85,-.013,.002],[i*.65,-.012,.032-.006*t],[i*.45,-.016,.052-.01*t]]).concat([[.0115,[.046,-.01,-.045],[.04,.01,-.008],[.026,.016,.03]]]),blobs:[[[0,-.03,-.065],[.048,.03,.052]],[[.04,-.008,-.045],[.022,.016,.022]]],sleeve:{from:[0,-.032,-.11],dir:[.3,-.25,-1],len:.02,r:.04,ramp:["#18101c","#241c28","#342c44","#404865","#485975","#506d81","#598591","#659d9d","#6daea1"]}},parts:[{profile:[[0,-.02],[.1,-.02],[.128,-.004],[.138,.005],[.142,.011],[.136,.012],[.112,.007],[0,.007]],ramp:["#798171","#91a185","#aac295","#b6d299","#c2e2a1","#ffffff"]},{profile:[[0,.007],[.098,.007],[.105,.012],[.108,.02],[.104,.028],[0,.028]],ramp:["#95240c","#de1c08","#f24010","#f27130","#f28565","#ffd299"]},{square:.19,y:.028,t:.003,sag:.008,turn:.4,ramp:["#f28120","#f2a50c","#f2a50c"]},{profile:[[.06,.031],[.112,.031],[.116,.034],[.112,.038],[.06,.038]],frill:[.05,9],ramp:["#61a100","#61a100","#85da95","#8dea8d","#c2e2a1"]},{profile:[[0,.036],[.099,.036],[.104,.042],[.104,.052],[.099,.057],[0,.057]],ramp:["#610000","#7d0000","#950000","#b20000"]},{profile:[[0,.057],[.1,.057],[.106,.06],[.109,.066],[.104,.076],[.092,.087],[.072,.096],[.042,.102],[0,.104]],ramp:["#7d0000","#ba0000","#ce0000","#de1c08","#f24010","#f25920","#f27130","#f28565"]}]},backLit:{a:[-.427,.188],y:[.55,.69],lit:{equalize:0}},leftWall:{glow:{px:1.1/230,at:[.1,.97],top:17,rate:33,knee:[.3,10],steps:["#aa7955","#9d7148","#8d6540","#755030","#7d1414","#8d1814","#991c18","#b62420","#c62820","#d22c24","#e23028","#ea3c1c","#f25010","#ff6904","#ff750c","#ff8118","#ff8d14","#ff9910"],stepsLow:["#442c14","#503418","#5d3c20","#711010","#7d1414","#8d1814","#991c18","#b62420","#c62820","#d22c24","#e23028","#ea3c1c","#f25010","#ff6904","#ff750c","#ff8118","#ff8d14","#ff9910"],lowBlend:.3,lowDark:5,line:{y:.87,dark:"#442c14",light:"#ea3c1c"}},src:"../assets/png/ROCKDATA/grafix/snack_pi.png",px:1.1/230,cols:[42,21],top:35,trend:12,fade:10,smooth:2,block:[121,144],upTo:[1.22,1.4,.41],upRows:[43,35],blockGap:2,rightLineY:.84,below:{at:[.55,.1,1.25],perHalving:1.8,smooth:4,low:{from:.35,to:.1,dark:4}},line:{y:.85,rows:[110,115],dark:"#814814",light:"#d2894c"},backEdge:"#592c04",steps:["#442400","#4c2400","#502800","#592c04","#5d3004","#653404","#693808","#713c08","#75400c","#7d4410","#814814","#895018","#8d5518","#95591c","#995d20","#a16124","#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140"]},wedgeGlow:{under:["#480808","#610c0c","#711010","#7d1414"],slope:2,end:8},wedgeSlope:{px:1.1/230,corners:[0,5.5,11,5.5],steps:["#402000","#442400","#4c2400","#502800","#592c04","#5d3004","#653404","#693808","#713c08","#75400c","#7d4410","#814814"]},wedgeEnd:{px:1.1/230,corners:[7,1,0,0],steps:["#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140","#ca8548","#d2894c"]},rims:[{pockets:[1,2],gap:.01,w:.005,colour:"#0c080c",grow:[0,0],lines:{top:["in",["../assets/png/ROCKDATA/grafix/snack_pi.png",[47,55,184,55]]],right:["out","#442400"],bottom:["out","#4c2400"]}}],pocketsBack:{margin:.02,colour:"#402000",extra:[[-.69,.79,.69,1.22]],wall:{rect:[-.427,1.22,.427,1.4],glow:{px:.01,at:[.5,1],top:16,rate:33,steps:["#8d1814","#991c18","#b62420","#c62820","#d22c24","#e23028","#ea3c1c","#f25010","#ff6904","#ff750c","#ff8118","#ff8d14","#ff9910","#ffa50c","#ffb60c","#ffd204","#ffff00"]},gradient:{src:"../assets/png/ROCKDATA/grafix/snack_pi.png",cols:[92,227],rows:[33,52],top:18,w:142,h:38,smooth:3,trend:12,fade:10,steps:["#814814","#895018","#95591c","#995d20","#a16124","#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140","#ca8548","#d2894c","#da9155","#de9559","#e69d61","#eaa169","#f2aa6d"]}}},blocks:[{at:"right",y:1.22,w:.263,d:.41,h:.18,wedge:!0},{at:"left",y:1.22,w:.263,d:.41,h:.18,wedge:!0},{at:"left",y:.55,w:.263,d:.38,h:.24,slant:.1,lit:{px:1.1/230,n:24,lo:1,hi:13,end:{own:!0,floor:.03,equalize:.5,perHalving:4,shadowShape:{y:.74,bottom:.55,front:.2,foot:.24,soft:.015},lo:0,hi:15,steps:["#5d3004","#653404","#693808","#713c08","#75400c","#7d4410","#814814","#895018","#8d5518","#95591c","#995d20","#a16124","#a56528","#ae692c","#b27134","#ba7538"],lamp:{at:[0,1.25,.15],size:[.3,.15],n:5,power:.3,shadow:7},occluders:[[-.427,.188,.69,.79,0,.15],{cyl:[-.427,.188,.74,.15,.05]}]},steps:["#7d4410","#814814","#895018","#8d5518","#95591c","#995d20","#a16124","#a56528","#ae692c","#b27134","#ba7538","#be793c","#c68140","#ca8548"]}}]},sign:{h:.25,d:.05,back:.08,inset:.08,spacing:3,stretch:1.26,px:.005,frame:{colour:"#b62420",w:3},bg:["#ff750c","#ffa50c"],text:"SNACKBAR",weight:900,outline:0,ink:"#c62820",ends:"#991c18",top:"#d22c24",rear:"#711010"},frame:{depth:.09,seam:{dark:"#5d3c20",light:"#9d7148"},top:{front:"#8d6540",up:"#9d7148",down:"#755030"},left:["#9d7148","#9d7148","#8d6540","#8d6540","#8d6540","#8d6540","#755030","#755030","#5d3c20","#755030"],right:["#9d7148","#9d7148","#8d6540","#755030","#755030","#5d3c20","#5d3c20","#5d3c20","#755030","#9d7148","#9d7148"],light:{left:["#c29169","#f6c29d","#f6c29d","#c29169","#c29169","#c29169","#c29169","#f6c29d","#c29169","#9d7148"],right:["#c29169","#ce9d75","#9d7148","#9d7148","#8d6540","#8d6540","#8d6540","#ce9d75","#9d7148","#ce9d75","#f6c29d"]}},seam:.02,sideCut:.2,light:[0,.37,-.93],ramp:[112,114,116,118,119,120,122]},Ml={w:2,h:.25,out:.7,chamfer:.3,chamferAngle:45,middle:{w:.6,out:.1},top:15,front:13,chamfers:12,sides:11,under:8,bands:[12,9,113,7]},Kg={plates:[{...Ml,y0:.3,h:.15,wallAt:[.35,.5],bands:[...Ml.bands].reverse()},{...Ml,y0:3.198-.3,h:.15,frontOf:0}],back:{w:2,d:.05,deep:1,post:0,frame:{w:.05,d:.15,front:7,sides:7},top:.02,clear:.001,forward:[.13,.2],segments:10,bends:[0,-.36,-.55,-.62,-.67,-.67,-.61,-.54,-.42,-.25,0],front:7,sides:7,backFace:7,light:null},glass:{colour:11066592,opacity:.05,edge:null,glow:[225,212,182],glowTop:[225,212,182],grille:null,rings:null},sludge:{layers:[88,81,38],thickness:[.2,.2,0],heights:[3,3,1],fill:6/7,surface:.2,pixel:1,pixelM:.02,mix:[.48,.06],density:1.6,step:.06,steps:60,still:!0,drift:{amp:.08,speed:.12},bubbleGlow:.7,bubbleRim:[255,244,200],bubbleSharp:1.5,bubbleKeep:1,bubbleFill:.4,clear:.01,topFree:!1,filter:2.4,lift:.3,haze:0,glow:.2},slush:{at:[.119,.1388,.1517,.175,.1948,.2147,.2252,.2462,.2625,.2893,.3068,.3185,.3477,.3663,.3803,.399,.4118,.4293,.4538,.4667,.4877,.5063,.5227,.546,.5647,.588,.602,.623,.6393,.6603,.6767,.693,.7198,.7385,.7548,.7723,.7863,.8038,.8225,.8388,.8657,.8797],thick:.04,cover:.6,density:2.4,colours:[85,78],vary:.3,glow:.4,drift:.01,extra:[{at:.988,under:0,thick:.05,cover:.7,density:2.5,colour:85},{at:0,thick:.18,cover:.9,density:3.5,colour:85},{at:.209,thick:.04,cover:.6,density:2.4,colour:92},{at:.251,thick:.04,cover:.6,density:2.4,colour:93},{at:.307,thick:.04,cover:.6,density:2.4,colour:94},{at:.408,thick:.04,cover:.6,density:2.4,colour:90},{at:.477,thick:.04,cover:.6,density:2.4,colour:94},{at:.537,thick:.04,cover:.6,density:2.4,colour:93},{at:.608,thick:.04,cover:.6,density:2.4,colour:91},{at:.682,thick:.04,cover:.6,density:2.4,colour:91},{at:.812,thick:.04,cover:.6,density:2.4,colour:90},{at:.871,thick:.04,cover:.6,density:2.4,colour:92},...[[.025,91],[.05,93],[.07,90],[.085,94],[.095,92],[.105,91],[.115,93],[.13,90],[.15,94],[.18,92]].map(([i,t])=>({at:i,thick:.04,cover:.6,density:2.4,colour:t})),...[[.506,75],[.531,74],[.548,78],[.572,78],[.595,78],[.622,74],[.649,74],[.669,78],[.696,78],[.714,75],[.747,78],[.776,78],[.793,74],[.824,74],[.839,75],[.858,75],[.886,78],[.905,75],[.925,78],[.959,76]].map(([i,t])=>({at:i,thick:.04,cover:.6,density:2.4,colour:t}))]}},Zg=`float sn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return texture(sNoise, (i + f + 0.5) * ${(1/128).toFixed(7)}).r; }`,Jg=typeof performance<"u"?performance.now():0});var es,_l=et(()=>{es={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`}});var xe,tm,wl,em,ln,ai=et(()=>{Kt();xe=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},tm=new Qn(-1,1,1,-1,0,1),wl=class extends Ct{constructor(){super(),this.setAttribute("position",new Q0([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Q0([0,2,0,0,2,0],2))}},em=new wl,ln=class{constructor(t){this._mesh=new ft(em,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,tm)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}});var ns,El=et(()=>{Kt();ai();ns=class extends xe{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof lt?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ce.clone(t.uniforms),this.material=new lt({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new ln(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}});var Mo,ka,xh=et(()=>{ai();Mo=class extends xe{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),o=t.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let r,a;this.inverse?(r=0,a=1):(r=1,a=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),o.buffers.stencil.setClear(a),o.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}},ka=class extends xe{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}});var Oa,vh=et(()=>{Kt();_l();El();xh();Oa=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new I0);this._width=n.width,this._height=n.height,e=new Rt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:kt}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ns(es),this.copyPass.material.blending=Oe,this.timer=new Gs}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,o=this.passes.length;s<o;s++){let r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),r.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Mo!==void 0&&(r instanceof Mo?n=!0:r instanceof ka&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new I0);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}});var Ua,yh=et(()=>{Kt();ai();Ua=class extends xe{constructor(t,e,n=null,s=null,o=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new c0}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let o,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(o=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),t.autoClear=s}}});var Mh,bh=et(()=>{Kt();Mh={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new c0(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`}});var is,_h=et(()=>{Kt();ai();_l();bh();is=class i extends xe{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new I0(t.x,t.y):new I0(256,256),this.clearColor=new c0(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new Rt(o,r,{type:kt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let f=new Rt(o,r,{type:kt,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let h=new Rt(o,r,{type:kt,depthBuffer:!1});h.texture.name="UnrealBloomPass.v"+u,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),o=Math.round(o/2),r=Math.round(r/2)}let a=Mh;this.highPassUniforms=Ce.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new lt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new I0(1/o,1/r),o=Math.round(o/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ce.clone(es.uniforms),this.blendMaterial=new lt({uniforms:this.copyUniforms,vertexShader:es.vertexShader,fragmentShader:es.fragmentShader,premultipliedAlpha:!0,blending:Vi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new c0,this._oldClearAlpha=1,this._basic=new Yt,this._fsQuad=new ln(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(n,s),this.renderTargetsVertical[o].setSize(n,s),this.separableBlurMaterials[o].uniforms.invSize.value=new I0(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,o){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let r=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),o&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=r}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let r=0;r<t;r++)e.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let s=[],o=[];for(let r=1;r<t;r+=2){let a=e[r],l=r+1<t?e[r+1]:0,c=a+l;s.push((r*a+(r+1)*l)/c),o.push(c)}return new lt({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new I0(.5,.5)},direction:{value:new I0(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:o}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new lt({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};is.BlurDirectionX=new I0(1,0);is.BlurDirectionY=new I0(0,1)});var bo,_o,Ha,wh=et(()=>{Kt();bo={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new I0(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		void SMAAEdgeDetectionVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0,  1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4(  1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 2 ] = texcoord.xyxy + resolution.xyxy * vec4( -2.0, 0.0, 0.0,  2.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAAEdgeDetectionVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		vec4 SMAAColorEdgeDetectionPS( vec2 texcoord, vec4 offset[3], sampler2D colorTex ) {
			vec2 threshold = vec2( SMAA_THRESHOLD, SMAA_THRESHOLD );

			// Calculate color deltas:
			vec4 delta;
			vec3 C = texture2D( colorTex, texcoord ).rgb;

			vec3 Cleft = texture2D( colorTex, offset[0].xy ).rgb;
			vec3 t = abs( C - Cleft );
			delta.x = max( max( t.r, t.g ), t.b );

			vec3 Ctop = texture2D( colorTex, offset[0].zw ).rgb;
			t = abs( C - Ctop );
			delta.y = max( max( t.r, t.g ), t.b );

			// We do the usual threshold:
			vec2 edges = step( threshold, delta.xy );

			// Then discard if there is no edge:
			if ( dot( edges, vec2( 1.0, 1.0 ) ) == 0.0 )
				discard;

			// Calculate right and bottom deltas:
			vec3 Cright = texture2D( colorTex, offset[1].xy ).rgb;
			t = abs( C - Cright );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Cbottom  = texture2D( colorTex, offset[1].zw ).rgb;
			t = abs( C - Cbottom );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the maximum delta in the direct neighborhood:
			float maxDelta = max( max( max( delta.x, delta.y ), delta.z ), delta.w );

			// Calculate left-left and top-top deltas:
			vec3 Cleftleft  = texture2D( colorTex, offset[2].xy ).rgb;
			t = abs( C - Cleftleft );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Ctoptop = texture2D( colorTex, offset[2].zw ).rgb;
			t = abs( C - Ctoptop );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the final maximum delta:
			maxDelta = max( max( maxDelta, delta.z ), delta.w );

			// Local contrast adaptation in action:
			edges.xy *= step( 0.5 * maxDelta, delta.xy );

			return vec4( edges, 0.0, 0.0 );
		}

		void main() {

			gl_FragColor = SMAAColorEdgeDetectionPS( vUv, vOffset, tDiffuse );

		}`},_o={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new I0(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];
		varying vec2 vPixcoord;

		void SMAABlendingWeightCalculationVS( vec2 texcoord ) {
			vPixcoord = texcoord / resolution;

			// We will use these offsets for the searches later on (see @PSEUDO_GATHER4):
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.25, 0.125, 1.25, 0.125 ); // WebGL port note: Changed sign in Y and W components
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.125, 0.25, -0.125, -1.25 ); // WebGL port note: Changed sign in Y and W components

			// And these for the searches, they indicate the ends of the loops:
			vOffset[ 2 ] = vec4( vOffset[ 0 ].xz, vOffset[ 1 ].yw ) + vec4( -2.0, 2.0, -2.0, 2.0 ) * resolution.xxyy * float( SMAA_MAX_SEARCH_STEPS );

		}

		void main() {

			vUv = uv;

			SMAABlendingWeightCalculationVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#define SMAASampleLevelZeroOffset( tex, coord, offset ) texture2D( tex, coord + float( offset ) * resolution, 0.0 )

		uniform sampler2D tDiffuse;
		uniform sampler2D tArea;
		uniform sampler2D tSearch;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[3];
		varying vec2 vPixcoord;

		#if __VERSION__ == 100
		vec2 round( vec2 x ) {
			return sign( x ) * floor( abs( x ) + 0.5 );
		}
		#endif

		float SMAASearchLength( sampler2D searchTex, vec2 e, float bias, float scale ) {
			// Not required if searchTex accesses are set to point:
			// float2 SEARCH_TEX_PIXEL_SIZE = 1.0 / float2(66.0, 33.0);
			// e = float2(bias, 0.0) + 0.5 * SEARCH_TEX_PIXEL_SIZE +
			//     e * float2(scale, 1.0) * float2(64.0, 32.0) * SEARCH_TEX_PIXEL_SIZE;
			e.r = bias + e.r * scale;
			return 255.0 * texture2D( searchTex, e, 0.0 ).r;
		}

		float SMAASearchXLeft( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			/**
				* @PSEUDO_GATHER4
				* This texcoord has been offset by (-0.25, -0.125) in the vertex shader to
				* sample between edge, thus fetching four edges in a row.
				* Sampling with different offsets in each direction allows to disambiguate
				* which edges are active from the four fetched ones.
				*/
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x > end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			// We correct the previous (-0.25, -0.125) offset we applied:
			texcoord.x += 0.25 * resolution.x;

			// The searches are bias by 1, so adjust the coords accordingly:
			texcoord.x += resolution.x;

			// Disambiguate the length added by the last step:
			texcoord.x += 2.0 * resolution.x; // Undo last step
			texcoord.x -= resolution.x * SMAASearchLength(searchTex, e, 0.0, 0.5);

			return texcoord.x;
		}

		float SMAASearchXRight( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x < end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			texcoord.x -= 0.25 * resolution.x;
			texcoord.x -= resolution.x;
			texcoord.x -= 2.0 * resolution.x;
			texcoord.x += resolution.x * SMAASearchLength( searchTex, e, 0.5, 0.5 );

			return texcoord.x;
		}

		float SMAASearchYUp( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y > end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y -= 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y; // WebGL port note: Changed sign
			texcoord.y -= 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y * SMAASearchLength( searchTex, e.gr, 0.0, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		float SMAASearchYDown( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y < end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y += 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y; // WebGL port note: Changed sign
			texcoord.y += 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y * SMAASearchLength( searchTex, e.gr, 0.5, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		vec2 SMAAArea( sampler2D areaTex, vec2 dist, float e1, float e2, float offset ) {
			// Rounding prevents precision errors of bilinear filtering:
			vec2 texcoord = float( SMAA_AREATEX_MAX_DISTANCE ) * round( 4.0 * vec2( e1, e2 ) ) + dist;

			// We do a scale and bias for mapping to texel space:
			texcoord = SMAA_AREATEX_PIXEL_SIZE * texcoord + ( 0.5 * SMAA_AREATEX_PIXEL_SIZE );

			// Move to proper place, according to the subpixel offset:
			texcoord.y += SMAA_AREATEX_SUBTEX_SIZE * offset;

			return texture2D( areaTex, texcoord, 0.0 ).rg;
		}

		vec4 SMAABlendingWeightCalculationPS( vec2 texcoord, vec2 pixcoord, vec4 offset[ 3 ], sampler2D edgesTex, sampler2D areaTex, sampler2D searchTex, ivec4 subsampleIndices ) {
			vec4 weights = vec4( 0.0, 0.0, 0.0, 0.0 );

			vec2 e = texture2D( edgesTex, texcoord ).rg;

			if ( e.g > 0.0 ) { // Edge at north
				vec2 d;

				// Find the distance to the left:
				vec2 coords;
				coords.x = SMAASearchXLeft( edgesTex, searchTex, offset[ 0 ].xy, offset[ 2 ].x );
				coords.y = offset[ 1 ].y; // offset[1].y = texcoord.y - 0.25 * resolution.y (@CROSSING_OFFSET)
				d.x = coords.x;

				// Now fetch the left crossing edges, two at a time using bilinear
				// filtering. Sampling at -0.25 (see @CROSSING_OFFSET) enables to
				// discern what value each edge has:
				float e1 = texture2D( edgesTex, coords, 0.0 ).r;

				// Find the distance to the right:
				coords.x = SMAASearchXRight( edgesTex, searchTex, offset[ 0 ].zw, offset[ 2 ].y );
				d.y = coords.x;

				// We want the distances to be in pixel units (doing this here allow to
				// better interleave arithmetic and memory accesses):
				d = d / resolution.x - pixcoord.x;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the right crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 1, 0 ) ).r;

				// Ok, we know how this pattern looks like, now it is time for getting
				// the actual area:
				weights.rg = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.y ) );
			}

			if ( e.r > 0.0 ) { // Edge at west
				vec2 d;

				// Find the distance to the top:
				vec2 coords;

				coords.y = SMAASearchYUp( edgesTex, searchTex, offset[ 1 ].xy, offset[ 2 ].z );
				coords.x = offset[ 0 ].x; // offset[1].x = texcoord.x - 0.25 * resolution.x;
				d.x = coords.y;

				// Fetch the top crossing edges:
				float e1 = texture2D( edgesTex, coords, 0.0 ).g;

				// Find the distance to the bottom:
				coords.y = SMAASearchYDown( edgesTex, searchTex, offset[ 1 ].zw, offset[ 2 ].w );
				d.y = coords.y;

				// We want the distances to be in pixel units:
				d = d / resolution.y - pixcoord.y;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the bottom crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 0, 1 ) ).g;

				// Get the area for this direction:
				weights.ba = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.x ) );
			}

			return weights;
		}

		void main() {

			gl_FragColor = SMAABlendingWeightCalculationPS( vUv, vPixcoord, vOffset, tDiffuse, tArea, tSearch, ivec4( 0.0 ) );

		}`},Ha={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new I0(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		void SMAANeighborhoodBlendingVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0, 1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( 1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAANeighborhoodBlendingVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform sampler2D tColor;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		vec4 SMAANeighborhoodBlendingPS( vec2 texcoord, vec4 offset[ 2 ], sampler2D colorTex, sampler2D blendTex ) {
			// Fetch the blending weights for current pixel:
			vec4 a;
			a.xz = texture2D( blendTex, texcoord ).xz;
			a.y = texture2D( blendTex, offset[ 1 ].zw ).g;
			a.w = texture2D( blendTex, offset[ 1 ].xy ).a;

			// Is there any blending weight with a value greater than 0.0?
			if ( dot(a, vec4( 1.0, 1.0, 1.0, 1.0 )) < 1e-5 ) {
				return texture2D( colorTex, texcoord, 0.0 );
			} else {
				// Up to 4 lines can be crossing a pixel (one through each edge). We
				// favor blending by choosing the line with the maximum weight for each
				// direction:
				vec2 offset;
				offset.x = a.a > a.b ? a.a : -a.b; // left vs. right
				offset.y = a.g > a.r ? -a.g : a.r; // top vs. bottom // WebGL port note: Changed signs

				// Then we go in the direction that has the maximum weight:
				if ( abs( offset.x ) > abs( offset.y )) { // horizontal vs. vertical
					offset.y = 0.0;
				} else {
					offset.x = 0.0;
				}

				// Fetch the opposite color and lerp by hand:
				vec4 C = texture2D( colorTex, texcoord, 0.0 );
				texcoord += sign( offset ) * resolution;
				vec4 Cop = texture2D( colorTex, texcoord, 0.0 );
				float s = abs( offset.x ) > abs( offset.y ) ? abs( offset.x ) : abs( offset.y );

				// WebGL port note: Added gamma correction
				C.xyz = pow(C.xyz, vec3(2.2));
				Cop.xyz = pow(Cop.xyz, vec3(2.2));
				vec4 mixed = mix(C, Cop, s);
				mixed.xyz = pow(mixed.xyz, vec3(1.0 / 2.2));

				return mixed;
			}
		}

		void main() {

			gl_FragColor = SMAANeighborhoodBlendingPS( vUv, vOffset, tColor, tDiffuse );

		}`}});var za,Eh=et(()=>{Kt();ai();wh();za=class extends xe{constructor(){super(),this._edgesRT=new Rt(1,1,{depthBuffer:!1,type:kt}),this._edgesRT.texture.name="SMAAPass.edges",this._weightsRT=new Rt(1,1,{depthBuffer:!1,type:kt}),this._weightsRT.texture.name="SMAAPass.weights";let t=this,e=new Image;e.src=this._getAreaTexture(),e.onload=function(){t._areaTexture.needsUpdate=!0},this._areaTexture=new Wt,this._areaTexture.name="SMAAPass.area",this._areaTexture.image=e,this._areaTexture.minFilter=Ut,this._areaTexture.generateMipmaps=!1,this._areaTexture.flipY=!1;let n=new Image;n.src=this._getSearchTexture(),n.onload=function(){t._searchTexture.needsUpdate=!0},this._searchTexture=new Wt,this._searchTexture.name="SMAAPass.search",this._searchTexture.image=n,this._searchTexture.magFilter=Et,this._searchTexture.minFilter=Et,this._searchTexture.generateMipmaps=!1,this._searchTexture.flipY=!1,this._uniformsEdges=Ce.clone(bo.uniforms),this._materialEdges=new lt({defines:Object.assign({},bo.defines),uniforms:this._uniformsEdges,vertexShader:bo.vertexShader,fragmentShader:bo.fragmentShader}),this._uniformsWeights=Ce.clone(_o.uniforms),this._uniformsWeights.tDiffuse.value=this._edgesRT.texture,this._uniformsWeights.tArea.value=this._areaTexture,this._uniformsWeights.tSearch.value=this._searchTexture,this._materialWeights=new lt({defines:Object.assign({},_o.defines),uniforms:this._uniformsWeights,vertexShader:_o.vertexShader,fragmentShader:_o.fragmentShader}),this._uniformsBlend=Ce.clone(Ha.uniforms),this._uniformsBlend.tDiffuse.value=this._weightsRT.texture,this._materialBlend=new lt({uniforms:this._uniformsBlend,vertexShader:Ha.vertexShader,fragmentShader:Ha.fragmentShader}),this._fsQuad=new ln(null)}render(t,e,n){this._uniformsEdges.tDiffuse.value=n.texture,this._fsQuad.material=this._materialEdges,t.setRenderTarget(this._edgesRT),this.clear&&t.clear(),this._fsQuad.render(t),this._fsQuad.material=this._materialWeights,t.setRenderTarget(this._weightsRT),this.clear&&t.clear(),this._fsQuad.render(t),this._uniformsBlend.tColor.value=n.texture,this._fsQuad.material=this._materialBlend,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(),this._fsQuad.render(t))}setSize(t,e){this._edgesRT.setSize(t,e),this._weightsRT.setSize(t,e),this._materialEdges.uniforms.resolution.value.set(1/t,1/e),this._materialWeights.uniforms.resolution.value.set(1/t,1/e),this._materialBlend.uniforms.resolution.value.set(1/t,1/e)}dispose(){this._edgesRT.dispose(),this._weightsRT.dispose(),this._areaTexture.dispose(),this._searchTexture.dispose(),this._materialEdges.dispose(),this._materialWeights.dispose(),this._materialBlend.dispose(),this._fsQuad.dispose()}_getAreaTexture(){return"data:image/png;base64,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"}_getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}}});var wo,Sh=et(()=>{wo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`}});var Va,Th=et(()=>{Kt();ai();Sh();Va=class extends xe{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ce.clone(wo.uniforms),this.material=new ki({name:wo.name,uniforms:this.uniforms,vertexShader:wo.vertexShader,fragmentShader:wo.fragmentShader}),this._fsQuad=new ln(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},nt.getTransfer(this._outputColorSpace)===xt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Xs?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===qs?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===js?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===$s?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Ks?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ti?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ys&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}});var Ga,Ah=et(()=>{Kt();vh();yh();_h();Eh();Th();El();Ga=class{constructor(t,e,n,{bloom:s=.6,radius:o=.5,threshold:r=1,knee:a=!1,marked:l=!1}={}){let c=t.getSize(new I0),u=new Rt(c.x*t.getPixelRatio(),c.y*t.getPixelRatio(),{type:kt,samples:4});if(this.composer=new Oa(t,u),this.composer.addPass(new Ua(e,n)),this.bloom=new is(c,s,o,r),a){let f=this.bloom.materialHighPassFilter;f.fragmentShader=f.fragmentShader.replace("gl_FragColor = mix( outputColor, texel, alpha );","gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );"),l&&(f.uniforms.markedHalo={value:.5},f.fragmentShader=`uniform float markedHalo;
`+f.fragmentShader.replace("gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );",`gl_FragColor = vec4( texel.rgb * max( v - luminosityThreshold, 0.0 ) / max( v, 1e-4 ), 1.0 );
      if ( texel.a > 1.5 ) gl_FragColor.rgb = max( gl_FragColor.rgb, texel.rgb * ( markedHalo / max( max( texel.r, texel.g ), max( texel.b, 1e-4 ) ) ) );`)),f.needsUpdate=!0}this.composer.addPass(this.bloom),this.composer.addPass(new za(c.x,c.y)),this.composer.addPass(new Va),this.fade=new ns({uniforms:{tDiffuse:{value:null},fadeSub:{value:0},fadeCap:{value:1}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float fadeSub; uniform float fadeCap; varying vec2 vUv;
void main() { vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(min(max(clamp(c.rgb, 0.0, 1.0) - fadeSub, 0.0), fadeCap), c.a); }`}),this.composer.addPass(this.fade)}setSize(t,e){this.composer.setSize(t,e)}render(){this.composer.render()}}});function Sl(){try{let i=globalThis.location,t=globalThis.navigator;return!i||i.protocol!=="https:"||t?.webdriver?!1:!/^(localhost|127\.|\[?::1\]?$|0\.0\.0\.0)/.test(i.hostname)}catch{return!1}}var zx,Vx,Rh=et(()=>{zx=Sl(),Vx=Date.now()});var Tl,Nt,Qe,Ch,Al,Eo,Xx,Ph=et(()=>{Rh();Tl=107,Nt={S:6,w:200,pad:6,m:2.2,high:1.3,bx:22,frame:"#f2f6ff"},Qe={y:-.15,d:2.5,top:Nt.pad+4};Qe.h=Qe.top+16+Nt.pad;Qe.wide=Math.min(Nt.m,Nt.high*Nt.w/(Qe.h*1.2));Ch="Datei auswählen",Al=["Es wird die DOS-Version von VISION","als zip-Datei benötigt."],Eo=Sl()?"Ab der Auswahl werden anonyme Statistiken gesendet.":null,Xx=Math.tan(Tl*Math.PI/360)});var Lh={};Rl(Lh,{makeSea:()=>im});function im(i,{width:t,height:e,dpr:n=1}){let s=new _a({canvas:i,antialias:!1});s.localClippingEnabled=!0,s.toneMapping=Pe.tone?ti:Re,s.toneMappingExposure=Pe.exposure;let o=new Fi;o.background=new c0(0);let r=new ce(75,t/e,.0625,250);o.add(r);let a=null,l=(A,P,F=n)=>{s.setPixelRatio(F),s.setSize(A,P,!1),a?.setSize?.(A,P),r.aspect=A/P,r.fov=2*Math.atan(nm/r.aspect)*180/Math.PI,r.updateProjectionMatrix()};l(t,e,n);let c=null,u=()=>{let A=c?.userData.pier;return A?Math.max(.2,r.position.y-A.wet):Na.deck+Ih};c=K2(Ih,A=>mh(A,()=>({gx:32,d:1,above:u()})),(A,P,F)=>dh(A,P,.75,F)),o.add(c);let f=c.userData,h=f.pier;f.hall&&(f.hall.visible=!1),ts.hour=5.6,a=new Ga(s,o,r,{bloom:0,radius:Pe.bloomRadius,threshold:Pe.threshold,knee:!0,marked:!0});let d=6+10*Math.max(3,Al.length),g=Eo?10:0,_=Qe.h+d+g,m=typeof OffscreenCanvas<"u"?new OffscreenCanvas(Nt.w*Nt.S,_*Nt.S):Object.assign(document.createElement("canvas"),{width:Nt.w*Nt.S,height:_*Nt.S}),p=Ze(m,{mag:"nearest"}),b=new ft(new oe(1,1),new Yt({map:p,transparent:!0,depthTest:!1,fog:!1})),S=Qe.wide*1.2/Nt.w;b.renderOrder=55,b.position.set(0,Qe.y+(d-g)/2*S,-Qe.d),r.add(b),b.scale.set(Qe.wide,_*S,1);let y={mode:"button",bar:0,text:"",lit:!1,failed:!1,lines:[]},w=()=>{let A=m.getContext("2d"),P=Nt.S,F=Nt.bx,D=Nt.w-2*Nt.bx,I=Qe.top+d;A.setTransform(1,0,0,1,0,0),A.clearRect(0,0,m.width,m.height),A.imageSmoothingEnabled=!1,A.setTransform(P,0,0,P,0,0);let V=y.lit&&(y.mode==="button"||y.mode==="error"),W=y.mode==="error"?(y.lines??[]).slice(0,3):y.mode==="button"?Al:[];W.length&&(A.fillStyle="rgba(10, 22, 66, 0.92)",A.fillRect(Nt.pad,I-8-W.length*10-4,Nt.w-2*Nt.pad,W.length*10+6)),y.mode==="bar"?(A.fillStyle="rgba(242, 246, 255, 0.28)",A.fillRect(F+2,I-2,(D-4)*Math.min(1,y.bar),13)):V&&(A.fillStyle="rgba(255, 255, 255, 0.16)",A.fillRect(F,I-4,D,17)),A.strokeStyle=Nt.frame,A.lineWidth=V?2:1,A.strokeRect(F+.5,I-3.5,D-1,16);let z=y.mode==="bar"?y.text:y.mode==="error"?"OK":Ch;A.setTransform(1,0,0,1,0,0),A.font=`${13*P}px VT323, monospace`,A.textAlign="center",A.textBaseline="middle";let K=(D-8)*P,X=A.measureText(z).width;X>K&&(A.font=`${13*P*K/X}px VT323, monospace`);let Z=Nt.w/2*P,J=(I+4.5)*P;if(A.lineJoin="round",A.lineWidth=1.6*P,A.strokeStyle="#0a0c20",A.strokeText(z,Z,J),A.fillStyle=y.failed?"#ff9a8a":"#ffffff",A.fillText(z,Z,J),Eo&&y.mode==="button"){A.font=`${8*P}px VT323, monospace`;let m0=(I+12.5+7)*P;A.lineWidth=1.4*P,A.strokeStyle="#0a0c20",A.strokeText(Eo,Z,m0),A.fillStyle="#ffffff",A.fillText(Eo,Z,m0)}W.forEach((m0,A0)=>{A.font=`${11*P}px VT323, monospace`;let ot=(Nt.w-2*Nt.pad-6)*P,j0=A.measureText(m0).width;j0>ot&&(A.font=`${11*P*ot/j0}px VT323, monospace`);let k0=(I-8-W.length*10+A0*10+3)*P;A.lineWidth=1.4*P,A.strokeStyle="#0a0c20",A.strokeText(m0,Z,k0),A.fillStyle="#ffffff",A.fillText(m0,Z,k0)}),p.needsUpdate=!0};w();let E=performance.now(),C=new N(0,-.08,-1),M=new N,T=new N;return s.setAnimationLoop(()=>{let A=(performance.now()-E)/1e3;M.set(-Na.w/2,h.wet+.8,h.zS-4),M.x+=8*(A-31),f.clouds?.drift(M.x),r.position.copy(M),r.lookAt(T.copy(M).add(C)),f.seaClip&&(f.seaClip.normal.set(0,1,0),f.seaClip.constant=-h.wet),f.pod?.reset();let P=ph().sun;Y2(P),f.clouds?.tick(P,r.position,go),a.render()}),{panel(A){Object.assign(y,A),w()},resize:l,stop(){s.setAnimationLoop(null),s.dispose()}}}var Ih,nm,Dh=et(()=>{Kt();Z2();gh();Ah();gl();Ph();On();Ih=1.6,nm=Math.tan(Ht.degToRad(Tl)/2)});var Qx=new URL("./",new URL("../seaworker.js",import.meta.url).href).href;self.Image??=function(){let t=new OffscreenCanvas(1,1);return Object.defineProperty(t,"src",{set(e){fetch(e).then(n=>n.blob()).then(createImageBitmap).then(n=>{t.width=n.width,t.height=n.height,t.getContext("2d").drawImage(n,0,0),n.close(),t.onload?.()}).catch(n=>t.onerror?.(n))}}),t};self.document??={createElement:i=>{if(i!=="canvas")throw new Error(`no <${i}> in a worker`);return new OffscreenCanvas(1,1)}};var li=null,Wa=null,zn=null,Fh=!1;self.onmessage=async({data:i})=>{try{if(i.panel&&(Wa=i.panel,li?.panel(Wa)),i.resize&&(zn=i.resize,li?.resize(zn.width,zn.height,zn.dpr)),i.stop&&(Fh=!0,li?.stop(),li=null),i.init){let{canvas:t,width:e,height:n,dpr:s,font:o}=i.init;o&&self.fonts.add(await new FontFace("VT323",`url(${o})`).load());let{makeSea:r}=await Promise.resolve().then(()=>(Dh(),Lh));if(Fh)return;li=r(t,{width:e,height:n,dpr:s}),Wa&&li.panel(Wa),zn&&li.resize(zn.width,zn.height,zn.dpr),postMessage({ready:!0})}}catch(t){postMessage({error:String(t?.stack||t)})}};
