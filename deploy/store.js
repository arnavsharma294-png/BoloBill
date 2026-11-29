export function initial(){
 const catalog=[['wheat','Wheat','kg',5500,100],['haldi','Haldi','kg',26000,30],['biscuits','Biscuits','packet',2000,150],['rice','Rice','kg',6500,120],['milk','Milk','carton',3200,80],['sugar','Sugar','kg',4500,60]];
 return {products:catalog.map(([id,name,unit,price,stock])=>({id,name,unit,price,stock})),orders:[]};
}
export function change(db,path,body){
 const find=id=>db.products.find(p=>p.id===id);
 if(path==='/api/orders'){
  const prior=db.orders.find(o=>o.token===body.token);
  if(prior)return {id:prior.id};
  if(!body.token||!body.lines?.length)throw Error('Choose products first');
  const lines=body.lines.map(({id,qty})=>{
   const p=find(id);if(!p||!Number.isFinite(qty)||qty<=0||qty>p.stock||(p.unit!=='kg'&&!Number.isInteger(qty))||Math.abs(qty*1000-Math.round(qty*1000))>0.00001)throw Error('Invalid quantity or insufficient stock');
   p.stock=Number((p.stock-qty).toFixed(3));
   return {id,name:p.name,unit:p.unit,price:p.price,qty,amount:Math.round(p.price*qty)};
  });
  const id=(db.orders[0]?.id||0)+1;
  db.orders.unshift({id,token:body.token,date:new Date().toISOString(),status:'New Order',lines,total:lines.reduce((s,p)=>s+p.amount,0)});
  return {id};
 }
 if(path==='/api/status'){
  const o=db.orders.find(o=>o.id===body.id);
  if(!o||({'New Order':'Packing',Packing:'Ready'})[o.status]!==body.status)throw Error('Refresh the packing status');
  o.status=body.status;
 }else if(path==='/api/stock'){
  const p=find(body.id);if(!p||!Number.isInteger(body.add)||body.add<=0||body.add>100000)throw Error('Enter a positive restock quantity');
  p.stock+=body.add;
 }else throw Error('Unknown operation');
 return {};
}
