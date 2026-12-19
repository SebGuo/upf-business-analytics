const fmt = (x, d = 0) =>
  x == null
    ? "—"
    : Number(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (x, d = 1) => fmt(x, d) + "%",
  money = (x) => (x < 0 ? "−" : "") + "€" + fmt(Math.abs(x)),
  usd = (x) => "$" + fmt(x);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const sum = (list, f) => list.reduce((v, r) => v + Number(f(r)), 0);
function options(id, name, choices, value) {
  return (
    "<label>" +
    name +
    '<select id="' +
    id +
    '">' +
    choices
      .map((t) => "<option " + (String(t) === String(value) ? "selected" : "") + ">" + esc(t) + "</option>")
      .join("") +
    "</select></label>"
  );
}
function cards(rows) {
  return (
    '<div class="cards">' +
    rows
      .map(
        ([t, v, h, tone = ""]) =>
          '<div class="card"><small>' +
          t +
          '</small><strong class="' +
          tone +
          '">' +
          v +
          '</strong><div class="hint">' +
          h +
          "</div></div>",
      )
      .join("") +
    "</div>"
  );
}
function note(b, t) {
  return '<div class="note"><b>' + b + "</b> " + t + "</div>";
}
function box(title, sub, body) {
  return "<article><h2>" + title + "</h2><p>" + sub + "</p>" + body + "</article>";
}
function pair(...args) {
  return '<div class="pair">' + args.join("") + "</div>";
}
function copy(lines) {
  return (
    '<div class="copy">' +
    lines.map(([t, s]) => "<div><b>" + t + "</b><p>" + s + "</p></div>").join("") +
    "</div>"
  );
}
function legend(list) {
  return (
    '<div class="legend">' +
    list
      .map(([name, color]) => '<span class="key" style="--tone:' + color + '">' + name + "</span>")
      .join("") +
    "</div>"
  );
}
function bars(list, max, show = fmt) {
  return (
    '<div class="bars">' +
    list
      .map(
        ([name, value, color, second, secondColor]) =>
          '<div class="bar"><span>' +
          esc(name) +
          '</span><div class="track"><i style="background:' +
          (color || A) +
          ";width:" +
          (value * 100) / max +
          '%"></i>' +
          (second
            ? '<i style="background:' + secondColor + ";width:" + (second * 100) / max + '%"></i>'
            : "") +
          "</div><b>" +
          show(value + (second || 0)) +
          "</b></div>",
      )
      .join("") +
    "</div>"
  );
}
function table(title, sub, headers, rows) {
  exportRows = [headers, ...rows];
  return (
    "<section><h2>" +
    title +
    "</h2><p>" +
    sub +
    '</p><div class="scroll"><table><thead><tr>' +
    headers.map((t) => '<th scope="col">' + esc(t) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.map((r) => "<tr>" + r.map((v) => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("") +
    "</tbody></table></div></section>"
  );
}
el("export").onclick = () => {
  const body = exportRows
    .map((r) => r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const u = URL.createObjectURL(new Blob(["\ufeff" + body], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = u;
  link.download = "UPF-" + caseCode[id] + "-" + (page + 1) + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(u), 1500);
};
function mount(names, controls, draw) {
  el("tabs").innerHTML = names.map((n, i) => '<button data-tab="' + i + '">' + n + "</button>").join("");
  const go = (i) => {
    page = i;
    document.querySelectorAll("[data-tab]").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    controls();
    draw();
  };
  el("tabs")
    .querySelectorAll("button")
    .forEach((b, i) => (b.onclick = () => go(i)));
  el("controls").oninput = draw;
  go(0);
}
