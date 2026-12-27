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
    unknown: ["?", lang("Inconclusive","अधूरी जाँच")]
  };
  const rank = ["ok","blocked","unknown","slow","partial","down"];
  const id = document.body.dataset.id;
  const date = t => new Date(t).toLocaleString(hi?"hi-IN":"en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" IST";
  const create = (tag,text) => {
    const e=document.createElement(tag);e.textContent=text;return e;
  };
  function show(target,state,row){
    let label=labels[state][1]
    if(row && state==="unknown"){
      if(!fresh(row))label=lang("No recent check","हाल की जाँच नहीं")
      else if(row.networks===1)label=lang("Only 1 network","सिर्फ 1 नेटवर्क")
      else if(!row.networks)label=lang("No usable response","मान्य उत्तर नहीं")
      else label=lang("Awaiting confirmation","पुष्टि बाकी")
    }
    if(!target)return;
    const dot=create("span",labels[state][0]);
    dot.className="dot "+state;
    dot.setAttribute("aria-hidden","true");
    target.replaceChildren(dot,document.createTextNode(label));
  }
  const statusText=document.querySelector("[data-stamp]");
  if(statusText)statusText.textContent=lang("Checking portals…","जाँच जारी है…");
  const changes=document.querySelector("#changes");
  const health=document.querySelector("#networks");
  const fresh=row=>row.stamp && Date.now()-row.stamp<900000;
  const refreshButton=create('button',lang('Refresh','फिर देखें'))
  refreshButton.className='reload'
  if(statusText){
    const line=create('span','')
    line.className='refreshLine'
    statusText.before(line)
    line.append(statusText,refreshButton)
    refreshButton.onclick=refresh
  }
  function update({status,minutes,changes:events}){
    const scope=status.filter(r=>r.portal===id || id==="index" || id==="health");
    if(!scope.length)return;
    const latest=Math.max(...scope.filter(fresh).map(r=>r.stamp),0);
    if(statusText)statusText.textContent=latest?
      lang("Latest check · ","पिछली जाँच · ")+date(latest)+" · "+minutes+lang(" min checks"," मिनट पर जाँच"):
      lang("Waiting for recent Globalping checks","नई जाँच की प्रतीक्षा है");
    if(health)health.replaceChildren();
    for(const row of scope){
      const state=fresh(row)?row.state:"unknown";
      const meta=(fresh(row)?date(row.stamp)+" · "+row.networks+lang(" networks"," नेटवर्क"):lang("No recent result","हाल का डेटा नहीं है"));
      if(health)health.append(create("p",row.page+" · "+meta));
      const page=document.querySelector('[data-page="'+row.page+'"]');
      if(page){
        show(page.querySelector("[data-live]"),state,row);
        const info=page.nextElementSibling;
        if(info?.matches(".measurement")){
          info.textContent=meta;
          if(fresh(row)&&row.id){
            const a=create("a",lang("Raw data (JSON)","डेटा (JSON)"));
            a.href="https://api.globalping.io/v1/measurements/"+encodeURIComponent(row.id);
            info.append(" · ",a);
          }
        }
      }
    }
    for(const portal of new Set(scope.map(r=>r.portal))){
      const states=scope.filter(r=>r.portal===portal).map(r=>fresh(r)?r.state:"unknown");
      const state=states.sort((a,b)=>rank.indexOf(b)-rank.indexOf(a))[0];
      const reason=scope.find(r=>r.portal===portal && (!fresh(r)||r.state==="unknown"))
      show(document.querySelector(id===portal?"main > [data-live]":'[data-portal="'+portal+'"] [data-live]'),state,reason);
    }
    if(changes){
      const list=events.filter(e=>scope.some(r=>r.page===e.page))
        .sort((a,b)=>b.stamp-a.stamp).slice(0,20)
      changes.replaceChildren()
      for(const event of list){
        const row=scope.find(r=>r.page===event.page)
        const entry=create('p','')
        const link=document.querySelector('[data-portal="'+row.portal+'"]')
        if(link){
          const portal=create('a',link.querySelector('b').textContent)
          portal.href=link.href
          entry.append(portal)
          if(scope.filter(item=>item.portal===row.portal).length>1){
            entry.append(create('small',row.page.split('-').slice(1).join(' ')))
          }
        }else{
          const page=document.querySelector('[data-page="'+row.page+'"] a')
          entry.append(create('b',page?.textContent||document.querySelector('h1').textContent))
        }
        const badge=create('span','')
        badge.className='status'
        show(badge,event.state)
        entry.append(badge,create('small',date(event.stamp)))
        changes.append(entry)
      }
      if(!list.length)changes.textContent=lang("No recent changes recorded.","कोई हालिया बदलाव नहीं।");
    }
  }
  async function refresh(){
    if(refreshButton.disabled)return
    refreshButton.disabled=true
    refreshButton.textContent=lang('Loading…','लोड हो रहा है…')
    try{
      const res=await fetch(api+"/v1/status",{credentials:"omit",signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      update(await res.json());
    }catch{
      document.querySelectorAll("[data-live]").forEach(e=>show(e,"unknown"));
      if(statusText)statusText.textContent=lang("Live checks unavailable","लाइव जाँच उपलब्ध नहीं है");
      if(changes)changes.textContent=lang('Updates unavailable. Try refreshing.','बदलाव उपलब्ध नहीं हैं। फिर प्रयास करें।')
      document.querySelectorAll(".measurement,#networks").forEach(e=>e.replaceChildren());
    }finally{
      refreshButton.disabled=false
      refreshButton.textContent=lang('Refresh','फिर देखें')
    }
  }
  function reload(){if(!document.hidden){refresh();}}
  document.addEventListener("visibilitychange",reload);
  setInterval(reload,180000);
  reload();
})();

