import {initial,change} from './store.js';
import {workbook,pdfInvoice} from './exports.mjs';
// Only the static hosted build loads this adapter. Local Node uses the HTTP API.
const connection=new Promise((resolve,reject)=>{
 const open=indexedDB.open('bolobill-hosted-store',1);
 open.onupgradeneeded=()=>open.result.createObjectStore('store');
 open.onsuccess=()=>resolve(open.result);
 open.onerror=()=>reject(open.error);
});
async function run(path,body){
 const db=await connection;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('store',body?'readwrite':'readonly');
  const store=tx.objectStore('store'),get=store.get('current');let result;
  get.onsuccess=()=>{
   try{
    const snapshot=get.result||initial();
    result=body?change(snapshot,path,body):snapshot;
    if(body)store.put(snapshot,'current');
   }catch(e){tx.abort();reject(e)}
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=()=>reject(tx.error||Error('Unable to save this order'));
  tx.onerror=()=>reject(tx.error);
 });
}
const watchers=new Set(),channel=new BroadcastChannel('bolobill-changes');
const refresh=()=>watchers.forEach(w=>w.onmessage?.({data:'sync'}));
channel.onmessage=refresh;
const originalEvents=window.EventSource;
window.EventSource=class{
 constructor(path,...args){if(path!='/api/events')return new originalEvents(path,...args);watchers.add(this)}
 close(){watchers.delete(this)}
};
const fetchOther=window.fetch.bind(window);
window.fetch=async(path,options)=>{
 if(typeof path!=='string'||!path.startsWith('/api/'))return fetchOther(path,options);
 try{const body=options?.body&&JSON.parse(options.body);const result=await run(path,body);if(body){refresh();channel.postMessage('sync')}return Response.json(result)}
 catch(e){return Response.json({error:e.message},{status:400})}
};
document.addEventListener('click',async event=>{
 const link=event.target.closest('a'),path=link?.getAttribute('href');
 if(path!=='/sales.xlsx'&&!/^\/invoice\/\d+\.pdf$/.test(path||''))return;
 event.preventDefault();
 try{
  const db=await run('/api/state'),excel=path==='/sales.xlsx';
  const data=excel?workbook(db.orders):pdfInvoice(db.orders.find(o=>o.id===Number(path.match(/\d+/)[0])));
  const url=URL.createObjectURL(new Blob([data],{type:excel?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/pdf'}));
  const a=document.createElement('a');a.href=url;a.download=excel?'BoloBill-sales.xlsx':'BoloBill-'+path.split('/').pop();a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){alert('Download failed: '+e.message)}
});
await import('./assets/main.js');
