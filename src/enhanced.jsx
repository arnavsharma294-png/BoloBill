import React,{useEffect,useMemo} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {PerspectiveCamera,AdaptiveDpr} from '@react-three/drei';
import {makeWorld} from './world.js';
function Objects({live,counter}){const world=useMemo(()=>makeWorld(counter),[counter]);useEffect(()=>()=>world.dispose(),[world]);useFrame(({camera,clock})=>{const v=live.current;world.update(camera,v.progress,matchMedia('(prefers-reduced-motion: reduce)').matches?0:clock.elapsedTime,v.amplitude?.()||0,v.status,innerWidth<700)});return <><PerspectiveCamera makeDefault fov={40}/><hemisphereLight args={[0xfff4d4,0x386754,2.7]}/><directionalLight position={[3,5,6]} intensity={3.5}/><directionalLight position={[-3,2,-2]} color="#9cf9d1" intensity={2}/><primitive object={world.root}/><AdaptiveDpr/></>}
export default function Stage(props){return <div className="stage" aria-hidden="true"><Canvas dpr={[1,1.6]} fallback={<span/>}><Objects {...props}/></Canvas></div>}
