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
