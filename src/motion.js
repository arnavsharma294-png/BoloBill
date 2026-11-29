import Lenis from 'lenis';
export function scrolling(update){const lenis=matchMedia('(prefers-reduced-motion: reduce)').matches?null:new Lenis({autoRaf:true,anchors:true});window.addEventListener('scroll',update,{passive:true});update();return()=>{lenis?.destroy();window.removeEventListener('scroll',update)}}
