#!/usr/bin/env node
// Node.js 18+. Read the key from a hidden terminal prompt or standard input.
// No key is sent to the server or stored in output files.
import {gunzipSync} from 'node:zlib';
import {webcrypto as crypto} from 'node:crypto';
import {promises as fs} from 'node:fs';
import path from 'node:path';
import {stdin,stdout} from 'node:process';
const argv=process.argv.slice(2),value=(flag,fallback)=>{const i=argv.indexOf(flag);return i<0?fallback:argv[i+1];};
if(argv.includes('--help')){console.log('Usage: node decrypt.mjs --url https://shaunwyh.github.io/xmh/handoff/ --out ./castle-handoff\nThe key is requested securely in the terminal. Noninteractive AI tools may pipe the key on standard input.');process.exit(0);}
const base=new URL(value('--url','https://shaunwyh.github.io/xmh/handoff/')),out=path.resolve(value('--out','./castle-handoff'));
if(!['https:','http:'].includes(base.protocol))throw Error('Use an HTTP(S) URL');
async function readKey(){
 if(!stdin.isTTY){let s='';for await(const chunk of stdin)s+=chunk;return s.replace(/\r?\n$/,'');}
 stdout.write('Access key: ');stdin.setRawMode(true);stdin.resume();stdin.setEncoding('utf8');
 return new Promise((resolve,reject)=>{let s='';function onData(text){for(const c of text){if(c==='\u0003'){cleanup();reject(Error('Cancelled'));return;}if(c==='\r'||c==='\n'){cleanup();stdout.write('\n');resolve(s);return;}if(c==='\u007f'||c==='\b')s=s.slice(0,-1);else if(c>=' ')s+=c;}}function cleanup(){stdin.setRawMode(false);stdin.pause();stdin.off('data',onData);}stdin.on('data',onData);});
}
const secret=await readKey();if(!secret)throw Error('Missing access key');
async function get(p,json=false){const r=await fetch(new URL(p,base),{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('Download failed: '+r.status);return json?r.json():r.arrayBuffer();}
try{
 const m=await get('manifest.json',true);if(m.version!==1||m.cipher!=='AES-GCM'||m.kdf.iterations<600000)throw Error('Unsupported encryption format');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveKey']);const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:Buffer.from(m.kdf.salt,'base64'),iterations:m.kdf.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
 const part=async p=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(p.iv,'base64')},key,await get(p.path)));
 const contentBytes=await part(m.files.content),payload=JSON.parse(new TextDecoder().decode(m.files.content.compression==='gzip'?gunzipSync(contentBytes):contentBytes)),source=await part(m.files.source);
 await fs.mkdir(out,{recursive:true});const outputs={'handoff.html':payload.html,'HANDOFF.md':payload.markdown,'AI_CONTEXT.json':JSON.stringify(payload.context,null,2),'AI_START_HERE.md':payload.prompt,'castle-source.zip':source};
 // Avoid overwriting unrelated output files.
 for(const name of Object.keys(outputs)){try{await fs.access(path.join(out,name));throw Error('Output exists: '+name);}catch(e){if(e.code!=='ENOENT')throw e;}}
 for(const [name,data] of Object.entries(outputs))await fs.writeFile(path.join(out,name),data,{mode:0o600,flag:'wx'});
 console.log('Unlocked. Files saved to '+out);console.log('Read AI_START_HERE.md, then HANDOFF.md; unzip castle-source.zip.');
}catch(error){if(error.name==='OperationError'){console.error('Access key is incorrect, or encrypted data failed authentication.');process.exitCode=1;}else throw error;}
