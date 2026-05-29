const t = THREE;

// ── ORGANICO ──────────────────────────────────────────────────────────────────
const ORG_N = 300;
export function makeOrganic(cA,cB){
	let g=new t.Group();
	function makeStream(color,side,sz){
		let sc=new Float32Array(ORG_N*2);
		for(let i=0;i<ORG_N;i++){sc[i*2]=(Math.random()-.5)*2;sc[i*2+1]=(Math.random()-.5)*2;}
		let geo=new t.BufferGeometry();
		geo.setAttribute('position',new t.BufferAttribute(new Float32Array(ORG_N*3),3));
		let pts=new t.Points(geo,new t.PointsMaterial({color,size:sz,transparent:true,opacity:.55,blending:t.AdditiveBlending,depthWrite:false}));
		pts.userData.orgStream=true; pts.userData.side=side; pts.userData.sc=sc; g.add(pts);
	}
	makeStream(cA,'A',8); makeStream(cA,'A',3);
	makeStream(cB,'B',8); makeStream(cB,'B',3);
	let cGeo=new t.BufferGeometry();
	cGeo.setAttribute('position',new t.BufferAttribute(new Float32Array(50*3),3));
	let cLine=new t.Line(cGeo,new t.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.2,blending:t.AdditiveBlending,depthWrite:false}));
	cLine.userData.orgCore=true; g.add(cLine);
	return g;
}
export function writeOrganic(g,x1,y1,x2,y2,time){
	let dx=x2-x1,dy=y2-y1,dist=Math.sqrt(dx*dx+dy*dy)||1;
	let px=-dy/dist,py=dx/dist;
	let wave=Math.sin(time*.55)*dist*.05;
	let mx=(x1+x2)*.5+px*wave, my=(y1+y2)*.5+py*wave;
	g.children.forEach(c=>{
		if(c.userData.orgCore){
			let pos=c.geometry.attributes.position.array,N=50;
			for(let i=0;i<N;i++){
				let tn=i/(N-1);
				pos[i*3]=(1-tn)**2*x1+2*(1-tn)*tn*mx+tn**2*x2;
				pos[i*3+1]=(1-tn)**2*y1+2*(1-tn)*tn*my+tn**2*y2;
				pos[i*3+2]=0;
			}
			c.geometry.attributes.position.needsUpdate=true; return;
		}
		if(!c.userData.orgStream) return;
		let isA=c.userData.side==='A',sc=c.userData.sc;
		let pos=c.geometry.attributes.position.array;
		for(let i=0;i<ORG_N;i++){
			let base=i/ORG_N;
			let tn=((isA?base:1-base)+time*.06)%1;
			if(!isA) tn=1-((base+time*.06)%1);
			let qx=(1-tn)**2*x1+2*(1-tn)*tn*mx+tn**2*x2;
			let qy=(1-tn)**2*y1+2*(1-tn)*tn*my+tn**2*y2;
			let fromSource=isA?(1-tn):tn;
			let spread=Math.pow(fromSource,1.2)*dist*.09;
			pos[i*3]=qx+sc[i*2]*spread; pos[i*3+1]=qy+sc[i*2+1]*spread; pos[i*3+2]=sc[i*2]*spread*.35;
		}
		c.geometry.attributes.position.needsUpdate=true;
	});
}

// ── RAIO ──────────────────────────────────────────────────────────────────────
const DEPTH=7, SPB=1<<7;
function genBolt(x1,y1,z1,x2,y2,z2,d,dp,arr,i){
	if(!d){arr[i]=x1;arr[i+1]=y1;arr[i+2]=z1;arr[i+3]=x2;arr[i+4]=y2;arr[i+5]=z2;return i+6;}
	let mx=(x1+x2)*.5+(Math.random()-.5)*dp, my=(y1+y2)*.5+(Math.random()-.5)*dp;
	let mz=(z1+z2)*.5+(Math.random()-.5)*dp*.3, nd=dp*.58;
	i=genBolt(x1,y1,z1,mx,my,mz,d-1,nd,arr,i);
	return genBolt(mx,my,mz,x2,y2,z2,d-1,nd,arr,i);
}
export function makeRaio(c1,c2,c3){
	function lay(color,n,op){
		let geo=new t.BufferGeometry();
		geo.setAttribute('position',new t.BufferAttribute(new Float32Array(n*SPB*6),3));
		geo.setDrawRange(0,n*SPB*2);
		let l=new t.LineSegments(geo,new t.LineBasicMaterial({color,transparent:true,opacity:op,blending:t.AdditiveBlending,depthWrite:false}));
		l.userData.n=n; return l;
	}
	let beam=new t.Line(new t.BufferGeometry(),new t.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35,blending:t.AdditiveBlending,depthWrite:false}));
	beam.geometry.setAttribute('position',new t.BufferAttribute(new Float32Array(6),3));
	beam.userData.beam=true;
	let g=new t.Group(); g.add(lay(c1,1,.95)); g.add(lay(c2,3,.5)); g.add(lay(c3,4,.3)); g.add(beam);
	return g;
}
export function writeRaio(g,x1,y1,x2,y2,dist){
	let dp=dist*.28;
	g.children.forEach(c=>{
		if(c.userData.beam){let p=c.geometry.attributes.position.array;p[0]=x1;p[1]=y1;p[2]=0;p[3]=x2;p[4]=y2;p[5]=0;c.geometry.attributes.position.needsUpdate=true;return;}
		let pos=c.geometry.attributes.position.array,n=c.userData.n,i=0;
		for(let b=0;b<n;b++){
			let bd=dp*(1-b*.12);
			let jx1=x1+(Math.random()-.5)*dist*.04, jy1=y1+(Math.random()-.5)*dist*.04;
			let jx2=x2+(Math.random()-.5)*dist*.04, jy2=y2+(Math.random()-.5)*dist*.04;
			i=genBolt(jx1,jy1,0,jx2,jy2,0,DEPTH,bd,pos,i);
		}
		c.geometry.attributes.position.needsUpdate=true;
	});
}

// ── HELIX ─────────────────────────────────────────────────────────────────────
const HN=90, HR=20;
export function makeHelix(cA,cB){
	let g=new t.Group();
	function strand(color,phase){
		let geo=new t.BufferGeometry();
		geo.setAttribute('position',new t.BufferAttribute(new Float32Array(HN*3),3));
		let l=new t.Line(geo,new t.LineBasicMaterial({color,transparent:true,opacity:.9,blending:t.AdditiveBlending,depthWrite:false}));
		l.userData.ph=phase; l.userData.strand=true; g.add(l);
	}
	strand(cA,0); strand(cB,Math.PI);
	let rg=new t.BufferGeometry();
	rg.setAttribute('position',new t.BufferAttribute(new Float32Array(HR*6),3));
	let rl=new t.LineSegments(rg,new t.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.22,blending:t.AdditiveBlending,depthWrite:false}));
	rl.userData.rungs=true; g.add(rl);
	return g;
}
export function writeHelix(g,x1,y1,x2,y2,time){
	let dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1;
	let px=-dy/len,py=dx/len,r=Math.min(len*.09,50),turns=3.5,spin=1.6;
	g.children.forEach(c=>{
		if(c.userData.strand){
			let ph=c.userData.ph,pos=c.geometry.attributes.position.array;
			for(let i=0;i<HN;i++){
				let tn=i/(HN-1),a=tn*turns*Math.PI*2+time*spin+ph;
				pos[i*3]=x1+dx*tn+px*Math.cos(a)*r;
				pos[i*3+1]=y1+dy*tn+py*Math.cos(a)*r;
				pos[i*3+2]=Math.sin(a)*r*.55;
			}
			c.geometry.attributes.position.needsUpdate=true;
		}
		if(c.userData.rungs){
			let pos=c.geometry.attributes.position.array;
			for(let i=0;i<HR;i++){
				let tn=(i+.5)/HR,a=tn*turns*Math.PI*2+time*spin;
				let cx=x1+dx*tn,cy=y1+dy*tn;
				pos[i*6]=cx+px*Math.cos(a)*r; pos[i*6+1]=cy+py*Math.cos(a)*r; pos[i*6+2]=Math.sin(a)*r*.55;
				pos[i*6+3]=cx+px*Math.cos(a+Math.PI)*r; pos[i*6+4]=cy+py*Math.cos(a+Math.PI)*r; pos[i*6+5]=Math.sin(a+Math.PI)*r*.55;
			}
			c.geometry.attributes.position.needsUpdate=true;
		}
	});
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
export function raioCols(tA,tB){
	if(tA==='ameba'&&tB==='ameba') return[0x88ff44,0xffff00,0x44ff88];
	if(tA==='cube'&&tB==='cube')   return[0xffffff,0x44ffff,0xaa44ff];
	if(tA==='agua'&&tB==='agua')   return[0xbdfbff,0x28dfff,0x097bff];
	return[0xff44ff,0xff8844,0x8844ff];
}
