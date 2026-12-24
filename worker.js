// One job per worker. Termination releases the entire media filesystem.
importScripts("ffmpeg-core.js")
onmessage=async({data:{file,settings:o,overlay}})=>{
 try{
  const parts=await Promise.all(["a","b"].map(async n=>{
    const r=await fetch("engine-"+n+".bin")
    if(!r.ok)throw Error("Falha ao carregar o conversor. Recarregue a página.")
    return r.arrayBuffer()
  }))
  const core=await createFFmpegCore({wasmBinary:new Uint8Array(await new Blob(parts).arrayBuffer())})
  const fs=core.FS
  fs.writeFile("clip.mov",new Uint8Array(await file.arrayBuffer()))
  if(o.format==="probe"){
    core.ffprobe("-v","error","-show_entries","stream=codec_type,duration:format=duration","-of","json","-o","meta.json","clip.mov")
    const info=JSON.parse(fs.readFile("meta.json",{encoding:"utf8"}))
    const v=info.streams.find(s=>s.codec_type==="video")
    if(!v)throw Error("Arquivo sem vídeo.")
    postMessage({body:JSON.stringify({duration:+v.duration||+info.format.duration,audio:info.streams.some(s=>s.codec_type==="audio")})})
    return
  }
  const seconds=(o.end-o.start)/1000
  if(seconds<=0||seconds>(o.format==="mp4"?30:10))throw Error("Selecione até 10 segundos para figurinhas ou 30 para vídeo.")
  const args=["-v","error","-ss",String(o.start/1000),"-t",String(seconds),"-i","clip.mov"]
  const effect={normal:"anull",high:"aresample=48000,asetrate=62400,aresample=48000,atempo=0.76923",low:"aresample=48000,asetrate=38400,aresample=48000,atempo=1.25",echo:"aecho=0.8:0.85:180:0.4"}[o.effect]
  const name="out."+o.format
  const execute=(cmd)=>{
    core.reset()
    if(core.exec(...cmd,"-map_metadata","-1","-t",String(seconds),name)!==0)
      throw Error("Falha na conversão. Tente outro trecho ou um vídeo H.264.")
    return fs.readFile(name)
  }
  if(o.format==="opus"){
    const body=execute([...args,"-vn","-map","0:a:0","-af",effect+",aresample=48000:async=1:first_pts=0","-ac","1","-c:a","libopus","-b:a","32k"])
    if(body.length>256000||body.length<200)throw Error("Áudio fora do limite.")
    postMessage({body});return
  }
  if(overlay) {fs.writeFile("caption.png",new Uint8Array(await overlay.arrayBuffer()));args.push("-i","caption.png")}
  const frame=o.fit==="cover"?"crop=min(iw\\,ih):min(iw\\,ih),scale=512:512":"scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:black"
  const variant=o.variant==="mono"?",hue=s=0":o.variant==="zoom"?",crop=432:432,scale=512:512":""
  const webp=o.format==="webp"
  for(const [fps,q] of webp?(seconds>5?[[8,33],[6,15],[4,6]]:[[12,56],[8,30],[6,15],[4,6]]):[[30,20]]){
    const graph="[0:v:0]fps="+fps+":round=up,"+frame+",setsar=1"+variant+(q<=15?",scale=256:256:flags=area,scale=512:512:flags=bilinear":"")+(overlay?"[base];[base][1:v]overlay=0:0":"")+",format=yuv420p[v]"
    const codec=webp?["-an","-c:v","libwebp","-quality",String(q),"-loop","0"]:["-map","0:a:0?","-af",effect,"-c:a","aac","-c:v","libx264","-preset","ultrafast","-crf","20"]
    const body=execute([...args,"-filter_complex",graph,"-map","[v]",...codec])
    if(!webp){postMessage({body});return}
    if(body.length>500000&&q>6)continue
    const frames=[],v=new DataView(body.buffer,body.byteOffset,body.length)
    for(let i=12;i+8<=body.length;){
      const n=v.getUint32(i+4,true)
      if(v.getUint32(i)===0x414e4d46)frames.push(i)
      i+=8+n+(n%2)
    }
    if(frames.length<2)throw Error("Escolha um trecho com mais movimento.")
    for(let count=frames.length;count>=2;count--){
      const items=Array.from({length:count},(_,i)=>{
        const k=Math.round(i*(frames.length-1)/(count-1))
        return body.subarray(frames[k],frames[k+1])
      })
      const size=items.reduce((a,b)=>a+b.length,frames[0])
      if(size>500000)continue
      const out=new Uint8Array(size)
      out.set(body.subarray(0,frames[0]))
      let offset=frames[0]
      items.forEach((item,i)=>{
        out.set(item,offset)
        const d=Math.round((i+1)*(o.end-o.start)/count)-Math.round(i*(o.end-o.start)/count)
        out[offset+20]=d&255;out[offset+21]=d>>8;out[offset+22]=0
        offset+=item.length
      })
      new DataView(out.buffer).setUint32(4,size-8,true)
      postMessage({body:out});return
    }
  }
  throw Error("Não foi possível compactar o trecho.")
 }catch(e){postMessage({error:e.message||"Não foi possível converter este arquivo."})}
}
