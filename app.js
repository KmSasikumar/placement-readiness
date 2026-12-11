// Edvinci AI Hackathon 2026 — PS-01 Education
// Smart Placement Readiness Score — scoring logic + browser UI.
// Author: Komma Sasikumar Yadav (solo)
// Pure functions are exported for Node tests; browser code is guarded.

import { ROLES, QUIZ, MOCK_QUESTIONS, SAMPLE_RESUME, I18N } from "./data.js";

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
  };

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
  }

  function renderOverall() {
    const mock = mockScore(state.ratings);
    const overall = readinessScore(state.resume, state.aptitude ?? 0, mock);
    $("overall-score").textContent = `${overall}%`;
    $("overall-band").textContent = bandFor(overall);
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
    const plan = improvementPlan(
      { resume: state.resume, aptitude: state.aptitude ?? 0, mock },
      state.missing,
    );
    if (state.aptitude === null) plan.push("Complete the aptitude quiz above to unlock your full score.");
    if (!state.ratings.some(Boolean)) plan.push("Rate the mock interview questions above to unlock your full score.");
    $("plan-list").innerHTML = plan.map((line) => `<li>${line}</li>`).join("");
  }

  function analyseResume() {
    const text = $("resume-text").value;
    const { matched, missing } = extractSkills(text, state.role);
    state.missing = missing;
    state.resume = resumeScore(text, state.role);
    $("resume-result").hidden = false;
    $("resume-score-value").textContent = `${state.resume}%`;
    $("matched-list").innerHTML = matched.length
      ? matched.map((sk) => `<li class="chip">${sk.name}</li>`).join("")
      : `<li class="muted">No matching skills found yet — paste your resume above.</li>`;
    $("missing-list").innerHTML = missing.length
      ? missing
          .map(
            (sk) =>
              `<li><strong>${sk.name}</strong> <span class="weight">weight ${sk.weight}</span><br><span class="action">${sk.action}</span></li>`,
          )
          .join("")
      : `<li class="muted">No gaps — every skill for this role is on your resume.</li>`;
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

  applyLanguage("en");
  renderQuiz();
  renderMock();
  analyseResume();
}
