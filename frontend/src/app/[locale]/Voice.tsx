"use client"
import "./voice.css"
import SpeechDemo from "./SpeechDemo"
function Bars({wave=false}){
 return <span aria-hidden className={wave?"wave":"bars"}>{Array.from({length:wave?49:5},(_,i)=><i key={i} style={{height:(wave?10+Math.round(88*Math.abs(Math.sin(i*7)*Math.sin(i*.23))):[32,68,100,60,36][i])+"%"}}/>)}</span>
}

import {useState,useEffect,useRef} from "react"
type Call={id:string,stage:string,line:string,ms:number}
function Twin({az}:{az:boolean}){
 const [state,S]=useState("offline"),[calls,C]=useState<Call[]>([]),[step,D]=useState(0)
 const socket=useRef<WebSocket|null>(null)
 useEffect(()=>()=>socket.current?.close(),[])
 function connect(){
 if(socket.current){socket.current.close();return}
 S("connecting")
 try{
 const ws=socket.current=new WebSocket("ws://localhost:8090")
 ws.onopen=()=>S("live")
 ws.onclose=()=>{socket.current=null;S("offline");C([])}
 ws.onmessage=e=>{try{
 const c=JSON.parse(e.data)
 if(typeof c.id==="string"&&typeof c.stage==="string"&&typeof c.line==="string"&&Number.isFinite(c.ms)){
 S("live");C(old=>[c,...old.filter(x=>x.id!==c.id)].slice(0,10))}
 else S("invalid")
 }catch{S("invalid")}}
 }catch{S("offline")}
 }
 const sample=state==="offline"
 return <section className="panel">
 <small>{sample?(az?"SİMULYASİYA":"SIMULATION"):state.toUpperCase()} · ws://localhost:8090</small>
 <h2>{az?"Rəqəmsal əkiz":"Digital twin"}</h2>
 <button className="btn" onClick={connect}>{sample?(az?"Qoşul":"Connect"):(az?"Bağlantını kəs":"Disconnect")}</button>
 {(sample?[{id:"6002",stage:["SIP","DTMF","CONFIRMED","BLOCKED"][step],line:["AzLingo","120 manatlıq ödənişi təsdiqləmək üçün 1, ləğv etmək üçün 2 düyməsini basın.","Ödəniş təsdiqləndi.","Ödəniş bloklandı."][step],ms:[0,284,140,152][step]}]:calls).map(c=><article key={c.id}><b>🟢 SIP {c.id} · {c.stage} · TTS {c.ms} ms</b><p lang="az">{c.line}</p></article>)}
 {!sample&&!calls.length&&<p>{az?"Zəng gözlənilir":"Waiting for a call"}</p>}
 {sample&&(step===1?<><button className="btn" onClick={()=>D(2)}>1 · {az?"Təsdiq":"Confirm"}</button> <button className="btn" onClick={()=>D(3)}>2 · {az?"Ləğv":"Cancel"}</button></>:<button className="btn" onClick={()=>D(1)}>{az?"Müştəriyə zəng et":"Call the client"}</button>)}
 </section>
}
export default function Voice({az,page}:{az:boolean,page:string}){
 const t=(en:string,a:string)=>az?a:en,base=az?"/az":"/en"
 const demo=<a className="btn" href={base+"/demo"}>▶　{t("Watch live demo","Canlı demoya bax")}</a>
 const flow=<section id="flow"><small>01 — 05 / SIP · HTTP · WAV</small><h2>{t("How a call works","Zəng necə işləyir")}</h2><div className="grid">{["Zoiper","Asterisk","Bot · app.py","AzLingo TTS",t("Playback","Səsləndirmə")].map((x,i)=><article key={x}><small>0{i+1}</small><h3>{x}</h3>{(az?["6001 və ya 6002 ilə zəng","SIP zəngini bota ötürür","Düyməyə görə cavab seçir","Mətni lokal səsə çevirir","8 kHz WAV faylını səsləndirir"]:["Dial from 6001 or 6002","Route SIP to the bot","Select a reply by keypress","Synthesize locally over HTTP","Play 8 kHz WAV via Asterisk"])[i]}</article>)}</div></section>
 const plan=<section><h2>{t("48-hour build plan","48 saatlıq iş planı")}</h2>{(az?["0–8 · SIP və ikitərəfli səsi yoxla","8–20 · Modeli sına, lazım olsa MMS seç","20–32 · IVR və ödəniş ssenarilərini qoş","32–40 · Panel və canlı hadisələri yoxla","40–48 · Yük testi və oflayn məşq"]:["0–8 · Verify SIP and two-way audio","8–20 · Test checkpoint, fall back to MMS if needed","20–32 · Integrate IVR and payment decisions","32–40 · Connect admin and twin events","40–48 · Load test and rehearse offline"]).map(x=><article key={x}>{x}</article>)}</section>
 if(page==="demo")return <div className="voice"><main className="wrap"><div className="demo-layout"><Twin az={az}/><div className="scene"><div className="phone"><div className="status">9:41 <span>▴ ◔ ▰</span></div><div className="island"/><Bars/><strong>AzLingo</strong>00:18<Bars wave/>
 <div className="controls">{["M12 3v10 M6 10a6 6 0 0012 0 M12 16v5 M9 21h6","M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14","M6 6h1m5 0h1m5 0h1M6 12h1m5 0h1m5 0h1M6 18h1m5 0h1m5 0h1","M2 15Q12 5 22 15l-3 4-4-3v-3H9v3l-4 3z"].map(d=><svg key={d} viewBox="0 0 24 24"><path d={d}/></svg>)}</div></div>
 <div className="float first"><small>●　{t("VOICE IVR","SƏSLİ MENYU")}</small><div lang="az">“Salam! Sizə necə<br/> kömək edə bilərəm?”</div></div>
 <div className="float last"><Bars/><div><small>{t("LOCAL TTS","LOKAL TTS")}</small><div>8 kHz · WAV</div></div></div></div></div><SpeechDemo az={az}/>{flow}</main></div>
 return <div className="voice"><main className="wrap"><section><small>UBUNTU · T4 VM</small><h1>{t("Architecture","Arxitektura")}</h1>{demo}</section>{flow}<div className="panel"><b>Admin :8080 ⇄ app.py → bridge.js :8090 → {t("Browser","Brauzer")}</b><p>app.py → POST /tts → checkpoint.pt → /var/lib/asterisk/sounds/azlingo → Asterisk</p></div>
 <table><tbody>{[["Asterisk","pjsip.conf · ari.conf · extensions.conf · RFC 4733"],["app.py","TTS_MODE = espeak | python | http"],["az_text.py → tts.py",t("Spell numbers, cache prompts, resample to 8 kHz","Rəqəmləri sözə çevir, ifadələri saxla, 8 kHz-ə çevir")],["VITS","checkpoint.pt / facebook/mms-tts-azj"],["Admin",t("Preview a message or initiate a verification call","Mesajı dinlə və ya təsdiq zəngini başlat")],["WebSocket","id · stage · line · ms"]].map(([x,y])=><tr key={x}><th>{x}</th><td>{y}</td></tr>)}</tbody></table>{plan}</main></div>
}
