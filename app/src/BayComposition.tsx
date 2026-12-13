import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SekiuBlenderRig } from './SekiuBlenderRig'
import { STUDY_WATER_LEVEL, studyWaveGLSL, studyWaterHeight, studyFloatPose, studyBedHeight } from './bayStudyWater'
import './BayComposition.css'

// A bounded art-direction study. Nothing in the existing bay is mutated.
const palette = { water: '#63bdb5', distant: '#7ea4b5', cliff: '#a16f51', cliffShade: '#825c49', grass: '#a2a45a', rock: '#506581', rockSide: '#394e6d', kelp: '#527153', ink: '#214f47', cream: '#e8dec1' }
function random(seed: number) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296 } }

class CompositionScene {
  private renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(43, 1, .1, 120)
  private controls: OrbitControls
  private refraction = new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.HalfFloatType})
  private water!: T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  private waterLevel = STUDY_WATER_LEVEL
  private frame = 0
  private observer: ResizeObserver
  private t = 0
  private last = performance.now()
  private disposed = false
  private rig = new SekiuBlenderRig()
  private rotor = new T.Group()
  private kelpUniform = { value: 0 }
  private waves: T.Mesh[] = []
  private loaded = false
  paused = false
  constructor(host: HTMLDivElement, onError: () => void) {
    this.renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.outputColorSpace = T.SRGBColorSpace
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = T.PCFSoftShadowMap
    this.refraction.depthTexture = new T.DepthTexture(1,1,T.UnsignedIntType)
    this.renderer.setClearColor(palette.water)
    this.renderer.domElement.setAttribute('aria-label', 'Underwater composition study: a warm island above dark rocks and broad kelp, with one sea otter.')
    host.append(this.renderer.domElement)
    this.scene.background = new T.Color(palette.water)
    this.camera.position.set(7, -.4, 25)
    this.controls = new OrbitControls(this.camera,this.renderer.domElement)
    this.controls.target.set(0,2.3,0)
    this.controls.enableDamping = true
    this.controls.enablePan = this.controls.enableZoom = false
    this.controls.minAzimuthAngle = .08;this.controls.maxAzimuthAngle = .46
    this.controls.minPolarAngle = Math.PI/2+.08;this.controls.maxPolarAngle = Math.PI/2+.15
    this.controls.update()
    this.scene.add(new T.HemisphereLight('#e5ecd8', '#a0957e', 1.4))
    const sun = new T.DirectionalLight('#fff0d0', 2.8); sun.position.set(-12, 17, 9)
    sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-22,right:22,top:20,bottom:-18,near:.5,far:70})
    sun.shadow.normalBias=.07;sun.shadow.bias=-.0002
    this.scene.add(sun)
    const fill = new T.DirectionalLight('#fff2d8',.9);fill.position.set(5,3,18);this.scene.add(fill)
    this.build()
    this.createWater()
    this.rig.root.position.set(2.8, studyWaterHeight(2.8,9,0)-.12, 9.0)
    this.rig.root.rotation.y = -1.35
    this.rig.root.scale.setScalar(1.8)
    this.scene.add(this.rig.root)
    this.rig.ready.then(() => {
      if(this.disposed) return
      this.loaded = true
      // Keep the existing weighted mesh; simplify its shading for this study only.
      this.rig.root.traverse(o=>{if(o instanceof T.Mesh){const list=Array.isArray(o.material)?o.material:[o.material]; for(const m of list)if(m instanceof T.MeshStandardMaterial){m.roughness=1;m.envMapIntensity=0;if(m.name==='Charcoal brown')m.color.set('#78573d');if(m.name==='Ivory face')m.color.set('#f3e6c8');if(m.name==='Deep brown paws')m.color.set('#41372e');this.waterDepth(m,true)}}})
    }).catch(onError)
    this.observer = new ResizeObserver(() => {
      const w = host.clientWidth, h = host.clientHeight
      if (!w || !h) return
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix(); this.renderer.setSize(w,h)
      const size=this.renderer.getDrawingBufferSize(new T.Vector2());this.refraction.setSize(size.x,size.y)
      this.water.material.uniforms.uResolution.value.copy(size)
    })
    this.observer.observe(host)
    this.animate()
  }
  private flat(color: string) {
    const material=new T.MeshStandardMaterial({color,roughness:1,metalness:0,side:T.DoubleSide})
    material.shadowSide=T.FrontSide
    this.waterDepth(material)
    return material
  }
  private waterDepth(material:T.MeshStandardMaterial,animal=false) {
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 vBayWorld;\n'+shader.vertexShader
      shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvBayWorld=(modelMatrix*vec4(transformed,1.0)).xyz;')
      shader.fragmentShader='varying vec3 vBayWorld;\n'+shader.fragmentShader
      shader.uniforms.uBayTime=this.kelpUniform
      shader.fragmentShader='uniform float uBayTime;\n'+studyWaveGLSL+shader.fragmentShader
      shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
        float segmentLength=distance(cameraPosition,vBayWorld);
        float surfaceHeight=bayWave(vBayWorld.xz,uBayTime);
        float wetFraction=clamp((surfaceHeight-cameraPosition.y)/max(.01,vBayWorld.y-cameraPosition.y),0.,1.);
        if(vBayWorld.y<surfaceHeight)wetFraction=1.;
        float attenuation=1.-exp(-segmentLength*wetFraction*.014);
        float wet=1.-smoothstep(surfaceHeight-.045,surfaceHeight+.025,vBayWorld.y);
        float caustic=pow(max(0.,sin(vBayWorld.x*.92+sin(vBayWorld.z*.8+uBayTime*.28)+uBayTime*.25)),16.);
        gl_FragColor.rgb+=vec3(.018,.032,.023)*caustic*wet*exp(-max(0.,1.55-vBayWorld.y)*.19);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.065,.25,.23),attenuation*.24);
        ${animal ? 'gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.82+vec3(.006,.015,.015),wet*.6);' : ''}
        #include <tonemapping_fragment>
      `)
    }
    material.customProgramCacheKey=()=> `bay-clear-water-${animal?'fur':'stone'}-v3`
  }
  private polygon(points: number[][], depth: number, color: string, z = 0) {
    const shape = new T.Shape(); points.forEach(([x,y],i) => i ? shape.lineTo(x,y) : shape.moveTo(x,y)); shape.closePath()
    const geo = new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16})
    const mesh = new T.Mesh(geo,[this.flat(color),this.flat(color===palette.cliff?palette.cliffShade:color===palette.rock?palette.rockSide:color)])
    mesh.position.z=z;mesh.castShadow=mesh.receiveShadow=true;this.scene.add(mesh); return mesh
  }
  private box(w:number,h:number,d:number,x:number,y:number,z:number,color:string,parent:T.Object3D=this.scene) {
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),this.flat(color)); mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
  }
  private build() {
    const rand = random(1412)
    // Very distant land: one quiet shape, rather than another layer of objects.
    this.polygon([[-21,2],[-21,4.2],[-17,4.4],[-14,5.2],[-12,4.8],[-9,5.6],[-6,4.4],[-2,4.8],[3,4.2],[8,5],[14,4.4],[21,5.4],[21,2]],.25,'#6895aa',-14)
    // The same profile drives a genuinely receding bank and its submerged foot.
    // Each layer has a different front depth; normals now describe volume, not paper faces.
    const profile = [[-14,3.9],[-12.6,4.1],[-11.4,3.8],[-10.3,3.0],[-8.8,3.1],[-7.4,3.8],[-5.8,4.0],[-4.3,4.55],[-2.1,4.6],[.3,4.5],[1.9,3.95],[3.5,3.9],[4.8,3.35],[7,3.15],[8.8,2.5],[11,2.6],[13,1.9]]
    const front=(x:number)=>2.2+Math.sin(x*.42)*1.8+Math.cos(x*.83)*.65
    const strata=[-4.5,-2.8,-.8,1.55]
    // The toe recedes into two coves. There is no forward green curtain.
    const bulges=[-2.4,-1.8,-.7,0]
    const v:number[]=[],indices:number[]=[]
    strata.forEach((y,r)=>profile.forEach(([x])=>{
      const cove=Math.exp(-Math.pow((x-.5)/3.4,2))*4.5+Math.exp(-Math.pow((x+8)/2.1,2))*1.8
      const relief=r===3?0:Math.sin(x*.55+r*.9)*.32+Math.sin(x*1.1)*.12
      v.push(x,y+relief,front(x)+bulges[r]-cove*(1-r/3))
    }))
    for(let r=0;r<strata.length-1;r++)for(let i=0;i<profile.length-1;i++){const a=r*profile.length+i,b=a+profile.length;indices.push(a,a+1,b,a+1,b+1,b)}
    const submerged=new T.BufferGeometry();submerged.setAttribute('position',new T.Float32BufferAttribute(v,3));submerged.setIndex(indices);submerged.computeVertexNormals()
    const cliffMat=this.flat('#7e8da1');cliffMat.flatShading=true
    const cliff=new T.Mesh(submerged,cliffMat);cliff.castShadow=cliff.receiveShadow=true;this.scene.add(cliff)
    // A continuous seabed makes the clear water measurable by the visible bottom.
    const floorGeometry=new T.PlaneGeometry(44,40,64,60);floorGeometry.rotateX(-Math.PI/2)
    const floorPositions=floorGeometry.getAttribute('position')
    for(let i=0;i<floorPositions.count;i++){
      const x=floorPositions.getX(i),z=floorPositions.getZ(i)
      floorPositions.setY(i,studyBedHeight(x,z))
    }
    floorGeometry.computeVertexNormals()
    const sand=this.flat('#b7b69b');const floor=new T.Mesh(floorGeometry,sand);floor.receiveShadow=true;this.scene.add(floor)
    const shoreV:number[]=[],shoreI:number[]=[]
    for(const [x,y]of profile)shoreV.push(x,1.52,front(x), x,y,front(x)-.6, x,y+.08,-5.5)
    for(let i=0;i<profile.length-1;i++)for(let j=0;j<2;j++){const a=i*3+j;shoreI.push(a,a+3,a+1,a+3,a+4,a+1)}
    const shoreGeo=new T.BufferGeometry();shoreGeo.setAttribute('position',new T.Float32BufferAttribute(shoreV,3));shoreGeo.setIndex(shoreI);shoreGeo.computeVertexNormals()
    // Front and plateau use different materials, but share all boundary vertices.
    for(let i=0;i<profile.length-1;i++){shoreGeo.addGroup(i*12,6,0);shoreGeo.addGroup(i*12+6,6,1)}
    const bank=new T.Mesh(shoreGeo,[this.flat('#b09a7e'),this.flat('#7d8c70')]);bank.castShadow=bank.receiveShadow=true;this.scene.add(bank)
    // Recessed strata are variations in relief, not pasted flat polygons.
    for(let j=0;j<3;j++) {
      const pts:T.Vector3[]=[]
      for(let i=0;i<120;i++){const x=-14+i*.227;pts.push(new T.Vector3(x,1.57+Math.sin(x*.9)*.018,front(x)+.10+j*.22))}
      const waterline=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),140,j===0?.028:.013,5,false),new T.MeshBasicMaterial({color:j===0?'#a5ddc8':'#6bbbab',transparent:true,opacity:j===0?.8:.42}))
      this.scene.add(waterline);this.waves.push(waterline)
    }
    this.windmill()
    // A single landing gives scale and a clear edge at the water.
    this.box(3.6,.22,1.4,5.6,3.0,3.1,palette.cream)
    this.box(3.7,.34,1.45,5.6,2.75,3.1,palette.ink)
    for(const x of [4.0,5.6,7.2]){this.box(.09,.72,.09,x,3.43,3.75,palette.cream);this.box(.1,3.5,.12,x,1.05,2.7,palette.ink)}
    this.box(3.3,.09,.09,5.6,3.78,3.75,palette.cream)
    // Three existing foreground rocks become closed volumes with visible shoulders.
    this.rock(-9,-3.7,5.8,3.0,2.2,2.3,'#60748d',.4)
    this.rock(10,-3.6,7.5,3.4,2.6,2.5,'#536c86',1.1)
    this.rock(-3.9,-4.15,3.8,2.5,1.1,1.8,'#718496',2.0)
    // Six near/middle stands, plus the same three distant stands. The center stays open.
    const stands=[[-3.7,-4.5,10.7,4.7],[-5.1,-4.5,6.8,3.9],[-7.6,-4.5,3.7,4.6],[8.5,-4.5,11.5,4.8],[8.4,-4.5,6.3,4.8],[6.5,-4.5,4.0,3.8]]
    stands.forEach(([x,y,z,h],i)=>this.kelp(x,y,z,h,i,rand))
    for(const [x,h]of [[-7.2,3.8],[-4.8,2.7],[7.2,3.1]])this.kelp(x,-4.5,5.3,h,7,rand,true)
    // A handful of suspended flecks, not a screen full of particles.
    const pos:number[]=[];for(let i=0;i<24;i++)pos.push((rand()-.5)*24,-4+rand()*6,5+rand()*5)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));this.scene.add(new T.Points(g,new T.PointsMaterial({color:'#bee4cb',size:.035,transparent:true,opacity:.5})))
  }
  private rock(x:number,y:number,z:number,w:number,h:number,d:number,color:string,phase:number) {
    const positions:number[]=[],index:number[]=[],sides=9
    const layers=[[-1,.85],[-.15,1],[.65,.75],[1,.36]]
    for(const [height,r]of layers)for(let i=0;i<sides;i++){
      const a=i/sides*Math.PI*2,offset=1+Math.sin(i*2.3+phase)*.1
      positions.push(x+Math.cos(a)*w*r*offset,y+height*h,z+Math.sin(a)*d*r*offset)
    }
    for(let j=0;j<layers.length-1;j++)for(let i=0;i<sides;i++){
      const a=j*sides+i,b=j*sides+(i+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides)
    }
    for(let i=1;i<sides-1;i++){index.push(0,i,i+1);const a=3*sides;index.push(a,a+i+1,a+i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index);g.computeVertexNormals()
    const rockMat=this.flat(color);rockMat.flatShading=true
    const rock=new T.Mesh(g,rockMat);rock.castShadow=rock.receiveShadow=true;this.scene.add(rock)
  }
  private createWater() {
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,depthWrite:false,
      uniforms:{uOtter:{value:new T.Vector2(2.8,9)},uYaw:{value:-1.35},uNear:{value:.1},uFar:{value:120},uScene:{value:this.refraction.texture},uDepth:{value:this.refraction.depthTexture},uResolution:{value:new T.Vector2(1,1)},uTime:{value:0}},
      vertexShader:`varying vec3 vWorld;uniform float uTime;${studyWaveGLSL}
        void main(){vec3 p=position;p.z=bayWave(vec2(p.x,-p.y),uTime)-1.55;
        vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}`,
      fragmentShader:`uniform sampler2D uScene,uDepth;uniform vec2 uResolution,uOtter;uniform float uTime,uYaw,uNear,uFar;varying vec3 vWorld;
        float viewDistance(float d){return (uNear*uFar)/(uFar-d*(uFar-uNear));}
        void main(){
          vec2 uv=gl_FragCoord.xy/uResolution;
          vec2 slope=vec2(cos(vWorld.x*.7+uTime*.55)*.45,sin(vWorld.z*.58+uTime*.35)*.35);
          vec2 delta=vWorld.xz-uOtter;
          vec2 local=vec2(cos(uYaw)*delta.x-sin(uYaw)*delta.y,sin(uYaw)*delta.x+cos(uYaw)*delta.y);
          float radius=length(local/vec2(.58,1.12));
          float angle=atan(local.y,local.x);
          // Local surface disturbance expands out from the actual body intersection.
          float wake=sin(radius*23.-uTime*1.5)*exp(-max(0.,radius-1.)*3.)*smoothstep(.85,1.,radius);
          vec2 offset=slope*.005+normalize(delta+vec2(.001))*wake*.0015;
          vec2 warped=clamp(uv+offset,vec2(.001),vec2(.999));
          if(texture2D(uDepth,warped).x<gl_FragCoord.z-.0002)warped=uv;
          vec3 source=texture2D(uScene,warped).rgb;
          vec3 viewDir=normalize(cameraPosition-vWorld);
          float grazing=pow(1.-abs(viewDir.y),5.);
          float thickness=max(0.,viewDistance(texture2D(uDepth,warped).r)-viewDistance(gl_FragCoord.z));
          // Clear surface near the subject; only long paths accumulate appreciable tint.
          float absorption=(1.-exp(-thickness*.018))*.075;
          float nearSurface=1.-smoothstep(12.,29.,distance(cameraPosition.xz,vWorld.xz));
          float surfaceReflection=nearSurface*(.09+grazing*.22);
          vec3 result=mix(source,vec3(.15,.40,.36),absorption+surfaceReflection);
          float rim=exp(-pow((radius-1.12)/.045,2.));
          float breaks=smoothstep(-.15,.55,sin(angle*5.+.5)+sin(angle*9.-uTime*.25)*.3);
          float outer=exp(-pow((radius-(1.35+mod(uTime*.07,.6)))/.035,2.))*.22;
          float contact=(rim*.65+outer)*breaks;
          float meniscus=exp(-pow((radius-1.005)/.027,2.))*.15;
          result*=1.-meniscus;
          result=mix(result,vec3(.55,.78,.68),contact);
          gl_FragColor=vec4(result,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })
    this.water=new T.Mesh(new T.PlaneGeometry(110,110,72,72),material)
    this.water.rotation.x=-Math.PI/2;this.water.position.y=this.waterLevel;this.water.renderOrder=10;this.scene.add(this.water)
  }
  private windmill() {
    const x=-1.7,z=-1.5,base=4.55
    // Cream walls and dark eaves are the only high contrast in the upper half.
    this.box(4.3,1.2,2.3,x,base+.48,z,palette.cream)
    this.box(4.6,.22,2.5,x,base+1.15,z,palette.ink)
    for(const dx of [-1.4,1.25])this.box(.42,.62,.05,x+dx,base+.55,z+1.18,palette.ink)
    const tower=new T.Mesh(new T.CylinderGeometry(.59,.95,4.35,12),this.flat(palette.cream));tower.position.set(x,base+2.13,z);tower.castShadow=tower.receiveShadow=true;this.scene.add(tower)
    for(const [y,r,h] of [[base+.55,.92,.35],[base+2,.8,.48],[base+3.65,.67,.3]]) {
      const ring=new T.Mesh(new T.CylinderGeometry(r,r,h,12),this.flat('#825d49'));ring.position.set(x,y,z);this.scene.add(ring)
    }
    const roof=new T.Mesh(new T.ConeGeometry(.83,.6,6),this.flat(palette.ink));roof.position.set(x,base+4.55,z);this.scene.add(roof)
    this.box(.28,.53,.07,x,base+2.9,z+.74,palette.ink)
    this.rotor.position.set(x,base+3.5,z+1.0);this.scene.add(this.rotor)
    for(let i=0;i<4;i++){
      const sail=new T.Group();sail.rotation.z=i*Math.PI/2+.2;this.rotor.add(sail)
      this.box(.16,2.7,.13,0,1.2,0,palette.ink,sail)
      this.box(.48,1.8,.12,.14,1.7,0,palette.ink,sail)
      for(let j=0;j<5;j++)this.box(.25,.19,.035,.14,.98+j*.31,.08,'#ae9965',sail)
    }
    const hub=new T.Mesh(new T.CylinderGeometry(.18,.18,.3,10),this.flat(palette.cream));hub.rotation.x=Math.PI/2;this.rotor.add(hub)
    // Steps connect the island top and the landing rather than scattered decorations.
    for(let i=0;i<7;i++)this.box(.65,.12,.34,1.3+i*.37,4.2-i*.14,1.8+i*.18,'#747d54')
  }
  private kelp(x:number,_y:number,z:number,height:number,id:number,rand:()=>number,far=false) {
    const color=far?'#638a68':id%2?'#69855a':'#3b6249'
    const material=this.flat(color)
    const depthShader=material.onBeforeCompile.bind(material)
    material.onBeforeCompile=(shader,renderer)=>{
      depthShader(shader,renderer)
      shader.uniforms.uTime=this.kelpUniform
      shader.vertexShader='uniform float uTime;\n'+shader.vertexShader
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.x+=sin(uTime*.55+${(id*.7).toFixed(2)}+position.y*.45)*.13*pow(max(0.,position.y/${height.toFixed(2)}),2.);`)
    }
    material.customProgramCacheKey=()=>`kelp-study-${id}-${height}`
    const group=new T.Group();group.position.set(x,studyBedHeight(x,z),z);group.rotation.y=(rand()-.5)*.9;this.scene.add(group)
    // Each blade grows as one tapered curling ribbon, not a straight pole with flags.
    for(let k=0;k<3;k++){
      const h=height*(k===0?1:.52+rand()*.3),lean=(k-1)*(.8+rand())
      const verts:number[]=[],idx:number[]=[]
      for(let j=0;j<=28;j++){
        const t=j/28,cx=lean*t+Math.sin(t*3.9+id*.2)*t*.55
        const width=Math.pow(Math.sin(Math.PI*t),.8)*(.30+h*.025)*(k===0?1:.75)
        const depth=Math.sin(t*4.6+id)*.80*t,twist=Math.sin(t*3.2+id)*.65
        for(let c=0;c<5;c++){
          const u=(c-2)/2
          verts.push(cx+Math.cos(twist)*width*u,h*t,depth+Math.sin(twist)*width*u+.16*(1-u*u)*Math.sin(Math.PI*t))
        }
        if(j<28)for(let q=0;q<4;q++){const a=j*5+q;idx.push(a,a+5,a+1,a+1,a+5,a+6)}
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();group.add(new T.Mesh(geo,material))
    }
  }
  private animate=()=>{
    if(this.disposed)return
    const now=performance.now(),dt=Math.min(.04,(now-this.last)/1000);this.last=now
    if(!this.paused){this.t+=dt;this.kelpUniform.value=this.t;this.rotor.rotation.z=this.t*.055
      if(this.loaded){
        this.rig.update(this.t,dt,'float',0)
        const p=this.rig.root.position,pose=studyFloatPose(p.x,p.z,this.t)
        p.y=pose.y
        this.rig.root.rotation.z=pose.roll;this.rig.root.rotation.x=pose.pitch
      }
      this.waves.forEach((w,i)=>w.position.y=Math.sin(this.t*.55+i)*.035)
    }
    this.controls.update()
    this.water.material.uniforms.uTime.value=this.t
    this.water.visible=false
    this.renderer.setRenderTarget(this.refraction);this.renderer.render(this.scene,this.camera)
    this.water.visible=true
    this.renderer.setRenderTarget(null);this.renderer.render(this.scene,this.camera)
    this.frame=requestAnimationFrame(this.animate)
  }
  dispose(){this.disposed=true;cancelAnimationFrame(this.frame);this.observer.disconnect();this.controls.dispose();this.refraction.dispose();this.rig.dispose();this.scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Points){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});this.renderer.dispose();this.renderer.domElement.remove()}
}
export default function BayComposition(){
  const host=useRef<HTMLDivElement>(null),scene=useRef<CompositionScene|null>(null)
  const [paused,setPaused]=useState(false),[error,setError]=useState(false)
  useEffect(()=>{if(!host.current)return;try{scene.current=new CompositionScene(host.current,()=>setError(true))}catch{queueMicrotask(()=>setError(true))}return()=>{scene.current?.dispose();scene.current=null}},[])
  return <main className="bay-composition"><header><a href="?birthdays=1&bay=1">fieldwork <span>/ a bay, quietly</span></a><button onClick={()=>{setPaused(!paused);if(scene.current)scene.current.paused=!paused}}>{paused?'Play motion':'Pause motion'}</button></header><div className="bay-composition-frame" ref={host}/>{error&&<p role="alert">The study could not load. Please reload with WebGL enabled.</p>}<footer><span>01 / UNDER THE WATERLINE</span><span>Drag gently to look · one small bay</span></footer></main>
}
