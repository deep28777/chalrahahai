const find = (s) => document.querySelector(s);
const search = find("#search");
if (search) search.hidden = false;
if (search && !find(".grid")) {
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
     p.querySelector(".calendar")?.remove();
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
     reset.onclick=()=>{filter='all';search.value='';apply();topResults()}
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
 const phone=matchMedia('(max-width:660px)')
 const tools=el('.tools')
 const lookup=el('.lookup')
 const original=search.placeholder
 function place(){
   if(phone.matches)tools.prepend(lookup)
   else el('.intro').append(lookup)
   search.placeholder=phone.matches?l('Search portals or services','पोर्टल या सेवा खोजें'):original
   search.enterKeyHint='search'
 }
 place()
 phone.addEventListener('change',place)
 const start=document.createElement('div')
 tools.before(start)
 function topResults(){
   if(phone.matches && start.getBoundingClientRect().top<0)start.scrollIntoView()
 }
 for(const b of tabs)b.onclick=()=>{
   filter=b.dataset.filter
   search.blur()
   apply()
   topResults()
 }
 search.oninput=()=>{apply();topResults()}
 window.addEventListener('pageshow',apply)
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

;(() => {
  const hi = document.documentElement.lang === "hi"
  const actions = document.querySelector(".actions")
  if (actions) {
    const share = document.createElement("button")
    share.className = "secondary"
    const label = hi ? "लिंक शेयर करें" : "Share portal"
    share.textContent = label
    actions.append(share)
    share.onclick = async () => {
      const url = location.href.split("#")[0]
      if (navigator.share) {
        try {
          await navigator.share({title: document.title, url})
          return
        } catch (error) {
          if (error.name === "AbortError") return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        share.textContent = hi ? "लिंक कॉपी हुआ" : "Link copied"
        setTimeout(() => { share.textContent = label }, 2500)
      } catch {
        window.prompt(hi ? "लिंक कॉपी करें" : "Copy portal link", url)
      }
    }
  }
  const utc = date => date.toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z")
  const escapeText = text => text.replace(/([\\;,])/g,"\\$1").replace(/\r?\n/g,"\\n")
  function fold(line) {
    const encoder = new TextEncoder()
    let result = "", size = 0
    for (const char of line) {
      const bytes = encoder.encode(char).length
      if (size + bytes > 75) {
        result += "\r\n "
        size = 1
      }
      result += char
      size += bytes
    }
    return result
  }
  for (const item of document.querySelectorAll("#future [data-due]")) {
    const end = new Date(item.dataset.due)
    const title = item.querySelector("a")?.textContent
    if (!title || !(end > Date.now())) continue
    const button = document.createElement("button")
    button.className = "calendar"
    button.textContent = hi ? "कैलेंडर में जोड़ें" : "Add to calendar"
    item.append(button)
    button.onclick = () => {
      const link = item.querySelector("a").href
      const source = item.querySelector('a[href^="https:"]')?.href || link
      const event = [
        "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Chal Raha Hai//Deadlines//EN",
        "BEGIN:VEVENT","UID:"+utc(end)+"-"+encodeURIComponent(source)+"@deep28777.github.io",
        "DTSTAMP:"+utc(new Date()),"DTSTART:"+utc(end),"SUMMARY:"+escapeText(title),
        "URL:"+source,"DESCRIPTION:"+escapeText(source),
        "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+escapeText(title),
        "END:VALARM","END:VEVENT","END:VCALENDAR",""
      ].map(fold).join("\r\n")
      const file = document.createElement("a")
      file.href = URL.createObjectURL(new Blob([event],{type:"text/calendar;charset=utf-8"}))
      file.download = "deadline-"+utc(end)+".ics"
      file.click()
      setTimeout(()=>URL.revokeObjectURL(file.href),60000)
    }
  }
})()

 
;(() => {
  const get = id => document.getElementById(id)
  const search = get('missionSearch')
  if (!search) return
  const hi = document.documentElement.lang === 'hi'
  const t = (en,hindi) => hi ? hindi : en
  const number = value => value.toLocaleString('en-IN',{maximumFractionDigits:2})
  const date = value => new Date(value).toLocaleDateString(hi?'hi-IN':'en-IN',{
    day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'
  })
  const cards = [...document.querySelectorAll('[data-stage]')]
  const tabs = [...document.querySelectorAll('[data-scope]')]
  let scope = 'all'
  const key = value => value.toLowerCase().replace(/[\s.-]/g,'')
  function filter() {
    let count = 0
    const query = key(search.value)
    for (const card of cards) {
      const region=get('region').value
      const panel=card.querySelector('.localResults')
      const local=panel && region && region!=='India'
      if(panel && panel.dataset.focus!==region){
        panel.dataset.focus=region
        panel.open=!!local
        for(const item of panel.querySelectorAll('[data-area]'))item.hidden=!!local && item.dataset.area!==region
      }
      const content = card.dataset.key + ' ' + (panel?[...card.children].filter(x=>x!==panel).map(x=>x.textContent).join(' '):card.textContent)
      card.hidden = (scope !== 'all' && !(local && (scope==='state'||scope==='territory' && cards.some(c=>c.dataset.region===region && c.dataset.group.includes('territory')))) && !card.dataset.group.split(' ').includes(scope))
        || (!local && get('region').value && card.dataset.region !== get('region').value)
        || (get('stage').value !== 'all' && card.dataset.stage !== get('stage').value)
        || !key(content).includes(query)
      if (!card.hidden) count++
    }
    for (const tab of tabs) tab.setAttribute('aria-pressed',tab.dataset.scope===scope)
    get('matches').textContent = count ? count+t(' records',' रिकॉर्ड') : t('No matching records','कोई रिकॉर्ड नहीं मिला')
    get('resetTracker').hidden = count === cards.length
  }
  function reset() {
    scope = 'all'
    search.value = ''
    get('stage').value = 'all'
    get('region').value = ''
    filter()
  }
  for (const tab of tabs) tab.onclick = () => {
    scope = tab.dataset.scope
    if(!['campaign','all'].includes(scope))get('region').value = ''
    get('stage').value = 'all'
    filter()
  }
  search.oninput = filter
  get('stage').onchange = filter
  get('region').onchange = filter
  get('resetTracker').onclick = reset
  document.querySelector('.finder').hidden = false
  filter()

  function reveal() {
    const target = get(location.hash.slice(1))
    if (target?.matches('[data-stage]')) {
      if (target.hidden) reset()
      target.scrollIntoView()
    }
  }
  window.addEventListener('hashchange',reveal)
  let data = JSON.parse(get('initialFigures').textContent)
  const hindiNames = ['अंडमान और निकोबार','आंध्र प्रदेश','अरुणाचल प्रदेश','असम','बिहार','चंडीगढ़','छत्तीसगढ़','दिल्ली','गोवा','गुजरात','हरियाणा','हिमाचल प्रदेश','जम्मू और कश्मीर','झारखंड','कर्नाटक','केरल','लद्दाख','लक्षद्वीप','मध्य प्रदेश','महाराष्ट्र','मणिपुर','मेघालय','मिज़ोरम','नागालैंड','ओडिशा','पुदुचेरी','पंजाब','राजस्थान','सिक्किम','तमिल नाडु','तेलंगाना','दादरा और नगर हवेली और दमन और दीव','त्रिपुरा','उत्तर प्रदेश','उत्तराखंड','पश्चिम बंगाल']
  const translated = new Map(data.bank.rows.map((row,index)=>[row.name,hindiNames[index]]))
  const metric = get('metric')
  const first = get('first')
  const second = get('second')
  const node = (tag,text) => {
    const el = document.createElement(tag)
    el.textContent = text
    return el
  }
  function compare(){
    const rows = [first,second].map(select=>data.bank.rows.find(r=>r.name===select.value))
    const max = Math.max(1,...rows.map(row=>row[metric.value]))
    get('bars').replaceChildren(...rows.map(row=>{
      const line=node('div','')
      const bar=node('i','')
      bar.style.width = 100*row[metric.value]/max+'%'
      line.append(bar,node('b',number(row[metric.value])))
      line.setAttribute('aria-label',row.name+' '+number(row[metric.value]))
      return line
    }))
  }
  for (const select of [first,second,metric]) select.onchange=()=>{
    if(first.value===second.value){
      const other=select===first?second:first
      other.value=data.bank.rows.find(row=>row.name!==select.value).name
    }
    compare()
  }
  function render(snapshotOnly){
    const {bank,mp}=data
    const stale = source => snapshotOnly || !source.ok || Date.now()-source.checked>86400000
    const checked = source => (stale(source)?t('Saved copy','सहेजी प्रति'):t('Checked','जाँच'))+' · '+date(source.checked)
    get('bankTotal').textContent=number(bank.total)
    get('bankDate').textContent=t('Report','रिपोर्ट')+' · '+date(bank.date)+'  /  '+checked(bank)
    get('mpCounts').replaceChildren(node('b',number(mp.eligible)+t(' eligible applicants',' पात्र आवेदक')),
      node('small',number(mp.applications)+t(' applications',' आवेदन')+' · '+checked(mp)))
    for (const select of [first,second]) {
      const old=select.value || (select===first?'Karnataka':'Telangana')
      select.replaceChildren(...bank.rows.map(row=>new Option(hi ? translated.get(row.name)||row.name : row.name,row.name)))
      if(bank.rows.some(row=>row.name===old))select.value=old
    }
    compare()
  }
  render(true)
  reveal()
  const base='https://raw.githubusercontent.com/deep28777/chalrahahai-notices/main/'
  async function read(file){
    const response=await fetch(base+file,{credentials:'omit',signal:AbortSignal.timeout(12000)})
    if(!response.ok)throw Error('Source unavailable')
    return response.json()
  }
  read('schemes.json').then(next=>{
    const bank=next.bank
    if(bank.checked>=data.bank.checked && bank.date>=data.bank.date && bank.rows.length===36
       && bank.rows.every(row=>typeof row.name==='string' && row.rural+row.urban===row.total
         && ['rural','urban','total','cards','balance'].every(k=>Number.isFinite(row[k])&&row[k]>=0))
       && bank.rows.reduce((sum,row)=>sum+row.total,0)===bank.total)data.bank=bank
    const mp=next.mp
    if(mp.checked>=data.mp.checked && Number.isSafeInteger(mp.eligible) && Number.isSafeInteger(mp.applications)
       && mp.eligible<=mp.applications)data.mp=mp
    render(false)
  }).catch(()=>render(true))
  const dashboard = JSON.parse(get('dashboardData').textContent)
  const labels = {
    kisan:[['Farmers benefited','लाभार्थी किसान'],['Previous period','पिछली अवधि']],
    housing:[['Completed homes','पूरे घर'],['Sanctioned homes','स्वीकृत घर'],['Operational target','कार्य लक्ष्य']],
    mudra:[['PMMY loans sanctioned','स्वीकृत पीएमएमवाई ऋण'],['Approved (₹ crore)','स्वीकृत (₹ करोड़)'],['Disbursed (₹ crore)','वितरित (₹ करोड़)']],
    urban:[['Completed (lakh)','पूरे (लाख)'],['Started (lakh)','शुरू (लाख)'],['Sanctioned (lakh)','स्वीकृत (लाख)']],
    ujjwala:[['Connections released','जारी कनेक्शन']],
    clean:[['ODF Plus villages','ओडीएफ प्लस गाँव'],['Model villages','मॉडल गाँव'],['SBM villages','मिशन के गाँव']]
  }
  function showReports(current) {
    for(const [id,fields] of Object.entries(labels)){
      const output=get('metrics-'+id)
      const saved=dashboard[id]
      const incoming=current?.[id]
      const valid=incoming?.checked>=saved.checked && incoming.checked<=Date.now()+86400000
        && Array.isArray(incoming.metrics) && incoming.metrics.length===fields.length
        && incoming.metrics.every(x=>Number.isFinite(x)&&x>0&&x<1e10)
      const report=valid?incoming:saved
      if(id==='housing'){
        const bar=get('housing').querySelector('progress')
        const done=report.metrics[0], total=bar.max
        const unit=t('houses','घर')
        bar.value=done
        const measure=bar.parentElement
        measure.querySelector('b').textContent=number(done)+' / '+number(total)+' '+unit
        measure.querySelector('strong').textContent=(100*done/total).toFixed(1)+'%'
        measure.querySelector('small').textContent=t('Remaining','शेष')+' · '+number(total-done)+' '+unit
        get('housing').querySelector('.references small').textContent=t('Evidence date','स्रोत की तारीख')+' · '+date(report.asOf)
      }
      const recent=valid && report.ok && Date.now()-report.checked<86400000
      const rows=fields.map((label,i)=>{
        const line=node('div',t(...label))
        if(i===1 && report.prior)line.append(' · '+report.prior)
        line.append(node('b',number(report.metrics[i])))
        return line
      })
      const period=[report.year,report.asOf && date(report.asOf)].filter(Boolean).join(' · ')
      if(period)rows.unshift(node('small',period))
      rows.push(node('small',(recent?t('Source checked','स्रोत जाँचा'):t('Saved figures','सहेजे आँकड़े'))+' · '+date(report.checked)))
      output.replaceChildren(...rows)
    }
  }
  showReports(null)
  read('progress.json').then(showReports).catch(()=>showReports(null))

  const news=get('bulletins')
  read('policy-news.json').then(feed=>{
    news.textContent=t('PIB announcements checked ','पीआईबी सूचनाओं की जाँच ')+date(feed.checked)
    for(const item of feed.items.slice(0,6)){
      if(!/^\d{5,10}$/.test(item.id))continue
      const a=node('a',item.title)
      a.href='https://www.pib.gov.in/PressReleasePage.aspx?PRID='+item.id
      news.append(document.createElement('br'),a)
    }
    if(feed.items.length)news.parentElement.querySelector('summary').textContent=t('Official news & methodology','सरकारी समाचार और तरीका')
  }).catch(()=>{news.textContent=t('Announcement feed unavailable','सूचना सेवा उपलब्ध नहीं है')})
})()