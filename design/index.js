function indexPage() {
  const copy = {
    "04": [
      "Financial sentiment",
      "The negative share of withdrawal posts rises from 20% to 70% in the simulation.",
      "AI & LLM evaluation",
    ],
    "05": [
      "Network capacity",
      "A 10% capacity reserve raises modelled costs by 0.84%. Which sites need it most?",
      "Operations strategy",
    ],
    "06": [
      "BlockBuddy",
      "Without ads, the projected year-four profit of €94,280 becomes a €720 loss.",
      "Blockchain strategy",
    ],
    "07": [
      "Barcelona rentals",
      "A 30% price gap flags 1,372 listings. A 50% threshold brings the queue down to 572.",
      "Pricing strategy",
    ],
    "08": [
      "Inventory planning",
      "Four sizes cost least in the base case. Cutting setup costs to €200 per size makes seven cheaper.",
      "Demand allocation",
    ],
    "09": [
      "Customer retention",
      "The highest-risk fifth accounts for 49.7% of observed churn in the test set.",
      "Predictive analytics",
    ],
  };
  const books = keys
    .map((id) => {
      const [name, detail, area] = copy[id];
      return (
        '<a class="entry" href="#' +
        id +
        '"><div class="snippet"><small><span>UPF / ' +
        caseCode[id] +
        "</span> &nbsp; " +
        area +
        "</small><h2>" +
        name +
        "</h2><p>" +
        detail +
        '</p></div><div class="mini" aria-hidden="true">' +
        (id === "06" ? "" : plate(id)) +
        '</div><svg class="arrow" width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 8h13M8 2l6 6-6 6"/></svg></a>'
      );
    })
    .join("");
  const intro =
    '<div class="introindex"><div><div class="eyebrow"><span>Business analytics &nbsp; / &nbsp; Portfolio</span></div><h1>Sebastian <em>Guo</em></h1></div><div class="signature">MSc in Management<span>UPF-BSM · Barcelona · 2026</span></div></div>';
  el("indexpage").innerHTML =
    intro +
    '<div class="sg-overview"><span>From capacity planning to customer retention. Open a case for the business decision, individual contribution and data limits.</span><a class="sg-portfolio" href="https://sebguo.github.io/">Full portfolio ↗</a></div>' +
    '<div class="stories">' +
    books +
    '</div><div class="endline"><span>UPF Barcelona School of Management · Selected coursework and independent extensions</span><span>Python &nbsp; / &nbsp; SQL &nbsp; / &nbsp; Machine learning</span></div>';
  document.title = "Business analytics | UPF-BSM · Sebastian Guo";
}
