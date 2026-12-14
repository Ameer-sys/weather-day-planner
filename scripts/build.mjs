import {mkdir,copyFile,rm} from 'node:fs/promises';
import {PUBLIC_FILES} from '../backend.mjs';
// Only explicitly public files enter the deployment output; API code stays server-side.
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
const files=new Map(PUBLIC_FILES.filter(([route])=>route!=='/'));
for(const [route,file] of files)await copyFile(file,'dist'+route);
console.log(`Built ${files.size} public assets in dist/. API functions remain server-side.`);
