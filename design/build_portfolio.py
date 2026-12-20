"""Rebuild standalone templates and the offline collections. Run from any folder with Python and pandas."""

import base64
from html import escape
import json
import shutil
import subprocess
import sys
from pathlib import Path

D = Path(__file__).resolve().parent
ROOT = D.parent
SLUGS = [
    "ai-financial-sentiment-analytics",
    "operations-resource-optimisation",
    "business-strategy-financial-planning",
    "rental-pricing-analytics",
    "size-assortment-inventory-planning",
    "customer-retention-analytics",
]
dirs = {f"{i:02}": ROOT / name for i, name in enumerate(SLUGS, 4)}
catalog = {
    "04": [
        "Sentiment Analysis",
        "Customer insights",
        "Financial sentiment",
        "& customer feedback",
        "Which complaints need a closer look? How do language models compare on financial news?",
        "480 synthetic posts · 5 historical model scores",
        "The customer feedback demo uses fictional platforms and pre-labelled posts. The financial news benchmark reproduces historical group results from June 2026. No live model runs in this dashboard.",
    ],
    "05": [
        "Capacity Planning",
        "Operations strategy",
        "Network capacity",
        "& operating cost",
        "Which facilities should open, and how much spare capacity is worth paying for?",
        "15 customers · 10 candidate sites · 19 scenarios",
        "A UPF-BSM group assignment with independent extensions. Each scenario re-optimises the network. The original problem specifies cost units without a currency.",
    ],
    "06": [
        "Financial Planning",
        "Blockchain · Business plan",
        "BlockBuddy",
        "financial plan",
        "Can a blockchain careers platform fund its first five years without advertising?",
        "Master’s thesis · Five-year projections in euros",
        "The business plan provides assumptions for these projections. The stress tests are illustrative. Survey responses describe reported problems and cannot establish willingness to pay.",
    ],
    "07": [
        "Rental Pricing",
        "Predictive analytics",
        "Barcelona",
        "rental pricing",
        "Which nightly prices need review? How well does the model perform in unseen neighbourhoods?",
        "Course dataset · 4,796 labelled listings",
        "The Barcelona coursework snapshot uses dollar notation for posted nightly prices. No listing identifiers or coordinates are embedded.",
    ],
    "08": [
        "Inventory Planning",
        "Operations strategy",
        "Size range",
        "& inventory planning",
        "How many sizes should a team stock, and how should it split a fixed purchase across them?",
        "ANSUR II · 4,082 observations",
        "The study uses group shares from the ANSUR II male sample as proxies for demand. Costs and fit tolerances are illustrative. The sample contains no customer orders or returns.",
    ],
    "09": [
        "Churn & Retention",
        "Customer analytics",
        "Churn risk",
        "& retention strategy",
        "Which accounts should enter a retention pilot, and how large an effect would justify its cost?",
        "IBM Telco Churn · 7,043 accounts",
        "The model ranks observed churn risk on teaching data. Costs, response assumptions and pilot economics are illustrative. A controlled trial would be needed to measure the effect of outreach.",
    ],
}


def read(name):
    return (D / name).read_text(encoding="utf-8")


def uri(p, mime):
    return "data:" + mime + ";base64," + base64.b64encode(p.read_bytes()).decode()


def fonts():
    families = {"Inter": "Inter", "Fraunces": "Fraunces", "DMMono": "DM Mono"}
    styles = []
    for path in sorted((D / "fonts").glob("*.woff")):
        name = families[path.name.split("_")[0]]
        weight = 700 if "700" in path.name else 400
        style = "italic" if "Italic" in path.name else "normal"
        src = uri(path, "font/woff")
        styles.append(
            f"@font-face{{font-family:'{name}';font-weight:{weight};font-style:{style};font-display:swap;src:url({src}) format('woff')}}"
        )
    for p in sorted((D / "fonts").glob("OFL*.txt")):
        styles.append(
            "/* " + p.read_text(encoding="utf-8").replace("*/", "* /") + " */"
        )
    return "\n".join(styles)


def case_code(i):
    # Source keys and old hash links are stable across the change of public labels.
    return {"04": "A01", "05": "A02", "06": "A03", "07": "A04", "08": "A05", "09": "A06"}[i]


def render(keys):
    single = len(keys) == 1
    data = {}
    # Single cases switch between published dashboards. Collections retain local hash navigation.
    hub = "https://sebguo.github.io/upf-business-analytics/"
    options = []
    links = []
    for key in ["index", *(catalog if single else keys)]:
        overview = key == "index"
        label = "Overview" if overview else escape(catalog[key][0])
        nav_label = label if overview else f"<i>{case_code(key)}</i>{label}"
        menu_label = "All UPF dashboards" if overview else f"{case_code(key)} · {label}"
        if single:
            slug = dirs[key].name if not overview else None
            href = hub if overview else f"https://sebguo.github.io/{slug}/"
            value = href
        else:
            href, value = "#" + key, key
        current = single and key == keys[0]
        active = ' aria-current="page"' if current else ""
        selected = " selected" if current else ""
        links.append(f'<a href="{href}"{active}>{nav_label}</a>')
        options.append(f'<option value="{value}"{selected}>{menu_label}</option>')
    control = 'onchange="location.href=this.value"' if single else 'id="choose"'
    nav = (
        '<nav id="collection" aria-label="UPF dashboards">' + "".join(links) + "</nav>"
        f'<select class="case-select" {control} aria-label="Choose a UPF dashboard">'
        + "".join(options) + "</select>"
    )
    if single:
        payload = "__PAYLOAD__" if keys[0] == "04" else "@@DATA@@"
    else:
        for i in keys:
            path = dirs[i] / ("docs/index.html" if i == "04" else "index.html")
            raw = (
                path.read_text(encoding="utf-8")
                .split('id="payload">')[1]
                .split("</script>")[0]
            )
            data[i] = json.loads(raw)
        payload = dump(data)
    blocks = []
    for i in keys:
        src = read(f"cases/{i}.js").rstrip()
        blocks.append("case '" + i + "': {\n" + src + "\nbreak;\n}")
    briefs = json.loads(read("briefs.json"))
    tokens = {
        "BRIEFS": dump({i: briefs[i] for i in keys}),
        "LOGO": uri(D / "upf-bsm.png", "image/png"),
        "ART": read("art.js"),
        "INDEXCODE": "" if single else read("index.js"),
        "FONTS": fonts(),
        "STYLE": read("style.css")
        + (
            read("blockbuddy.css").replace(
                "@@COVER", uri(D / "blockbuddy.png", "image/png")
            )
            if "06" in keys
            else ""
        ),
        "NAV": nav,
        "JSON": payload,
        "STARTS": "\n".join(blocks),
        "CATALOG": dump({i: catalog[i] for i in keys}),
        "COMMON": read("common.js"),
        "TITLE": (
            f"{case_code(keys[0])} · {escape(catalog[keys[0]][0])} | UPF-BSM · Sebastian Guo"
            if single else "Business Analytics · UPF-BSM | Sebastian Guo"
        ),
    }
    template = read("shell.html")
    for key, value in tokens.items():
        template = template.replace("@@" + key, value)
    return template


def dump(o):
    return json.dumps(
        o, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).replace("<", r"\u003c")


def main():
    for i, path in dirs.items():
        target = path / ("view.html" if i == "04" else "template.html")
        target.write_text(render([i]), encoding="utf-8")
        if i == "04":
            (path / "assets").mkdir(exist_ok=True)
            shutil.copyfile(D / "upf-bsm.png", path / "assets/upf-bsm.png")
            subprocess.run([sys.executable, "monitor.py"], cwd=path, check=True)
        build = "dashboard.py" if i == "04" else "render.py"
        subprocess.run([sys.executable, build], cwd=path, check=True)
    (ROOT / "collections").mkdir(exist_ok=True)
    for start, stop, dest in [
        (4, 9, "index.html"),
        (5, 9, "collections/UPF-Portfolio-05-09.html"),
        (5, 7, "collections/UPF-Strategy-Portfolio.html"),
    ]:
        (ROOT / dest).write_text(
            render([f"{i:02}" for i in range(start, stop + 1)]), encoding="utf-8"
        )


if __name__ == "__main__":
    main()
