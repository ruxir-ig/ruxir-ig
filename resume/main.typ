#let role = sys.inputs.at("role", default: "general")
#let email = sys.inputs.at("email", default: "")
#let ml = role == "ml-ai"
#let swe = role == "software"
#let fde = role == "forward-deployed"
#assert(role in ("general", "ml-ai", "software", "forward-deployed"))
// Ruchir Kalokhe resume
// Build: typst compile main.typ main.pdf

#let ink = rgb("#111111")
#let soft = rgb("#4a4a4a")
#let rule-color = rgb("#c8c8c8")

#set document(
  title: "Ruchir Kalokhe's Resume",
  author: "Ruchir Kalokhe",
  keywords: ("software engineer", "machine learning engineer", "backend", "ML infrastructure"),
)

#set page(paper: "us-letter", margin: (x: 0.55in, y: 0.42in))
#set text(
  font: "Libertinus Serif",
  size: 10.6pt,
  fill: ink,
  lang: "en",
  top-edge: 0.7em,
  bottom-edge: -0.15em,
)
#set par(justify: false, leading: 0.2em, spacing: 0.45em)
#show link: set text(fill: ink)

#let project-link(url, name) = link(
  url,
  underline(stroke: 0.45pt + soft, offset: 1.4pt, text(weight: "bold", name)),
)

#let section(title) = {
  v(8pt)
  block(
    below: 4.5pt,
    stack(
      spacing: 2.5pt,
      text(size: 10pt, weight: "bold", tracking: 0.02em, upper(title)),
      line(length: 100%, stroke: 0.5pt + rule-color),
    ),
  )
}

// Manual bullets: native list spacing inverts wrap vs item gaps.
#let points(..items) = {
  let bodies = items.pos()
  stack(
    spacing: 5pt,
    ..bodies.map(body => grid(
      columns: (9pt, 1fr),
      column-gutter: 0pt,
      text(fill: soft)[•],
      par(leading: 0.25em, body),
    )),
  )
}

// Role / project header: bold label on the left, dates flush right.
#let heading-row(left-body, right-body) = block(
  below: 2.5pt,
  grid(
    columns: (1fr, auto),
    align: (left, right),
    left-body,
    text(size: 9.5pt, fill: soft, right-body),
  ),
)

// ── Header ────────────────────────────────────────────────────────────
#align(center)[
  #text(size: 22pt, tracking: 0.02em, weight: "semibold")[Ruchir Kalokhe]

  #v(4pt)

  #text(size: 9.8pt, fill: soft)[
    Pune, India #sym.dot.c
    #if email != "" [#link("mailto:" + email, email) #sym.dot.c]
    +91 85306 62440 #sym.dot.c
    #link("https://ruchir.dev")[ruchir.dev] #sym.dot.c
    #link("https://github.com/ruxir-ig")[github.com/ruxir-ig] #sym.dot.c
    #link("https://linkedin.com/in/ruchirkalokhe")[linkedin.com/in/ruchirkalokhe]
  ]
]

#v(3pt)

#if ml [
  *Machine Learning & AI Engineering Intern* #sym.dot.c Built GPU inference services for three cloud providers and evaluated retrieval systems for candidate ranking and multilingual company matching.
] else if swe [
  *Software Engineering & Full-Stack Intern* #sym.dot.c Built React applications, background workers and PostgreSQL APIs for GPU provisioning, usage billing and lead discovery.
] else if fde [
  *Forward-Deployed Engineering Intern* #sym.dot.c Connected model runtimes, payment systems and sales tools to existing workflows. Built recovery paths for provider outages, retries and incomplete data.
] else [
  Backend and ML engineer graduating in June 2027. Built GPU inference and billing systems at In2peta. Recent work includes evaluating search rankings and debugging Linux notification races in Rust.
]

#section("Experience")
#heading-row([*Gen AI Intern, Backend and ML*  |  In2peta Services Pvt. Ltd.], [Remote · Dec 2025 – Oct 2026])

#let gpu = [Built a *TypeScript and Fastify* backend that routed GPU jobs across *Modal, Koyeb and RunPod*. Used PgBoss and PostgreSQL to track jobs, resolve live endpoints and fail over when a provider went offline.]
#let models = [Automated Hugging Face deployments by generating Dockerfiles and inference handlers and queuing image builds. Integrated LTX-2 and LTX-2.3 Distilled for image-conditioned video generation up to *60 seconds*.]
#let billing = [Implemented usage billing for tokens, characters, images and video seconds. Reserved credits before inference and made Razorpay payment processing idempotent to prevent duplicate charges on retries.]
#let leads = [Built a search worker for GrowthCrew that queried *10.6 million leads* in MotherDuck alongside live CoreClaw results. Deduplicated matches by email and company and returned partial results if either source failed.]
#let apps = [Combined GrowthCrew’s social publishing and lead discovery tools in one *React* app and *FastAPI* service. Retired a duplicate Express server and protected concurrent updates with file locks and atomic writes.]
#let mail = [Integrated AgentMail into the outreach workflow. Assigned each send an idempotency key and restricted the reply relay to known leads so retries would not resend messages.]
#let api = [Scoped API keys by permission, enforced plan limits and verified webhook signatures. Corrected cached-token pricing in LiteLLM so invoices reflected the lower rate for reused input.]
#let work = if ml { (gpu, models, api, leads, billing) } else if fde { (leads, apps, mail, gpu, models, billing) } else if swe { (apps, billing, gpu, leads, api) } else { (gpu, models, billing, leads, apps) }
#points(..work)

#section("Projects")
#let project(name, description, tools, ..items) = block[
  #heading-row([*#name*  |  #description], tools)
  #points(..items)
]
#let featured = project(project-link("https://github.com/ruxir-ig/auscult", "Auscult"), [Privacy controls for healthcare AI agents], [Python, Presidio, spaCy],
  [Auscult lets developers replay healthcare AI agent runs to see which prompts, model responses and tool calls led to an error.],
  [It replaces patient identifiers consistently across a run so reviewers can follow the same case. If redaction fails, Auscult blocks the write to keep sensitive text out of storage.],
)
#let room = project(project-link("https://github.com/ruxir-ig/roomfold", "Roomfold"), [Meeting room booking · personal project], [TypeScript, MongoDB, Playwright],
  [Roomfold lets teams find and reserve meeting rooms on an interactive floor plan. Users can filter by capacity and equipment, then see which rooms are free for the entire meeting.],
  [If two people book overlapping times, one gets the room and the other can move their draft to the next opening. In a test with *12 simultaneous requests*, MongoDB accepted exactly *one reservation*.],
)
#let rank = project(project-link("https://github.com/ruxir-ig/candis", "Candis"), [Candidate retrieval and ranking], [Python, NumPy, embeddings],
  [Candis ranks applicants for a job using evidence from their profiles, availability and an LLM reranker. It scores *100,000 profiles in about 13 seconds* on CPU using NumPy.],
  [On hand-labeled results, Candis scored *above 0.93 NDCG\@10*. In a keyword-stuffing test, the keyword baseline put 15 weak profiles in the top 100. Candis put none there.],
)
#let match = project([Company matching], [Multilingual entity resolution], [Python, scikit-learn, RapidFuzz],
  [The system matches company records across languages, spelling variants and legal names. It transliterates Bengali and Devanagari names and compares addresses to distinguish similarly named businesses.],
  [It combines exact matches with the 50 closest matches by character n-gram similarity in each country. This shortlist retained *99.95% of known matching pairs* before final scoring.],
)
#let deal = project(project-link("https://github.com/orion-catchers/dealflow", "DealFlow360"), [B2B quote-to-cash platform · team project], [Next.js, Prisma, PostgreSQL],
  [DealFlow360 manages B2B quotes, orders and subscription invoices. It authenticates users through sessions, enforces permissions across *five roles* and keeps an audit trail of admin actions.],
  [The billing engine prorates charges when subscriptions change and returns the original result if a billing request is retried, preventing duplicate PDF invoices.],
)
#let projects = if ml { (rank, match, featured) } else if swe { (room, deal, featured) } else if fde { (featured, deal) } else { (rank, featured, room) }
#for item in projects { item }

#section("Contributions")
#let bridge = [#project-link("https://github.com/SunkenInTime/codex-computer-use-firefox-zen/pull/16", "Codex bridge for Firefox and Zen") (merged) — Added Linux x64 support, extended the npm installer to verify and register the native bridge, and added CI tests for clean installs.]
#let rgb = [#project-link("https://github.com/gouwsxander/ascii-view/pull/5", "ascii-view") (merged) — Replaced the eight-color ANSI palette with 24-bit RGB output in C to preserve image gradients across terminal themes.]
#let diqa = [#project-link("https://github.com/aryamaddel/DIQA/pull/2", "DIQA") (merged) — Implemented linear regression and stratified splitting without scikit-learn. Switched scaler storage to JSON while keeping older models usable at inference time.]
#let linux = [#project-link("https://github.com/ardia-browser/ardia/pull/6686", "Ardia") (open PR) — Proposed a Rust fix for a stalled D-Bus request that could block new Linux notifications at the 64-alert limit. Added a regression test with a private D-Bus service.]
#let nim = [#project-link("https://github.com/ruxir-ig/nitch", "nitch") (fork maintainer) — Added CachyOS detection, package counts and logo support in Nim.]
#let contributions = if ml { (diqa, bridge) } else if swe { (bridge, linux, rgb, nim) } else if fde { (bridge, linux, rgb) } else { (bridge, rgb, linux, nim) }
#points(..contributions)

#section("Technical skills")
#let systems = [*Backend and web*  TypeScript, React, Next.js, Node.js, Fastify, FastAPI, REST APIs, PostgreSQL, Prisma, MongoDB]
#let learning = [*Machine learning*  Python, PyTorch, Hugging Face, Diffusers, NumPy, scikit-learn, CUDA, spaCy]
#let infra = [*Infrastructure and tools*  Docker, Linux, GitHub Actions, Modal, RunPod, Koyeb, PgBoss, SQLite, SQL, Rust, C]
#points(if ml { learning } else { systems }, if ml { systems } else { learning }, infra)

#section("Education")
#heading-row([*B.E. in Artificial Intelligence and Data Science*], [Expected Jun 2027])
PES Modern College of Engineering, Savitribai Phule Pune University · Pune, India

#v(2pt)
#if ml [
  *Research project*  Trained a PyTorch GAN to colorize synthetic aperture radar images. Selected among the top 25 teams in the internal Smart India Hackathon round.
] else [
  *GDG on Campus, AI/ML*  Co-organized the IMACE 2026 hackathon and served on the judging panel.
]
