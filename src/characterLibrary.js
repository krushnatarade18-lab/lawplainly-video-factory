const clean=value=>String(value||'').replace(/\s+/g,' ').trim();
const ROLES=[
 {id:'attorney',label:'Legal professional',match:/\b(attorney|lawyer|legal counsel|counsel)\b/i,wardrobe:'charcoal suit',setting:'law office or courthouse'},
 {id:'judge',label:'Judge',match:/\b(judge|courtroom|supreme court|hearing|ruling)\b/i,wardrobe:'black judicial robe',setting:'courtroom'},
 {id:'official',label:'Government official',match:/\b(irs|ftc|agency|government official|federal agency|regulator)\b/i,wardrobe:'navy formal jacket',setting:'government office'},
 {id:'business-owner',label:'Small business owner',match:/\b(business owner|small business|employer|company owner|merchant)\b/i,wardrobe:'smart-casual blazer',setting:'small business office'},
 {id:'worker',label:'Worker or employee',match:/\b(worker|employee|payroll|workplace|retirement plan)\b/i,wardrobe:'work-casual clothing',setting:'workplace'},
 {id:'family',label:'Everyday household',match:/\b(family|parent|household|married|children|child)\b/i,wardrobe:'everyday casual clothing',setting:'home'},
 {id:'consumer',label:'Everyday consumer',match:/\b(consumer|customer|buyer|refund|claim|insurance|policyholder|borrower)\b/i,wardrobe:'everyday smart-casual clothing',setting:'home or service counter'}
];
const hash=value=>{let h=2166136261;for(const ch of value)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
export function getHostCharacterProfile(){
 return {id:'lp-lawplainly-host',role:'host',label:'THE LAWPLAINLY HOST',wardrobe:'signature midnight-navy suit, white shirt and gold tie',setting:'premium legal-documentary presenter stage',artStyle:'original premium 2D editorial animation, consistent adult male presenter, confident approachable expression, polished vector-painted shading, clean silhouette',skinTone:'#c58e6d',hairTone:'#24232b',wardrobeColor:'#172b46',identityKey:'lawplainly-signature-host-v1',expression:'confident',gesture:'explain',persona:'host',motionIntensity:.82};
}
export function getCharacterProfile(text=''){
 const source=clean(text),role=ROLES.find(item=>item.match.test(source))||ROLES[ROLES.length-1];
 const seed=hash(role.id),skin=['#a96f50','#d39a72','#edc5a0','#80543f'][seed%4],hair=['#211d1a','#4a3024','#292b32','#78604a'][(seed>>>3)%4],shirt=['#243a35','#35445c','#4d3d32','#263b50'][(seed>>>6)%4];
 const expression=/warning|risk|scam|fraud|danger|concern|problem|uncertain/i.test(source)?'concerned':/court|judge|ruling|statute|law|legal|official/i.test(source)?'serious':'confident';
 const gesture=/\$\s?\d|\b\d+%|deadline|date|step|eligible|qualify|amount|number|figure/i.test(source)?'point':/explain|because|therefore|means|important|remember|understand/i.test(source)?'emphasis':'explain';
 return {id:'lp-'+role.id,role:role.id,label:role.label,wardrobe:role.wardrobe,setting:role.setting,artStyle:'original semi-realistic 2D editorial character, consistent recurring design, natural proportions, subtle facial shading, clean vector-painted finish',skinTone:skin,hairTone:hair,wardrobeColor:shirt,identityKey:'lawplainly-'+role.id,expression,gesture};
}
export function buildCharacterBible(scenes=[]){
 const profiles=new Map([['lp-lawplainly-host',getHostCharacterProfile()]]);
 for(const scene of scenes){const profile=getCharacterProfile(scene.narration);if(profile)profiles.set(profile.id,profile)}
 return [...profiles.values()];
}
