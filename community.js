(() => {
 const {reports,id}=document.body.dataset;
 if(!reports)return;
 const hi=document.documentElement.lang==="hi";
 const l=(en,hindi)=>hi?hindi:en;
 const node=(tag,text)=>{const x=document.createElement(tag);x.textContent=text;return x;};
 const stamp=t=>new Date(t).toLocaleString(hi?"hi-IN":"en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST";
 const get=async path=>{
   const r=await fetch(reports+path,{credentials:"omit",signal:AbortSignal.timeout(12000)});
   if(!r.ok)throw Error();
   return r.json();
 };
 const list=document.querySelector("#notice-list");
 if(list)list.textContent=l("Loading notices…","सूचनाएँ लोड हो रही हैं…");
 const labels=[...document.querySelectorAll("[data-signal]")];
 const banner=document.querySelector("#community-trends");
 const trend=document.querySelector("#trend");
 const box=document.querySelector(".box [data-current]");
 const heading=l("Reports rising · unverified","रिपोर्ट बढ़ रही हैं · अपुष्ट");
 async function notices(){
  if(!list)return;
  const info=document.querySelector("#notice-time");
  try{
   const {items,checks}=await get("/notices");
   const used=["jeemain","neet"].includes(id)?["nta","pib"]:["pib"];
   const featured=document.querySelector(".announcements p a")?.href;
   const relevant=items.filter(x=>x.portal===id&&x.url!==featured).slice(0,5);
   list.replaceChildren();
   for(const item of relevant){
     const url=new URL(item.url);
     if(url.protocol!=="https:"||!["www.pib.gov.in","nta.ac.in"].includes(url.hostname))continue;
     const p=node("p",""),a=node("a",item.title);
     a.href=url.href;
     p.append(a,node("small",item.source.toUpperCase()+" · "+(item.published?l("Notice file date ","सूचना फ़ाइल की तिथि ")+item.published:l("First seen ","पहली बार मिला ")+stamp(item.first_seen))));
     list.append(p);
   }
   if(!list.childElementCount)list.append(node("p",l("No additional matches stored. Check the official source above.","कोई अतिरिक्त सुर्खी दर्ज नहीं है। ऊपर आधिकारिक स्रोत देखें।")));
   info.textContent=used.map(source=>{
     const c=checks.find(x=>x.source===source);
     const stale=!c?.success||c.state!=="ok"||Date.now()-c.success>(source==="nta"?7:1)*3600000;
     return source.toUpperCase()+" · "+(stale?l("Updates delayed. ","अपडेट में देरी। "):"")+(c?.success?l("Last checked ","पिछली जाँच ")+stamp(c.success):l("Awaiting first update","पहले अपडेट की प्रतीक्षा"));
   }).join("  /  ");
  }catch{list.textContent=l("Feed unavailable. Open the official source above.","सूचना सेवा उपलब्ध नहीं है। आधिकारिक स्रोत देखें।");info.textContent="";}
 }
 async function community(){
   if(!labels.length&&!box)return;
   const data=await get("/counts").catch(()=>null);
   if(banner){banner.hidden=true;banner.replaceChildren();}
   if(trend)trend.replaceChildren();
   for(const label of labels){
     const v=data?.[label.dataset.signal];
     label.textContent=!data?l("Reports unavailable","रिपोर्ट उपलब्ध नहीं"):v?.rising?heading:v?v.total+l(" unverified reports this hour"," अपुष्ट रिपोर्ट पिछले घंटे में"):l("Notices & reports","सूचनाएँ और रिपोर्ट");
     if(v?.rising&&banner){
       if(banner.hidden){banner.append(node("b",heading));banner.hidden=false;}
       const row=label.closest("a");
       const a=node("a",row.querySelector("b").textContent+" · "+v.total+l(" in the last hour"," पिछले घंटे में"));
       a.href=row.href+"#reports";banner.append(node("br",""),a);
     }
   }
   if(!box)return;
   if(!data){box.textContent=l("Report counts unavailable","रिपोर्ट संख्या उपलब्ध नहीं है");return;}
   const v=data[id];
   if(v?.rising&&trend)trend.append(node("b",heading));
   const terms={"Page will not open":"पेज नहीं खुल रहा",Login:"लॉगिन","OTP missing":"ओटीपी नहीं मिला",Upload:"अपलोड",Payment:"भुगतान",Other:"अन्य"};
   box.textContent=v?v.total+l(" in the last hour"," पिछले घंटे में")+" · "+Object.entries(v.counts).map(([k,n])=>(hi?terms[k]||k:k)+" "+n).join(", ")+(v.concentrated?l(" · Mostly one network"," · मुख्यतः एक नेटवर्क"):""):l("Counts appear from five reports per hour.","एक घंटे में पाँच रिपोर्ट मिलने पर संख्या दिखती है।");
 }
 function refresh(){if(!document.hidden){notices();community();}}
 document.addEventListener("visibilitychange",refresh);
 setInterval(refresh,180000);
 refresh();
})();

