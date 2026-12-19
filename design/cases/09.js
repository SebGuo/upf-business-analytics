const cut = () =>
  options(
    "pool",
    "Share ranked highest",
    ["5%", "10%", "15%", "20%", "25%", "30%", "40%", "50%", "75%", "100%"],
    "20%",
  );
function controls() {
  el("controls").innerHTML =
    page === 0
      ? cut()
      : page === 1
        ? cut() +
          options("eff", "Relative churn reduction", ["0%", "5%", "10%", "15%", "20%"], "10%") +
          options("cost", "Cost per contact (€)", [2, 4, 8], 4) +
          options("margin", "Contribution per save (€)", [60, 100, 150], 100)
        : "";
}
function draw() {
  let html = "";
  if (page === 0) {
    const r = data.targeting.find((x) => x.top_pct === parseInt(el("pool").value));
    const list = data.targeting.filter((x) => [5, 10, 20, 30, 50, 100, r.top_pct].includes(x.top_pct));
    html = cards([
      ["Review pool", fmt(r.contacts), "Of " + fmt(r.population) + " test accounts"],
      ["Observed churn", fmt(r.events), "Of " + fmt(r.all_events) + " total churn events"],
      ["Churn captured", pct(r.capture_pct), "Share of observed events"],
      ["Risk lift", fmt(r.lift, 2) + "×", "vs random selection"],
    ]);
    html += note(
      "Use the ranking to size a pilot.",
      fmt(r.events) +
        " customers in the selected pool churned. A random group of the same size would contain about " +
        fmt(r.random_events) +
        " on average. Only an experiment can establish how many would stay after outreach.",
    );
    html += pair(
      box(
        "Churn captured",
        "Cumulative share of all churn events, by number of accounts reviewed.",
        bars(
          list.map((x) => ["Top " + x.top_pct + "%", x.capture_pct, x === r ? A : C]),
          100,
          (x) => pct(x, 1),
        ),
      ),
      box(
        "Who is in the review pool?",
        "Counts from the held-out sample.",
        bars(
          [
            ["Churned", r.events, D],
            ["Stayed", r.non_events, A],
          ],
          r.contacts,
        ) +
          copy([
            [
              "Observed churn rate · " + pct(r.event_pct),
              "Across the full test set, " +
                pct((100 * r.all_events) / r.population) +
                " churned. No intervention was recorded.",
            ],
            [
              "Eligibility comes first",
              "Check contact consent and active account status before testing a retention offer.",
            ],
          ]),
      ),
    );
    html += table(
      "Queue size comparison",
      "Cumulative pools overlap. The score uses service and account variables.",
      ["Top share", "Accounts", "Churned", "Stayed", "Churn rate", "Captured", "Risk lift"],
      data.targeting.map((x) => [
        x.top_pct + "%",
        x.contacts,
        x.events,
        x.non_events,
        pct(x.event_pct),
        pct(x.capture_pct),
        fmt(x.lift, 2) + "×",
      ]),
    );
  } else if (page === 1) {
    const t = parseInt(el("pool").value),
      v = +el("margin").value,
      c = +el("cost").value,
      e = parseInt(el("eff").value);
    const rows = data.economics.filter(
      (x) => x.top_pct === t && x.contact_cost === c && x.value_per_save === v,
    );
    const r = rows.find((x) => x.effect_pct === e);
    const trial = data.pilot.find((x) => x.top_pct === t && x.effect_pct === e);
    html = cards([
      ["Spend", money(r.spend), fmt(r.contacts) + " contacts"],
      ["Assumed saves", fmt(r.retained, 1), "Expected under scenario"],
      ["Net contribution", money(r.net), "If everyone is contacted"],
      ["Break-even", pct(r.break_even_relative_pct, 2), "Relative churn reduction"],
    ]);
    html += note(
      r.net > 0 ? "Test before rollout." : r.net === 0 ? "At break-even." : "Below break-even.",
      "The scenario assumes a " +
        e +
        "% relative reduction. A drop of " +
        fmt(r.break_even_points, 2) +
        " percentage points is required to cover the contact cost. The dataset contains no treatment outcomes.",
    );
    html += pair(
      box(
        "Conditional value",
        "Full-pool outreach, using the historical churn count as a planning baseline.",
        bars(
          [
            ["Gross benefit", r.retained * v, A],
            ["Contact cost", r.spend, D],
          ],
          Math.max(r.retained * v, r.spend),
          money,
        ) +
          copy([
            [
              "Random selection · " + money(r.untargeted_net) + " net",
              "Same number of contacts and the same assumed relative reduction in each group.",
            ],
          ]),
      ),
      box(
        "Randomised pilot",
        "Two arms · 80% power · two-sided 5% significance.",
        trial
          ? copy([
              [
                fmt(trial.per_arm) + " accounts per arm",
                pct(trial.control_pct, 2) +
                  " control churn versus " +
                  pct(trial.treatment_pct, 2) +
                  " treatment churn. Target difference of " +
                  fmt(trial.change_pp, 2) +
                  " percentage points.",
              ],
              [
                fmt(trial.required) + " eligible accounts needed",
                trial.shortfall
                  ? fmt(trial.shortfall) +
                    " more than the historical pool size. Recruit additional eligible cohorts."
                  : "The historical pool is large enough numerically. Use a fresh cohort for a real trial.",
              ],
            ])
          : copy([
              [
                "Zero effect",
                "Power planning requires a nonzero effect. No responses are attributed to the campaign and the full contact cost remains.",
              ],
            ]),
      ),
    );
    html += table(
      "Sensitivity to intervention effect",
      "All values are hypothetical. Contact costs apply to every selected account.",
      ["Relative drop", "Assumed saves", "Spend", "Gross benefit", "Targeted net", "Random net"],
      rows.map((x) => [
        x.effect_pct + "%",
        fmt(x.retained, 2),
        money(x.spend),
        money(x.retained * v),
        money(x.net),
        money(x.untargeted_net),
      ]),
    );
  } else {
    const m = data.models,
      r = m[2],
      cal = data.calibration;
    const worst = [...cal].sort((a, b) => Math.abs(b.error_pp) - Math.abs(a.error_pp))[0];
    html = cards([
      ["Training", fmt(r.train_n), "Stratified 80% split"],
      ["Evaluation", fmt(r.test_n), "Single 20% holdout"],
      ["Service ROC AUC", fmt(r.auc, 4), "Ranking performance"],
      ["Brier score", fmt(r.brier, 4), "Lower is better"],
    ]);
    html += note(
      "Keep the simpler model for the pilot.",
      "Excluding gender, senior status, partner and dependant fields changes ROC AUC by " +
        fmt(m[0].auc - r.auc, 4) +
        ". The remaining fields can still encode differences between groups.",
    );
    html += pair(
      box(
        "Ranking and probability quality",
        "ROC AUC · scale from 0 to 1. Also check probability calibration below.",
        bars(
          m.map((x) => [x.model, x.auc, x === r ? A : C]),
          1,
          (x) => fmt(x, 4),
        ) +
          copy([
            [
              "Training caveat",
              "The neural network hit its 200-iteration cap. Its score applies to that configuration.",
            ],
          ]),
      ),
      box(
        "Largest calibration gap",
        "Prediction minus observed churn within a single decile.",
        copy([
          [
            "Ranks " +
              (worst.end_pct - 10) +
              "–" +
              worst.end_pct +
              "% · " +
              (worst.error_pp >= 0 ? "+" : "") +
              fmt(worst.error_pp, 2) +
              " pp",
            "Predicted " +
              pct(worst.model_pct) +
              " compared with " +
              pct(worst.observed_pct) +
              " observed.",
          ],
          [
            "Before rollout",
            "Validate on a later period. Check score drift, subgroup coverage, cancellation reasons and opt-outs.",
          ],
        ]),
      ),
    );
    html += table(
      "Calibration by risk decile",
      "Highest-scored accounts first. These ten groups do not overlap.",
      ["Rank interval", "Accounts", "Events", "Mean prediction", "Observed rate", "Error (pp)"],
      cal.map((x) => [
        x.end_pct - 10 + "–" + x.end_pct + "%",
        x.accounts,
        x.events,
        pct(x.model_pct, 2),
        pct(x.observed_pct, 2),
        fmt(x.error_pp, 2),
      ]),
    );
  }
  el("view").innerHTML = html;
}
mount(["Risk ranking", "Pilot value", "Validation"], controls, draw);
