// Run from frontend with node scripts/voice-art.mjs
import {writeFileSync} from "node:fs"
const ink="#1e1e1e", green="#c78106", mint="#facc15", white="#fff", grey="#52525b"
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("")
const box=(x,y,w,h,r=14,c=white)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path=(d,c=ink,w=3,f="none")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`
const text=(x,y,s,size=16,c=ink,b=600)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${b}">${s}</text>`
const group=(transform,s)=>`<g transform="${transform}">${s}</g>`
const lift=s=>`<g filter="url(#shadow)">${s}</g>`
const wave=(x,y,n,h,c=green)=>list(n,i=>{const a=2+Math.round(h*Math.abs(Math.sin(i*.86)*Math.cos(i*.21)));return box(x+i*6,y-a,3.8,2*a,2,c)})
const play=(x,y)=>dot(x,y,22,green)+path(`M${x-5} ${y-9}l14 9-14 9z`,white,2,white)
const check=(x,y)=>dot(x,y,13,green)+path(`M${x-6} ${y}l4 4 8-9`,white,2.6)
const shield=(x,y,k=1)=>group(`translate(${x} ${y}) scale(${k})`,path("M0-44Q22-30 40-30V-4Q40 32 0 50Q-40 32-40-4V-30Q-22-30 0-44Z",white,4,"url(#jade)")+path("M-17 0l12 12 23-26",white,7))
const label=(x,y,w,s)=>lift(box(x,y,w,48,16)+check(x+24,y+24)+text(x+46,y+30,s,16))
const rack=(x,y,n)=>group(`translate(${x} ${y})`,path("M0 0l36-31h205L210 0Z","#536e73",2,"#849a9b")+path(`M210 0l35-31v${n*48}l-35 31Z`,ink,2,"#383838")+list(n,i=>group(`translate(0 ${i*48})`,box(0,0,212,48,7,"#141414")+box(3,3,206,41,5,"url(#dark)")+list(12,j=>box(13+j*7,12,3,23,1,"#081d22"))+dot(158,24,4,mint)+dot(175,24,4,mint)+dot(192,24,4,"#526b71"))))
function save(name,w,h,body){
 writeFileSync("public/images/voice/"+name+".svg",`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial,sans-serif">
 <defs>
 <linearGradient id="jade" x2="1" y2="1"><stop stop-color="#facc15"/><stop offset="1" stop-color="#d97706"/></linearGradient>
 <linearGradient id="dark" x2=".95" y2="1"><stop stop-color="#333333"/><stop offset="1" stop-color="#0a0a0a"/></linearGradient>
 <linearGradient id="metal"><stop stop-color="#566060"/><stop offset=".06" stop-color="#d8e0df"/><stop offset=".5" stop-color="#9ca7aa"/><stop offset=".92" stop-color="#e2e6e7"/><stop offset="1" stop-color="#50585a"/></linearGradient>
 <filter id="shadow" x="-40%" y="-50%" width="180%" height="220%"><feDropShadow dx="0" dy="9" stdDeviation="10" flood-color="#352a22" flood-opacity=".16"/></filter>
 </defs>${body}</svg>\n`)
}
save("feature-0",380,320,lift(group("rotate(-5 190 140)",box(40,40,289,145,24,"url(#dark)")+text(64,77,"AzLingo   /   STT",17,white)+dot(299,71,6,mint)+wave(65,126,40,30,mint)))+lift(box(68,164,282,112,21)+text(90,200,"AZ   •   00:04",14,green)+text(90,237,"Balansım nə qədərdir?",21)+box(324,217,2,25,1,green))+check(72,258))
save("feature-1",600,320,lift(box(56,36,440,194,24)+text(85,78,"AzLingo   /   TTS",20)+box(82,98,386,78,12,"#fafafa")+text(101,144,"Ödənişiniz uğurla tamamlandı.",23))+lift(box(135,176,415,100,25,"url(#dark)")+play(179,226)+wave(222,226,40,35,mint)+text(476,232,"00:03",16,white)))
const terminal=box(0,0,407,216,18,"url(#dark)")+list(3,i=>dot(25+i*17,24,5,["#fa9283","#f9d474",mint][i]))+text(286,30,"AzLingo API",15,white)+path("M0 48h407","#496165",1)+text(25,84,"POST   /tts",22,mint)+text(25,122,'{ "text": "Salam, Bakı!" }',19,white,400)+text(25,175,"200 OK",18,mint)+text(122,175,"audio/wav",17,white,400)
save("feature-2",520,320,lift(group("translate(40 35)",terminal))+lift(box(272,222,213,63,18)+play(306,253)+wave(342,253,20,17)))
const node=(x,y,w,title)=>lift(box(x,y,w,54,17)+dot(x+24,y+27,7,green)+text(x+40,y+33,title,17))
save("feature-3",520,320,path("M260 63V241M97 154H417M97 154V218M417 154V218","#edaf38",3)+node(173,25,174,"Balansım?")+node(26,213,142,"Hesab")+node(348,213,148,"Kredit")+node(191,238,138,"Kart")+lift(dot(260,154,59,white)+dot(260,154,51,"url(#jade)")+wave(230,154,11,24,white)))
save("feature-4",600,320,path("M40 220h100M435 134h126M430 214h82v44h58","#f6d377")+dot(40,220,6,green)+dot(561,134,6,green)+dot(570,258,6,green)+lift(rack(166,80,4))+lift(shield(411,191,1.38))+label(52,94,147,"On-prem"))
save("feature-5",380,320,lift(box(40,31,300,246,26)+text(69,74,"AzLingo   /   MOS",19)+list(4,i=>path("M70 "+(105+i*36)+"h237","#fff8e1",1))+list(9,i=>{const h=[46,61,54,87,74,91,105,98,117][i];return box(74+i*26,225-h,15,h,6,i===8?green:"#fcd568")})+text(69,253,"01",14,grey)+text(289,253,"09",14,grey))+lift(box(134,223,187,51,17,ink)+list(5,i=>text(152+i*31,256,"★",22,mint))))
// Laptop screen, camera notch, anodized lower shell and hinge.
function laptop(content){
 return lift(box(53,40,574,374,24,"url(#metal)")+box(56,43,568,369,22,"#0c1116")+box(68,54,544,342,11,"#fafafa")+box(286,50,108,20,8,"#0c1116")+dot(340,60,4,"#223344")+content+path("M13 407H667Q664 427 632 427H48Q16 427 13 407Z","#758381",1,"url(#metal)")+box(11,405,658,9,3,"url(#metal)")+box(282,405,116,6,3,"#6d797c"))
}
const top=title=>text(91,101,"AzLingo",24)+text(216,100,"/   "+title,18,grey)+dot(576,94,8,green)+path("M89 120H590","#ffedbc",1)
save("platform-0",680,470,laptop(top("Inbox")+list(3,i=>group("translate(90 "+(137+78*i)+")",box(0,0,496,68,13)+play(34,34)+text(76,41,["Telegram","Web","API"][i],19)+wave(195,34,35,19)+check(461,34))))+label(406,340,242,"WAV   •   8 kHz"))
save("platform-1",680,470,laptop(top("Dataset")+box(90,138,500,111,14,ink)+wave(108,194,78,40,mint)+path("M298 145v97",white,2)+dot(298,147,5,white)+text(96,286,"AZ   /   00:06",16,green)+box(90,300,498,67,12)+text(110,342,"Bu gün hava çox gözəldir.",24)+check(552,334))+label(27,202,170,"AZ_006.wav"))
save("platform-2",680,470,laptop(top("VoiceGuard")+box(90,136,500,237,16,"url(#dark)")+wave(117,242,75,54,mint)+dot(340,239,77,ink)+shield(340,233,1.2)+text(218,352,"STT    →    AI    →    TTS",22,white))+label(470,309,188,"VoiceGuard"))
const phone=lift(box(191,25,218,434,38,"url(#metal)")+box(194,28,212,428,36,"#101519")+box(201,35,198,414,31,"url(#dark)")+box(263,41,74,20,10,"#080b10")+text(255,109,"AzLingo",22,white)+wave(218,213,28,58,mint)+text(267,303,"00:08",24,white)+dot(300,369,31,white)+box(287,356,26,26,6,"#ed6159")+box(256,435,88,4,2,white))
save("step-0",600,490,phone+label(82,123,151,"Telegram")+label(350,313,150,"AZ.wav"))
save("step-1",600,490,lift(box(63,68,474,330,30)+text(96,114,"AzLingo Studio",25)+wave(98,193,68,36,grey)+box(92,248,417,110,12,ink)+wave(108,303,64,38,mint)+path("M163 252v102M430 252v102",white,2))+label(310,369,208,"00:02 – 00:08"))
save("step-2",600,490,lift(rack(172,137,5))+lift(box(50,70,226,132,22)+text(76,107,"VITS   /   T4",19)+path("M78 171l25-29 23 9 19-25 21 13 20-16 26 5 34-12",green,4))+label(323,312,207,"checkpoint.pt"))
save("step-3",600,490,lift(group("translate(65 95) scale(1.13)",terminal))+label(266,312,250,"AzLingo   /   API"))
for(let i=0;i<4;i++)save("plan-"+i,82,72,list(i+1,j=>group("translate(0 "+(51-j*11)+")",path("M6 0L41-13 76 0V5L41 18 6 5Z","#985605",1,"#f59e0b")+path("M6 0L41-13 76 0 41 13Z",white,1,"url(#jade)"))))
save("local",490,540,list(4,i=>`<circle cx="245" cy="265" r="${120+i*38}" stroke="#997c44" fill="none"/>`)+lift(rack(121,162,5))+lift(shield(308,288,1.55))+label(33,95,150,"Offline")+lift(box(43,314,177,61,18)+wave(62,344,24,21))+label(258,380,198,"AzLingo API"))
