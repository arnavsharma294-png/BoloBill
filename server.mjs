import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {workbook,pdfInvoice} from './public/exports.mjs';
const root=fileURLToPath(new URL('.',import.meta.url)), dir=process.env.BOLO_DATA||join(root,'data');
mkdirSync(dir,{recursive:true});
const db=new DatabaseSync(join(dir,'store.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,name TEXT,unit TEXT,price INTEGER,stock REAL);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,token TEXT UNIQUE,date TEXT,status TEXT,lines TEXT,total INTEGER);`);
const products=[['wheat','Wheat','kg',5500,100],['haldi','Haldi','kg',26000,30],['biscuits','Biscuits','packet',2000,150],['rice','Rice','kg',6500,120],['milk','Milk','carton',3200,80],['sugar','Sugar','kg',4500,60]];
for(const p of products)db.prepare('INSERT OR IGNORE INTO products VALUES(?,?,?,?,?)').run(...p);
const state=()=>({products:db.prepare('SELECT * FROM products').all(),orders:db.prepare('SELECT * FROM orders ORDER BY id DESC').all().map(({token,lines,...o})=>({...o,lines:JSON.parse(lines)}))});
const peers=new Set();
function saveExcel(){
 const path=join(dir,'Sales.xlsx');
 writeFileSync(path+'.tmp',workbook(state().orders));renameSync(path+'.tmp',path);
}
saveExcel();
const fail=m=>{throw Error(m)};
function change(route,b){
 if(route==='/api/orders'){
 if(typeof b.token!=='string'||b.token.length>100||!b.token)fail('Missing order reference');
 if(db.prepare('SELECT id FROM orders WHERE token=?').get(b.token))return;
 if(!Array.isArray(b.lines)||!b.lines.length||b.lines.length>100)fail('Choose products first');
 let total=0;const lines=b.lines.map(({id,qty})=>{
 const p=db.prepare('SELECT * FROM products WHERE id=?').get(id);
 if(!p||!Number.isFinite(qty)||qty<=0||qty>p.stock||(p.unit!=='kg'&&!Number.isInteger(qty))||Math.abs(qty*1000-Math.round(qty*1000))>0.00001)fail('Invalid quantity or insufficient stock');
 db.prepare('UPDATE products SET stock=round(stock-?,3) WHERE id=?').run(qty,id);
 const amount=Math.round(p.price*qty);total+=amount;return {id,name:p.name,unit:p.unit,qty,price:p.price,amount};
 });
 db.prepare('INSERT INTO orders(token,date,status,lines,total) VALUES(?,?,?,?,?)').run(b.token,new Date().toISOString(),'New Order',JSON.stringify(lines),total);
 }else if(route==='/api/status'){
 const next={'New Order':'Packing',Packing:'Ready'};
 const o=db.prepare('SELECT status FROM orders WHERE id=?').get(b.id);
 if(!o||next[o.status]!==b.status)fail('Refresh the packing status');
 db.prepare('UPDATE orders SET status=? WHERE id=?').run(b.status,b.id);
 }else if(route==='/api/stock'){
 if(!Number.isInteger(b.add)||b.add<=0||b.add>100000||!db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(b.add,b.id).changes)fail('Enter a positive restock quantity');
 }else fail('Unknown operation');
}
function invoice(id){
 const order=state().orders.find(x=>x.id===id);if(!order)fail('Unknown invoice');
 return pdfInvoice(order);
}
export async function handle(req,res){
 const path=new URL(req.url,'http://localhost').pathname;
 try{
 if(path==='/api/events'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});res.write('data: sync\n\n');peers.add(res);req.on('close',()=>peers.delete(res));return}
 if(path==='/api/state'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(state()))}
 if(path==='/sales.xlsx'){res.setHeader('Content-Disposition','attachment; filename="BoloBill-sales.xlsx"');return res.end(readFileSync(join(dir,'Sales.xlsx')))}
 if(/^\/invoice\/\d+\.pdf$/.test(path)){res.setHeader('Content-Type','application/pdf');return res.end(invoice(Number(path.match(/\d+/)[0])))}
 if(req.method==='POST'){
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)fail('Origin mismatch');
 let raw='';for await(const c of req){raw+=c;if(raw.length>16000)fail('Request too large')}
 const b=JSON.parse(raw);db.exec('BEGIN IMMEDIATE');try{change(path,b);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}saveExcel();for(const p of peers)p.write('data: sync\n\n');return res.end(JSON.stringify(path==='/api/orders'?db.prepare('SELECT id FROM orders WHERE token=?').get(b.token):{}));
 }
 const base=join(root,'public'),file=resolve(base,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(base+'/')||!existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream');res.end(readFileSync(file));
 }catch(e){res.writeHead(400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) http.createServer(handle).listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log('BoloBill running on port '+(process.env.PORT||4173)));
