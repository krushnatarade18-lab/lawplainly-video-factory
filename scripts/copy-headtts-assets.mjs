import { cp, copyFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const packageRoot=path.join(root,'node_modules','@met4citizen','headtts');
const publicRoot=path.join(root,'public','headtts');
const transformers=path.join(root,'node_modules','@huggingface','transformers','dist','transformers.min.js');
await access(path.join(packageRoot,'modules','worker-tts.mjs'));
await access(transformers);
await mkdir(publicRoot,{recursive:true});
await cp(path.join(packageRoot,'modules'),path.join(publicRoot,'modules'),{recursive:true,force:true});
await cp(path.join(packageRoot,'dictionaries'),path.join(publicRoot,'dictionaries'),{recursive:true,force:true});
await copyFile(transformers,path.join(publicRoot,'transformers.min.js'));
process.stdout.write('Prepared local HeadTTS worker, language dictionaries and Transformers runtime. Model/voice weights are downloaded once and cached by the browser.\n');
