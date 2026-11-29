const aliases={wheat:['wheat','gehun','gehu','गेहूं','गेहूँ'],haldi:['haldi','turmeric','हल्दी'],biscuits:['biscuits','biscuit','बिस्कुट','बिस्किट'],milk:['milk','doodh','दूध'],rice:['rice','chawal','चावल'],sugar:['sugar','chini','चीनी']};
const nums={half:.5,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,'आधा':.5,'एक':1,'दो':2,'तीन':3,'चार':4,'पांच':5,'छह':6,'सात':7,'आठ':8,'नौ':9,'दस':10,ek:1,do:2,teen:3};
export const stopWord=/(?:\bstop\b|रुको|बस|स्टॉप)/iu;
export function parseOrder(input,existing){
 let t=input.toLowerCase().replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c))).split(stopWord)[0];
 for(const [word,n] of Object.entries(nums))t=t.replace(new RegExp('(?<![\\p{L}\\p{M}])'+word+'(?![\\p{L}\\p{M}])','gu'),String(n));
 const cart={...existing};let count=0;
 for(const chunk of t.split(/[,;\n]|\band\b|और/)){
 let part=chunk.trim();if(!part)continue;
 const matches=[];for(const [id,names] of Object.entries(aliases))for(const m of part.matchAll(new RegExp('(?<![\\p{L}\\p{M}])(?:'+names.join('|')+')(?![\\p{L}\\p{M}])','gu')))matches.push({id,i:m.index,end:m.index+m[0].length});
 matches.sort((a,b)=>a.i-b.i);if(!matches.length)throw Error('Unknown product in “'+part+'”');
 let cursor=0;for(let k=0;k<matches.length;k++){const m=matches[k],before=part.slice(cursor,m.i),after=part.slice(m.end,matches[k+1]?.i??part.length);
 const correction=/change|instead|replace|करो|बदलो/.test(part),remove=/remove|delete|हटाओ/.test(part);
 const n=(correction?after.match(/\d*\.?\d+/)||before.match(/\d*\.?\d+/):before.match(/\d*\.?\d+/)||(!matches[k+1]&&after.match(/\d*\.?\d+/)));
 if(remove)delete cart[m.id];else{if(!n)throw Error('Include a quantity for '+m.id);let qty=Number(n[0]);if(/\bgrams?\b|ग्राम/.test(before+' '+(!matches[k+1]?after:'')))qty/=1000;if(!qty)throw Error('Use a positive quantity');cart[m.id]=correction?qty:(cart[m.id]||0)+qty}cursor=m.end;count++}
 }
 if(!count&&!stopWord.test(input))throw Error('Speak or type a product and quantity');return cart;
}
