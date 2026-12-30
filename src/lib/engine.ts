import careersData from "./careers-data.json";
import mlModel from "./ml-model.json";
import type {
  AssessmentInput,
  Attribution,
  Career,
  DiagnosticQuestion,
  Recommendation,
  RoadmapWeek,
  SkillDimension,
  UserRoadmap,
} from "./types";

export const CAREERS = careersData.careers as unknown as Career[];
export const CAREER_BY_SLUG = new Map<string, Career>(CAREERS.map((c) => [c.slug, c]));
export const SKILL_DIMENSIONS = careersData.skill_dimensions as SkillDimension[];
export const ASSESSMENT_OPTIONS = careersData.options as {
  education_levels: string[];
  streams: string[];
  subjects: string[];
  activities: string[];
  goals: { value: string; label: string }[];
  situational_questions: { id: string; question: string; options: { value: string; label: string }[] }[];
};
export const DIAGNOSTIC_QUESTIONS = careersData.diagnostic_questions as DiagnosticQuestion[];
export const DOMAIN_TERMS = careersData.domain_terms as Record<string, string[]>;
export const ML_METRICS = mlModel.metrics;

const DIM_LABELS = new Map(SKILL_DIMENSIONS.map((d) => [d.key, d.label]));

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/** Real trained scikit-learn StandardScaler + LogisticRegression softmax inference (<1ms!) */
export function predictCareerProbabilities(input: Partial<AssessmentInput>): Record<string, number> {
  const skills = input.skill_levels ?? {};
  const enjoyed = new Set([...(input.enjoyed_subjects ?? []), ...(input.subjects_studied ?? [])]);
  const activities = new Set(input.activities_liked ?? []);
  const curious = (input.curious_fields ?? []).join(" ").toLowerCase();
  const disliked = (input.disliked_areas ?? []).join(" ").toLowerCase();
  const sit = input.situational_answers ?? {};
  const stream = input.academic_stream ?? "";
  const goal = input.primary_goal ?? "job";

  const vec: number[] = [];
  for (const k of mlModel.skill_keys) {
    const v = Math.max(0, Math.min(5, Number(skills[k] ?? 1)));
    vec.push(v / 5);
  }
  for (const c of CAREERS) {
    let sc = 0.12;
    const subjHits = c.subjects.filter((s) => enjoyed.has(s)).length;
    const actHits = c.activities.filter((a) => activities.has(a)).length;
    sc += Math.min(0.32, subjHits * 0.12);
    sc += Math.min(0.36, actHits * 0.18);
    if (
      curious &&
      (curious.includes(c.title.toLowerCase()) ||
        c.slug.split("-").some((tok) => tok.length > 2 && curious.includes(tok)))
    ) {
      sc += 0.25;
    }
    for (const [qId, exp] of Object.entries(c.situational_signals ?? {})) {
      if (exp.includes(sit[qId])) sc += 0.08;
    }
    if (disliked && c.slug.split("-").some((tok) => tok.length > 2 && disliked.includes(tok))) {
      sc -= 0.35;
    }
    vec.push(Math.max(0, Math.min(1, sc)));
  }
  for (const g of mlModel.goal_list) {
    vec.push(g === goal ? 1 : 0);
  }
  for (const c of CAREERS) {
    vec.push(c.streams.includes(stream) ? 1 : 0);
  }
  const wIdx = Math.max(0, mlModel.work_list.indexOf(input.work_style ?? "balanced")) / 2;
  const lIdx = Math.max(0, mlModel.learn_list.indexOf(input.learning_style ?? "balanced")) / 2;
  vec.push(wIdx, lIdx);

  // Standardize
  const z = vec.map((x, i) => (x - mlModel.scaler_mean[i]) / (mlModel.scaler_scale[i] || 1));

  // Linear logits W*z + b
  const logits = mlModel.lr_coef.map((row, cIdx) => {
    let s = mlModel.lr_intercept[cIdx];
    for (let i = 0; i < z.length; i++) s += row[i] * z[i];
    return s;
  });
  const maxLogit = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxLogit));
  const sumExp = exps.reduce((a, b) => a + b, 0);

  const out: Record<string, number> = {};
  mlModel.career_slugs.forEach((slug, i) => {
    out[slug] = Math.round(((exps[i] / sumExp) * 100) * 10) / 10;
  });
  return out;
}

export function computeSkillReadiness(career: Career, skillLevels: Record<string, number>) {
  let wSum = 0;
  let totalW = 0;
  const gaps: { key: string; label: string; current: number; target: number; gap: number }[] = [];
  const strengths: string[] = [];

  for (const [k, w] of Object.entries(career.skill_weights)) {
    const val = Math.max(0, Math.min(5, Number(skillLevels[k] ?? 1)));
    const target = Number(career.target_skills[k] ?? 3);
    wSum += (val / 5) * w;
    totalW += w;
    const label = DIM_LABELS.get(k) ?? k;
    if (val >= Math.max(3, target - 0.5)) strengths.push(`${label} (${val}/5)`);
    if (val < target) gaps.push({ key: k, label, current: val, target, gap: target - val });
  }
  gaps.sort((a, b) => b.gap - a.gap);
  return {
    score: totalW > 0 ? Math.round((wSum / totalW) * 1000) / 10 : 40,
    gaps,
    strengths,
  };
}

export function recommendCareers(input: AssessmentInput, topK = 4): Recommendation[] {
  const probs = predictCareerProbabilities(input);
  const enjoyed = new Set([...input.enjoyed_subjects, ...input.subjects_studied]);
  const activities = new Set(input.activities_liked);
  const curious = input.curious_fields.join(" ").toLowerCase();
  const disliked = input.disliked_areas.join(" ").toLowerCase();

  const scored = CAREERS.map((career) => {
    const mlProb = probs[career.slug] ?? 8;
    let interest = 22;
    const reasons: string[] = [];
    if (career.streams.includes(input.academic_stream)) {
      interest += 18;
      reasons.push(`aligns with your stream (${input.academic_stream})`);
    }
    const subjHits = career.subjects.filter((s) => enjoyed.has(s));
    if (subjHits.length) {
      interest += Math.min(20, subjHits.length * 8);
      reasons.push(`matches subjects you enjoy (${subjHits.slice(0, 2).join(", ")})`);
    }
    const actHits = career.activities.filter((a) => activities.has(a));
    if (actHits.length) {
      interest += Math.min(22, actHits.length * 11);
      reasons.push(`fits activities you like (${actHits[0].toLowerCase()})`);
    }
    if (curious && (curious.includes(career.title.toLowerCase()) || career.slug.split("-").some((t) => t.length > 2 && curious.includes(t)))) {
      interest += 12;
      reasons.push("matches a field you want to explore");
    }
    if (career.goals.includes(input.primary_goal)) interest += 8;
    if (disliked && career.slug.split("-").some((t) => t.length > 2 && disliked.includes(t))) interest -= 18;
    interest = Math.max(12, Math.min(99, Math.round(interest)));

    const { score: skillScore, gaps, strengths } = computeSkillReadiness(career, input.skill_levels);
    const hybrid = Math.max(18, Math.min(98, Math.round((interest * 0.48 + Math.min(100, mlProb * 1.35 + 25) * 0.24 + skillScore * 0.28) * 10) / 10));

    const attrs: Attribution[] = [];
    if (career.streams.includes(input.academic_stream)) attrs.push({ factor: "Academic stream fit", impact: 14, kind: "positive" });
    if (subjHits.length) attrs.push({ factor: `Enjoyed subjects (${subjHits.length})`, impact: Math.min(16, subjHits.length * 6), kind: "positive" });
    if (actHits.length) attrs.push({ factor: `Activity match (${actHits.length})`, impact: Math.min(18, actHits.length * 9), kind: "positive" });
    for (const g of gaps.slice(0, 2)) {
      attrs.push({ factor: `${g.label.split(" & ")[0]} gap`, impact: -Math.max(4, Math.round(g.gap * 5)), kind: "gap" });
    }
    attrs.push({ factor: "Model confidence", impact: Math.min(20, Math.round(mlProb * 0.4)), kind: "positive" });

    const note =
      interest >= 65 && skillScore < 55
        ? `Strong curiosity with ${Math.round(skillScore)}% current readiness — we'll start from fundamentals step by step.`
        : skillScore >= 70
        ? `Solid ${Math.round(skillScore)}% readiness gives you a head start into real projects.`
        : `At ${input.study_hours_per_day} hrs/day, you can steadily close your top gaps.`;

    return {
      career_slug: career.slug,
      career_title: career.title,
      domain: career.domain,
      accent: career.accent,
      rank: 0,
      match_score: hybrid,
      interest_score: interest,
      skill_score: skillScore,
      ml_prob: mlProb,
      reasoning: `${career.title} stands out because it ${reasons.slice(0, 3).join("; ") || "offers strong transferable growth"}. ${note}`,
      existing_strengths: strengths.length ? strengths : ["Curiosity & structured mindset"],
      skill_gaps: gaps.slice(0, 4).map((g) => `${g.label} (${g.current}/5 → ${g.target}/5)`),
      challenges: career.challenges,
      attributions: attrs.slice(0, 5),
      alternatives: [] as { slug: string; title: string; match_score: number }[],
    };
  });

  scored.sort((a, b) => b.match_score - a.match_score);
  return scored.slice(0, topK).map((rec, i) => ({
    ...rec,
    rank: i + 1,
    alternatives: scored
      .filter((o) => o.career_slug !== rec.career_slug)
      .slice(0, 2)
      .map((o) => ({ slug: o.career_slug, title: o.career_title, match_score: o.match_score })),
  }));
}

export function buildRoadmapForCareer(
  slug: string,
  hoursPerDay = 2.5,
  durationWeeks = 6,
  skillLevels: Record<string, number> = {}
): UserRoadmap {
  const career = CAREER_BY_SLUG.get(slug) ?? CAREERS[0];
  const { score } = computeSkillReadiness(career, skillLevels);
  const starting_level = score >= 68 ? "intermediate" : score >= 42 ? "developing" : "beginner";
  const hrs = Math.max(0.5, Math.min(8, hoursPerDay));
  const wks = Math.max(4, Math.min(12, Math.round(durationWeeks)));
  const dailyMins = Math.max(30, Math.min(360, Math.round(hrs * 60)));

  const base = starting_level === "intermediate" && career.curriculum.length > 4 ? career.curriculum.slice(1) : career.curriculum;
  const weeks: RoadmapWeek[] = [];
  for (let i = 0; i < wks; i++) {
    const idx = Math.min(base.length - 1, Math.floor((i / wks) * base.length));
    const mod = base[idx];
    const resources = career.resources.length
      ? [career.resources[i % career.resources.length], career.resources[(i + 1) % career.resources.length]].filter(
          (v, j, arr) => arr.findIndex((a) => a.url === v.url) === j
        )
      : [];
    const topics = mod.topics;
    const tasks = [
      { type: "learn", title: `Study: ${topics[0]}`, desc: `Take concise notes on ${topics[0]}.`, mins: Math.round(dailyMins * 0.85), url: resources[0]?.url },
      { type: "practice", title: `Practice: ${topics[0]}`, desc: "Solve hands-on exercises independently.", mins: dailyMins, url: resources[1]?.url },
      { type: "learn", title: `Deep Dive: ${topics[1] ?? topics[0]}`, desc: "Work through real examples & edge cases.", mins: Math.round(dailyMins * 0.85), url: resources[0]?.url },
      { type: "project", title: `Assignment: ${mod.title}`, desc: mod.assignment, mins: dailyMins },
      { type: "assess", title: `Milestone Check: ${mod.title}`, desc: mod.milestone, mins: Math.max(25, Math.round(dailyMins * 0.6)) },
      { type: "revision", title: "Weekly Revision & Reset", desc: "Review sticky notes and prepare next week's focus.", mins: Math.max(20, Math.round(dailyMins * 0.45)) },
    ].map((t, dIdx) => ({
      id: `w${i + 1}-d${dIdx + 1}`,
      day_number: dIdx + 1,
      title: t.title,
      description: t.desc,
      task_type: t.type,
      estimated_minutes: t.mins,
      resource_url: t.url,
      status: "pending" as const,
      difficulty: "core" as const,
    }));

    weeks.push({
      week_number: i + 1,
      title: mod.title,
      phase: mod.phase,
      focus_area: mod.focus,
      topics,
      resources,
      assignment: mod.assignment,
      milestone: mod.milestone,
      tasks,
    });
  }

  return {
    career_slug: career.slug,
    career_title: career.title,
    long_term_goal: `Become job & internship ready in ${career.title} with real portfolio proof.`,
    starting_level,
    hours_per_day: hrs,
    duration_weeks: wks,
    weeks,
  };
}

/** Kahn's Topological Sort + Critical Path Hours for interactive DAG visualizer */
export function buildModuleDag(roadmap: UserRoadmap) {
  const nodes = roadmap.weeks.map((w) => {
    const done = w.tasks.filter((t) => t.status === "completed").length;
    const total = Math.max(1, w.tasks.length);
    const pct = Math.round((done / total) * 100);
    const estHours = Math.round((w.tasks.reduce((s, t) => s + t.estimated_minutes, 0) / 60) * 10) / 10;
    return {
      id: `W${w.week_number}`,
      week_number: w.week_number,
      title: w.title,
      short_title: w.title.length > 22 ? w.title.slice(0, 21) + "…" : w.title,
      phase: w.phase,
      pct,
      est_hours: estHours,
      prereqs: [] as string[],
      status: pct === 100 ? "completed" : pct > 0 ? "in_progress" : "locked",
    };
  });
  const edges: { from: string; to: string; kind: "core" | "foundation" }[] = [];
  const adj = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  const inDeg = new Map<string, number>(nodes.map((n) => [n.id, 0]));

  for (let i = 0; i < nodes.length; i++) {
    if (i > 0) {
      edges.push({ from: nodes[i - 1].id, to: nodes[i].id, kind: "core" });
      adj.get(nodes[i - 1].id)!.push(nodes[i].id);
      inDeg.set(nodes[i].id, (inDeg.get(nodes[i].id) ?? 0) + 1);
      nodes[i].prereqs.push(nodes[i - 1].id);
    }
    if (i >= 3 && (nodes[i].phase === "Practical" || nodes[i].phase === "Readiness")) {
      edges.push({ from: nodes[0].id, to: nodes[i].id, kind: "foundation" });
      adj.get(nodes[0].id)!.push(nodes[i].id);
      inDeg.set(nodes[i].id, (inDeg.get(nodes[i].id) ?? 0) + 1);
      nodes[i].prereqs.push(nodes[0].id);
    }
  }

  const q = [...inDeg.entries()].filter(([, d]) => d === 0).map(([id]) => id);
  const topo: string[] = [];
  while (q.length) {
    const cur = q.shift()!;
    topo.push(cur);
    for (const nxt of adj.get(cur) ?? []) {
      const nd = (inDeg.get(nxt) ?? 1) - 1;
      inDeg.set(nxt, nd);
      if (nd === 0) q.push(nxt);
    }
  }

  const map = new Map(nodes.map((n) => [n.id, n]));
  for (const id of topo) {
    const n = map.get(id)!;
    if (n.pct === 100) n.status = "completed";
    else if (n.pct > 0) n.status = "in_progress";
    else if (n.prereqs.every((p) => map.get(p)?.status === "completed")) n.status = "unlocked";
  }

  const dist = new Map(nodes.map((n) => [n.id, n.est_hours]));
  for (const id of topo) {
    for (const nxt of adj.get(id) ?? []) {
      const cand = (dist.get(id) ?? 0) + (map.get(nxt)?.est_hours ?? 0);
      if (cand > (dist.get(nxt) ?? 0)) dist.set(nxt, cand);
    }
  }
  return {
    nodes,
    edges,
    topo_order: topo,
    critical_hours: Math.round(Math.max(0, ...dist.values()) * 10) / 10,
    remaining_hours: Math.round(nodes.reduce((s, n) => s + n.est_hours * (1 - n.pct / 100), 0) * 10) / 10,
  };
}

export function scoreDiagnostic(answers: Record<string, number>, selfRated: Record<string, number>) {
  const totals: Record<string, number> = {};
  const correct: Record<string, number> = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    totals[q.skill] = (totals[q.skill] ?? 0) + 1;
    if (Number(answers[q.id]) === q.answer) correct[q.skill] = (correct[q.skill] ?? 0) + 1;
  }
  const verified_levels: Record<string, number> = {};
  const calibration = Object.entries(totals).map(([skill, total]) => {
    const ok = correct[skill] ?? 0;
    const verified = Math.round(1 + (ok / total) * 4);
    verified_levels[skill] = verified;
    const sr = Math.round(Number(selfRated[skill] ?? 2));
    const delta = verified - sr;
    const status = delta >= 2 ? "hidden_strength" : delta <= -2 ? "overconfident_gap" : "well_calibrated";
    const note =
      status === "hidden_strength"
        ? "You underestimated yourself — strong verified aptitude!"
        : status === "overconfident_gap"
        ? "Self-rating exceeded quiz score — add targeted revision first."
        : "Self-perception matches demonstrated skill.";
    return { skill, correct: ok, total, verified, self_rated: sr, delta, status, note };
  });
  const totalOk = Object.values(correct).reduce((a, b) => a + b, 0);
  return {
    overall_score_pct: Math.round((totalOk / DIAGNOSTIC_QUESTIONS.length) * 1000) / 10,
    correct_count: totalOk,
    total_count: DIAGNOSTIC_QUESTIONS.length,
    verified_levels,
    calibration,
  };
}

export function gradeInterviewAnswer(careerSlug: string, answer: string) {
  const ans = answer.trim();
  const low = ans.toLowerCase();
  const wc = (low.match(/[a-z0-9%₹]+/g) ?? []).length;
  const starCues = ["first", "then", "because", "situation", "task", "action", "result", "example", "approach", "finally", "tradeoff", "step"];
  const starHits = starCues.filter((c) => low.includes(c)).length;
  const structure = Math.min(100, 35 + starHits * 14 + (ans.includes(".") ? 15 : 0));

  const terms = DOMAIN_TERMS[careerSlug] ?? DOMAIN_TERMS["software-development"];
  const matched = terms.filter((t) => low.includes(t));
  const missing = terms.filter((t) => !low.includes(t)).slice(0, 4);
  const depth = Math.min(100, 28 + matched.length * 18);

  const hasNums = /\d+%|\d+x|₹\d+|\b\d+\s*(ms|s|sec|min|hr|days|users)\b/.test(low);
  const impactWords = ["reduced", "improved", "increased", "built", "shipped", "saved", "verified", "measured", "fixed", "designed"];
  const impHits = impactWords.filter((w) => low.includes(w)).length;
  const impact = Math.min(100, 30 + (hasNums ? 32 : 0) + impHits * 11);

  const clarity = wc < 20 ? 35 : wc >= 45 && wc <= 220 ? 92 : wc <= 300 ? 78 : 62;
  const overall = Math.round(structure * 0.25 + depth * 0.35 + impact * 0.2 + clarity * 0.2);

  const tips: string[] = [];
  if (wc < 45) tips.push("Expand to 60–150 words with one concrete example or walkthrough.");
  if (!hasNums) tips.push("Add a measurable number (e.g., 'cut latency by 30%', 'F1 0.84', 'tested with 5 users').");
  if (missing.length) tips.push(`Consider weaving in key concepts: ${missing.slice(0, 3).join(", ")}.`);
  if (starHits < 2) tips.push("Signpost clearly: Situation → Action → Tradeoff → Result.");
  if (!tips.length) tips.push("Sharp, well-structured answer! Practice speaking it in under 90 seconds.");

  return {
    overall_score: overall,
    rubric: { structure, depth, impact, clarity },
    word_count: wc,
    matched_keywords: matched.slice(0, 6),
    missing_keywords: missing,
    feedback: `Good answer (${wc} words) covering ${matched.length} domain concepts.`,
    tips,
  };
}

export function smartCoachReply(question: string, ctx: { career?: string; hours?: number; gap?: string }) {
  const q = question.toLowerCase();
  const career = ctx.career || "your target path";
  const hours = ctx.hours || 2;
  const mins = Math.round(hours * 60);

  if (/(resume|cv|ats)/.test(q)) {
    return "3 high-impact internship resume tips:\n- **Action + Tech + Metric:** Write *\"Built X using Y, improving Z by 30%\"*.\n- **Show real proof:** Include live URLs, screenshots, and clean GitHub READMEs.\n- **1 page, scannable:** Group skills cleanly and put strong projects near the top.";
  }
  if (/(interview|hr|mock)/.test(q)) {
    return `Sharpening **${career}** interviews:\n- Use **STAR** (Situation → Task → Action → measurable **Result**).\n- Practice inside **Interview Studio (/prep)** for instant rubric scores on Structure, Depth, Impact & Clarity.\n- Explain *why* you chose tradeoffs — interviewers love engineering judgment.`;
  }
  if (/(ai|ml|machine learning|data science)/.test(q)) {
    return "Clean **AI / ML** starting plan:\n- **Weeks 1–2:** Python, NumPy, Pandas & clean exploratory charts.\n- **Weeks 3–4:** Linear algebra/stats intuition + scikit-learn (watch data leakage, track F1/CV!).\n- **Weeks 5–6:** Ship 1 live API/web demo — not just a notebook. Check **`/ml-lab`** to explore real benchmarks!";
  }
  if (/(plan|hour|schedule|daily|time)/.test(q)) {
    return `Balanced **${hours} hrs/day (${mins} min)** routine:\n- **${Math.round(mins * 0.4)} min Learn:** One focused topic + 5 bullet takeaways.\n- **${Math.round(mins * 0.45)} min Build/Practice:** Apply without copying solutions.\n- **${Math.max(10, mins - Math.round(mins * 0.85))} min Revise:** Re-test anything that felt shaky.`;
  }
  if (/(beginner|start|zero|no coding|which career)/.test(q)) {
    return "Best beginner-friendly tracks:\n- **Software Dev:** Python + Git + 1 CRUD app (6–8 weeks).\n- **Data Analytics:** Excel + SQL + 1 interactive dashboard.\n- **UI/UX, Business Analysis or Govt Prep:** Great paths even without heavy coding.\nTake the **6-part Assessment** to match your interests vs current skills!";
  }
  return `Focused guidance for **${career}**:\n- **Top priority:** ${ctx.gap || "Complete your daily core milestone consistently."}\n- **Daily split (${hours} hrs/day):** 40% learn · 45% hands-on build · 15% revision.\n- Ask me about **resume tips**, **interview prep**, **AI/ML roadmaps**, or a **2 hrs/day plan**!`;
}
