import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';
import { exportRiv, importRiv } from '@openrive/rive/document';
import { properties } from '@openrive/rive/databind';
import { bundleFiles } from '@openrive/rive/bundle';
import { questiePin, questieGeo, GUIDE_MOUTHS, GUIDE_REACTIONS, GUIDE_PROPERTIES } from '../packages/rive/src/templates-questie';

const out='questie-site';
mkdirSync(out,{recursive:true});
for(const template of [questiePin,questieGeo]){
  const doc=template.build();
  const bytes=exportRiv(doc);
  const reread=importRiv(bytes);
  assert.deepEqual(Buffer.from(exportRiv(reread)),Buffer.from(bytes),'Rive byte round-trip');
  const ab=reread.artboards[0]!;
  assert.equal(ab.artboard.props.name,template===questiePin?'Pin':'Geo');
  assert.ok(ab.stateMachines.some(s=>s.props.name==='Guide'));
  const names=properties(reread,ab).map(p=>p.name);
  assert.equal(names.length,13);for(const prop of Object.keys(GUIDE_PROPERTIES))assert.ok(names.includes(prop),'Missing '+prop);
  for(const [mouth] of GUIDE_MOUTHS)assert.ok(ab.animations.some(a=>a.props.name==='Viseme '+mouth));
  for(const [reaction] of GUIDE_REACTIONS)assert.ok(ab.animations.some(a=>a.props.name==='Reaction '+reaction));
  const runtimeFiles=['canvas_advanced.mjs','rive.wasm'].map(name=>({name,data:new Uint8Array(readFileSync(join('apps/web/public/rive',name)))}));
  for(const f of bundleFiles({name:template.id,doc,riv:bytes,runtime:'offline',runtimeVersion:'vendored OpenRive runtime',runtimeFiles})){
    const dest=join(out,template.id,f.name);
    mkdirSync(dirname(dest),{recursive:true});
    writeFileSync(dest,f.data);
  }
  console.log(template.id,bytes.length,'bytes; IDENTICAL round-trip; 8 visemes; 13 reactions; 13 properties');
}
writeFileSync(join(out,'index.html'),readFileSync('questie-preview/index.html'));
writeFileSync(join(out,'studio.js'),readFileSync('questie-preview/studio.js'));
writeFileSync(join(out,'guide-contract.js'),readFileSync('questie-preview/guide-contract.js'));
writeFileSync(join(out,'locked-voice.js'),readFileSync('questie-preview/locked-voice.js'));
console.log('Preview site generated at '+out);
