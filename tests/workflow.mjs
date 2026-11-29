import {Readable} from 'node:stream';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
process.env.BOLO_DATA=mkdtempSync(tmpdir()+'/bolobill-');
const {handle}=await import('../server.mjs');
const {parseOrder}=await import('../src/parse.js');
async function request(url,body){const req=Readable.from(body?[JSON.stringify(body)]:[]);Object.assign(req,{url,method:body?'POST':'GET',headers:{}});let result,status=200;await handle(req,{setHeader(){},writeHead(n){status=n},end(data){result=data}});if(status!==200)throw Error(result);return result}
let cart=parseOrder('2 kilo wheat, 1 kilo haldi, 3 packets biscuits, stop.',{});assert.deepEqual(cart,{wheat:2,haldi:1,biscuits:3});cart=parseOrder('Change biscuits to 2 packets.',cart);assert.equal(cart.biscuits,2);assert.deepEqual(parseOrder('दो किलो गेहूं और एक किलो हल्दी',{}),{wheat:2,haldi:1});
const body={token:'check',lines:Object.entries(cart).map(([id,qty])=>({id,qty}))};await request('/api/orders',body);await request('/api/orders',body);let data=JSON.parse(await request('/api/state'));assert.equal(data.orders.length,1);assert.equal(data.orders[0].total,41000);assert.equal(data.products[0].stock,98);await assert.rejects(request('/api/orders',{...body,token:'over',lines:[{id:'wheat',qty:2},{id:'rice',qty:10000}]}));assert.equal(JSON.parse(await request('/api/state')).products[0].stock,98);
await request('/api/status',{id:1,status:'Packing'});await request('/api/status',{id:1,status:'Ready'});await request('/api/stock',{id:'wheat',add:5});assert.equal(JSON.parse(await request('/api/state')).products[0].stock,103);assert.match(await request('/invoice/1.pdf'),/Total INR 410.00/);assert.equal((await request('/sales.xlsx')).subarray(0,2).toString(),'PK');console.log('Passed: parsing, corrections, Hindi, totals, duplicate confirmation, rollback, stock, packing, PDF, XLSX');
