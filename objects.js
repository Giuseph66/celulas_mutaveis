const t = THREE;

// ── TESSERACT 4D ──────────────────────────────────────────────────────────────
const V4=[], E4=[];
for(let i=0;i<16;i++) V4.push([(i&1)?1:-1,(i&2)?1:-1,(i&4)?1:-1,(i&8)?1:-1]);
for(let i=0;i<16;i++) for(let j=i+1;j<16;j++){let d=i^j;if(d&&!(d&(d-1)))E4.push([i,j]);}

function rot4D(v,T){
	let[x,y,z,w]=v,c,s;
	c=Math.cos(T*.71);s=Math.sin(T*.71);[x,w]=[x*c-w*s,x*s+w*c];
	c=Math.cos(T*.53);s=Math.sin(T*.53);[y,z]=[y*c-z*s,y*s+z*c];
	c=Math.cos(T*.37);s=Math.sin(T*.37);[z,w]=[z*c-w*s,z*s+w*c];
	c=Math.cos(T*.29);s=Math.sin(T*.29);[x,y]=[x*c-y*s,x*s+y*c];
	c=Math.cos(T*.19);s=Math.sin(T*.19);[y,w]=[y*c-w*s,y*s+w*c];
	return[x,y,z,w];
}
function p4(x,y,z,w){let d=2.8-w,s=1.8/d;return[x*s,y*s,z*s];}

export function createTesseract(color,size,idx){
	let g=new t.Group();
	function tLines(op,sc){
		let geo=new t.BufferGeometry();
		geo.setAttribute('position',new t.BufferAttribute(new Float32Array(E4.length*6),3));
		let l=new t.LineSegments(geo,new t.LineBasicMaterial({color,transparent:true,opacity:op,blending:t.AdditiveBlending,depthWrite:false}));
		l.userData.T=true; l.userData.sc=size*sc; l.userData.off=idx*2.1; g.add(l);
	}
	tLines(.18,1.12); tLines(.9,1.0);
	g.add(new t.Mesh(new t.SphereGeometry(size*.11,10,10),
		new t.MeshBasicMaterial({color,transparent:true,opacity:.9,blending:t.AdditiveBlending,depthWrite:false})));
	g.add(new t.Mesh(new t.SphereGeometry(size*.85,12,12),
		new t.MeshBasicMaterial({color,transparent:true,opacity:.06,blending:t.AdditiveBlending,depthWrite:false,side:t.BackSide})));
	let n=1800,pp=new Float32Array(n*3);
	for(let i=0;i<n;i++){
		let arm=i%3,r=.3+Math.pow(Math.random(),.5)*1.2;
		let a=Math.random()*Math.PI*2+arm*2.09+r*2;
		pp[i*3]=Math.cos(a)*r*size*.8; pp[i*3+1]=Math.sin(a)*r*size*.8; pp[i*3+2]=(Math.random()-.5)*size*.2;
	}
	let gg=new t.BufferGeometry(); gg.setAttribute('position',new t.BufferAttribute(pp,3));
	let gx=new t.Points(gg,new t.PointsMaterial({color,size:1.5,transparent:true,opacity:.4,blending:t.AdditiveBlending,depthWrite:false}));
	gx.userData.gal=true; g.add(gx);
	return g;
}
export function updateTesseract(g,time){
	g.children.forEach(c=>{
		if(!c.userData.T) return;
		let pos=c.geometry.attributes.position.array;
		let r=V4.map(v=>rot4D(v,time+c.userData.off));
		let p=r.map(([x,y,z,w])=>p4(x,y,z,w));
		for(let e=0;e<E4.length;e++){
			let[a,b]=E4[e],pa=p[a],pb=p[b],sc=c.userData.sc;
			pos[e*6]=pa[0]*sc;pos[e*6+1]=pa[1]*sc;pos[e*6+2]=pa[2]*sc;
			pos[e*6+3]=pb[0]*sc;pos[e*6+4]=pb[1]*sc;pos[e*6+5]=pb[2]*sc;
		}
		c.geometry.attributes.position.needsUpdate=true;
	});
	g.children.forEach(c=>{ if(c.userData.gal) c.rotation.z=time*.07; });
}

// ── AMEBA ─────────────────────────────────────────────────────────────────────
export function createAmeba(color,size){
	let g=new t.Group();
	let geo=new t.SphereBufferGeometry(size,20,20);
	let orig=new Float32Array(geo.attributes.position.array);
	let fill=new t.Mesh(geo,new t.MeshBasicMaterial({color,transparent:true,opacity:.12,blending:t.AdditiveBlending,depthWrite:false,side:t.DoubleSide}));
	fill.userData.A=true; fill.userData.o=orig; g.add(fill);
	g.add(new t.Mesh(geo,new t.MeshBasicMaterial({color,transparent:true,opacity:.4,wireframe:true,blending:t.AdditiveBlending,depthWrite:false})));
	g.add(new t.Mesh(new t.SphereGeometry(size*.09,10,10),
		new t.MeshBasicMaterial({color,transparent:true,opacity:.95,blending:t.AdditiveBlending,depthWrite:false})));
	g.add(new t.Mesh(new t.SphereGeometry(size*1.15,12,12),
		new t.MeshBasicMaterial({color,transparent:true,opacity:.04,blending:t.AdditiveBlending,depthWrite:false,side:t.BackSide})));
	let n=800,pp=new Float32Array(n*3);
	for(let i=0;i<n;i++){
		let th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
		let r=(1+Math.pow(Math.random(),3)*.4)*size;
		pp[i*3]=r*Math.sin(ph)*Math.cos(th); pp[i*3+1]=r*Math.sin(ph)*Math.sin(th); pp[i*3+2]=r*Math.cos(ph);
	}
	let pg=new t.BufferGeometry(); pg.setAttribute('position',new t.BufferAttribute(pp,3));
	g.add(new t.Points(pg,new t.PointsMaterial({color,size:1.4,transparent:true,opacity:.3,blending:t.AdditiveBlending,depthWrite:false})));
	return g;
}
export function updateAmeba(g,time,idx){
	g.children.forEach(c=>{
		if(!c.userData.A) return;
		let pos=c.geometry.attributes.position.array,o=c.userData.o;
		for(let i=0;i<pos.length;i+=3){
			let ox=o[i],oy=o[i+1],oz=o[i+2],len=Math.sqrt(ox*ox+oy*oy+oz*oz)||1;
			let nx=ox/len,ny=oy/len,nz=oz/len;
			let d=1+Math.sin(nx*3+time*1.1+idx*1.7)*.22+Math.sin(ny*2.6+time*.85)*.17
				+Math.sin(nz*3.5+time*1.4)*.14+Math.max(0,Math.sin(nx*7+ny*5+time*1.2+idx))*.28
				+Math.max(0,Math.cos(nz*8+nx*6+time*1.5))*.20;
			pos[i]=nx*len*d; pos[i+1]=ny*len*d; pos[i+2]=nz*len*d;
		}
		c.geometry.attributes.position.needsUpdate=true;
	});
}

// ── NEBULA ────────────────────────────────────────────────────────────────────
export function createNebula(color,size){
	let g=new t.Group();
	[[2.0,.01],[1.45,.025],[1.0,.06],[0.65,.11],[0.38,.18]].forEach(([sc,op])=>{
		g.add(new t.Mesh(new t.SphereGeometry(size*sc,8,8),
			new t.MeshBasicMaterial({color,transparent:true,opacity:op,blending:t.AdditiveBlending,depthWrite:false,side:t.BackSide})));
	});
	g.add(new t.Mesh(new t.SphereGeometry(size*.06,8,8),
		new t.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:t.AdditiveBlending,depthWrite:false})));
	g.add(new t.Mesh(new t.SphereGeometry(size*.18,8,8),
		new t.MeshBasicMaterial({color,transparent:true,opacity:.65,blending:t.AdditiveBlending,depthWrite:false})));
	let n=2000,pp=new Float32Array(n*3);
	for(let i=0;i<n;i++){
		let th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
		let r=Math.pow(Math.random(),.38)*size*.88;
		pp[i*3]=r*Math.sin(ph)*Math.cos(th); pp[i*3+1]=r*Math.sin(ph)*Math.sin(th); pp[i*3+2]=r*Math.cos(ph);
	}
	let pg=new t.BufferGeometry(); pg.setAttribute('position',new t.BufferAttribute(pp,3));
	let cloud=new t.Points(pg,new t.PointsMaterial({color,size:2.8,transparent:true,opacity:.3,blending:t.AdditiveBlending,depthWrite:false}));
	cloud.userData.nc=true; g.add(cloud);
	let n2=400,pp2=new Float32Array(n2*3);
	for(let i=0;i<n2;i++){
		let th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
		let r=Math.pow(Math.random(),.7)*size*.35;
		pp2[i*3]=r*Math.sin(ph)*Math.cos(th); pp2[i*3+1]=r*Math.sin(ph)*Math.sin(th); pp2[i*3+2]=r*Math.cos(ph);
	}
	let pg2=new t.BufferGeometry(); pg2.setAttribute('position',new t.BufferAttribute(pp2,3));
	let inner=new t.Points(pg2,new t.PointsMaterial({color:0xffffff,size:1.5,transparent:true,opacity:.22,blending:t.AdditiveBlending,depthWrite:false}));
	inner.userData.ni=true; g.add(inner);
	return g;
}
export function updateNebula(g,time,idx){
	g.children.forEach(c=>{
		if(c.userData.nc){ c.rotation.y=time*.11; c.rotation.x=time*.07; }
		if(c.userData.ni){ c.rotation.y=-time*.19; c.rotation.z=time*.13; }
	});
	g.scale.setScalar(1+Math.sin(time*1.9+idx)*.065);
}

// ── AGUA ──────────────────────────────────────────────────────────────────────
export function createAgua(size,idx){
	let g=new t.Group();
	let geo=new t.SphereBufferGeometry(size*.78,48,48);
	let orig=new Float32Array(geo.attributes.position.array);
	let body=new t.Mesh(geo,new t.MeshBasicMaterial({color:0x20d8ff,transparent:true,opacity:.24,blending:t.AdditiveBlending,depthWrite:false,side:t.DoubleSide}));
	body.userData.W=true; body.userData.o=orig; g.add(body);
	g.add(new t.Mesh(new t.SphereGeometry(size*.44,24,24),
		new t.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:.18,blending:t.AdditiveBlending,depthWrite:false,side:t.BackSide})));
	for(let s=0;s<10;s++){
		let pts=64,geo=new t.BufferGeometry();
		geo.setAttribute('position',new t.BufferAttribute(new Float32Array(pts*3),3));
		let line=new t.Line(geo,new t.LineBasicMaterial({color:s%3?0x58e8ff:0xffffff,transparent:true,opacity:s%3?.35:.2,blending:t.AdditiveBlending,depthWrite:false}));
		line.userData.flow=true; line.userData.s=s; line.userData.pts=pts; g.add(line);
	}
	let n=1400,pp=new Float32Array(n*3),cc=new Float32Array(n*3);
	for(let i=0;i<n;i++){
		let th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1),r=size*(.45+Math.random()*.48);
		pp[i*3]=Math.sin(ph)*Math.cos(th)*r; pp[i*3+1]=Math.cos(ph)*r; pp[i*3+2]=Math.sin(ph)*Math.sin(th)*r*.72;
		let foam=Math.random()>.78; cc[i*3]=foam?1:.15; cc[i*3+1]=foam?1:.75; cc[i*3+2]=1;
	}
	let pg=new t.BufferGeometry(); pg.setAttribute('position',new t.BufferAttribute(pp,3)); pg.setAttribute('color',new t.BufferAttribute(cc,3));
	let mist=new t.Points(pg,new t.PointsMaterial({size:2,transparent:true,opacity:.42,vertexColors:true,blending:t.AdditiveBlending,depthWrite:false}));
	mist.userData.mist=true; g.add(mist);
	g.userData.waterSize=size; g.userData.waterIdx=idx;
	return g;
}
export function updateAgua(g,time,idx){
	let size=g.userData.waterSize;
	g.children.forEach(c=>{
		if(c.userData.W){
			let p=c.geometry.attributes.position.array,o=c.userData.o;
			for(let i=0;i<p.length;i+=3){
				let ox=o[i],oy=o[i+1],oz=o[i+2],len=Math.sqrt(ox*ox+oy*oy+oz*oz)||1;
				let nx=ox/len,ny=oy/len,nz=oz/len;
				let w=1+Math.sin(nx*4+time*1.4+idx)*.13+Math.sin((ny+nz)*5-time*1.1)*.1+Math.cos((nx-nz)*6+time*.8)*.08;
				p[i]=nx*len*w; p[i+1]=ny*len*(1+Math.sin(time*1.2+nx*2)*.09); p[i+2]=nz*len*w*.82;
			}
			c.geometry.attributes.position.needsUpdate=true;
			c.rotation.y=time*.18+idx*.2; c.rotation.z=Math.sin(time*.45+idx)*.08;
		}
		if(c.userData.flow){
			let p=c.geometry.attributes.position.array,s=c.userData.s,pts=c.userData.pts;
			for(let i=0;i<pts;i++){
				let u=i/(pts-1),a=u*Math.PI*2*(1.1+s*.07)+time*(.75+s*.03)+s;
				let r=size*(.18+Math.sin(u*Math.PI)*.62);
				p[i*3]=Math.cos(a)*r+Math.sin(time+u*8+s)*size*.08;
				p[i*3+1]=(u-.5)*size*1.05+Math.sin(a*2)*size*.08;
				p[i*3+2]=Math.sin(a)*r*.62;
			}
			c.geometry.attributes.position.needsUpdate=true;
		}
		if(c.userData.mist){ c.rotation.y=time*.22+idx; c.rotation.x=Math.sin(time*.35+idx)*.18; }
	});
}
