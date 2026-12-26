(() => {
  const api = document.body.dataset.api;
  if (!api) return;
  const hi = document.documentElement.lang === "hi";
  const lang = (en, hindi) => hi ? hindi : en;
  const labels = {
    ok: ["✓", lang("Working","चल रहा है")],
    down: ["×", lang("Not working","नहीं चल रहा")],
    partial: ["!", lang("Not working for some","कुछ लोगों के लिए नहीं चल रहा")],
    slow: ["◷", lang("Slow","धीमा है")],
    blocked: ["–", lang("Can’t check","जाँच नहीं कर सकते")],
    unknown: ["?", lang("Can’t tell","अभी पता नहीं")]
  };
  const rank = ["ok","blocked","unknown","slow","partial","down"];
  const id = document.body.dataset.id;
  const date = t => new Date(t).toLocaleString(hi?"hi-IN":"en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" IST";
  const create = (tag,text) => {
    const e=document.createElement(tag);e.textContent=text;return e;
  };
  function show(target,state){
    if(!target)return;
    const dot=create("span",labels[state][0]);
    dot.className="dot "+state;
    dot.setAttribute("aria-hidden","true");
    target.replaceChildren(dot,document.createTextNode(labels[state][1]));
  }
  const statusText=document.querySelector("[data-stamp]");
  const changes=document.querySelector("#changes");
  const health=document.querySelector("#networks");
  const fresh=row=>row.stamp && Date.now()-row.stamp<900000;
  function update({status,minutes,changes:events}){
    const scope=status.filter(r=>r.portal===id || id==="index" || id==="health");
    if(!scope.length)return;
    const latest=Math.max(...scope.filter(fresh).map(r=>r.stamp),0);
    if(statusText)statusText.textContent=latest?
      lang("Latest check · ","पिछली जाँच · ")+date(latest)+" · Globalping · "+minutes+lang(" min per page"," मिनट प्रति पेज"):
      lang("Waiting for recent Globalping checks","नई जाँच की प्रतीक्षा है");
    if(health)health.replaceChildren();
    for(const row of scope){
      const state=fresh(row)?row.state:"unknown";
      const meta=row.page+" · "+(fresh(row)?date(row.stamp)+" · "+row.networks+lang(" networks"," नेटवर्क"):lang("No recent result","हाल का डेटा नहीं है"));
      if(health)health.append(create("p",meta));
      const page=document.querySelector('[data-page="'+row.page+'"]');
      if(page){
        show(page.querySelector("[data-live]"),state);
        const info=page.nextElementSibling;
        if(info?.matches(".measurement")){
          info.textContent=meta;
          if(fresh(row)&&row.id){
            const a=create("a",lang("View check","जाँच देखें"));
            a.href="https://api.globalping.io/v1/measurements/"+encodeURIComponent(row.id);
            info.append(" · ",a);
          }
        }
      }
    }
    for(const portal of new Set(scope.map(r=>r.portal))){
      const states=scope.filter(r=>r.portal===portal).map(r=>fresh(r)?r.state:"unknown");
      const state=states.sort((a,b)=>rank.indexOf(b)-rank.indexOf(a))[0];
      show(document.querySelector(id===portal?"main > [data-live]":'[data-portal="'+portal+'"] [data-live]'),state);
    }
    if(changes){
      const list=events.filter(e=>scope.some(r=>r.page===e.page)).slice(0,20);
      changes.replaceChildren(...list.map(e=>create("p",date(e.stamp)+" · "+e.page+" · "+labels[e.state][1])));
      if(!list.length)changes.textContent=lang("No recent changes recorded.","कोई हालिया बदलाव नहीं।");
    }
  }
  async function refresh(){
    try{
      const res=await fetch(api+"/v1/status",{credentials:"omit",signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      update(await res.json());
    }catch{
      document.querySelectorAll("[data-live]").forEach(e=>show(e,"unknown"));
      if(statusText)statusText.textContent=lang("Live checks unavailable","लाइव जाँच उपलब्ध नहीं है");
      document.querySelectorAll(".measurement,#networks").forEach(e=>e.replaceChildren());
    }
  }
  async function counts(){
    const box=document.querySelector(".box [data-current]");
    if(!box)return;
    try{
      const res=await fetch(document.body.dataset.reports+"/counts",{credentials:"omit",signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      const v=(await res.json())[id];
      box.textContent=v?v.total+lang(" in the last hour"," पिछले घंटे में")+" · "+Object.entries(v.counts).map(([k,n])=>k+" "+n).join(", ")+(v.concentrated?lang(" · Mostly one network"," · मुख्यतः एक नेटवर्क"):""):lang("Counts appear from five reports per hour.","एक घंटे में पाँच रिपोर्ट मिलने पर संख्या दिखती है।");
    }catch{box.textContent=lang("Report counts unavailable","रिपोर्ट संख्या उपलब्ध नहीं है");}
  }
  function reload(){if(!document.hidden){refresh();counts();}}
  document.addEventListener("visibilitychange",reload);
  setInterval(reload,180000);
  reload();
})();
