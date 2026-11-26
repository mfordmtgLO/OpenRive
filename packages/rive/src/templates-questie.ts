// Original Pin/Geo starter rig authored with OpenRive's native document API.
// All drawing coordinates are in a 128x136 logical artboard.
import { addAnimation, addDataProperty, addGroup, addKeyframes, addPath, addShape, addState, addStateMachine, addTransition, applyThemeColor, defineColor } from './api';
import { newDoc, newLayer, obj } from './factory';
import { encodePath, findProperty } from './databind';
import type { CoreObj } from './document';
import type { Template } from './templates';

export const GUIDE_REACTIONS = [
  ['ready', '#24e3ca'], ['thinking', '#ba9cfa'], ['listening', '#71cdfc'],
  ['favorite', '#ff6484'], ['pricedrop', '#ffad4a'], ['newhome', '#ffd565'],
  ['traveling', '#55a9ff'], ['arrived', '#63eab2'], ['achievement', '#ffd565'],
  ['guide', '#86d9ff'], ['lookout', '#24e3ca'], ['ponder', '#ba9cfa'], ['speaking', '#86d9ff'],
] as const;
export const GUIDE_MOUTHS = [
  ['rest', 7, 1.4, 0, 0], ['MBP', 7, 0.65, 0, 0], ['AI', 7.5, 5.1, 0, 1],
  ['E', 9.5, 2.6, 1, 0], ['OU', 3.9, 5.3, 0, 0], ['FV', 8, 1.9, 1, 0],
  ['THL', 6.3, 3.5, 1, 1], ['teeth', 8.7, 2, 1, 0],
] as const;

export const GUIDE_PROPERTIES = {
  lookX:0,lookY:0,headX:0,headY:0,blink:0,mouthOpen:1.4/6,mouthWide:.7,teeth:0,tongue:0,breath:0,emotion:0,speaking:0,mouthShape:0,
} as const;
type GuideProperty=keyof typeof GUIDE_PROPERTIES;

function guide(name: 'Pin' | 'Geo') {
  const doc = newDoc(name);
  const ab = doc.artboards[0]!;
  ab.artboard.props.width = 128;
  ab.artboard.props.height = 136;
  ab.animations = [];
  ab.stateMachines = [];
  for(const [name,value] of Object.entries(GUIDE_PROPERTIES))addDataProperty(doc,{name,type:'number',value,viewModel:'GuideVM'});
  // The native Rive stream associates consecutive DataBindContext objects
  // with the preceding component. Install these after all drawing operations,
  // since later insertions can otherwise separate a bind from its owner.
  const pending:Array<{target:CoreObj,propertyKey:number,source:GuideProperty}>=[];
  const bind=(target:CoreObj,propertyKey:number,source:GuideProperty)=>pending.push({target,propertyKey,source});
  const pin = name === 'Pin';
  const base = pin ? '#e95d65' : '#159f9d';
  const edge = pin ? '#a6324e' : '#116477';
  const hi = pin ? '#ffb5aa' : '#9cf5df';
  defineColor(doc, 'Background', '#101d2a');
  applyThemeColor(doc, ab.artboard.id, 'Background');
  defineColor(doc, 'Shell', base);
  defineColor(doc, 'Shell Edge', edge);
  defineColor(doc, 'Shell Light', hi);
  const g = (name: string, x: number, y: number, parent?: string) => addGroup(doc, {name, x, y, parent});
  const e = (name: string, x: number, y: number, width: number, height: number, fill: string, parent?: string) =>
    addShape(doc, {name, kind:'ellipse', x, y, width, height, fill, parent});
  const r = (name: string, x: number, y: number, width: number, height: number, fill: string, cornerRadius: number, parent?: string) =>
    addShape(doc, {name, kind:'rectangle', x, y, width, height, fill, cornerRadius, parent});
  const theme = (name: string, color: string) => applyThemeColor(doc, name, color);
  // A scaled parent and inverse-scaled child convert normalized positions
  // to drawing units while leaving artwork size unchanged. No legacy inputs.
  const shift=(name:string,parent:string,xf:number,yf:number,x?:GuideProperty,y?:GuideProperty)=>{
    const wrapper=g(name+' units',0,0,parent);wrapper.props.scaleX=xf;wrapper.props.scaleY=yf;
    const delta=g(name+' delta',0,0,name+' units');
    if(x)bind(delta,13,x);if(y)bind(delta,14,y);
    const art=g(name+' artwork',0,0,name+' delta');art.props.scaleX=1/xf;art.props.scaleY=1/yf;
    return name+' artwork';
  };
  const moving=(name:string,xf:number,yf:number,head=false)=>{
    g(name+' parallax',64,70);
    const breathed=shift(name+' breath',name+' parallax',1,.65,undefined,'breath');
    const parent=head?shift(name+' head',breathed,xf,yf,'headX','headY'):breathed;
    g(name+' motion',0,0,parent);
  };
  // Ordered back-to-front; OpenRive inserts new drawables in front of older ones.
  e('Ground shadow',64,119,86,12,'#09161c99');
  moving('Body',1,1);
  for (const [side,x] of [['L',-23],['R',22]] as const) {
    e('Foot '+side,x,33,26,16,edge,'Body motion');
    e('Foot highlight '+side,x,31,22,12,base,'Body motion');
    theme('Foot highlight '+side,'Shell');
  }
  const backpack=shift('Backpack parallax','Body motion',-2.2,1,'headX');
  r('Backpack',30,3,22,31,'#b98245',10,backpack);
  r('Backpack strap',30,-4,13,2,'#ffe2a0',1,backpack);
  for(const [side,x,rotation] of [['L',-40,20],['R',40,-20]] as const) {
    g('Arm '+side,x,4,'Body motion');
    const arm=e('Arm shell '+side,0,2,17,22,base,'Arm '+side);
    arm.props.rotation=rotation*Math.PI/180;
    theme('Arm shell '+side,'Shell');
  }
  moving('Head',1.7,.8,true);
  r('Antenna',0,-47,7,22,edge,3.5,'Head motion');
  e('Halo',0,-55,24,24,'#24e3ca33','Head motion');
  e('Beacon',0,-55,17,17,'#24e3ca','Head motion');
  e('Beacon highlight',-2,-58,6,6,'#eafff7','Head motion');
  if(pin) {
    addPath(doc,{parent:'Head motion',name:'Shell',fill:base,stroke:edge,strokeWidth:1.7,points:[
      {x:0,y:-40,inX:-27,inY:0,outX:27,outY:0},
      {x:35,y:-2,inX:4,inY:-21,outX:-3,outY:17},
      {x:0,y:42,inX:17,inY:-21,outX:-17,outY:-21},
      {x:-35,y:-2,inX:3,inY:17,outX:-4,outY:-21},
    ]});
  } else {
    addShape(doc,{parent:'Head motion',name:'Shell',kind:'ellipse',x:0,y:-2,width:74,height:78,fill:base,stroke:edge,strokeWidth:1.7});
  }
  theme('Shell','Shell');
  e('Shell sheen',-12,-26,37,10,hi,'Head motion').props.opacity=.48;
  theme('Shell sheen','Shell Light');
  // Separate face plane and pointer target create a small differential shift.
  moving('Face',3.8,2,true);
  for(const [side,x] of [['L',-15],['R',15]] as const) {
    addPath(doc,{parent:'Face motion',name:'Brow '+side,x,y:-26,closed:false,fill:null,stroke:edge,strokeWidth:2,points:[{x:-7,y:0,outX:3,outY:-4},{x:7,y:0,inX:-3,inY:-4}]});
    g('Eye '+side,x,-13,'Face motion');
    e('Sclera '+side,0,0,18,20,'#fff9ed','Eye '+side);
    const pupil=shift('Pupil '+side,'Eye '+side,3.25,2.4,'lookX','lookY');
    e('Iris '+side,0,1,11,13.4,'#263f4d',pupil);
    e('Eye glint '+side,-1.8,-2,4,4,'#ffffff',pupil);
    e('Eye glint small '+side,2,3.5,1.6,1.6,'#a8d2dc',pupil);
    const lid=g('Lid '+side,0,0,'Eye '+side);lid.props.scaleY=0;
    e('Lid cover '+side,0,0,18.7,20.7,base,'Lid '+side);theme('Lid cover '+side,'Shell');
    r('Closed eye '+side,0,0,13,1.6,edge,.8,'Lid '+side);
    bind(lid,17,'blink');
  }
  e('Cheek L',-25,-1,12,6,'#ff9ca6aa','Face motion');
  e('Cheek R',25,-1,12,6,'#ff9ca6aa','Face motion');
  // One native mouth silhouette: a continuous deformation of the same
  // geometry, not multiple opacity-swapped silhouettes.
  const mouth=g('Mouth rig',0,3,'Face motion');
  mouth.props.scaleX=GUIDE_PROPERTIES.mouthWide;mouth.props.scaleY=GUIDE_PROPERTIES.mouthOpen;
  bind(mouth,16,'mouthWide');bind(mouth,17,'mouthOpen');
  e('Mouth cavity',0,0,20,12,'#512b3b','Mouth rig');
  const teeth=r('Mouth teeth',0,-2.2,11.5,2.8,'#fff6eb',1.4,'Mouth rig');teeth.props.opacity=0;bind(teeth,18,'teeth');
  const tongue=e('Mouth tongue',0,2.6,10.5,3.5,'#f28a9d','Mouth rig');tongue.props.opacity=0;bind(tongue,18,'tongue');
  for(const [side,x] of [['L',-25],['R',25]] as const){
    const blush=e('Speech blush '+side,x,-1,12,6,'#ffc6cc66','Face motion');blush.props.opacity=0;bind(blush,18,'speaking');
  }
  const key=(animation:string,object:string,property:string,keys:Parameters<typeof addKeyframes>[1]['keys'])=>addKeyframes(doc,{animation,object,property,keys});
  const pose=(animation:string,object:string,property:string,value:number|string)=>key(animation,object,property,[{frame:0,value}]);
  addAnimation(doc,{name:'Breathe',duration:4,loop:'loop'});
  // Host drives breath and blink via GuideVM. This neutral native timeline
  // leaves their bound transforms untouched (no duplicate animation).
  key('Breathe','Ground shadow','scaleX',[{time:0,value:1},{time:4,value:1}]);
  addAnimation(doc,{name:'Blink',duration:4.6,loop:'loop'});
  for(const side of ['L','R']) key('Blink','Eye '+side,'scaleY',[{frame:0,value:1},{frame:157,value:1},{frame:162,value:.06},{frame:169,value:1},{frame:276,value:1}]);
  const sm=addStateMachine(doc,{name:'Guide'});
  sm.children!.find(c=>c.type==='StateMachineLayer')!.props.name='Idle';
  const layer=(name:string)=>{sm.children!.push(newLayer(name));};
  const start=(layer:string,animation:string)=>{addState(doc,{stateMachine:'Guide',layer,animation});addTransition(doc,{stateMachine:'Guide',layer,from:'entry',to:animation});};
  start('Idle','Breathe');
  // Each property switches a dedicated layer, so speech never interrupts blinking or breathing.
  function poses(layerName:string,property:string,names:string[],durationMs:number) {
    layer(layerName);
    for(const animation of names) addState(doc,{stateMachine:'Guide',layer:layerName,animation});
    addTransition(doc,{stateMachine:'Guide',layer:layerName,from:'entry',to:names[0]!});
    for(const from of names) for(const [i,to] of names.entries()) if(from!==to)
      addTransition(doc,{stateMachine:'Guide',layer:layerName,from,to,durationMs,conditions:[{property,value:i}]});
  }
  const mouths=GUIDE_MOUTHS.map(m=>'Viseme '+m[0]);
  // Named editorial reference poses remain available as timelines. The live
  // state machine reads the continuous view-model properties directly.
  for(const [i,animation] of mouths.entries()){
    addAnimation(doc,{name:animation,duration:.12,loop:'oneShot'});
    const [,rx,ry,teeth,tongue]=GUIDE_MOUTHS[i]!;
    pose(animation,'Mouth rig','scaleX',rx/10);pose(animation,'Mouth rig','scaleY',ry/6);
    pose(animation,'Mouth teeth','opacity',teeth);pose(animation,'Mouth tongue','opacity',tongue);
  }
  const reactions=GUIDE_REACTIONS.map(r=>'Reaction '+r[0]);
  for(const [i,animation] of reactions.entries()){
    addAnimation(doc,{name:animation,duration:.25,loop:'oneShot'});
    pose(animation,'Beacon','fill',GUIDE_REACTIONS[i]![1]);
    pose(animation,'Halo','fill',GUIDE_REACTIONS[i]![1]+'33');
    const tilt=[1,11].includes(i)?-3:[4,5,8].includes(i)?2:0;
    for(const node of ['Head motion','Face motion']) pose(animation,node,'rotationDegrees',tilt);
    pose(animation,'Arm R','rotationDegrees',[7,8,9].includes(i)?-22:0);
  }
  poses('Emotion','emotion',reactions,220);
  // Rive component property keys: x=13, y=14, scaleX=16, scaleY=17, opacity=18.
  // MouthShape is intentionally diagnostic; it must not override live morphs.
  for(const target of new Set(pending.map(b=>b.target))){
    const index=ab.objects.indexOf(target);
    if(index<0)throw Error('Binding target missing: '+target.id);
    const binds=pending.filter(b=>b.target===target).map(b=>{
      const source=findProperty(doc,ab,b.source);
      if(!source)throw Error('Missing GuideVM property '+b.source);
      return obj('DataBindContext',{propertyKey:b.propertyKey,sourcePathIds:encodePath([source.viewModelIndex,source.index])});
    });
    ab.objects.splice(index+1,0,...binds);
  }
  return doc;
}
export const questiePin:Template={id:'questie-pin',name:'Questie Pin',description:'Coral home guide with independently layered native expressions and 2.5D pointer parallax.',learn:['Native data properties','Speech visemes','Independent reaction layers'],build:()=>guide('Pin')};
export const questieGeo:Template={id:'questie-geo',name:'Questie Geo',description:'Teal home guide with independently layered native expressions and 2.5D pointer parallax.',learn:['Native data properties','Speech visemes','Independent reaction layers'],build:()=>guide('Geo')};
