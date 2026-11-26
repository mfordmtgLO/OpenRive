// Original Pin/Geo starter rig authored with OpenRive's native document API.
// All drawing coordinates are in a 128x136 logical artboard.
import { addAnimation, addDataProperty, addDistanceConstraint, addGroup, addKeyframes, addListener, addPath, addShape, addState, addStateMachine, addTransition, applyThemeColor, defineColor } from './api';
import { newDoc, newLayer } from './factory';
import { moveBefore } from './ops';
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

function guide(name: 'Pin' | 'Geo') {
  const doc = newDoc(name);
  const ab = doc.artboards[0]!;
  ab.artboard.props.width = 128;
  ab.artboard.props.height = 136;
  ab.animations = [];
  ab.stateMachines = [];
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
  g('Anchor', 64, 70);
  // Ordered back-to-front; OpenRive inserts new drawables in front of older ones.
  e('Ground shadow',64,119,86,12,'#09161c99');
  g('Body parallax',64,70);
  addDistanceConstraint(doc,{object:'Body parallax',target:'Anchor',distance:0,strength:.97});
  g('Body motion',0,0,'Body parallax');
  for (const [side,x] of [['L',-23],['R',22]] as const) {
    e('Foot '+side,x,33,26,16,edge,'Body motion');
    e('Foot highlight '+side,x,31,22,12,base,'Body motion');
    theme('Foot highlight '+side,'Shell');
  }
  r('Backpack',30,3,22,31,'#b98245',10,'Body motion');
  r('Backpack strap',30,-4,13,2,'#ffe2a0',1,'Body motion');
  for(const [side,x,rotation] of [['L',-40,20],['R',40,-20]] as const) {
    g('Arm '+side,x,4,'Body motion');
    const arm=e('Arm shell '+side,0,2,17,22,base,'Arm '+side);
    arm.props.rotation=rotation*Math.PI/180;
    theme('Arm shell '+side,'Shell');
  }
  g('Head parallax',64,70);
  addDistanceConstraint(doc,{object:'Head parallax',target:'Anchor',distance:0,strength:.94});
  g('Head motion',0,0,'Head parallax');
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
  g('Face parallax',64,70);
  addDistanceConstraint(doc,{object:'Face parallax',target:'Anchor',distance:0,strength:.90});
  g('Face motion',0,0,'Face parallax');
  for(const [side,x] of [['L',-15],['R',15]] as const) {
    addPath(doc,{parent:'Face motion',name:'Brow '+side,x,y:-26,closed:false,fill:null,stroke:edge,strokeWidth:2,points:[{x:-7,y:0,outX:3,outY:-4},{x:7,y:0,inX:-3,inY:-4}]});
    g('Eye '+side,x,-13,'Face motion');
    e('Sclera '+side,0,0,18,20,'#fff9ed','Eye '+side);
    g('Pupil '+side,0,0,'Eye '+side);
    e('Iris '+side,0,1,11,13.4,'#263f4d','Pupil '+side);
    e('Eye glint '+side,-1.8,-2,4,4,'#ffffff','Pupil '+side);
    e('Eye glint small '+side,2,3.5,1.6,1.6,'#a8d2dc','Pupil '+side);
  }
  e('Cheek L',-25,-1,12,6,'#ff9ca6aa','Face motion');
  e('Cheek R',25,-1,12,6,'#ff9ca6aa','Face motion');
  // Eight individually authored, independently switchable native mouth targets.
  for(const [i,[label,rx,ry,teeth,tongue]] of GUIDE_MOUTHS.entries()) {
    const mouth=g('Mouth '+label,0,3,'Face motion');
    mouth.props.opacity=i===0?1:0;
    e('Lips '+label,0,0,rx*2,ry*2,'#512b3b','Mouth '+label);
    if(teeth) r('Teeth '+label,0,-ry*.38,rx*1.15,Math.max(.7,ry*.48),'#fff6eb',.6,'Mouth '+label);
    if(tongue) e('Tongue '+label,0,ry*.42,rx*1.05,ry*.62,'#f28a9d','Mouth '+label);
  }
  const key=(animation:string,object:string,property:string,keys:Parameters<typeof addKeyframes>[1]['keys'])=>addKeyframes(doc,{animation,object,property,keys});
  const pose=(animation:string,object:string,property:string,value:number|string)=>key(animation,object,property,[{frame:0,value}]);
  addAnimation(doc,{name:'Breathe',duration:4,loop:'loop'});
  for(const node of ['Body motion','Head motion','Face motion']) {
    key('Breathe',node,'y',[{time:0,value:0},{time:2,value:-.65},{time:4,value:0}]);
  }
  addAnimation(doc,{name:'Blink',duration:4.6,loop:'loop'});
  for(const side of ['L','R']) key('Blink','Eye '+side,'scaleY',[{frame:0,value:1},{frame:157,value:1},{frame:162,value:.06},{frame:169,value:1},{frame:276,value:1}]);
  const sm=addStateMachine(doc,{name:'Guide'});
  sm.children!.find(c=>c.type==='StateMachineLayer')!.props.name='Idle';
  const layer=(name:string)=>{sm.children!.push(newLayer(name));};
  const start=(layer:string,animation:string)=>{addState(doc,{stateMachine:'Guide',layer,animation});addTransition(doc,{stateMachine:'Guide',layer,from:'entry',to:animation});};
  start('Idle','Breathe'); layer('Blink');start('Blink','Blink');
  addDataProperty(doc,{name:'mouthShape',type:'number',value:0,viewModel:'GuideVM'});
  addDataProperty(doc,{name:'emotion',type:'number',value:0,viewModel:'GuideVM'});
  addDataProperty(doc,{name:'lookX',type:'number',value:0,viewModel:'GuideVM'});
  addDataProperty(doc,{name:'lookY',type:'number',value:0,viewModel:'GuideVM'});
  // Each property switches a dedicated layer, so speech never interrupts blinking or breathing.
  function poses(layerName:string,property:string,names:string[],durationMs:number) {
    layer(layerName);
    for(const animation of names) addState(doc,{stateMachine:'Guide',layer:layerName,animation});
    addTransition(doc,{stateMachine:'Guide',layer:layerName,from:'entry',to:names[0]!});
    for(const from of names) for(const [i,to] of names.entries()) if(from!==to)
      addTransition(doc,{stateMachine:'Guide',layer:layerName,from,to,durationMs,conditions:[{property,value:i}]});
  }
  const mouths=GUIDE_MOUTHS.map(m=>'Viseme '+m[0]);
  for(const [i,animation] of mouths.entries()){
    addAnimation(doc,{name:animation,duration:.12,loop:'oneShot'});
    for(const [j,[label]] of GUIDE_MOUTHS.entries()) pose(animation,'Mouth '+label,'opacity',i===j?1:0);
  }
  poses('Speech','mouthShape',mouths,45);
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
  // Quantized gaze with independently blended horizontal/vertical properties:
  // 0 = center, 1 = negative, 2 = positive. Pointer parallax is native.
  for(const [axis,property,dim] of [['X','lookX','x'],['Y','lookY','y']] as const){
    const names=['Center','Negative','Positive'].map(p=>'Gaze '+axis+' '+p);
    for(const [i,animation] of names.entries()){
      addAnimation(doc,{name:animation,duration:.14,loop:'oneShot'});
      for(const side of ['L','R']) pose(animation,'Pupil '+side,dim,i===0?0:(i===1?-1:1)*(axis==='X'?2.4:1.8));
    }
    poses('Gaze '+axis,property,names,120);
  }
  const hit=addShape(doc,{kind:'rectangle',name:'Pointer hit area',x:64,y:68,width:128,height:136,fill:'#ffffff00'});
  moveBefore(ab,hit.id,null,ab.artboard.id);
  addListener(doc,{stateMachine:'Guide',target:hit.id,event:'move',name:'Native head parallax',actions:[{alignTarget:'Body parallax'},{alignTarget:'Head parallax'},{alignTarget:'Face parallax'}]});
  return doc;
}
export const questiePin:Template={id:'questie-pin',name:'Questie Pin',description:'Coral home guide with independently layered native expressions and 2.5D pointer parallax.',learn:['Native data properties','Speech visemes','Independent reaction layers'],build:()=>guide('Pin')};
export const questieGeo:Template={id:'questie-geo',name:'Questie Geo',description:'Teal home guide with independently layered native expressions and 2.5D pointer parallax.',learn:['Native data properties','Speech visemes','Independent reaction layers'],build:()=>guide('Geo')};
