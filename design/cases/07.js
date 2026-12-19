const review = data.review,
  summary = data.test_summary[0],
  models = data.validation;
const rangeLabel = (r) =>
  r.lens === "Product"
    ? r.room === "Other"
      ? "Other rooms"
      : (r.room === "Entire home/apt" ? "Home" : "Room") +
        " · " +
        r.stay.split(" ")[0] +
        "n · " +
        r.size +
        "p"
    : r.label;
function controls() {
  el("controls").innerHTML =
    page === 2
      ? ""
      : options("th", "Review threshold", ["20%", "30%", "50%"], "30%") +
        (page === 0
          ? options("room", "Listing type", ["All", "Entire home/apt", "Private room", "Other"], "All")
          : options("order", "Sort by", ["Queue size", "Flag rate", "Model error"], "Queue size"));
}
function draw() {
  if (page === 2) {
    const tree = models.filter((r) => r.model === "XGBoost"),
      delta = (tree[1].mean_fold_rmse / tree[0].mean_fold_rmse - 1) * 100;
    el("view").innerHTML =
      cards([
        ["Labelled listings", "4,796", "One prediction per listing"],
        ["Random split", fmt(tree[0].mean_fold_rmse, 4), "Mean fold log RMSE"],
        ["Unseen areas", fmt(tree[1].mean_fold_rmse, 4), "62 neighbourhoods grouped"],
        ["Test references", fmt(summary.rows), "Unlabelled listings"],
      ]) +
      note(
        "Validate each new market.",
        "With entire neighbourhoods held out, log error rises " +
          pct(delta) +
          ". Sample local comparables before acting on an unusual price.",
      ) +
      pair(
        box(
          "Validation by split",
          "Lower is better. Mean of five fold-level root mean squared errors on log price.",
          legend([
            ["XGBoost", A],
            ["Log mean", B],
          ]) +
            bars(
              models.map((r) => [
                (r.design === "Random listings" ? "Random" : "Unseen") + " · " + r.model,
                r.mean_fold_rmse,
                r.model === "XGBoost" ? A : B,
              ]),
              0.9,
              (x) => fmt(x, 4),
            ),
        ),
        box(
          "Unlabelled test set",
          "Distribution of 1,204 predicted nightly references in dataset dollars.",
          bars(
            [
              ["10th percentile", summary.p10, C],
              ["Median", summary.median, A],
              ["90th percentile", summary.p90, B],
            ],
            300,
            usd,
          ) +
            copy([
              [
                "How to interpret this",
                "The range describes variation across listings. Individual prediction uncertainty requires a separate estimate.",
              ],
            ]),
        ),
      ) +
      table(
        "Fold-by-fold results",
        "Log mean uses the mean training log price within each fold.",
        ["Holdout", "Model", "Fold", "Rows", "Log RMSE"],
        data.folds.map((r) => [r.design, r.model, r.fold, fmt(r.rows), fmt(r.rmse, 5)]),
      );
    return;
  }
  const threshold = parseInt(el("th").value);
  const rows = review.filter(
    (r) =>
      r.threshold === threshold &&
      r.lens === (page ? "Geography" : "Product") &&
      (page || el("room").value === "All" || r.room === el("room").value),
  );
  const sort = page
    ? { "Queue size": "flags", "Flag rate": "rate", "Model error": "log_rmse" }[el("order").value]
    : "flags";
  rows.sort((a, b) => b[sort] - a[sort]);
  const n = sum(rows, (r) => r.n),
    f = sum(rows, (r) => r.flags),
    h = sum(rows, (r) => r.above);
  const ranked = rows.filter((r) => r.status === "Review");
  const first = ranked[0];
  const chart = (ranked.length ? ranked : rows).slice(0, 5);
  const stat =
    sort === "flags"
      ? ["Review volume", "Cases at least " + threshold + "% from the reference."]
      : sort === "rate"
        ? ["Flag rate", "Share of listings outside the threshold."]
        : ["Model error", "Pooled root mean squared error on log price."];
  const countBy = (t) =>
    sum(
      review.filter(
        (r) =>
          r.threshold === t &&
          r.lens === rows[0].lens &&
          (page || el("room").value === "All" || r.room === el("room").value),
      ),
      (r) => r.flags,
    );
  el("view").innerHTML =
    cards([
      ["Listings", fmt(n), "Held out during scoring"],
      ["Review queue", fmt(f), pct((f / n) * 100) + " of selection"],
      ["Above reference", fmt(h), "At least " + threshold + "% above"],
      ["Below reference", fmt(f - h), "At least " + threshold + "% below"],
    ]) +
    note(
      first
        ? "Review " +
            esc(
              first.lens === "Product"
                ? (first.room === "Entire home/apt" ? "entire homes" : "private rooms") +
                    " for " +
                    first.size +
                    " guests, " +
                    first.stay.replace(" nights", "") +
                    " nights minimum"
                : first.label,
            ) +
            "."
        : "Use pooled results cautiously.",
      first
        ? fmt(first.flags) +
            " flags among " +
            fmt(first.n) +
            " listings. Compare minimum stays, amenities and local context before suggesting any price change."
        : "Shared and hotel rooms have limited coverage. Inspect individual comparables.",
    ) +
    pair(
      box(
        stat[0],
        stat[1] +
          (page ? " The pooled area is excluded from ranking." : " n = minimum nights, p = guests."),
        (sort === "flags"
          ? legend([
              ["Above reference", B],
              ["Below reference", C],
            ])
          : "") +
          bars(
            chart.map((r) => [
              rangeLabel(r),
              sort === "flags" ? r.above : r[sort],
              sort === "flags" ? B : A,
              sort === "flags" ? r.below : 0,
              C,
            ]),
            Math.max(1e-6, ...chart.map((r) => r[sort])),
            (x) => (sort === "rate" ? pct(x) : sort === "flags" ? fmt(x) : fmt(x, 3)),
          ),
      ),
      box(
        "Workload by threshold",
        "How many comparisons would the team need to check?",
        bars(
          [20, 30, 50].map((t) => [t + "% gap", countBy(t), t === threshold ? A : C]),
          countBy(20),
          fmt,
        ) +
          copy([
            [
              "What a flag means",
              "A posted price differs from the out-of-fold model reference. Availability, occupancy and willingness to pay are distinct measures.",
            ],
          ]),
      ),
    ) +
    table(
      page ? "Neighbourhood review" : "Product review",
      "Posted and reference are mean nightly amounts in dataset dollars. Groups below 50 are excluded from priority rankings.",
      ["Segment", "Rows", "Above", "Below", "Flags", "Rate", "Posted", "Reference", "Log RMSE", "Status"],
      rows.map((r) => [
        r.label,
        fmt(r.n),
        r.above,
        r.below,
        r.flags,
        pct(r.rate),
        usd(r.mean_posted),
        usd(r.mean_reference),
        fmt(r.log_rmse, 3),
        r.status,
      ]),
    );
}
mount(["Price review", "Areas", "Validation"], controls, draw);
