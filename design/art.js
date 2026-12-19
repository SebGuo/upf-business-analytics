// Five diagrammatic frontispieces. No quantitative scale is implied.
function plate(id) {
  const ink = "#242e3a",
    soft = "#84939f",
    red = "#c8102e",
    warm = "#db344a",
    paper = "#fbfaf6";
  const { sin, cos, exp, PI } = Math,
    tau = 2 * PI;
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const xy = (p) => p.map((x) => +x.toFixed(2)).join(",");
  const path = (p, c = ink, w = 1, f = "none", op = 1, attr = "") =>
    '<path d="M' +
    p.map(xy).join("L") +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" fill="' +
    f +
    '" opacity="' +
    op +
    '" ' +
    attr +
    "/>";
  const circle = (p, r, c = red, stroke = paper, w = 1) =>
    '<circle cx="' +
    p[0] +
    '" cy="' +
    p[1] +
    '" r="' +
    r +
    '" fill="' +
    c +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    w +
    '"/>';
  const line = (a, b, c = soft, w = 0.75, op = 0.8, d = false) =>
    path([a, b], c, w, "none", op, d ? 'stroke-dasharray="3 4"' : "");
  const project = (x, y, h = 0) => [233 + 24 * x - 17 * y, 134 + 6.6 * x + 8.2 * y - h];
  const faces = (x, y, z, dx, dy, h, tone = false) => {
    const a = project(x, y, z),
      b = project(x + dx, y, z),
      c = project(x + dx, y + dy, z),
      d = project(x, y + dy, z);
    const up = ([x, y]) => [x, y - h],
      [e, f, g, j] = [a, b, c, d].map(up);
    const edge = tone ? "#97132a" : ink;
    return (
      path([d, c, g, j, d], edge, 0.9, tone ? warm : paper) +
      path([c, b, f, g, c], edge, 0.9, tone ? "#961128" : "#ccd3d9") +
      path([e, f, g, j, e], edge, 0.9, tone ? "#fb8d95" : "#fffefa")
    );
  };
  const grid = (a, b, step = 1) =>
    seq((2 * a) / step + 1, (i) =>
      line(project(i * step - a, -b), project(i * step - a, b), soft, 0.65, 0.42),
    ) +
    seq((2 * b) / step + 1, (i) =>
      line(project(-a, i * step - b), project(a, i * step - b), soft, 0.65, 0.42),
    );
  let g = "";
  if (id === "04") {
    // An amplitude surface with two superposed signals.
    const pos = (u, v) => {
      const x = 54 + u * 321 + v * 80,
        y = 118 + v * 72 - 31 * u;
      const a = exp(-(((u - 0.65 + 0.1 * v) * 6.2) ** 2)),
        b = exp(-(((u - 0.275 - 0.02 * v) * 8.6) ** 2));
      return [
        x,
        y -
          (86 * a * (0.73 + 0.27 * cos(5 * v - 1)) +
            47 * b * (0.63 + 0.32 * sin(4 * v)) +
            11 * sin(10 * u + v * 3.2) +
            10 * cos(18 * u - 1.6 * v)),
      ];
    };
    for (let j = 0; j <= 41; j++) {
      const v = j / 41,
        p = Array.from({ length: 105 }, (_, i) => pos(i / 104, v));
      g += path([...p, [p.at(-1)[0], 207], [p[0][0], 207]], "none", 0, paper, 0.85);
      g += path(p, j >= 14 && j <= 27 ? red : ink, j === 20 ? 2.45 : 0.95, "none", 0.94);
    }
    for (let i = 0; i < 42; i++)
      g += path(
        Array.from({ length: 42 }, (_, j) => pos(i / 41, j / 41)),
        ink,
        0.44,
        "none",
        0.17,
      );
    for (const [u, v] of [
      [0.28, 0.19],
      [0.62, 0.35],
      [0.865, 0.9],
    ]) {
      const p = pos(u, v);
      g += line(p, [p[0], 205], red, 0.9, 0.65, true) + circle(p, 4.7, red, paper, 1.8);
    }
  } else if (id === "05") {
    g += grid(5, 4);
    const sites = [
      [-3.4, 1],
      [-2, -2.8],
      [0.4, 0.15],
      [2.5, -2.35],
      [3.3, 1.9],
    ];
    const clients = [
      [-5, -2],
      [-4, -3.6],
      [-4, 3],
      [-1.8, 3.8],
      [-1, 2.2],
      [1, 3.8],
      [2.9, 3.9],
      [5, 2.3],
      [4.8, -0.4],
      [5, -3],
      [2, -3.8],
      [0.2, -2],
      [-1, -3.9],
      [-3.2, -1],
      [0.8, 1.94],
    ];
    clients.forEach(([x, y], i) => {
      const j = [0, 1, 0, 0, 2, 4, 4, 4, 3, 3, 3, 1, 1, 0, 2][i],
        p = project(x, y),
        q = project(...sites[j], 28);
      g += line(p, q, ink, 1.15) + circle(p, 3.6, paper, ink, 1.2);
    });
    for (const [i, j] of [
      [0, 2],
      [0, 1],
      [1, 2],
      [2, 4],
      [2, 3],
      [3, 4],
    ]) {
      const [a, b] = [sites[i], sites[j]].map((t) => project(...t, 28));
      const h = Math.abs(a[0] - b[0]) * 0.28 + 35;
      g +=
        '<path d="M' +
        xy(a) +
        " Q" +
        xy([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - h]) +
        " " +
        xy(b) +
        '" fill="none" stroke="' +
        red +
        '" stroke-width="1.75"/>';
    }
    for (const [x, y] of sites) g += faces(x - 0.46, y - 0.46, 0, 0.92, 0.92, 25, true);
  } else if (id === "07") {
    g += grid(5, 4);
    for (let y = -3; y <= 2; y++)
      for (let x = -5; x <= 4; x++) {
        if (x === -2 || y === 0 || x + y === 4) continue;
        const accent = [
          [0, -2],
          [2, 1],
          [-4, 1],
          [3, -3],
          [-1, -1],
        ].some(([a, b]) => x === a && y === b);
        const h = (accent ? 48 : 7) + Math.abs(31 * sin((x + 1) * 45 + y * 87));
        g += faces(x + 0.08, y + 0.07, 0, 0.81, 0.82, h, accent);
        for (let k = 5; k < h - 2; k += 5)
          g += line(
            project(x + 0.1, y + 0.89, k),
            project(x + 0.86, y + 0.89, k),
            accent ? "#920100" : soft,
            0.7,
            0.62,
          );
        if (accent)
          g +=
            line(project(x + 0.5, y + 0.5, h), project(x + 0.5, y + 0.5, h + 22), red, 1, 0.75, true) +
            circle(project(x + 0.5, y + 0.5, h + 22), 3.7);
      }
  } else if (id === "08") {
    // Stacked size contours and measurement points.
    const pt = (t, i) => {
      let x = cos(t) * (102 + 14 * i) * (1 + 0.17 * cos(4 * t)),
        y = sin(t) * (31 + i * 3) * (1 + 0.24 * cos(4 * t));
      return [232 + x + 7 * i + y * 0.42, 157 + y - i * 24 - x * 0.12];
    };
    for (let j = 0; j < 16; j++)
      g += line(pt((j * tau) / 16, 0), pt((j * tau) / 16, 4), soft, 0.85, 0.8, true);
    for (let i = 0; i <= 4; i++) {
      for (let r = 0; r < 4; r++)
        g += path(
          Array.from({ length: 129 }, (_, k) => pt((tau * k) / 128, i - r * 0.115)),
          i === 2 ? red : ink,
          r === 0 ? 1.55 : 0.66,
          "none",
          r === 0 ? 1 : 0.6,
        );
      for (const j of [0, 4, 8, 12]) g += circle(pt((j * tau) / 16, i), 3, i === 2 ? red : ink, paper, 1);
    }
  } else {
    g += grid(5, 4);
    for (let y = -4; y <= 4; y += 0.5)
      for (let x = -5; x <= 5; x += 0.5) {
        const h =
          7 +
          78 * exp(-((x - 1.3) ** 2 + (y + 1) ** 2) * 0.13) +
          8 * sin(x * 0.93 - 2 * y) +
          5 * cos(31 * x + y);
        const p = project(x, y, h),
          c = h > 56 ? red : ink;
        g += line(project(x, y), p, c, 0.7, 0.28) + circle(p, h > 56 ? 3.7 : 2.55, c, paper, 0.7);
      }
  }
  const marks = [
    [21, 21],
    [21, 200],
    [464, 21],
    [464, 200],
  ]
    .map(([x, y]) => line([x - 5, y], [x + 5, y], soft, 1) + line([x, y - 5], [x, y + 5], soft, 1))
    .join("");
  return (
    '<svg viewBox="0 0 485 220" aria-hidden="true" fill="none" stroke-linejoin="round"><defs><pattern id="dots' +
    id +
    '" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".65" fill="#adada5" opacity=".6"/></pattern></defs><rect x="18" y="12" width="455" height="199" fill="url(#dots' +
    id +
    ')"/>' +
    g +
    marks +
    "</svg>"
  );
}
