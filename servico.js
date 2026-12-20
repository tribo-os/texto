import {desktopOrigin} from '/paje-ui/js/core/TriboOrigin.js';

function workspaceUrl(route) {
  const url=new URL('/api/apps/service-workspace.files/' + route,
    location.protocol==='https:' ? location.origin : desktopOrigin());
  if(url.protocol==='http:'&&url.hostname==='localhost')url.hostname='127.0.0.1';
  return url;
}

async function request(route,path,body,signal){
  const url=workspaceUrl(route);
  url.searchParams.set('path',path);
  const options={cache:'no-store',credentials:'include',signal};
  if(body)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const response=await fetch(url,options);
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data)throw Error(typeof data?.detail==='string'?data.detail:'Workspace indisponível (HTTP '+response.status+').');
  return data;
}
export function listFolder(path) {
  return request('seletor', path);
}

export async function read(path){
  if(!/\.(txt|md|markdown|csv)$/i.test(path)||path.startsWith('@')||path.split('/').some(x=>!x||x.startsWith('.')))throw Error('Workspace · TXT, MD, CSV');
  const meta=await request('item',path);
  const file=await request('conteudo',path);
  if(typeof file.content!=='string'||file.src)throw Error('UTF-8');
  return {meta,content:file.content};
}
export async function save(doc,text){
  const payload={path:doc.path,content:text,expected_size:doc.meta.size,expected_mtime:doc.meta.mtime};
  if(location.protocol==='https:'){
    await new Promise((resolve,reject)=>{
      const pair=new MessageChannel();
      const timeout=setTimeout(()=>{pair.port1.close();reject(Error('Timeout'))},15000);
      pair.port1.onmessage=({data})=>{
        clearTimeout(timeout);pair.port1.close();
        if(data.ok)resolve();else reject(Error(data.detail||'HTTP '+data.status));
      };
      parent.postMessage({type:'tribo:save-text',payload},'https://'+location.hostname+':8445',[pair.port2]);
    });
  }else await request('edit',doc.path,payload);
  const result=await read(doc.path);
  if(result.content!==text)throw Error('O arquivo mudou durante a gravação.');
  return result.meta;
}
