// Tests for Smart Placement Readiness Score scoring logic.
// Run: node tests/test.mjs   (no dependencies)
import assert from "node:assert/strict";
import {
  extractSkills,
  resumeScore,
  aptitudeScore,
  mockScore,
  readinessScore,
  bandFor,
  improvementPlan,
  tokenize,
  chunkDocument,
  buildIndex,
  retrieve,
  answerQuestion,
  skillGapEvidence,
} from "../app.js";
import { ROLES, QUIZ, MOCK_QUESTIONS, I18N, SAMPLE_RESUME, SAMPLE_JD, SAMPLE_NOTES } from "../data.js";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

// 1. Empty resume matches nothing, everything is missing.
check("empty resume matches no skills", () => {
  const { matched, missing } = extractSkills("", "Frontend Developer");
  assert.equal(matched.length, 0);
  assert.equal(missing.length, ROLES["Frontend Developer"].skills.length);
});

// 2. Keyword + alias matching is case-insensitive.
check("alias matching is case-insensitive", () => {
  const { matched } = extractSkills("I build apps with REACTJS and HTML.", "Frontend Developer");
  const names = matched.map((s) => s.name);
  assert.ok(names.includes("React"));
  assert.ok(names.includes("HTML5"));
});

// 3. Word boundaries: "JavaScript" must not count as "Java".
check("JavaScript does not falsely match Java", () => {
  const { matched } = extractSkills("Expert in JavaScript only.", "Backend Developer");
  assert.ok(!matched.map((s) => s.name).includes("Java"));
});

// 4. Missing skills are ranked by weight (descending).
check("missing skills ranked by weight", () => {
  const { missing } = extractSkills("", "Data Analyst");
  for (let i = 1; i < missing.length; i += 1) {
    assert.ok(missing[i - 1].weight >= missing[i].weight);
  }
});

// 5. Every missing skill carries a concrete learning action.
check("every skill has a learning action", () => {
  for (const role of Object.values(ROLES)) {
    assert.ok(role.skills.length >= 14);
    for (const skill of role.skills) assert.ok(skill.action.length > 20);
  }
});

// 6. Resume score: empty = 0, full coverage = 100.
check("resumeScore bounds 0 and 100", () => {
  assert.equal(resumeScore("", "AI/ML Engineer"), 0);
  const everything = ROLES["AI/ML Engineer"].skills.map((s) => s.aliases[0]).join(", ");
  assert.equal(resumeScore(everything, "AI/ML Engineer"), 100);
});

// 7. Sample resume scores sensibly for Full Stack (partial, not 0/100).
check("sample resume gives a partial Full Stack score", () => {
  const score = resumeScore(SAMPLE_RESUME, "Full Stack Developer");
  assert.ok(score > 40 && score < 100, `got ${score}`);
});

// 8. Aptitude: all correct = 100, all wrong/unanswered = 0.
check("aptitudeScore all-correct and none-correct", () => {
  assert.equal(aptitudeScore(QUIZ.map((q) => q.answer)), 100);
  assert.equal(aptitudeScore(QUIZ.map(() => null)), 0);
  assert.equal(QUIZ.length, 10);
});

// 9. Aptitude: half correct = 50.
check("aptitudeScore half correct = 50", () => {
  const answers = QUIZ.map((q, i) => (i < 5 ? q.answer : null));
  assert.equal(aptitudeScore(answers), 50);
});

// 10. Mock score: average of 1–5 ratings as a percentage.
check("mockScore averages ratings", () => {
  assert.equal(mockScore([5, 5, 5, 5, 5, 5]), 100);
  assert.equal(mockScore([1, 1, 1, 1, 1, 1]), 20);
  assert.equal(mockScore([]), 0);
});

// 11. Readiness weighting 40/30/30.
check("readinessScore uses 40/30/30 weighting", () => {
  assert.equal(readinessScore(100, 100, 100), 100);
  assert.equal(readinessScore(100, 0, 0), 40);
  assert.equal(readinessScore(0, 100, 0), 30);
  assert.equal(readinessScore(0, 0, 100), 30);
  assert.equal(readinessScore(80, 60, 60), 68);
});

// 12. Bands at boundaries.
check("bandFor boundaries", () => {
  assert.equal(bandFor(0), "Not Ready");
  assert.equal(bandFor(39), "Not Ready");
  assert.equal(bandFor(40), "Developing");
  assert.equal(bandFor(64), "Developing");
  assert.equal(bandFor(65), "Placement Ready");
  assert.equal(bandFor(84), "Placement Ready");
  assert.equal(bandFor(85), "Strong");
  assert.equal(bandFor(100), "Strong");
});

// 13. Improvement plan names weakest area + top missing skills.
check("improvementPlan targets weakest area and gaps", () => {
  const { missing } = extractSkills("Python and SQL", "AI/ML Engineer");
  const plan = improvementPlan({ resume: 30, aptitude: 90, mock: 80 }, missing);
  assert.ok(plan[0].includes("Resume"));
  assert.ok(plan.some((line) => line.includes(missing[0].name)));
});

// 14. Content completeness: 5 roles, 6 mock questions each, 3 languages.
check("roles, mock questions and i18n are complete", () => {
  assert.equal(Object.keys(ROLES).length, 5);
  for (const role of Object.keys(ROLES)) {
    assert.equal(MOCK_QUESTIONS[role].length, 6);
  }
  for (const lang of ["en", "hi", "te"]) {
    assert.ok(I18N[lang].title.length > 0);
    assert.equal(Object.keys(I18N[lang]).length, Object.keys(I18N.en).length);
  }
});

// 15. RAG chunking: long docs split into overlapping chunks with ids.
check("RAG chunking splits long documents with overlap", () => {
  const long = Array.from({ length: 40 }, (_, i) => `Sentence ${i} about React hooks and state management.`).join(" ");
  const chunks = chunkDocument({ id: "doc", title: "Doc", text: long });
  assert.ok(chunks.length > 1, `got ${chunks.length}`);
  assert.equal(chunks[0].id, "doc#1");
  assert.equal(chunks[1].title, "Doc");
  // Overlap: chunk 2 re-includes a sentence from the end of chunk 1.
  const tail = chunks[0].text.split(". ").at(-1);
  assert.ok(chunks[1].text.includes(tail.replace(/\.$/, "")));
  assert.equal(chunkDocument({ id: "e", title: "E", text: "  " }).length, 0);
});

// 16. RAG tokenize: stopwords dropped, light stemming applied.
check("RAG tokenize drops stopwords and stems", () => {
  const tokens = tokenize("What deployment skills are required for the role?");
  assert.ok(tokens.includes("deploy"));
  assert.ok(!tokens.includes("what"));
  assert.ok(!tokens.includes("the"));
});

// 17. RAG retrieval ranking: the on-topic chunk wins, scores in (0, 1].
check("RAG retrieval ranks the relevant chunk first", () => {
  const index = buildIndex([
    { id: "jd", title: "JD", text: SAMPLE_JD },
    { id: "notes", title: "Notes", text: SAMPLE_NOTES },
  ]);
  const hits = retrieve(index, "Docker deployment on AWS", 2);
  assert.ok(hits.length >= 1);
  assert.equal(hits[0].chunk.docId, "jd");
  assert.ok(hits[0].score > 0 && hits[0].score <= 1);
  const oa = retrieve(index, "data structures arrays hash maps trees", 2);
  assert.equal(oa[0].chunk.docId, "notes");
  assert.equal(retrieve(index, "quantum chromodynamics lattice", 2).length, 0);
});

// 18. RAG answer: extractive sentence with citation marker + cited chunk.
check("RAG answer carries citations to retrieved chunks", () => {
  const index = buildIndex([
    { id: "jd", title: "Sample job description", text: SAMPLE_JD },
    { id: "notes", title: "Sample preparation notes", text: SAMPLE_NOTES },
  ]);
  const { answer, citations } = answerQuestion(index, "What Docker experience does the JD require?");
  assert.ok(answer.includes("Docker"), answer);
  assert.ok(/\[1\]/.test(answer), answer);
  assert.ok(citations.length >= 1);
  assert.equal(citations[0].n, 1);
  assert.equal(citations[0].title, "Sample job description");
  assert.ok(citations[0].text.includes("Docker"));
  assert.ok(citations[0].score > 0);
  const none = answerQuestion(index, "quantum chromodynamics lattice");
  assert.equal(none.answer, "");
  assert.equal(none.citations.length, 0);
});

// 19. Skill-gap evidence: JD-demanded missing skills get cited chunks.
check("skillGapEvidence cites JD chunks for demanded gaps", () => {
  const rows = skillGapEvidence(SAMPLE_JD, "Full Stack Developer", SAMPLE_RESUME);
  const docker = rows.find((r) => r.skill === "Docker");
  assert.ok(docker, "Docker should be a gap for the sample resume");
  assert.ok(docker.evidence, "JD mentions Docker, evidence expected");
  assert.ok(docker.evidence.text.includes("Docker"));
  assert.ok(docker.evidence.score > 0);
  // A skill the JD never mentions must not get fabricated evidence.
  const unmentioned = rows.filter((r) => r.evidence === null);
  assert.ok(unmentioned.length > 0);
});

console.log(`\nPASS ${passed} assertions`);
