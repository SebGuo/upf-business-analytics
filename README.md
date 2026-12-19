# Sebastian Guo · Business analytics

**[Open the interactive portfolio ↗](https://sebguo.github.io/upf-business-analytics/)** · [GitHub profile](https://github.com/SebGuo)

MSc in Management · Business Analytics · UPF Barcelona School of Management · 2026

Six case studies connect strategy and operations decisions to Python and SQL analysis. Select a case to explore assumptions, compare alternatives and export a table. Each repository includes the analysis, inputs or aggregates, tests and a brief explaining the limits of the evidence.

[![Six interactive case studies by Sebastian Guo](preview.png)](https://sebguo.github.io/upf-business-analytics/)

## Case studies

| Case | Code and methods | Decision | Dashboard |
|---|---|---|---|
| UPF / 04 | [Financial sentiment and LLM evaluation](https://github.com/SebGuo/ai-financial-sentiment-analytics) | Which customer complaints need review? Which language models merit a retest? | [Open ↗](https://sebguo.github.io/ai-financial-sentiment-analytics/) |
| UPF / 05 | [Capacity and facility location](https://github.com/SebGuo/operations-resource-optimisation) | How much does a 10% capacity reserve cost across a five-site network? | [Open ↗](https://sebguo.github.io/operations-resource-optimisation/) |
| UPF / 06 | [BlockBuddy financial strategy](https://github.com/SebGuo/business-strategy-financial-planning) | Can the platform fund its launch if advertising arrives late? | [Open ↗](https://sebguo.github.io/business-strategy-financial-planning/) |
| UPF / 07 | [Barcelona rental pricing](https://github.com/SebGuo/rental-pricing-analytics) | Which nightly prices should a small team investigate first? | [Open ↗](https://sebguo.github.io/rental-pricing-analytics/) |
| UPF / 08 | [Size assortment and inventory](https://github.com/SebGuo/size-assortment-inventory-planning) | How many sizes should the team stock and in what quantities? | [Open ↗](https://sebguo.github.io/size-assortment-inventory-planning/) |
| UPF / 09 | [Retention and churn](https://github.com/SebGuo/customer-retention-analytics) | How much churn is concentrated in the highest-risk fifth? | [Open ↗](https://sebguo.github.io/customer-retention-analytics/) |

The monitoring example uses synthetic feedback. The financial language model scores come from an earlier group study. BlockBuddy is a thesis business plan with projected revenue and costs. Its market research covers 120 survey responses. Each case documents its own assumptions and attribution.

## Run locally

Download [index.html](index.html) and open it in a browser. The charts, fonts and controls work offline.

## Rebuild the collection

Use Python 3.12. To rebuild from the latest exports, clone this repository and run the following in a fresh checkout. Use separate copies of the case repositories for the build because the script writes report templates and rendered pages.

```sh
git clone --depth 1 https://github.com/SebGuo/ai-financial-sentiment-analytics.git
git clone --depth 1 https://github.com/SebGuo/operations-resource-optimisation.git
git clone --depth 1 https://github.com/SebGuo/business-strategy-financial-planning.git
git clone --depth 1 https://github.com/SebGuo/rental-pricing-analytics.git
git clone --depth 1 https://github.com/SebGuo/size-assortment-inventory-planning.git
git clone --depth 1 https://github.com/SebGuo/customer-retention-analytics.git
python -m pip install pandas==2.2.3
python design/build_portfolio.py
```

[Design and preview instructions](design/README.md) · [Operations, planning and pricing](https://sebguo.github.io/upf-business-analytics/collections/UPF-Strategy-Portfolio.html) · [Five strategy and analytics studies](https://sebguo.github.io/upf-business-analytics/collections/UPF-Portfolio-05-09.html)

This is Sebastian Guo’s personal portfolio. The UPF-BSM mark identifies the academic context of the work.
