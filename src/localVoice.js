import { HeadTTS } from '@met4citizen/headtts';
import { buildVoiceTimeline } from './voiceTimeline.js';

const BASE=import.meta.env?.BASE_URL||'/';
const localAsset=path=>new URL(BASE+'headtts/'+path,window.location.href).href;

export async function generateLocalNeuralVoice(text,scenes,onProgress=()=>{}){
 if(!String(text||'').trim())throw new Error('Add narration text before generating voiceover.');
 let engine;
 try{
  engine=new HeadTTS({
   endpoints:['webgpu','wasm'],
   workerModule:localAsset('modules/worker-tts.mjs'),
   transformersModule:localAsset('transformers.min.js'),
   dictionaryURL:localAsset('dictionaries/'),
   model:'onnx-community/Kokoro-82M-v1.0-ONNX-timestamped',
   dtypeWebgpu:'fp16',
   dtypeWasm:'q4',
   languages:['en-us'],
   voices:['am_michael'],
   voiceURL:'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices',
   defaultVoice:'am_michael',
   defaultLanguage:'en-us',
   defaultSpeed:.95,
   defaultAudioEncoding:'wav',
   splitSentences:true,
   splitLength:420
  },error=>{throw error});
  await new Promise((resolve,reject)=>{
   engine.onerror=reject;
   Promise.resolve(engine.connect(null,event=>{
    const total=Number(event?.total)||0,loaded=Number(event?.loaded)||0;
    onProgress(total>0?Math.min(.75,loaded/total*.75):.1);
   },reject)).then(resolve,reject);
  });
  await engine.setup({voice:'am_michael',language:'en-us',speed:.95,audioEncoding:'wav'});
  onProgress(.78);
  let messages=await engine.synthesize({input:String(text).trim()});
  const failure=messages.find(item=>item.type==='error');
  if(failure)throw new Error(failure.data?.error||'Local neural speech synthesis failed.');
  onProgress(.88);
  let result=buildVoiceTimeline(messages,scenes,.16);
  const wpm=result.duration>0?result.wordCount/result.duration*60:0;
  if(wpm>150||wpm<130){const adjustedSpeed=Math.max(.72,Math.min(1.25,.95*(140/Math.max(1,wpm))));await engine.setup({speed:adjustedSpeed});messages=await engine.synthesize({input:String(text).trim()});const retryError=messages.find(item=>item.type==='error');if(retryError)throw new Error(retryError.data?.error||'Voice pace adjustment failed.');result=buildVoiceTimeline(messages,scenes,.16)}
  onProgress(1);
  return {...result,voice:'am_michael',engine:'Kokoro 82M · local browser inference',speakingRateWpm:result.duration>0?result.wordCount/result.duration*60:0};
 }finally{
  try{engine?.clear()}catch{}
  try{engine?.ww?.terminate()}catch{}
  try{await engine?.settings?.audioCtx?.close()}catch{}
 }
}
