import React,{useEffect,useRef} from 'react';
import * as T from 'three';
import {makeWorld,lights} from './world.js';
export default function Stage({live,counter}){
 const ref=useRef();useEffect(()=>{const el=ref.current;let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:innerWidth>650,powerPreference:'high-performance'})}catch{return}
 el.appendChild(renderer.domElement);const scene=new T.Scene(),world=makeWorld(counter),camera=new T.PerspectiveCamera(40,1,.1,150);lights(scene);scene.add(world.root);let frame,visible=true;
 const resize=new ResizeObserver(()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<650?1.2:1.7));camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix()});resize.observe(el);
 const observer=new IntersectionObserver(([entry])=>visible=entry.isIntersecting);observer.observe(el);
 function draw(ms){frame=requestAnimationFrame(draw);if(!visible||document.hidden)return;const v=live.current;world.update(camera,v.progress,matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms/1000,v.amplitude?.()||0,v.status,innerWidth<700);renderer.render(scene,camera)}frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();world.dispose();renderer.dispose();renderer.domElement.remove()}},[counter]);return <div className="stage" ref={ref} aria-hidden="true"/>;
}
