import { getHostCharacterProfile } from './characterLibrary.js';
const MOTIONS=['slow-push-in','pan-left','slow-pull-out','pan-right','drift-up','drift-down'];
const TRANSITIONS=['Fade in','Wipe left','Slide left','Cross dissolve','Zoom through','Wipe up','Flash','Wipe right'];
const STOP=new Set(['about','after','again','also','been','before','being','could','does','each','from','have','into','just','more','most','much','must','only','other','over','same','some','such','than','that','them','then','there','these','they','this','those','through','under','very','what','when','where','which','while','with','would','your','their','will','were','have','here','today','next','first','second','look','read','check']);
const rules=[
 {re:/\b(supreme court|court|judge|lawsuit|appeal|hearing|ruling|litigation|plaintiff|defendant)\b/i,visual:'COURTROOM / COURTHOUSE CONTEXT',asset:'Authentic courthouse exterior or courtroom establishing footage; rights and date must be verified',direction:'Start on a wide establishing frame, then a restrained 2.5D push toward architectural detail. Use only authentic, correctly identified court footage; otherwise label as illustrative context.',overlay:'chapter-card',sfx:'Soft low cinematic impact'},
 {re:/\b(irs|ftc|federal trade commission|government|agency|official|notice|filing|document|section|act|statute|regulation|law)\b/i,visual:'OFFICIAL DOCUMENT / SOURCE PAGE',asset:'Exact official agency page or primary-source PDF; show its real URL and publication date after verification',direction:'Show the real source page full-frame. Keep the source URL legible in a slim lower bar. Highlight only the exact relevant sentence in blue; no circles, arrows, invented pages or altered quotations.',overlay:'source-card',sfx:'Subtle paper movement'},
 {re:/\b(\$\s?\d|dollar|money|tax|income|payment|refund|cost|price|fee|million|billion|thousand|loan|insurance|premium|benefit)\b/i,visual:'FINANCIAL DATA / NUMBER VISUAL',asset:'Clean data visualization built only from figures explicitly present in verified source material',direction:'Use a restrained animated number build with clear units and a source footnote. Do not infer missing amounts or create unsupported comparisons.',overlay:'stat-card',sfx:'Soft restrained UI tick'},
 {re:/\b(date|deadline|effective|starts|begins|ends|year|month|timeline|202[0-9])\b/i,visual:'LEGAL TIMELINE / EFFECTIVE DATE',asset:'Minimal animated timeline with verified dates only',direction:'Reveal one date at a time on a clean horizontal timeline. Animate the marker and label smoothly; distinguish announcement date from effective date.',overlay:'chapter-card',sfx:'Soft transition whoosh'},
 {re:/\b(eligible|eligibility|qualify|qualifies|who can|who is covered|applies to|exempt|exception|requirement)\b/i,visual:'ELIGIBILITY / WHO IS COVERED',asset:'Simple editorial eligibility flowchart using only verified criteria',direction:'Build a two- or three-step decision path. Keep each step on screen long enough to read and avoid implying an individual qualifies.',overlay:'lower-third',sfx:'Quiet interface tap'},
 {re:/\b(warning|scam|fraud|fake|risk|danger|avoid|unfamiliar|promise|claim|claims|apply|file)\b/i,visual:'PRACTICAL CHECK / CONSUMER WARNING',asset:'Authentic everyday paperwork or neutral consumer-context footage; avoid depicting unverified incidents',direction:'Use a grounded close-up and a clear checklist reveal. Keep the tone calm and factual; no alarmist red graphics or fabricated evidence.',overlay:'lower-third',sfx:'Soft muted impact'},
 {re:/\b(step|process|how to|first|next|finally|submit|send|keep|record|compare|verify|confirm)\b/i,visual:'STEP-BY-STEP PROCESS',asset:'Clean process animation or authentic paperwork close-up',direction:'Reveal one action per beat with a subtle lateral camera move and a small progress indicator. Keep the action verb visually dominant.',overlay:'lower-third',sfx:'Soft UI tap'}
];
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function keywords(text){
 return [...new Set((clean(text).toLowerCase().match(/[a-z0-9$%]{3,}/g)||[]).filter(w=>!STOP.has(w)))].slice(0,5);
}
function pickRule(text,index){
 return rules.find(r=>r.re.test(text))||[
  {visual:'REAL-WORLD CONTEXT B-ROLL',asset:'Authentic contextual B-roll matched to the narration; verify source, date and usage rights',direction:'Use a natural medium or wide shot with visible environmental motion. Avoid generic stock clichés and label any illustrative reenactment.',overlay:'none',sfx:'None'},
  {visual:'EDITORIAL EXPLAINER GRAPHIC',asset:'Original restrained 2D explainer graphic based only on the narration',direction:'Animate one concept at a time with clean typography, depth and continuous subtle movement; no fake documents or AI-looking people.',overlay:'none',sfx:'Soft transition whoosh'},
  {visual:'DETAIL / DOCUMENTARY INSERT',asset:'Authentic close-up detail relevant to the spoken point; rights must be verified',direction:'Use a purposeful macro detail, gentle parallax and a clean match cut into the next beat.',overlay:'none',sfx:'Subtle paper movement'}
 ][index%3];
}
function shortCaption(text){
 const words=clean(text).split(' ');
 if(words.length<=10&&text.length<=58)return clean(text);
 const important=keywords(text);
 const chosen=important.slice(0,5);
 return chosen.length?chosen.join(' · '):words.slice(0,8).join(' ');
}
export function applyLocalAutoEdit(scenes=[],style=''){
 const styleText=clean(style).toLowerCase();
 const documentary=/documentary|legaleagle|legal eagle|cinematic|professional/.test(styleText);
 const referenceLook=/emerald|forest.green|2\.5d|reference.inspired|green grid/.test(styleText);
 return scenes.map((scene,index)=>{
  const narration=clean(scene.narration);
  const rule=pickRule(narration,index);
  const terms=keywords(narration);
  const character=getHostCharacterProfile();
  const motion=MOTIONS[index%MOTIONS.length];
  const isSource=rule.visual.includes('DOCUMENT')||rule.visual.includes('SOURCE');
  const isProcess=!isSource&&/\\b(step|process|apply|application|appeal|claim|eligib|deadline|submit|review)\\b/i.test(narration);
  const overlayText=rule.overlay==='stat-card'?terms.slice(0,3).join(' '):rule.overlay==='key-quote'?narration.slice(0,88):'';
  const direction=rule.direction+(documentary?' Keep cuts clean and decisive, with a subtle continuous camera move and restrained navy/graphite visual treatment.':'');
  return {
   ...scene,
   visual:rule.visual,
   character,
   characterAssetKey:character?.identityKey||null,
   characterMode:'signature-host',
   characterVisible:scene.characterVisible!==false,
   visualTreatment:referenceLook?'emerald-2.5d':'navy-editorial',
   visualLayout:isSource?'document-focus':rule.visual.includes('DATA')?'split-right':rule.visual.includes('TIMELINE')?'split-left':'full-bleed',
   direction:referenceLook?direction+' Use a deep emerald technical-grid stage, layered paper/photo cutouts, dimensional drop shadows, gentle 2.5D parallax and kinetic type with restrained warm-yellow keyword highlights. Keep all factual documents authentic; label any designed prop as illustrative.':direction,
   motion,
   parallaxDepth:scene.parallaxDepth??(documentary?48:38),
   parallaxSpeed:scene.parallaxSpeed??100,
   parallaxDirection:scene.parallaxDirection||'diagonal',
   overlayStyle:isProcess?'process-flow':rule.overlay,
   processSteps:scene.processSteps||'Understand the notice|Check the official rule|Confirm eligibility|Take the next step',
   overlayLabel:isSource?'PRIMARY SOURCE · VERIFY URL':'LAWPLAINLY EXPLAINS',
   overlayText,
   caption:clean(scene.caption)||narration,
   captionEmphasis:'key-words',
   captionSize:'large',
   captionPosition:'bottom',
   transition:index===0?'Fade in':TRANSITIONS[index%TRANSITIONS.length],
   sfx:rule.sfx,
   sfxOffset:Math.min(.35,Math.max(.12,(Number(scene.duration)||2)*.12)),
   voiceGain:100,
   musicGain:18,
   sfxGain:35,
   musicDuck:55,
   fadeIn:index===0?.7:.18,
   fadeOut:index===scenes.length-1?.8:.18,
   asset:rule.asset,
   visualPrompt:rule.direction+(character?' Include the recurring '+character.label+' character, wearing '+character.wardrobe+', in a '+character.setting+'. Keep this exact character design consistent across every scene with character key '+character.identityKey+'. Original illustrative character, not an actual human likeness.':''),
   suggestedKeywords:terms,
   editEngine:referenceLook?'local-director-emerald-2.5d-v1':'local-director-v1',
   editReason:'Matched narration to '+rule.visual.toLowerCase()+' using the built-in local editorial rules.',
   sourceNotes:clean(scene.sourceNotes)||'SOURCE CHECK REQUIRED: add the official source URL and verify the exact claim. The local editor does not invent or fetch sources.',
   status:scene.status||'needs-review'
  };
 });
}
