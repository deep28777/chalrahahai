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
