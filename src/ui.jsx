import {useEffect,useState} from 'react'
export const Aurora=()=><div className="aurora" aria-hidden><i/><i/></div>
export const BlurText=({text})=><h1>{text.split(' ').map((w,i)=><span key={i} className="blur" style={{animationDelay:`${i*90}ms`}}>{w} </span>)}</h1>
export const Spotlight=({children,className=''})=><section className={'card '+className} onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--x',e.clientX-r.left+'px');e.currentTarget.style.setProperty('--y',e.clientY-r.top+'px')}}>{children}</section>
export const Shimmer=p=><button className="shimmer" {...p}/>
export function CountUp({to}){const [n,set]=useState(0)
  useEffect(()=>{let i=0;const t=setInterval(()=>{i++;set(Math.round(to*i/30));if(i>=30)clearInterval(t)},25);return()=>clearInterval(t)},[to])
  return <b className="score">{n}</b>}
export function Menu({view,go}){
  const [open,setO]=useState(false)
  const [theme,setT]=useState(()=>{try{const t=localStorage.getItem('theme');if(t)return t}catch{}return matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'})
  useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('theme',theme)}catch{}},[theme])
  useEffect(()=>{const k=e=>e.key==='Escape'&&setO(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[])
  return <header className="bar"><button className="brand" onClick={()=>{go('home');setO(false)}}>IceOut AI</button>
    <button className="burger" aria-label="Menu" aria-expanded={open} onClick={()=>setO(!open)}>{open?'✕':'☰'}</button>
    {open&&<nav className="drawer">{[['home','Proof Builder'],['qr','QR check'],['risk','Pre-payment check'],['tracker','Request tracker'],['ledger','Sales ledger']].map(([id,l])=><button key={id} aria-current={view===id?'page':undefined} onClick={()=>{go(id);setO(false)}}>{l}</button>)}
      <button onClick={()=>setT(theme==='dark'?'light':'dark')}>{theme==='dark'?'Light theme':'Dark theme'}</button></nav>}
  </header>
}
export function FlipWords({words}){const [i,set]=useState(0)
  useEffect(()=>{const t=setInterval(()=>set(n=>(n+1)%words.length),2500);return()=>clearInterval(t)},[words.length])
  return <span key={i} className="flip">{words[i]}</span>}
export const Steps=({done})=><ol className="steps">{['Add bank message','Add sale records','Build proof'].map((s,i)=><li key={s} className={done[i]?'done':''}>{s}</li>)}</ol>
