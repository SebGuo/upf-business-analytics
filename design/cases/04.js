const [signals, scores] = data;
const pp = (v) => (Number(v) > 0 ? "+" : "") + fmt(v) + " pp";
const topics = ["Withdrawals", "Fees", "Support"];
const today = signals.filter((x) => x.day === signals.at(-1).day);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function controls() {
  el("controls").innerHTML =
    page === 0
      ? options("brand", "Platform", ["Atlas Demo", "Birch Demo"], "Atlas Demo") +
        options("topic", "Topic", topics, topics[0])
      : page === 1
        ? options("group", "View", ["All topics", ...topics], "All topics")
        : options("score", "Rank by", ["Macro F1", "Accuracy"], "Macro F1");
}
function draw() {
  let html;
  if (page === 0) {
    const brand = el("brand").value,
      topic = el("topic").value.toLowerCase();
    const series = signals.filter((r) => r.brand === brand && r.topic === topic);
    const last = series.at(-1),
      peer = today.find((x) => x.topic === topic && x.brand !== brand);
    const flagged = last.action === "Review",
      week = series.slice(-8, -1);
    const past = sum(week, (r) => r.complaints),
      n = sum(week, (r) => r.posts);
    html = cards([
      [
        "Negative share",
        pct(last.negative_pct, 0),
        last.complaints + " of " + last.posts + " posts on 8 June",
      ],
      ["Prior week", pct(last.prior_pct, 0), past + " of " + n + " posts"],
      ["Change", pp(last.change_pp), "Percentage points"],
      ["Action", last.action, brand + " · " + topic],
    ]);
    html += flagged
      ? note(
          "Check withdrawals first.",
          "Remove duplicate reports and compare complaint times with withdrawal logs before escalating.",
        )
      : note(
          "Keep monitoring.",
          "This group is below the alert threshold. Check it again when the next batch arrives.",
        );
    const chart =
      '<div class="daily" role="img" aria-label="' +
      series.map((r) => r.day + " · " + r.negative_pct + "%").join(", ") +
      '">' +
      series
        .map(
          (r, i) =>
            '<div style="height:' +
            r.negative_pct +
            '%"><b>' +
            pct(r.negative_pct, 0) +
            "</b><span>" +
            Number(r.day.slice(-2)) +
            " Jun</span></div>",
        )
        .join("") +
      "</div>";
    html += pair(
      box("Daily complaints", "Share of negative posts about " + topic + " on " + brand + ".", chart),
      box(
        "Platform comparison",
        "Negative share on 8 June 2026 for the same topic.",
        bars(
          [
            [brand, +last.negative_pct, A],
            [peer.brand, +peer.negative_pct, B],
          ],
          100,
          (x) => pct(x, 0),
        ) +
          copy([
            [
              "What the signal means",
              peer.brand +
                " recorded " +
                peer.complaints +
                " complaints in " +
                peer.posts +
                " posts (" +
                pp(peer.change_pp) +
                " over its prior week). Post counts alone cannot establish a service failure.",
            ],
          ]),
      ),
    );
    html += table(
      "Daily observations",
      brand + " · " + cap(topic) + " · Synthetic feedback. The rule needs seven full days of history.",
      ["Date", "Posts", "Negative", "Share", "Prior share", "Change", "Action"],
      series.map((r, i) => [
        r.day,
        r.posts,
        r.complaints,
        pct(r.negative_pct, 0),
        i === 7 ? pct(r.prior_pct, 0) : "—",
        i === 7 ? pp(r.change_pp) : "—",
        r.action,
      ]),
    );
  } else if (page === 1) {
    const filter = el("group").value;
    const rows = today
      .filter((r) => filter === "All topics" || r.topic === filter.toLowerCase())
      .sort((a, b) => b.change_pp - a.change_pp);
    const active = rows.filter((r) => r.action === "Review");
    const posts = sum(rows, (r) => r.posts),
      negative = sum(rows, (r) => r.complaints);
    html = cards([
      ["Flagged groups", active.length + " / " + rows.length, "Platform and topic pairs"],
      ["Posts", posts, "8 June 2026"],
      ["Negative posts", negative, pct((100 * negative) / posts) + " of the selection"],
      ["Review queue", sum(active, (r) => r.complaints), "Posts to verify"],
    ]);
    html += active.length
      ? note(
          "Review " + active[0].brand + " " + active[0].topic + ".",
          "The queue contains each negative post in a flagged group. Repeated messages may refer to a single incident.",
        )
      : note("No alerts in this selection.", "Check the other topics before closing the review.");
    html += pair(
      box(
        "Share by topic",
        "Negative posts as a percentage of all posts in each group.",
        bars(
          rows.map((r) => [
            r.brand.split(" ")[0] + " · " + r.topic,
            +r.negative_pct,
            r.action === "Review" ? A : B,
          ]),
          100,
          (x) => pct(x, 0),
        ),
      ),
      box(
        "Review criteria",
        "The SQL rule applies all conditions to each group.",
        copy([
          [
            "Volume",
            "At least 10 posts today and 70 in the preceding seven days, with activity on every day.",
          ],
          [
            "Severity",
            "At least five complaints today and a rise of 20 percentage points or more over the pooled baseline.",
          ],
        ]),
      ),
    );
    html += table(
      "Triage list",
      "Synthetic feedback from two fictional platforms. Higher increases appear first.",
      ["Platform", "Topic", "Posts", "Negative", "Share", "Prior week", "Change", "Action"],
      rows.map((r) => [
        r.brand,
        cap(r.topic),
        r.posts,
        r.complaints,
        pct(r.negative_pct, 0),
        pct(r.prior_pct, 0),
        pp(r.change_pp),
        r.action,
      ]),
    );
  } else {
    const title = el("score").value,
      key = title === "Accuracy" ? "accuracy" : "macro_f1";
    const ranked = scores.slice().sort((a, b) => b[key] - a[key]);
    const gap = ranked[0][key] - ranked[1][key];
    html = cards([
      ["Top " + title, fmt(ranked[0][key], 4), "Embedding classifier"],
      ["Runner-up", fmt(ranked[1][key], 4), "Financial classifier"],
      ["Lead", fmt(gap, 4), "Absolute score difference"],
      ["Models", ranked.length, "Including majority baseline"],
    ]);
    html += note(
      "Retest the two leaders.",
      "Use identical held-out financial posts and measure inference time before selecting a classifier.",
    );
    html += pair(
      box(
        "Historical model scores",
        title + " on a 0–1 scale. Higher scores are better.",
        bars(
          ranked.map((r, i) => [
            r.model.replace("Embedding nearest centroid", "Nearest centroid"),
            +r[key],
            i ? B : A,
          ]),
          1,
          (x) => fmt(x, 4),
        ),
      ),
      box(
        "How to read the benchmark",
        "UPF-BSM team study · June 2026.",
        copy([
          [
            "Market sentiment",
            "The labels are bullish, neutral and bearish. Macro F1 gives each class equal weight. Accuracy counts all correct predictions.",
          ],
          [
            "Evidence boundary",
            "The scores come from the group presentation. Prompts varied across the two language models. The original predictions were unavailable for a paired test.",
          ],
        ]),
      ),
    );
    html += table(
      "Benchmark results",
      "The models scored financial posts. The customer feedback demo uses separate synthetic data.",
      ["Model", "Macro F1", "Accuracy", "Gap to best (" + title + ")"],
      ranked.map((r) => [r.model, r.macro_f1, r.accuracy, fmt(ranked[0][key] - r[key], 4)]),
    );
  }
  el("view").innerHTML = html;
}
mount(["Feedback", "Review queue", "LLM benchmark"], controls, draw);
