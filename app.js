// Edvinci AI Hackathon 2026 — PS-01 Education
// Smart Placement Readiness Score — scoring logic + browser UI.
// Author: Komma Sasikumar Yadav (solo)
// Pure functions are exported for Node tests; browser code is guarded.

import { ROLES, QUIZ, MOCK_QUESTIONS, SAMPLE_RESUME, SAMPLE_JD, SAMPLE_NOTES, I18N } from "./data.js";

/* ---------------- Pure scoring functions ---------------- */

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function aliasMatches(haystack, alias) {
  const pattern = new RegExp(
    `(?<![a-z0-9])${escapeRegExp(alias.toLowerCase())}(?![a-z0-9])`,
    "i",
  );
  return pattern.test(haystack);
}

/**
 * Extract matched / missing skills for a role from resume text.
 * Returns { matched: Skill[], missing: Skill[] } — missing ranked by weight desc.
 */
export function extractSkills(resumeText, role) {
  const roleData = ROLES[role];
  if (!roleData) throw new Error(`Unknown role: ${role}`);
  const text = String(resumeText ?? "").toLowerCase();
  const matched = [];
  const missing = [];
  for (const skill of roleData.skills) {
    const hit = text.length > 0 && skill.aliases.some((a) => aliasMatches(text, a));
    (hit ? matched : missing).push(skill);
  }
  missing.sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name));
  matched.sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name));
  return { matched, missing };
}

/** Weighted skill coverage as an integer percentage (0–100). */
export function resumeScore(resumeText, role) {
  const { matched } = extractSkills(resumeText, role);
  const total = ROLES[role].skills.reduce((sum, sk) => sum + sk.weight, 0);
  const got = matched.reduce((sum, sk) => sum + sk.weight, 0);
  return total === 0 ? 0 : Math.round((got / total) * 100);
}

/**
 * Aptitude score as integer percentage.
 * answers: array of chosen option indexes (null/undefined = unanswered).
 */
export function aptitudeScore(answers, questions = QUIZ) {
  if (!questions.length) return 0;
  let correct = 0;
  questions.forEach((q, i) => {
    if (answers && answers[i] === q.answer) correct += 1;
  });
  return Math.round((correct / questions.length) * 100);
}

/** Mock self-rating average as integer percentage. ratings: numbers 1–5. */
export function mockScore(ratings) {
  const valid = (ratings ?? []).filter((r) => typeof r === "number" && r >= 1 && r <= 5);
  if (!valid.length) return 0;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  return Math.round((avg / 5) * 100);
}

/** Overall readiness: Resume 40% + Aptitude 30% + Mock 30%. */
export function readinessScore(resume, aptitude, mock) {
  const clamp = (v) => Math.max(0, Math.min(100, Number(v) || 0));
  return Math.round(clamp(resume) * 0.4 + clamp(aptitude) * 0.3 + clamp(mock) * 0.3);
}

/** Readiness band label for a 0–100 score. */
export function bandFor(score) {
  if (score >= 85) return "Strong";
  if (score >= 65) return "Placement Ready";
  if (score >= 40) return "Developing";
  return "Not Ready";
}

/** PrepPulse target shown on the gauge. */
export const TARGET_SCORE = 85;

/** On-track state vs the 85% target. */
export function trackState(score) {
  if (score >= TARGET_SCORE) return "targetReached";
  if (score >= 65) return "onTrack";
  if (score >= 40) return "building";
  return "needsFocus";
}

/** Skill-gap severity from role weight (3 = High, otherwise Medium). */
export function gapSeverity(skill) {
  return skill.weight >= 3 ? "high" : "medium";
}

/**
 * Impact of closing one skill gap: share of resume score, and the
 * resulting overall-readiness gain (resume carries 40% weight).
 */
export function skillImpact(skill, totalWeight) {
  if (!totalWeight) return { resumePts: 0, readinessPts: 0 };
  const resumePts = (skill.weight / totalWeight) * 100;
  return {
    resumePts: Math.round(resumePts),
    readinessPts: Math.max(1, Math.round(resumePts * 0.4)),
  };
}

/** Next milestone above the current score, or null at the top. */
export function milestoneFor(score) {
  const steps = [
    { at: 40, label: "Developing" },
    { at: 65, label: "Placement Ready" },
    { at: TARGET_SCORE, label: "Strong" },
  ];
  return steps.find((s) => score < s.at) ?? null;
}

/**
 * Improvement tasks with estimated readiness impact (+N%).
 * scores: { resume, aptitude, mock }; missing: ranked Skill[];
 * totalWeight: sum of the target role's skill weights.
 */
export function improvementTasks(scores, missing = [], totalWeight = 0) {
  const areas = [
    { key: "resume", label: "Resume skills", value: scores.resume ?? 0, weight: 0.4,
      tip: "Add evidence of your strongest skills to the resume: projects, links and measurable outcomes." },
    { key: "aptitude", label: "Aptitude", value: scores.aptitude ?? 0, weight: 0.3,
      tip: "Practise 15 aptitude questions a day (quant, logical, verbal) under a timer." },
    { key: "mock", label: "Mock interview", value: scores.mock ?? 0, weight: 0.3,
      tip: "Do one spoken mock interview a day and re-rate yourself honestly." },
  ];
  const weakest = [...areas].sort((a, b) => a.value - b.value)[0];
  // Raising the weakest area by ~10 pts lifts readiness by weight × 10.
  const tasks = [{
    text: `Weakest area: ${weakest.label} (${weakest.value}%). ${weakest.tip}`,
    impact: Math.max(1, Math.round(weakest.weight * 10)),
  }];
  for (const skill of missing.slice(0, 3)) {
    tasks.push({
      text: `Learn ${skill.name}: ${skill.action}`,
      impact: skillImpact(skill, totalWeight).readinessPts,
    });
  }
  if (!missing.length) {
    tasks.push({ text: "No skill gaps for this role — polish projects and keep practising interviews.", impact: 1 });
  }
  return tasks;
}

/**
 * Improvement plan lines, generated from the weakest area + top missing skills.
 * scores: { resume, aptitude, mock } percentages; missing: Skill[] (ranked).
 */
export function improvementPlan(scores, missing = []) {
  const areas = [
    { key: "resume", label: "Resume skills", value: scores.resume ?? 0,
      tip: "Add evidence of your strongest skills to the resume: projects, links and measurable outcomes." },
    { key: "aptitude", label: "Aptitude", value: scores.aptitude ?? 0,
      tip: "Practise 15 aptitude questions a day (quant, logical, verbal) under a timer." },
    { key: "mock", label: "Mock interview", value: scores.mock ?? 0,
      tip: "Do one spoken mock interview a day and re-rate yourself honestly." },
  ];
  const weakest = [...areas].sort((a, b) => a.value - b.value)[0];
  const plan = [`Weakest area: ${weakest.label} (${weakest.value}%). ${weakest.tip}`];
  for (const skill of missing.slice(0, 3)) {
    plan.push(`Learn ${skill.name}: ${skill.action}`);
  }
  if (!missing.length) plan.push("No skill gaps for this role — polish projects and keep practising interviews.");
  return plan;
}


/* ---------------- RAG: ask your documents (offline TF-IDF) ----------------
   Retrieval-augmented answering with no server and no API key:
   documents are chunked, indexed as TF-IDF vectors in the browser,
   questions retrieve the closest chunks by cosine similarity, and the
   answer is extractive — sentences lifted from the retrieved chunks,
   each with a citation back to its source passage. */

const STOPWORDS = new Set(
  ("a an the and or of to in on for with is are was were be been being i you he she it we they " +
   "my your his her its our their me him them us this that these those as at by from have has had " +
   "do does did will would can could should what which who whom when where why how am an if then than so such into about over under")
    .split(" "),
);

/** Lowercase word tokens, stopwords and 1-char tokens removed. */
export function tokenize(text) {
  return (String(text ?? "").toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.-]*/gu) ?? [])
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    // Light stemming so deployment/deploying match deploy, skills match skill.
    .map((t) => (t.length > 5 ? t.replace(/(ing|ment|ed|es|s)$/, "") : t));
}


/** Sentence split that keeps Node.js / 3.5 intact. */
function splitSentences(text) {
  const protectedText = String(text).replace(/(\w)\.(\w)/g, "$1\u0001$2");
  return (protectedText.match(/[^.!?\n]+[.!?]+|[^.!?\n]+$/g) ?? [])
    .map((s) => s.replace(/\u0001/g, ".").trim())
    .filter(Boolean);
}

/**
 * Split one document { id, title, text } into overlapping chunks.
 * Sentences are packed greedily up to ~size chars; the next chunk
 * re-includes trailing sentences worth ~overlap chars for context.
 */
export function chunkDocument(doc, { size = 600, overlap = 120 } = {}) {
  const text = String(doc?.text ?? "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  const sentences = splitSentences(text);
  const chunks = [];
  let current = [];
  let length = 0;
  const flush = () => {
    if (!current.length) return;
    chunks.push({
      id: `${doc.id}#${chunks.length + 1}`,
      docId: doc.id,
      title: doc.title || doc.id,
      index: chunks.length + 1,
      text: current.join(" "),
    });
  };
  for (const sentence of sentences) {
    if (length + sentence.length > size && current.length) {
      flush();
      // Carry trailing sentences (~overlap chars) into the next chunk.
      const carry = [];
      let carried = 0;
      for (let i = current.length - 1; i >= 0 && carried < overlap; i -= 1) {
        carry.unshift(current[i]);
        carried += current[i].length + 1;
      }
      current = carry;
      length = carried;
    }
    current.push(sentence);
    length += sentence.length + 1;
  }
  flush();
  return chunks;
}

/**
 * Build a TF-IDF index over documents [{ id, title, text }].
 * Returns { chunks, idf } where each chunk carries a normalised
 * sparse vector (Map term -> weight) for cosine retrieval.
 */
export function buildIndex(docs = []) {
  const chunks = docs.flatMap((doc) => chunkDocument(doc));
  const df = new Map();
  for (const chunk of chunks) {
    chunk.terms = tokenize(chunk.text);
    chunk.tf = new Map();
    for (const term of chunk.terms) chunk.tf.set(term, (chunk.tf.get(term) ?? 0) + 1);
    for (const term of chunk.tf.keys()) df.set(term, (df.get(term) ?? 0) + 1);
  }
  const idf = new Map();
  for (const [term, count] of df) {
    idf.set(term, Math.log(1 + chunks.length / count)); // smoothed, always > 0
  }
  for (const chunk of chunks) {
    chunk.vector = new Map();
    let norm = 0;
    for (const [term, count] of chunk.tf) {
      const weight = (1 + Math.log(count)) * (idf.get(term) ?? 0);
      chunk.vector.set(term, weight);
      norm += weight * weight;
    }
    chunk.norm = Math.sqrt(norm) || 1;
  }
  return { chunks, idf };
}

/** Cosine-similarity retrieval: top-k chunks for a query, score 0–1. */
export function retrieve(index, query, k = 4) {
  const queryTerms = tokenize(query);
  if (!index?.chunks?.length || !queryTerms.length) return [];
  const queryTf = new Map();
  for (const term of queryTerms) queryTf.set(term, (queryTf.get(term) ?? 0) + 1);
  const queryVector = new Map();
  let queryNorm = 0;
  for (const [term, count] of queryTf) {
    // Unseen terms get max idf so exact skill names still rank their chunk.
    const weight = (1 + Math.log(count)) * (index.idf.get(term) ?? Math.log(1 + index.chunks.length));
    queryVector.set(term, weight);
    queryNorm += weight * weight;
  }
  queryNorm = Math.sqrt(queryNorm) || 1;
  return index.chunks
    .map((chunk) => {
      let dot = 0;
      for (const [term, weight] of queryVector) dot += weight * (chunk.vector.get(term) ?? 0);
      return { chunk, score: dot / (queryNorm * chunk.norm) };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

/**
 * Extractive answer: best-matching sentences from the top retrieved
 * chunks, each followed by its citation marker [n].
 * Returns { answer, citations: [{ n, chunkId, title, score, text }] }.
 */
export function answerQuestion(index, query, k = 4) {
  const hits = retrieve(index, query, k);
  if (!hits.length) {
    return { answer: "", citations: [] };
  }
  const queryTerms = new Set(tokenize(query));
  const citations = hits.map((hit, i) => ({
    n: i + 1,
    chunkId: hit.chunk.id,
    title: hit.chunk.title,
    score: Math.round(hit.score * 100) / 100,
    text: hit.chunk.text,
  }));
  const picked = [];
  hits.forEach((hit, i) => {
    const sentences = splitSentences(hit.chunk.text);
    const ranked = sentences
      .map((sentence) => ({
        sentence,
        hits: tokenize(sentence).filter((t) => queryTerms.has(t)).length,
      }))
      .sort((a, b) => b.hits - a.hits);
    const best = ranked.find((r) => r.hits > 0) ?? ranked[0];
    if (best && !picked.some((p) => p.sentence === best.sentence)) {
      picked.push({ sentence: best.sentence, n: i + 1 });
    }
  });
  const answer = picked.slice(0, 3).map((p) => `${p.sentence} [${p.n}]`).join(" ");
  return { answer, citations };
}

/**
 * Skill-gap evidence: for every skill missing from the resume, retrieve
 * the JD chunk that demands it. Returns [{ skill, severity, evidence }]
 * where evidence is { chunkId, text, score } or null when the JD never
 * mentions the skill.
 */
export function skillGapEvidence(jdText, role, resumeText) {
  const { missing } = extractSkills(resumeText, role);
  const index = buildIndex([{ id: "jd", title: "Job description", text: jdText }]);
  return missing.map((skill) => {
    const [hit] = retrieve(index, [skill.name, ...skill.aliases].join(" "), 1);
    // Require a literal alias mention so weak topical matches don't fake evidence.
    const jdLower = String(jdText ?? "").toLowerCase();
    const mentioned = skill.aliases.some((a) => aliasMatches(jdLower, a));
    // Quote the exact JD sentence demanding the skill, not the whole chunk.
    const sentence = mentioned && hit
      ? splitSentences(hit.chunk.text).find((s) =>
          skill.aliases.some((a) => aliasMatches(s.toLowerCase(), a))) ?? hit.chunk.text
      : null;
    return {
      skill: skill.name,
      severity: gapSeverity(skill),
      evidence: mentioned && hit
        ? { chunkId: hit.chunk.id, text: sentence, score: Math.round(hit.score * 100) / 100 }
        : null,
    };
  });
}

/* ---------------- Browser UI (skipped under Node) ---------------- */

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const state = {
    lang: "en",
    role: "Full Stack Developer",
    resume: 0,
    aptitude: null, // null = quiz not submitted yet
    ratings: [],
    missing: [],
    matched: [],
  };
  const dict = () => I18N[state.lang] ?? I18N.en;

  const roleSelect = $("role-select");
  for (const role of Object.keys(ROLES)) {
    const opt = document.createElement("option");
    opt.value = role;
    opt.textContent = role;
    roleSelect.appendChild(opt);
  }
  roleSelect.value = state.role;

  function applyLanguage(lang) {
    state.lang = lang;
    const dict = I18N[lang] ?? I18N.en;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
    renderSkills();
    renderOverall();
  }

  function renderOverall() {
    const mock = mockScore(state.ratings);
    const overall = readinessScore(state.resume, state.aptitude ?? 0, mock);
    $("overall-score").textContent = `${overall}%`;
    $("overall-band").textContent = bandFor(overall);
    const d = dict();
    const pill = $("on-track-pill");
    const track = trackState(overall);
    pill.textContent = d[track] ?? track;
    pill.dataset.state = track;
    const delta = TARGET_SCORE - overall;
    $("overall-delta").textContent = delta > 0
      ? `+${delta} ${d.ptsToTarget}`
      : delta < 0
        ? `${-delta} ${d.ptsAboveTarget}`
        : d.targetReached;
    const tick = $("gauge-target-tick");
    if (tick) {
      // 85% around the ring. The SVG is CSS-rotated -90deg so the ring
      // starts at 12 o'clock; tick coords are in pre-rotation space.
      const angle = (TARGET_SCORE / 100) * 2 * Math.PI;
      const r1 = 58, r2 = 78;
      tick.setAttribute("x1", String(80 + r1 * Math.cos(angle)));
      tick.setAttribute("y1", String(80 + r1 * Math.sin(angle)));
      tick.setAttribute("x2", String(80 + r2 * Math.cos(angle)));
      tick.setAttribute("y2", String(80 + r2 * Math.sin(angle)));
    }
    const ring = $("gauge-ring");
    if (ring) {
      const C = 2 * Math.PI * 68;
      ring.style.strokeDasharray = String(C);
      ring.style.strokeDashoffset = String(C * (1 - overall / 100));
      ring.dataset.band = overall >= 75 ? "good" : overall >= 50 ? "mid" : "low";
    }
    $("sticky-score").textContent = `${overall}%`;
    $("sticky-band").textContent = bandFor(overall);
    $("bar-resume").style.width = `${state.resume}%`;
    $("bar-aptitude").style.width = `${state.aptitude ?? 0}%`;
    $("bar-mock").style.width = `${mock}%`;
    $("val-resume").textContent = `${state.resume}%`;
    $("val-aptitude").textContent = state.aptitude === null ? "—" : `${state.aptitude}%`;
    $("val-mock").textContent = state.ratings.some(Boolean) ? `${mock}%` : "—";
    const totalWeight = ROLES[state.role].skills.reduce((sum, sk) => sum + sk.weight, 0);
    const tasks = improvementTasks(
      { resume: state.resume, aptitude: state.aptitude ?? 0, mock },
      state.missing,
      totalWeight,
    );
    if (state.aptitude === null) tasks.push({ text: "Complete the aptitude quiz above to unlock your full score.", impact: null });
    if (!state.ratings.some(Boolean)) tasks.push({ text: "Rate the mock interview questions above to unlock your full score.", impact: null });
    $("plan-list").innerHTML = tasks
      .map((task) => `<li class="plan-task"><span class="plan-text">${task.text}</span>${
        task.impact ? `<span class="impact-pill">+${task.impact}% ${d.readiness}</span>` : ""
      }</li>`)
      .join("");
    const milestone = milestoneFor(overall);
    $("milestone").textContent = milestone
      ? `${d.milestone}: ${d.reach} ${milestone.at}% — ${milestone.label} (${milestone.at - overall} ${d.ptsToGo})`
      : `${d.topMilestone}`;
  }

  function renderSkills() {
    const d = dict();
    const totalWeight = ROLES[state.role].skills.reduce((sum, sk) => sum + sk.weight, 0);
    const coverageBar = (pct, cls) =>
      `<div class="coverage" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="coverage-fill ${cls}" style="width:${pct}%"></div></div>`;
    $("matched-list").innerHTML = state.matched.length
      ? state.matched
          .map((sk) => {
            const { resumePts } = skillImpact(sk, totalWeight);
            return `<li class="skill-row verified-row">
              <div class="skill-head"><strong>${sk.name}</strong><span class="severity-pill verified">✓ ${d.verified}</span></div>
              ${coverageBar(100, "verified-fill")}
              <span class="skill-meta">${resumePts}% ${d.worthResume}</span>
            </li>`;
          })
          .join("")
      : `<li class="muted">No matching skills found yet — paste your resume above.</li>`;
    $("missing-list").innerHTML = state.missing.length
      ? state.missing
          .map((sk) => {
            const severity = gapSeverity(sk);
            const { resumePts, readinessPts } = skillImpact(sk, totalWeight);
            // Bar shows potential gain, scaled to the heaviest skill (weight 3).
            const barPct = Math.round((sk.weight / 3) * 100);
            return `<li class="skill-row gap-row">
              <div class="skill-head"><strong>${sk.name}</strong><span class="severity-pill ${severity}">${severity === "high" ? d.gapHigh : d.gapMedium}</span></div>
              ${coverageBar(barPct, severity === "high" ? "gap-high-fill" : "gap-medium-fill")}
              <span class="skill-meta">+${resumePts}% ${d.worthResume} · +${readinessPts}% ${d.readiness}</span>
              <span class="action"><strong>${d.fix}:</strong> ${sk.action}</span>
            </li>`;
          })
          .join("")
      : `<li class="muted">No gaps — every skill for this role is on your resume.</li>`;
  }

  function analyseResume() {
    const text = $("resume-text").value;
    const { matched, missing } = extractSkills(text, state.role);
    state.matched = matched;
    state.missing = missing;
    state.resume = resumeScore(text, state.role);
    $("resume-result").hidden = false;
    $("resume-score-value").textContent = `${state.resume}%`;
    renderSkills();
    renderOverall();
  }

  function renderQuiz() {
    $("quiz-form").innerHTML = QUIZ.map(
      (q, qi) => `
      <fieldset class="question">
        <legend>${qi + 1}. <span class="category">${q.category}</span> ${q.question}</legend>
        ${q.options
          .map(
            (opt, oi) => `
          <label class="option">
            <input type="radio" name="quiz-${qi}" value="${oi}">
            <span>${opt}</span>
          </label>`,
          )
          .join("")}
        <p class="explanation" id="explanation-${qi}" hidden></p>
      </fieldset>`,
    ).join("");
  }

  function submitQuiz(event) {
    event.preventDefault();
    const answers = QUIZ.map((_, qi) => {
      const chosen = document.querySelector(`input[name="quiz-${qi}"]:checked`);
      return chosen ? Number(chosen.value) : null;
    });
    state.aptitude = aptitudeScore(answers);
    const correct = QUIZ.filter((q, i) => answers[i] === q.answer).length;
    $("quiz-result").hidden = false;
    $("quiz-result").textContent = `You scored ${correct}/${QUIZ.length} — ${state.aptitude}%`;
    QUIZ.forEach((q, qi) => {
      const el = $(`explanation-${qi}`);
      const right = answers[qi] === q.answer;
      el.hidden = false;
      el.textContent = `${right ? "✓ Correct." : `✗ Correct answer: ${q.options[q.answer]}.`} ${q.explanation}`;
      el.classList.toggle("right", right);
      el.classList.toggle("wrong", !right);
    });
    renderOverall();
  }

  function renderMock() {
    const questions = MOCK_QUESTIONS[state.role];
    state.ratings = new Array(questions.length).fill(0);
    $("mock-list").innerHTML = questions
      .map(
        (q, qi) => `
      <fieldset class="question">
        <legend>${qi + 1}. ${q}</legend>
        <div class="rating" role="radiogroup" aria-label="Rating for question ${qi + 1}">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `
            <label class="rate-option">
              <input type="radio" name="mock-${qi}" value="${n}">
              <span>${n}</span>
            </label>`,
            )
            .join("")}
        </div>
      </fieldset>`,
      )
      .join("");
    $("mock-list").querySelectorAll("input[type=radio]").forEach((input) => {
      input.addEventListener("change", () => {
        const qi = Number(input.name.split("-")[1]);
        state.ratings[qi] = Number(input.value);
        renderOverall();
      });
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });
  roleSelect.addEventListener("change", () => {
    state.role = roleSelect.value;
    renderMock();
    analyseResume();
  });
  $("sample-btn").addEventListener("click", () => {
    $("resume-text").value = SAMPLE_RESUME;
    analyseResume();
  });
  $("analyze-btn").addEventListener("click", analyseResume);
  $("resume-text").addEventListener("input", analyseResume);
  $("quiz-form").addEventListener("submit", submitQuiz);


  /* ---- RAG UI: ask your documents ---- */
  const ragDocs = [];
  let ragIndex = buildIndex([]);
  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function rebuildRagIndex() {
    ragIndex = buildIndex(ragDocs);
    $("rag-doc-list").innerHTML = ragDocs.length
      ? ragDocs
          .map((doc, i) => {
            const chunks = ragIndex.chunks.filter((c) => c.docId === doc.id).length;
            return `<li class="rag-doc"><span><strong>${escapeHtml(doc.title)}</strong> <span class="skill-meta">${chunks} chunk${chunks === 1 ? "" : "s"} indexed</span></span><button type="button" class="btn rag-remove" data-remove="${i}" aria-label="Remove ${escapeHtml(doc.title)}">✕</button></li>`;
          })
          .join("")
      : `<li class="muted">No documents yet — add one above or use the samples.</li>`;
    $("rag-doc-list").querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ragDocs.splice(Number(btn.dataset.remove), 1);
        rebuildRagIndex();
      });
    });
  }

  function addRagDocument(title, text) {
    const clean = String(text ?? "").trim();
    if (!clean) return false;
    ragDocs.push({
      id: `doc-${Date.now()}-${ragDocs.length + 1}`,
      title: String(title ?? "").trim() || `Document ${ragDocs.length + 1}`,
      text: clean,
    });
    rebuildRagIndex();
    return true;
  }

  function askRag() {
    const question = $("rag-question").value.trim();
    if (!question) return;
    // Always include the current resume text as a searchable document.
    const resumeText = $("resume-text").value.trim();
    const docs = resumeText
      ? [...ragDocs, { id: "resume", title: "Your resume", text: resumeText }]
      : ragDocs;
    const { answer, citations } = answerQuestion(buildIndex(docs), question, 4);
    $("rag-result").hidden = false;
    $("rag-answer").textContent = answer || "No matching passage found in your documents — add the relevant text above and ask again.";
    $("rag-citations").innerHTML = citations
      .map(
        (c) => `<li class="rag-citation">
          <div class="skill-head"><strong>[${c.n}] ${escapeHtml(c.title)}</strong><span class="severity-pill verified">similarity ${c.score.toFixed(2)}</span></div>
          <div class="coverage" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(c.score * 100)}"><div class="coverage-fill verified-fill" style="width:${Math.round(c.score * 100)}%"></div></div>
          <p class="rag-passage">${escapeHtml(c.text)}</p>
          <span class="skill-meta">chunk ${escapeHtml(c.chunkId)}</span>
        </li>`,
      )
      .join("");
  }

  function renderEvidence() {
    const jdText = $("rag-jd-text").value;
    const evidence = skillGapEvidence(jdText, state.role, $("resume-text").value);
    const d = dict();
    $("rag-evidence-result").hidden = false;
    $("rag-evidence-list").innerHTML = evidence.length
      ? evidence
          .map(
            (row) => `<li class="skill-row gap-row">
              <div class="skill-head"><strong>${escapeHtml(row.skill)}</strong><span class="severity-pill ${row.severity}">${row.severity === "high" ? d.gapHigh : d.gapMedium}</span></div>
              ${row.evidence
                ? `<p class="rag-passage">“${escapeHtml(row.evidence.text)}”</p><span class="skill-meta">JD chunk ${escapeHtml(row.evidence.chunkId)} · similarity ${row.evidence.score.toFixed(2)}</span>`
                : `<span class="skill-meta">Not mentioned in this JD.</span>`}
            </li>`,
          )
          .join("")
      : `<li class="muted">No skill gaps for this role — nothing to evidence.</li>`;
  }

  $("rag-add-btn").addEventListener("click", () => {
    if (addRagDocument($("rag-doc-title").value, $("rag-doc-text").value)) {
      $("rag-doc-title").value = "";
      $("rag-doc-text").value = "";
    }
  });
  $("rag-sample-btn").addEventListener("click", () => {
    addRagDocument("Sample job description", SAMPLE_JD);
    addRagDocument("Sample preparation notes", SAMPLE_NOTES);
    if (!$("rag-jd-text").value.trim()) $("rag-jd-text").value = SAMPLE_JD;
    if (!$("rag-question").value.trim()) $("rag-question").value = "What Docker and deployment experience does the JD require?";
  });
  $("rag-files").addEventListener("change", (event) => {
    for (const file of event.target.files) {
      file.text().then((text) => addRagDocument(file.name, text));
    }
    event.target.value = "";
  });
  $("rag-ask-btn").addEventListener("click", askRag);
  $("rag-question").addEventListener("keydown", (event) => {
    if (event.key === "Enter") askRag();
  });
  $("rag-evidence-btn").addEventListener("click", renderEvidence);
  rebuildRagIndex();

  applyLanguage("en");
  renderQuiz();
  renderMock();
  analyseResume();
}
