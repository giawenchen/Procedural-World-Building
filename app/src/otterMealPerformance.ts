import * as T from 'three'
import { createCoastalStone, createCoastalMaterial } from './coastalProps.ts'
import { MEAL, mealBeat } from './otterMealTiming.ts'

const smooth=(a:number,b:number,x:number)=>T.MathUtils.smoothstep(x,a,b)
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
export type MealPhase='rest'|'swim'|'dive'|'forage'|'surface'|'eat'
/** Independent prop ownership, with contact targets in the deformed chest frame.
 * X is the left shoulder; Y points out of the chest, including through a roll.
 * No prop inherits the old Rock bone, which moved inside the prone swimmer.
 */
export class OtterMealPerformance {
  readonly stone=createCoastalStone()
  readonly morsel=new T.Mesh(new T.SphereGeometry(.065,12,8),createCoastalMaterial({colour:'#efd4aa',patch:'#f5e5c5',patchScale:.3}))
  phase:MealPhase='rest'
  time=0
  external=false
  beat='hold'
  foodVisible=false
  strikes=0
  private lastCarry=false
  private catchAt?:T.Vector3
  private catchTime=1
  private lastMealTime=0
  private shellDrop?:T.Vector3
  private shellDropQ?:T.Quaternion
  private shellDropAt=0
  private root:T.Group
  readonly food:T.Group
  private lid:T.Group
  constructor(root:T.Group,food:T.Group,lid:T.Group){
    this.root=root;this.food=food;this.lid=lid
    root.add(this.stone,food,this.morsel)
    this.stone.name='Held tool stone';this.food.name='Carried meal';this.morsel.name='Clam meat'
    this.stone.scale.setScalar(.52);food.scale.setScalar(.7);this.morsel.visible=false
    this.morsel.castShadow=true
  }
  collectAt(target:T.Vector3|null){this.catchAt=target?.clone();this.catchTime=0}
  reset(){this.lastCarry=false;this.catchAt=undefined;this.catchTime=1;this.shellDrop=undefined;this.lastMealTime=0;this.phase='rest';this.time=0;this.external=false;this.beat='hold';this.strikes=0}
  setPhase(phase:MealPhase,time:number){if(this.phase==='eat'&&phase==='rest'&&this.time>=MEAL.groom)this.lastMealTime=MEAL.rub;this.phase=phase;this.time=time;this.external=true}
  update(dt:number,carrying:boolean,reach:T.Vector3|null,mode:string){
    if(!this.external){if(mode==='eat'){if(this.phase!=='eat')this.time=0;this.phase='eat';this.time+=dt}else{const next=mode==='forage'?'forage':mode==='swim'||mode==='dive'?'swim':'rest';if(next!==this.phase)this.time=0;this.phase=next;this.time+=dt}}
    this.root.updateMatrixWorld(true)
    const bone=(n:string)=>this.root.getObjectByName(n)!
    const point=(n:string)=>bone(n).getWorldPosition(new T.Vector3())
    const chest=point('Chest'),left=point('UpperArmL').sub(point('UpperArmR')).normalize()
    const forward=chest.clone().sub(point('Belly')).normalize(),out=new T.Vector3().crossVectors(forward,left).normalize()
    forward.crossVectors(left,out).normalize()
    const scale=.7*this.root.scale.x
    const world=(p:T.Vector3)=>chest.clone().addScaledVector(left,p.x*scale).addScaledVector(out,p.y*scale).addScaledVector(forward,p.z*scale)
    const frameQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(left,out,forward))
    const rootQ=this.root.getWorldQuaternion(new T.Quaternion()).invert()
    const place=(object:T.Object3D,p:T.Vector3,q=frameQ)=>{object.position.copy(this.root.worldToLocal(p.clone()));object.quaternion.copy(rootQ).multiply(q)}
    const shellHand=v(-.36,.32,.10),stoneHand=v(.35,.32,.10),shellBelly=v(-.08,.32,-.17),stoneBelly=v(.20,.29,-.28)
    let shell=shellHand.clone(),stone=stoneHand.clone(),rightTarget:T.Vector3|undefined,leftTarget:T.Vector3|undefined
    this.beat=this.phase==='eat'?mealBeat(this.time):this.phase==='rest'?(this.lastMealTime>=MEAL.rub?'sleep':'hold'):this.phase==='surface'?'carry':this.phase
    this.strikes=0
    let open=0,meat=false,meatPosition:T.Vector3|undefined
    const t=this.time
    if(this.phase==='eat'){
      this.lastMealTime=t
      shell.lerp(shellBelly,smooth(MEAL.settle,MEAL.place,t))
      if(t>=MEAL.place&&t<MEAL.knock){
        const k=(t-MEAL.place)/1.3,cycle=Math.min(2,Math.floor(k)),u=k-cycle
        // Slow lift, swift contact, then a short held impact. Three readable blows.
        const height=u<.48?smooth(0,.48,u):1-smooth(.48,.67,u)
        const impact=shellBelly.clone().add(v(.13,.095,.035))
        stone.copy(impact).lerp(v(.35,.49,.02),height)
        stone.lerp(stoneHand,1-smooth(0,.25,k))
        this.strikes=cycle+(u>=.67?1:0)
      } else if(t>=MEAL.knock){
        this.strikes=3
        stone.copy(v(.05,.415,-.135)).lerp(stoneBelly,smooth(MEAL.knock,MEAL.open,t))
        open=smooth(MEAL.knock+.1,MEAL.open,t)
      }
      rightTarget=world(shell.clone().add(v(-.12,.025,.15)))
      if(t>=MEAL.open&&t<MEAL.eat){
        const u=((t-MEAL.open)/1.5)%1
        // Pick the exposed morsel, bring it to the mouth, pause, and return.
        const lift=u<.5?smooth(.08,.44,u):1-smooth(.68,.98,u)
        const lip=point('Head').addScaledVector(forward,.10*scale).addScaledVector(out,.13*scale).addScaledVector(left,-.12*scale)
        rightTarget=world(shellBelly.clone().add(v(-.02,.09,.18))).lerp(lip,lift)
        meat=u<.70;this.morsel.scale.setScalar(1-smooth(.60,.70,u));meatPosition=rightTarget.clone().addScaledVector(out,.025)
        leftTarget=world(v(.32,.30,.10))
      }
      if(t>=MEAL.eat){
        const release=smooth(MEAL.eat,MEAL.eat+.55,t)
        shell.copy(shellBelly).lerp(v(-.48,.27,.13),release)
        rightTarget=world(shell.clone().add(v(-.10,.035,0)))
      }
      if(t>=MEAL.discard&&t<MEAL.groom){
        const u=(t-MEAL.discard)/1.1,stroke=u%1
        const sweep=stroke<.72?smooth(0,.72,stroke):1-smooth(.72,1,stroke)
        const crown=point('Head').addScaledVector(out,(.36-.13*sweep)*scale).addScaledVector(forward,(.04-.28*sweep)*scale)
        // One paw smooths crown to nape; the other steadies the stone on the belly.
        rightTarget=world(v(-.48,.30,.13)).lerp(crown.addScaledVector(left,-.17*scale),smooth(MEAL.discard,MEAL.discard+.3,t))
        leftTarget=world(v(.32,.30,.10))
      }
      if(t>=MEAL.groom){
        const pull=smooth(MEAL.groom,MEAL.groom+.7,t)
        stone.copy(stoneBelly).lerp(v(.02,.35,.12),pull)
        const rub=Math.sin((t-MEAL.groom)*Math.PI*3)*.025*smooth(MEAL.groom+.7,MEAL.groom+1,t)*(1-smooth(MEAL.rub-.5,MEAL.rub,t))
        leftTarget=world(stone.clone().add(v(.15,.03,.21-.14*pull+rub)));rightTarget=world(stone.clone().add(v(-.15,.03,.21-.14*pull-rub)))
      }
    } else if(this.phase==='rest'){
      stone.copy(v(.02,.35,.12));leftTarget=world(stone.clone().add(v(.15,.03,.07)));rightTarget=world(stone.clone().add(v(-.15,.03,.07)))
    }
    const stoneWorld=world(stone)
    // Stone mesh has its base at zero; place the left paw around its outer edge.
    leftTarget??=stoneWorld.clone().addScaledVector(left,.10*scale).addScaledVector(out,.025*scale).addScaledVector(forward,.10*scale)
    place(this.stone,stoneWorld)
    this.stone.visible=true
    if(carrying&&!this.lastCarry){if(reach)this.catchAt=reach.clone();this.catchTime=0;this.shellDrop=undefined}
    this.lastCarry=carrying;this.catchTime=Math.min(1,this.catchTime+dt/.85)
    let shellWorld=world(shell)
    if(this.catchAt&&this.catchTime<1)shellWorld.lerp(this.catchAt,1-smooth(0,1,this.catchTime))
    if(this.phase==='forage'&&reach)rightTarget=reach.clone().addScaledVector(left,-.16*this.root.scale.x)
    else if(carrying&&this.phase!=='eat')rightTarget=shellWorld.clone().addScaledVector(left,-T.MathUtils.lerp(.16*this.root.scale.x,.10*scale,smooth(0,1,this.catchTime))).addScaledVector(out,.035*scale)
    const drop=this.phase==='eat'&&t>MEAL.eat+.55
    if(drop){
      if(!this.shellDrop){this.shellDrop=shellWorld.clone();this.shellDropQ=frameQ.clone();this.shellDropAt=t}
      const falling=t-this.shellDropAt
      shellWorld.copy(this.shellDrop).addScaledVector(left,-Math.min(.6,falling*.20)).add(new T.Vector3(0,-.18*falling-.12*falling*falling,0))
    }
    const shellPresent=this.phase==='eat'?t<MEAL.discard+.7:carrying
    this.food.visible=shellPresent;this.foodVisible=shellPresent
    place(this.food,shellWorld,drop?this.shellDropQ!:frameQ)
    this.lid.rotation.x=-open*1.12
    this.morsel.visible=meat
    if(meatPosition)place(this.morsel,meatPosition)
    return {L:leftTarget,R:rightTarget,weight:this.phase==='forage'?smooth(0,.65,this.time):1}
  }
}
