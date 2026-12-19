const runs = data.scenarios,
  base = runs[0],
  outage = runs.filter((r) => r.scenario.endsWith("offline")).sort((a, b) => b.delta - a.delta);
function controls() {
  let names =
    page === 0
      ? [
          "Base",
          "10% capacity reserve",
          "Opening budget −10%",
          "Single source",
          "Demand +10%",
          "Demand +20%",
          "Demand +30%",
        ]
      : page === 1
        ? ["10%", "20%", "30%"]
        : outage.map((r) => r.scenario);
  el("controls").innerHTML = options(
    "choice",
    ["Operating policy", "Demand above base", "Unavailable location"][page],
    names,
    page === 1 ? "30%" : names[0],
  );
}
function draw() {
  const selected = el("choice").value;
  let html = "";
  if (page === 1) {
    const pool = runs.filter((r) => r.scenario.includes("+" + selected));
    const optimal = pool[0],
      restricted = pool[1],
      fixed = pool[2],
      demand = optimal.required;
    const headroom = base.capacity - demand;
    const names = [
      "All sites eligible",
      "Existing sites only",
      "Freeze existing capacity",
      "Freeze and allow entry",
    ];
    html = cards([
      ["Demand", fmt(demand, 1), "Units this period"],
      ["Eligible plan", fmt(optimal.total, 2), "Minimum cost"],
      ["Fixed headroom", fmt(headroom, 1), "Existing sites only"],
      ["Assignments", fmt(restricted.assignments), "Existing sites · variable capacity"],
    ]);
    html +=
      headroom < 0
        ? note(
            "Prepare site 6.",
            "At this demand level, the five-site plan only works if splitting orders raises capacity. With baseline capacity frozen, demand exceeds supply by " +
              fmt(-headroom, 1) +
              " units.",
          )
        : note(
            "Retain the five sites.",
            "The fixed-capacity check still covers demand. Reassess the split before changing the footprint.",
          );
    html += pair(
      box(
        "Demand against existing capacity",
        "Units of demand or throughput, using one scale.",
        bars(
          [
            ["Demand", demand, C],
            ["Fixed supply", base.capacity, A],
            ["Modelled supply", restricted.capacity, B],
          ],
          2050,
          (x) => fmt(x, 1),
        ),
      ),
      box(
        "Why the answers differ",
        "One customer can count at more than one facility.",
        copy([
          [
            "Predicted capacity",
            restricted.assignments +
              " assignments count at a 1% minimum share, versus " +
              base.assignments +
              " at base. A positive coefficient gives each assignment extra predicted capacity.",
          ],
          [
            "Fixed capacity",
            "Freeze baseline sites at their original throughput. Any new site receives zero customer-count credit.",
          ],
        ]),
      ),
    );
    html += table(
      "Capacity policy comparison",
      "Existing = only the five baseline sites are eligible. No costs are reported for an infeasible plan.",
      ["Policy", "Open sites", "Capacity", "Counted routes", "Total cost", "Status"],
      pool.map((r, i) => [
        names[i],
        r.network || "—",
        fmt(r.capacity, 2),
        fmt(r.assignments),
        fmt(r.total, 2),
        r.feasible ? "Feasible" : "Infeasible",
      ]),
    );
  } else {
    const s = runs.find((r) => r.scenario === selected);
    const sites = data.sites.filter((r) => r.scenario === selected),
      routes = data.routes.filter((r) => r.scenario === selected);
    const peak = Math.max(...sites.map((r) => (r.load / r.capacity) * 100));
    const guidance = {
      Base: [
        "Protect sites 5 and 7.",
        "Both run at full predicted throughput. Holding 10% capacity in reserve costs an extra 276.51 units, or 0.84%.",
      ],
      "10% capacity reserve": [
        "Buy operating headroom.",
        "The same five sites serve the full order book with peak utilisation capped at 90%. Verify throughput before treating this as a service guarantee.",
      ],
      "Opening budget −10%": [
        "Avoid an isolated opening-cost target.",
        "Dropping site 9 lowers fixed cost but raises transport cost by more. Total cost increases by 5.39%.",
      ],
      "Single source": [
        "Price the cost of coordination.",
        "Routing each customer to one site adds 189.30 cost units. Prefer it if the handling saved exceeds this premium.",
      ],
      "Demand +30%": [
        "Test site 6.",
        "Switch to Demand stress to compare growth with and without capacity credits from split orders.",
      ],
    };
    html = cards([
      [
        "Total cost",
        fmt(s.total, 2),
        s.delta ? "+" + pct(s.change_pct, 2) + " vs base" : "Opening + service",
      ],
      ["Sites open", s.sites + " / 10", "15 customers served"],
      ["Peak use", pct(peak, 1), "Of modelled capacity"],
      ["Unit cost", fmt(s.unit_cost, 2), fmt(s.required, 1) + " units served"],
    ]);
    if (page === 0) {
      html += note(
        ...(guidance[selected] || [
          "Keep the current footprint.",
          "The same sites remain cost-minimising. Check the capacity assumption in Demand stress.",
        ]),
      );
      html += pair(
        box(
          "Site utilisation",
          "Served load divided by predicted capacity. Amber marks at least 95%.",
          bars(
            sites.map((r) => [
              "Site " + r.site,
              (r.load / r.capacity) * 100,
              r.load / r.capacity >= 0.95 ? D : A,
            ]),
            100,
            (x) => pct(x, 1),
          ),
        ),
        box(
          "Where the budget goes",
          "Opening and service costs in model units.",
          bars(
            [
              ["Opening", s.opening, B],
              ["Service", s.service, C],
            ],
            s.total,
            (x) => fmt(x, 2),
          ) +
            copy([
              [
                "Network " + s.network,
                s.assignments +
                  " counted routes across " +
                  s.customers +
                  " customers. " +
                  pct((s.service / s.total) * 100, 1) +
                  " of spend is driven by service.",
              ],
            ]),
        ),
      );
      html += table(
        "Customer allocation",
        "One row per active route. A customer can split demand across sites.",
        ["Customer", "Site", "Share", "Units", "Unit cost", "Route cost", "Counted"],
        routes.map((r) => [
          r.customer,
          r.site,
          pct(r.share * 100, 2),
          fmt(r.units, 2),
          fmt(r.unit_cost),
          fmt(r.units * r.unit_cost, 2),
          r.counted ? "Yes" : "No",
        ]),
      );
    } else {
      html += note(
        "Protect site 5 first.",
        "Its loss carries the largest incremental cost of any single outage. Re-optimisation assumes replacement sites can open immediately.",
      );
      html += pair(
        box(
          "Incremental cost vs base",
          "Each outage is independently optimised against the same demand.",
          bars(
            outage.map((r) => [r.scenario.replace(" offline", ""), r.delta, r === s ? D : C]),
            outage[0].delta,
            (x) => fmt(x, 2),
          ),
        ),
        box(
          "Reallocation under this outage",
          selected + " · " + s.network + " remain or open.",
          bars(
            sites.map((r) => [
              "Site " + r.site,
              (r.load / r.capacity) * 100,
              r.load / r.capacity >= 0.95 ? D : A,
            ]),
            100,
            (x) => pct(x, 1),
          ),
        ),
      );
      html += table(
        "Outage cost ranking",
        "Amounts exclude transition time, relocation and service penalties.",
        ["Unavailable", "Revised network", "Total cost", "Premium", "Change"],
        outage.map((r) => [r.scenario, r.network, fmt(r.total, 2), fmt(r.delta, 2), pct(r.change_pct, 2)]),
      );
    }
  }
  el("view").innerHTML = html;
}
mount(["Network plan", "Demand stress", "Site outages"], controls, draw);
