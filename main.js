import WindowManager from './WindowManager.js'
import { createTesseract, updateTesseract, createAmeba, updateAmeba, createNebula, updateNebula, createAgua, updateAgua } from './objects.js'
import { makeOrganic, writeOrganic, makeRaio, writeRaio, makeHelix, writeHelix, raioCols } from './connections.js'

const t = THREE;
let camera, scene, renderer, world;
let pixR = window.devicePixelRatio ? window.devicePixelRatio : 1;
let winGroups = [], connGroups = [];
let sceneOffsetTarget = {x:0,y:0}, sceneOffset = {x:0,y:0};
let thisWinId = null, typeBtn = null, connBtn = null;

const COLORS     = [0x00ffaa, 0xff2255, 0x33aaff, 0xffaa00, 0xcc44ff];
const COLORS_CSS = ['#00ffaa','#ff2255','#33aaff','#ffaa00','#cc44ff'];

let today = new Date(); today.setHours(0,0,0,0); today = today.getTime();
let windowManager, initialized = false;
function getTime(){ return (new Date().getTime()-today)/1000; }

// ── UI ────────────────────────────────────────────────────────────────────────
function injectCSS(){
	if(document.getElementById('_s')) return;
	let s=document.createElement('style'); s.id='_s';
	s.textContent=`.sb{position:fixed;right:16px;background:rgba(0,0,0,.82);border:1.5px solid currentColor;padding:8px 20px;font:12px/1 monospace;cursor:pointer;z-index:9999;border-radius:4px;letter-spacing:3px;text-transform:uppercase;transition:transform .12s,opacity .12s;user-select:none}.sb:hover{transform:scale(1.07);opacity:.7}.sb:active{transform:scale(.96)}#btn1{top:16px}#btn2{top:54px}`;
	document.head.appendChild(s);
}
function getWinType(id){ return localStorage.getItem('wt_'+id)||'nebula'; }
function setWinType(id,v){ localStorage.setItem('wt_'+id,v); }
function getConn(){ return localStorage.getItem('conn')||'organico'; }
function setConn(v){ localStorage.setItem('conn',v); }
function mkBtn(bid,css,getText,onClick){
	injectCSS();
	let b=document.createElement('button'); b.id=bid; b.className='sb';
	b.style.color=css; b.textContent=getText(); b.onclick=()=>onClick(b);
	document.body.appendChild(b); return b;
}

// ── SCENE ─────────────────────────────────────────────────────────────────────
if(new URLSearchParams(window.location.search).get("clear")){ localStorage.clear(); }
else {
	document.addEventListener("visibilitychange",()=>{ if(document.visibilityState!='hidden'&&!initialized) init(); });
	window.onload=()=>{ if(document.visibilityState!='hidden') init(); };

	function init(){
		initialized=true;
		setTimeout(()=>{ setupScene(); setupWM(); resize(); updateWinShape(false); render(); window.addEventListener('resize',resize); },500);
	}

	function setupScene(){
		camera=new t.OrthographicCamera(0,0,window.innerWidth,window.innerHeight,-10000,10000);
		camera.position.z=2.5;
		scene=new t.Scene(); scene.background=new t.Color(0); scene.add(camera);
		renderer=new t.WebGLRenderer({antialias:true}); renderer.setPixelRatio(pixR);
		world=new t.Object3D(); scene.add(world);
		renderer.domElement.id="scene"; document.body.appendChild(renderer.domElement);
	}

	function setupWM(){
		windowManager=new WindowManager();
		windowManager.setWinShapeChangeCallback(updateWinShape);
		windowManager.setWinChangeCallback(()=>buildScene());
		windowManager.init({});
		thisWinId=windowManager.getThisWindowID();
		window.addEventListener('storage',e=>{ if(e.key&&(e.key.startsWith('wt_')||e.key==='conn')) buildScene(); });
		let wins=windowManager.getWindows();
		let idx=Math.max(0,wins.findIndex(w=>w.id===thisWinId));
		let css=COLORS_CSS[idx%COLORS_CSS.length];
		typeBtn=mkBtn('btn1',css,()=>getWinType(thisWinId),b=>{
			let types=['nebula','ameba','cube','agua'];
			let next=types[(types.indexOf(getWinType(thisWinId))+1)%types.length];
			setWinType(thisWinId,next); b.textContent=next; buildScene();
		});
		connBtn=mkBtn('btn2',css,getConn,b=>{
			let conns=['organico','raio','helix'];
			let next=conns[(conns.indexOf(getConn())+1)%conns.length];
			setConn(next); b.textContent=next; buildScene();
		});
		buildScene();
	}

	function buildScene(){
		winGroups.forEach(g=>world.remove(g));
		connGroups.forEach(c=>world.remove(c.g));
		winGroups=[]; connGroups=[];
		let wins=windowManager.getWindows();
		for(let i=0;i<wins.length;i++){
			let w=wins[i],color=COLORS[i%COLORS.length],size=115+i*12;
			let type=getWinType(w.id);
			let obj=type==='nebula'?createNebula(color,size):type==='ameba'?createAmeba(color,size):type==='agua'?createAgua(size,i):createTesseract(color,size,i);
			obj.position.x=w.shape.x+w.shape.w*.5; obj.position.y=w.shape.y+w.shape.h*.5;
			obj.userData.type=type; world.add(obj); winGroups.push(obj);
		}
		let conn=getConn();
		for(let i=0;i<wins.length-1;i++){
			let tA=getWinType(wins[i].id),tB=getWinType(wins[i+1].id);
			let cA=COLORS[i%COLORS.length],cB=COLORS[(i+1)%COLORS.length];
			let cg=conn==='helix'?makeHelix(cA,cB):conn==='organico'?makeOrganic(cA,cB):makeRaio(...raioCols(tA,tB));
			world.add(cg); connGroups.push({g:cg,a:i,b:i+1,conn});
		}
		if(typeBtn&&thisWinId) typeBtn.textContent=getWinType(thisWinId);
		if(connBtn) connBtn.textContent=getConn();
	}

	function updateWinShape(ease=true){
		sceneOffsetTarget={x:-window.screenX,y:-window.screenY};
		if(!ease) sceneOffset={x:sceneOffsetTarget.x,y:sceneOffsetTarget.y};
	}

	function render(){
		let time=getTime();
		windowManager.update(); updateWinShape();
		sceneOffset.x=sceneOffsetTarget.x; sceneOffset.y=sceneOffsetTarget.y;
		world.position.x=sceneOffset.x; world.position.y=sceneOffset.y;
		let wins=windowManager.getWindows();
		for(let i=0;i<winGroups.length;i++){
			let g=winGroups[i],w=wins[i];
			g.position.x=w.shape.x+w.shape.w*.5; g.position.y=w.shape.y+w.shape.h*.5;
			if(g.userData.type==='nebula')      { updateNebula(g,time,i); }
			else if(g.userData.type==='ameba')  { updateAmeba(g,time,i); g.scale.setScalar(1+Math.sin(time*1.9+i)*.07); }
			else if(g.userData.type==='agua')   { updateAgua(g,time,i); g.scale.setScalar(1+Math.sin(time*1.4+i)*.045); }
			else                                { updateTesseract(g,time); g.scale.setScalar(1+Math.sin(time*2.7+i*1.6)*.055); }
		}
		for(let c of connGroups){
			let wA=wins[c.a],wB=wins[c.b]; if(!wA||!wB) continue;
			let ax=wA.shape.x+wA.shape.w*.5,ay=wA.shape.y+wA.shape.h*.5;
			let bx=wB.shape.x+wB.shape.w*.5,by=wB.shape.y+wB.shape.h*.5;
			let dist=Math.sqrt((bx-ax)**2+(by-ay)**2);
			if(c.conn==='helix')        writeHelix(c.g,ax,ay,bx,by,time);
			else if(c.conn==='organico') writeOrganic(c.g,ax,ay,bx,by,time);
			else                         writeRaio(c.g,ax,ay,bx,by,dist);
		}
		renderer.render(scene,camera); requestAnimationFrame(render);
	}

	function resize(){
		let w=window.innerWidth,h=window.innerHeight;
		camera=new t.OrthographicCamera(0,w,0,h,-10000,10000);
		camera.updateProjectionMatrix(); renderer.setSize(w,h);
	}
}
