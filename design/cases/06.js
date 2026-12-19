const plan = data.plan,
  presets = data.scenarios;
const dials = [
  ["employer_pct", "Employer revenue", 50, 140],
  ["ad_pct", "Advertising", 0, 120],
  ["subscription_pct", "Subscriptions", 50, 140],
  ["cost_pct", "Operating costs", 80, 140],
];
function controls() {
  el("controls").innerHTML =
    page === 0
      ? options(
          "preset",
          "Scenario",
          presets.map((r) => r.scenario),
          "Base plan",
        )
      : page === 1
        ? dials
            .map(
              ([key, label, min, max]) =>
                "<label>" +
                label +
                ' <output id="out' +
                key +
                '"></output><input type="range" min="' +
                min +
                '" max="' +
                max +
                '" step="5" id="' +
                key +
                '" value="' +
                (key === "ad_pct" ? 0 : 100) +
                '"></label>',
            )
            .join("")
        : "";
}
function forecast(s) {
  let cash = s.funding,
    profit = 0;
  return plan.map((p) => {
    const e =
        ((p.featured_jobs + p.recruiter_accounts + p.basic_pages + p.premium_pages + p.enterprise) *
          s.employer_pct) /
        100,
      a = (p.advertising * s.ad_pct) / 100,
      t = (p.individual * s.subscription_pct) / 100,
      rev = e + a + t,
      c = (p.opex * s.cost_pct) / 100,
      g = 1 - s.variable_pct / 100,
      value = rev * g - c;
    cash += value;
    profit += value;
    return {
      year: p.year,
      revenue: rev,
      operating: value,
      closing_cash: cash,
      cumulative: profit,
      fixed: c,
      break_even: c / g,
      employers: e,
      ads: a,
      subscriptions: t,
    };
  });
}
function line(rows) {
  const sets = [
    ["closing_cash", A],
    ["operating", B],
  ];
  const all = sets.flatMap(([k]) => rows.map((r) => r[k])),
    lo = Math.min(0, ...all),
    hi = Math.max(0, ...all);
  const X = (i) => 86 + i * 102,
    Y = (v) => 18 + ((hi - v) * 172) / (hi - lo);
  let svg =
    '<svg class="chart" role="img" aria-label="End cash and annual operating result. Exact amounts in the table." viewBox="0 0 530 222">';
  for (const t of [0, hi, lo, (hi + lo) / 2].filter((v, i, a) =>
    a.slice(0, i).every((p) => Math.abs(p - v) > (hi - lo) * 0.105),
  )) {
    svg +=
      '<line x1="79" x2="507" y1="' +
      Y(t) +
      '" y2="' +
      Y(t) +
      '" stroke="' +
      (t === 0 ? "#7594b3" : "#263e5a") +
      '"/><text x="71" y="' +
      (Y(t) + 4) +
      '" text-anchor="end">' +
      (t === 0 ? "€0" : money(t / 1000) + "k") +
      "</text>";
  }
  svg +=
    '<defs><linearGradient id="cashTint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4fbaff" stop-opacity=".29"/><stop offset="1" stop-color="#4fbaff" stop-opacity=".01"/></linearGradient></defs>';
  svg +=
    '<path fill="url(#cashTint)" d="M' +
    X(0) +
    " " +
    Y(lo) +
    " L" +
    rows.map((r, i) => X(i) + " " + Y(r.closing_cash)).join(" L") +
    " L" +
    X(rows.length - 1) +
    " " +
    Y(lo) +
    'Z"/>';
  for (const [k, c] of sets) {
    svg +=
      '<polyline stroke-width="3" fill="none" stroke="' +
      c +
      '" points="' +
      rows.map((r, i) => X(i) + "," + Y(r[k])).join(" ") +
      '"/>';
    svg += rows
      .map(
        (r, i) =>
          '<circle cx="' +
          X(i) +
          '" cy="' +
          Y(r[k]) +
          '" r="4.5" fill="' +
          c +
          '"><title>Y' +
          r.year +
          " · " +
          money(r[k]) +
          "</title></circle>",
      )
      .join("");
  }
  return (
    legend([
      ["Year-end cash", A],
      ["Operating result", B],
    ]) +
    svg +
    rows
      .map((r, i) => '<text x="' + X(i) + '" y="215" text-anchor="middle">Y' + r.year + "</text>")
      .join("") +
    "</svg>"
  );
}
function draw() {
  if (page === 2) {
    const r = data.research;
    el("view").innerHTML =
      cards([
        ["Valid responses", "120", "Targeted fieldwork"],
        ["Pilot language", "Chinese", "Industry professionals"],
        ["Job listing", "€99–199", "Pilot price per post"],
        ["Recruiter plan", "€200", "Monthly price assumption"],
      ]) +
      note(
        "Test employer demand first.",
        "Information quality ranked as a major problem. A paid hiring pilot can test the separate question of willingness to pay.",
      ) +
      pair(
        box(
          "Reported pain points",
          "Multiple selections allowed. Shares use 120 valid responses.",
          bars(
            r.map((d) => [d.issue, (d.responses / d.sample) * 100, A]),
            100,
            (x) => pct(x, 1),
          ),
        ),
        box(
          "Launch sequence",
          "Start with active blockchain professionals.",
          copy([
            [
              "01 · Ratings and moderated posts",
              "Track repeat visits and moderation time per useful contribution.",
            ],
            ["02 · Employer pilot", "Use paid job listings to measure first purchase and renewal."],
            [
              "03 · Expansion",
              "Scale only when repeat employer revenue covers incremental acquisition and governance costs.",
            ],
          ]),
        ),
      ) +
      table(
        "What still needs validation",
        "Every revenue stream is a projection. The survey measured pain points.",
        [
          "Year",
          "Registered users",
          "Monthly active users",
          "Job revenue",
          "Recruiter revenue",
          "Enterprise",
          "Advertising",
        ],
        plan.map((p) => [
          "Y" + p.year,
          fmt(p.registered),
          fmt(p.active_rate * p.registered),
          money(p.featured_jobs),
          money(p.recruiter_accounts),
          money(p.enterprise),
          money(p.advertising),
        ]),
      );
    return;
  }
  let s;
  if (!page) {
    s = presets.find((r) => r.scenario === el("preset").value);
  } else {
    s = { ...presets[0] };
    for (const [k] of dials) {
      s[k] = +el(k).value;
      el("out" + k).value = s[k] + "% of plan";
    }
  }
  const rows = forecast(s),
    r = rows[3],
    bottom = Math.min(...rows.map((p) => p.closing_cash)),
    first = rows.find((p) => p.operating >= 0),
    loss = rows.find((p) => p.closing_cash < 0);
  const b = r.operating >= 0,
    gap = Math.abs(r.revenue - r.break_even);
  const title =
    bottom < 0
      ? "Cover the cash shortfall."
      : !b
        ? "Close the year 4 gap."
        : "Test the year 4 assumptions.";
  const message =
    (loss
      ? "Year " +
        loss.year +
        " is the first negative year-end. The maximum shortfall is " +
        money(-bottom) +
        ". "
      : "") +
    "Year 4 revenue is " +
    money(gap) +
    (b ? " above" : " below") +
    " break-even. " +
    (b
      ? "Validate paid employer renewals before expanding."
      : "At €200 per month, " +
        Math.ceil(gap / 200) +
        " extra recruiter account-month" +
        (Math.ceil(gap / 200) === 1 ? "" : "s") +
        " would close the annual gap at unchanged fixed cost.");
  el("view").innerHTML =
    cards([
      [
        "Year 4 result",
        money(r.operating),
        r.operating < 0 ? "Projected operating loss" : "Projected operating result",
        r.operating < 0 ? "negative" : "",
      ],
      ["First profit", first ? "Year " + first.year : "None in Y1–5", "Annual, before tax"],
      ["Lowest cash", money(bottom), "Minimum year-end balance", bottom < 0 ? "negative" : ""],
      [
        "Funding gap",
        money(Math.max(0, -bottom)),
        "Before any extra financing",
        bottom < 0 ? "shortfall" : "",
      ],
    ]) +
    note(title, message) +
    pair(
      box(
        "Five-year cash path",
        "€650,000 initial funding · negative balances indicate unmet financing.",
        line(rows),
      ),
      box(
        "Year 4 revenue mix",
        "All percentages apply to the original five-year plan.",
        bars(
          [
            ["Employers", r.employers, A],
            ["Subscriptions", r.subscriptions, B],
            ["Advertising", r.ads, C],
          ],
          Math.max(r.employers, r.subscriptions, r.ads),
          money,
        ) +
          copy([
            [
              "Break-even revenue · " + money(r.break_even),
              "Operating costs of " + money(r.fixed) + " at a 95% gross margin.",
            ],
            [
              "Cumulative result · " + money(rows[4].cumulative),
              "Sum of operating results through year 5, excluding financing.",
            ],
          ]),
      ),
    ) +
    table(
      "Annual plan",
      "Operating result approximates cash flow. No tax, debt service, capex or working-capital schedule.",
      [
        "Year",
        "Revenue",
        "Operating costs",
        "Break-even sales",
        "Operating result",
        "Cumulative result",
        "Closing cash",
      ],
      rows.map((p) => [
        "Y" + p.year,
        money(p.revenue),
        money(p.fixed),
        money(p.break_even),
        money(p.operating),
        money(p.cumulative),
        money(p.closing_cash),
      ]),
    );
  el("view")
    .querySelectorAll("td")
    .forEach((cell) => {
      if (cell.textContent.startsWith("−€")) cell.classList.add("negative");
    });
}
mount(["Financial plan", "Stress test", "Market entry"], controls, draw);
