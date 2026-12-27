import {defineConfig,loadEnv} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),''),key=env.GROQ_API_KEY
  return {plugins:[react(),{name:'groq',configureServer(s){
    s.middlewares.use('/api/analyze',async(req,res)=>{
      try{
        if(req.method!=='POST'){res.statusCode=405;return res.end()}
        if(!key) throw new Error('Add GROQ_API_KEY to .env and restart')
        let body='';for await(const c of req) body+=c
        const {content}=JSON.parse(body)
        const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',
          headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
          body:JSON.stringify({model:env.GROQ_MODEL||'qwen/qwen3.8-27b',temperature:0.1,messages:[{role:'user',content}]})})
        const d=await r.json()
        if(!r.ok) throw new Error(d.error?.message||'Groq request failed')
        res.end(JSON.stringify({text:d.choices[0].message.content}))
      }catch(e){res.statusCode=500;res.end(JSON.stringify({error:e.message}))}
    })}}]}
})
