import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
export function scrolling(update){const lenis=matchMedia('(prefers-reduced-motion: reduce)').matches?null:new Lenis({autoRaf:true,anchors:true});lenis?.on('scroll',ScrollTrigger.update);const driver={progress:0};const timeline=gsap.to(driver,{progress:7,ease:'none',onUpdate:()=>update(driver.progress),scrollTrigger:{trigger:'.journey',start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});update();return()=>{timeline.scrollTrigger.kill();timeline.kill();lenis?.destroy()}}
