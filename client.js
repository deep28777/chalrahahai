const find = (s) => document.querySelector(s);
const search = find("#search");
if (search) {
  search.hidden = false;
  search.addEventListener("input", () => {
    const rows = [...document.querySelectorAll("[data-name]")];
    for (const r of rows)
      r.hidden = !r.dataset.name
        .toLowerCase()
        .includes(search.value.trim().toLowerCase());
    find("#empty").hidden = rows.some((r) => !r.hidden);
  });
}
function freshness() {
  if (Date.now() - Number(document.body.dataset.time) > 900000) {
    document
      .querySelectorAll("[data-live]")
      .forEach(
        (x) =>
          (x.textContent =
            document.documentElement.lang === "hi"
              ? "अभी पता नहीं"
              : "Can’t tell"),
      );
    find("#stale").hidden = false;
    document
      .querySelectorAll("[data-current]")
      .forEach((x) => (x.hidden = true));
  }
}
freshness();
setInterval(freshness, 30000);
const form = find("form");
if (form)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = form.querySelector("button"),
      result = find("output");
    button.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw Error();
      result.textContent = form.dataset.success;
      form.hidden = true;
    } catch {
      result.textContent = form.dataset.error;
      form.querySelector("altcha-widget").reset();
      button.disabled = false;
    }
  });

function refreshDeadlines(){
 const future=document.getElementById("future"),past=document.getElementById("past");
 const hindi=document.documentElement.lang==="hi";
 for(const p of document.querySelectorAll("[data-due]")){
   if(Date.parse(p.dataset.due)>Date.now() || p.dataset.expired)continue;
   p.dataset.expired="true";
   if(future?.contains(p)){
     if(!past){p.remove();continue;}
     if(!past.querySelector("p"))past.replaceChildren();
     past.append(p);
   }
   p.prepend(hindi?"समाप्त · ":"Closed · ");
 }
 if(future&&!future.querySelector("p"))future.textContent=hindi?"कोई आगामी तिथि नहीं।":"No upcoming dates listed.";
}
refreshDeadlines();
setInterval(refreshDeadlines,30000);

;(()=>{
 const problem=document.querySelector('#problem')
 if(problem){
   const reveal=()=>{if(location.hash==='#problem')problem.open=true}
   window.addEventListener('hashchange',reveal)
   document.querySelector('[href="#problem"]')?.addEventListener('click',()=>problem.open=true)
   reveal()
 }
 const search=document.querySelector('#search')
 if(!search||!document.querySelector('.grid'))return
 const hi=document.documentElement.lang==='hi',l=(a,b)=>hi?b:a
 const el=s=>document.querySelector(s),tiles=[...document.querySelectorAll('.tile')],tabs=[...document.querySelectorAll('[data-filter]')]
 const aliases={epfo:'pf balance uan provident fund पीएफ',myaadhaar:'aadhaar aadhar uidai आधार',incometax:'itr pan income tax',gst:'goods services tax',jeemain:'engineering iit',nsp:'scholarship छात्रवृत्ति',neet:'medical',passport:'पासपोर्ट',mca:'company registration',digilocker:'documents marksheet',ssc:'staff selection',upsc:'ias civil services'}
 const norm=s=>s.toLowerCase().replace(/[\s.-]/g,'')
 let filter='all',saved=new Set()
 try{saved=new Set(JSON.parse(localStorage.getItem('crh.saved')||'[]'))}catch{}
 const results=el('#empty')
 function apply(){
   const q=norm(search.value),counts={all:0,issues:0,community:0,saved:0}
   for(const t of tiles){
     const a=t.querySelector('a'),id=a.dataset.portal
     const match=norm(a.dataset.name+' '+(aliases[id]||'')).includes(q)
     const groups={all:true,issues:!!a.querySelector('.down,.partial,.slow'),community:!!a.querySelector('[data-signal]'),saved:saved.has(id)}
     for(const k in groups)if(match&&groups[k])counts[k]++
     t.hidden=!match||!groups[filter]
     a.hidden=false
     t.querySelector('.pin').setAttribute('aria-pressed',groups.saved)
   }
   for(const b of tabs){
     b.setAttribute('aria-pressed',filter===b.dataset.filter)
     b.querySelector('span').textContent=counts[b.dataset.filter]
   }
   results.hidden=!!counts[filter]
   if(!results.hidden){
     results.textContent=q?l('No matching portals.','कोई पोर्टल नहीं मिला।'):filter==='saved'?l('Use the bookmark on a portal to save it on this device.','इस डिवाइस पर सहेजने के लिए बुकमार्क दबाएँ।'):l('No confirmed issues to show. Check individual portals for missing or inconclusive results.','हाल की जाँच में समस्या की पुष्टि नहीं हुई। कुछ पोर्टल का डेटा सीमित है।')
     const reset=document.createElement('button')
     reset.textContent=l('Show all portals','सभी पोर्टल देखें')
     reset.onclick=()=>{filter='all';search.value='';apply();search.focus()}
     results.append(' ',reset)
   }
 }
 for(const t of tiles){
   const b=t.querySelector('.pin'),id=t.querySelector('a').dataset.portal
   b.hidden=false
   b.onclick=()=>{
     saved.has(id)?saved.delete(id):saved.add(id)
     try{localStorage.setItem('crh.saved',JSON.stringify([...saved]))}catch{b.title=l('Saved for this visit only','केवल इस बार के लिए सहेजा गया')}
     apply()
     if(t.hidden)el('[data-filter=saved]').focus()
   }
 }
 const phone=matchMedia('(max-width:660px)'),tools=el('.tools'),lookup=el('.lookup'),hero=el('.hero')
 const original=search.placeholder
 const dock=()=>tools.classList.toggle('docked',phone.matches&&hero.getBoundingClientRect().bottom<=76)
 function place(){
   if(phone.matches)tools.prepend(lookup)
   else el('.intro').append(lookup)
   search.placeholder=phone.matches?l('Search portals or services','पोर्टल या सेवा खोजें'):original
   search.enterKeyHint='search'
   dock()
 }
 place()
 phone.addEventListener('change',place)
 window.addEventListener('scroll',dock,{passive:true})
 function topResults(){
   if(phone.matches&&hero.getBoundingClientRect().bottom<75)window.scrollBy(0,hero.getBoundingClientRect().bottom-75)
 }
 for(const b of tabs)b.onclick=()=>{filter=b.dataset.filter;apply();topResults()}
 search.oninput=()=>{apply();topResults()}
 document.addEventListener('keydown',e=>{
   if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&e.target!==search){e.preventDefault();search.focus()}
   if(e.target!==search)return
   if(e.key==='Escape'){search.value='';apply()}
   const visible=tiles.filter(t=>!t.hidden)
   if(e.key==='Enter'&&visible.length===1)visible[0].querySelector('a').click()
 })
 el('.lookup').hidden=el('.filters').hidden=false
 new MutationObserver(apply).observe(el('[data-stamp]'),{childList:true})
 apply()
})();
