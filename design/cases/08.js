const fits = data.fit;
function controls() {
  let base =
    options("req", "Order requests", [1600, 2000, 2400], 2000) +
    options("lot", "Supplier pack", [25, 50, 100], 50);
  el("controls").innerHTML =
    page === 0
      ? base +
        options("policy", "Allocation", ["Service first", "Equal"], "Service first") +
        options(
          "case",
          "Cost scenario",
          data.assumptions.map((x) => x.scenario),
          "Base",
        )
      : page === 1
        ? base + options("k", "Size bands", [3, 4, 5, 6, 7], 4)
        : options("k", "Size bands", [3, 4, 5, 6, 7], 4);
}
function draw() {
  let html = "";
  if (page === 0) {
    const req = +el("req").value,
      pack = +el("lot").value,
      policy = el("policy").value,
      s = el("case").value;
    const rows = data.costs.filter(
      (r) => r.pack === pack && r.requests === req && r.policy === policy && r.scenario === s,
    );
    const best = rows.find((r) => r.cost_rank === 1),
      next = rows.find((r) => r.cost_rank === 2);
    const a = data.assumptions.find((r) => r.scenario === s);
    html = cards([
      ["Lowest cost", best.sizes + " bands", "Among the five plans"],
      ["Expected cost", money(best.cost), "Excludes common unit cost"],
      ["Order fill", pct(best.fill_pct), "Expected units served"],
      ["Unfilled", fmt(best.missed, 1), "Orders without stock"],
    ]);
    html += note(
      "Pilot " + best.sizes + " bands.",
      "The model puts this plan " +
        money(next.cost - best.cost) +
        " below the " +
        next.sizes +
        "-band alternative. Check real order shares and fit-review costs before buying stock.",
    );
    html += pair(
      box(
        "Cost by assortment",
        "Expected cost for 2,000 stocked units. The lowest total is highlighted.",
        bars(
          rows.map((r) => [r.sizes + " bands", r.cost, r === best ? A : C]),
          Math.max(...rows.map((r) => r.cost)),
          money,
        ),
      ),
      box(
        "What drives the decision",
        "Selected assumptions per planning period.",
        bars(
          [
            ["Fit reviews", best.review_cost, B],
            ["Unfilled + spare", best.imbalance_cost, D],
            ["Setup", best.setup_cost, C],
          ],
          best.cost,
          money,
        ) +
          copy([
            [
              "Cost inputs",
              money(a.setup_eur) +
                " per band, " +
                money(a.review_eur) +
                " per fit check, " +
                money(a.miss_eur) +
                " per unfilled order and " +
                money(a.left_eur) +
                " per spare item.",
            ],
          ]),
      ),
    );
    html +=
      table(
        "Compare the five plans",
        "Expected counts can be fractional. A review is triggered by distance from a size prototype.",
        ["Bands", "Served", "Fill rate", "Unfilled", "Left over", "Fit checks", "Cost", "vs 4 bands¹"],
        rows.map((r) => [
          r.sizes,
          fmt(r.served, 1),
          pct(r.fill_pct),
          fmt(r.missed, 1),
          fmt(r.leftover, 1),
          fmt(r.reviews, 1),
          money(r.cost),
          money(r.saving_vs_four),
        ]),
      ) +
      '<p class="hint">¹ Positive amounts are modelled savings relative to four bands at the same settings.</p>';
  } else if (page === 1) {
    const req = +el("req").value,
      pack = +el("lot").value,
      k = +el("k").value;
    const ok = (r) => r.sizes === k && r.pack === pack && r.requests === req;
    const plans = data.costs.filter((r) => ok(r) && r.scenario === "Base"),
      service = plans.find((r) => r.policy === "Service first"),
      even = plans.find((r) => r.policy === "Equal");
    const rows = data.allocation.filter((r) => ok(r) && r.policy === "Service first");
    const worst = [...rows].sort((a, b) => b.shortage - a.shortage)[0],
      gain = service.served - even.served;
    html = cards([
      ["Units to buy", "2,000", fmt(2000 / pack) + " full packs"],
      ["Service first", pct(service.fill_pct, 2), "Expected fill rate"],
      ["Equal split", pct(even.fill_pct, 2), "Same total inventory"],
      ["Fill difference", (gain > 0 ? "+" : "") + fmt(gain, 1), "Units vs equal allocation"],
    ]);
    html += note(
      "Check band " + worst.band + " first.",
      fmt(worst.shortage, 1) +
        " expected unfilled orders in this band. The buy uses training proportions. A separate sample tests the resulting stock split.",
    );
    html += pair(
      box(
        "Planned units",
        "Service-first plan · complete supplier packs.",
        bars(
          rows.map((r) => ["Band " + r.band, r.stock, A]),
          Math.max(...rows.map((r) => r.stock)),
          fmt,
        ),
      ),
      box(
        "Expected mismatch",
        "A band can have both risks across possible demand outcomes.",
        legend([
          ["Unfilled", D],
          ["Left over", C],
        ]) +
          bars(
            rows.map((r) => ["Band " + r.band, r.shortage, D, r.surplus, C]),
            Math.max(...rows.map((r) => r.shortage + r.surplus)),
            (x) => fmt(x, 1),
          ),
      ),
    );
    html += table(
      "Purchase plan",
      "Band numbers are ordered by waist within the chosen assortment.",
      ["Band", "Packs", "Buy", "Requests", "Filled", "Unfilled", "Left over"],
      rows.map((r) => [
        r.band,
        r.stock / pack,
        r.stock,
        fmt(r.expected, 1),
        fmt(r.served, 1),
        fmt(r.shortage, 1),
        fmt(r.surplus, 1),
      ]),
    );
  } else {
    const k = +el("k").value,
      r = fits.find((x) => x.sizes === k),
      rows = data.bands.filter((x) => x.sizes === k);
    html = cards([
      ["Validation", fmt(r.holdout), "Of 4,082 measurements"],
      ["Fit review", pct(r.outside_pct), r.exceptions + " outside tolerance"],
      ["Waist error", fmt(r.waist_mae, 2) + " cm", "Mean absolute distance"],
      ["Run stability", fmt(r.init_mean_ari, 3), "Mean adjusted Rand index"],
    ]);
    html += note(
      "Use this as a sizing study.",
      "A check is triggered by more than 5 cm at the waist or chest, or 3 cm at the sleeve. These limits are illustrative. No garment returns were observed.",
    );
    html += pair(
      box(
        "Review rate by band count",
        "Share outside one or more tolerances on 817 validation cases.",
        bars(
          fits.map((t) => [t.sizes + " bands", t.outside_pct, t === r ? A : C]),
          100,
          (x) => pct(x, 1),
        ),
      ),
      box(
        "Sensitivity to modelling choices",
        "K-means on five standardised measurements.",
        copy([
          [
            "Separation · " + fmt(r.silhouette, 3),
            "The silhouette score compares within-band cohesion with the nearest alternative band. Higher is better.",
          ],
          [
            "Initialisation · " + fmt(r.init_min_ari, 3) + " minimum agreement",
            "Ten single starts compared with a 20-start fit. Agreement of 1 means identical partitions.",
          ],
          [
            "Without scaling · " + fmt(r.unscaled_ari, 3) + " agreement",
            "Removing standardisation changes the weight of each dimension. Validate proposed sizes with a physical fitting.",
          ],
        ]),
      ),
    );
    html += table(
      "Size prototypes",
      "Training centres sorted by waist. Distances are centimetres and weight is in kilograms.",
      ["Band", "Height", "Waist", "Chest", "Sleeve", "Weight", "Validation", "Checks"],
      rows.map((x) => [
        x.band,
        ...[x.height_cm, x.waist_cm, x.chest_cm, x.sleeve_cm, x.weight_kg].map((v) => fmt(v, 1)),
        x.validation,
        x.exceptions,
      ]),
    );
  }
  el("view").innerHTML = html;
}
mount(["Assortment", "Stock plan", "Fit quality"], controls, draw);
