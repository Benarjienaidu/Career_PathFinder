import { DOMAIN_TERMS } from "./engine";

export interface ResumeSectionCheck {
  key: string;
  label: string;
  present: boolean;
}

export interface ResumeLineFix {
  line: string;
  issue: string;
  fix: string;
}

export interface ResumeAnalysisResult {
  overall_score: number;
  verdict: string;
  word_count: number;
  number_count: number;
  scores: {
    keywords: number;
    impact: number;
    sections: number;
    length: number;
  };
  found_keywords: string[];
  missing_keywords: string[];
  sections: ResumeSectionCheck[];
  action_verbs_found: string[];
  line_fixes: ResumeLineFix[];
  tips: string[];
  summary: string;
}

const STRONG_VERBS = [
  "built", "created", "designed", "developed", "launched", "shipped", "led",
  "improved", "increased", "reduced", "automated", "analyzed", "deployed",
  "optimized", "solved", "implemented", "engineered", "tested", "delivered",
  "streamlined", "trained", "evaluated", "published", "architected", "fixed",
  "saved", "achieved", "managed", "organized", "pitched", "verified",
];

const WEAK_PHRASES: [string, string][] = [
  ["helped with", "Try starting with a clear action verb like 'Built', 'Supported', or 'Automated'."],
  ["worked on", "Replace 'worked on' with what you actually created or fixed (e.g., 'Built', 'Tested')."],
  ["responsible for", "Describe the result you achieved instead of listing a duty."],
  ["assisted in", "Show the exact part you owned and what changed because of it."],
  ["hard working", "Show proof through projects or results instead of self-descriptions."],
  ["team player", "Mention a team project, your role, and the outcome instead."],
  ["fast learner", "Name a new tool you picked up quickly and what you built with it."],
];

const SECTION_CHECKS: [string, string, RegExp][] = [
  ["contact", "Email & Phone", /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})|(\+?\d[\d\s\-()]{8,}\d)/i],
  ["links", "GitHub / LinkedIn / Portfolio", /(github\.com|linkedin\.com|portfolio|vercel\.app|netlify\.app|behance\.net|kaggle\.com)/i],
  ["education", "Education", /\b(education|b\.?tech|b\.?e\.?|b\.?sc|m\.?tech|mba|bca|mca|university|college|cgpa|gpa|degree)\b/i],
  ["skills", "Skills", /\b(skills|technologies|tech stack|tools|languages|frameworks)\b/i],
  ["projects", "Projects", /\b(projects|academic projects|personal projects|capstone)\b/i],
  ["experience", "Experience / Internships", /\b(experience|internship|intern|work history|employment|volunteer)\b/i],
];

const STOP_WORDS = new Set([
  "with", "that", "this", "from", "have", "will", "your", "team", "work",
  "role", "years", "year", "experience", "strong", "good", "skills", "about",
  "looking", "join", "must", "should", "able", "using", "build", "into",
  "more", "other", "their", "they", "what", "when", "where", "which", "would",
]);

const NUMBER_RE =
  /(\d+%|\d+x|₹\s?\d+|\$\s?\d+|\b\d+\+?\s*(users|students|products|ms|sec|seconds|minutes|hours|days|projects|customers|records|rows|pages|apis|endpoints|tests|models|commits|downloads)\b|\b\d\.\d{1,2}\b)/gi;

export const SAMPLE_RESUME = `Aarav Sharma
aarav.sharma@example.com | +91 98765 43210
github.com/aaravsharma | linkedin.com/in/aaravsharma

EDUCATION
B.Tech in Computer Science & Engineering, 2023–2027 | CGPA: 8.4/10

SKILLS
Python, SQL, HTML, CSS, JavaScript, Git, Flask, REST APIs, Debugging

PROJECTS
Campus Study Hub (Flask, SQL, HTML/CSS)
- Worked on a website where students upload notes and search by subject.
- Built REST API endpoints with SQL indexing, cutting search latency by 42%.
- Tested the app with 35 students and fixed 8 login and layout bugs.

TaskFlow Habit Tracker (Python, SQLite)
- Helped with a daily planner that tracks streaks and pending tasks.
- Designed clean mobile-friendly cards and deployed online for 20 users.`;

export function analyzeResume(
  careerSlug: string,
  careerTitle: string,
  resumeText: string,
  jobDescription = ""
): ResumeAnalysisResult {
  const raw = (resumeText || "").trim();
  const lower = raw.toLowerCase();
  const words = lower.match(/[a-z0-9+#.%₹-]+/g) ?? [];
  const wordCount = words.length;
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const roleTerms = [...(DOMAIN_TERMS[careerSlug] ?? DOMAIN_TERMS["software-development"] ?? [])];
  const jdLower = (jobDescription || "").toLowerCase();
  const extraTerms: string[] = [];
  if (jdLower) {
    const candidates = jdLower.match(/[a-z][a-z0-9+#.-]{3,}/g) ?? [];
    const seen = new Set(roleTerms);
    for (const c of candidates) {
      if (!STOP_WORDS.has(c) && !seen.has(c) && !/^\d+$/.test(c)) {
        seen.add(c);
        extraTerms.push(c);
      }
      if (extraTerms.length >= 8) break;
    }
  }

  const allTerms = [...roleTerms, ...extraTerms];
  const foundKeywords = allTerms.filter((t) => lower.includes(t));
  const missingKeywords = allTerms.filter((t) => !lower.includes(t));
  const targetHits = Math.max(6, Math.min(allTerms.length, 10));
  const keywordScore = Math.min(100, Math.round((foundKeywords.length / targetHits) * 100));

  const sections: ResumeSectionCheck[] = SECTION_CHECKS.map(([key, label, pattern]) => ({
    key,
    label,
    present: pattern.test(raw),
  }));
  const presentCount = sections.filter((s) => s.present).length;
  const sectionScore = Math.round((presentCount / SECTION_CHECKS.length) * 100);

  const numberMatches = raw.match(NUMBER_RE) ?? [];
  const actionHits = STRONG_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(raw));
  const impactScore = Math.min(
    100,
    22 + Math.min(numberMatches.length, 4) * 14 + Math.min(actionHits.length, 6) * 6
  );

  let lengthScore = 94;
  if (wordCount < 60) lengthScore = 30;
  else if (wordCount < 160) lengthScore = 62;
  else if (wordCount <= 680) lengthScore = 94;
  else if (wordCount <= 900) lengthScore = 78;
  else lengthScore = 58;

  const overallScore = Math.round(
    keywordScore * 0.35 + impactScore * 0.25 + sectionScore * 0.25 + lengthScore * 0.15
  );

  let verdict = "Needs work — follow the quick fixes below to boost your score.";
  if (overallScore >= 80) verdict = "Strong — almost ready to send!";
  else if (overallScore >= 60) verdict = "Good start — a few tweaks will make it stand out.";

  const lineFixes: ResumeLineFix[] = [];
  for (const ln of lines) {
    const lnLow = ln.toLowerCase();
    for (const [phrase, fix] of WEAK_PHRASES) {
      if (lnLow.includes(phrase)) {
        lineFixes.push({
          line: ln.slice(0, 140),
          issue: `Weak phrase: "${phrase}"`,
          fix,
        });
        break;
      }
    }
    if (lineFixes.length >= 5) break;
  }

  const tips: string[] = [];
  const missingSections = sections.filter((s) => !s.present).map((s) => s.label);
  if (missingSections.length) {
    tips.push(`Add missing sections: ${missingSections.slice(0, 3).join(", ")}.`);
  }
  if (numberMatches.length < 2) {
    tips.push("Add real numbers to your projects (e.g., '50+ products', '30% faster', 'tested with 20 students').");
  }
  if (missingKeywords.length) {
    tips.push(`Include relevant ${careerTitle} keywords where true: ${missingKeywords.slice(0, 5).join(", ")}.`);
  }
  if (wordCount < 160) {
    tips.push("Your resume looks short — add 2–3 bullet points per project explaining what you built and the result.");
  } else if (wordCount > 750) {
    tips.push("Trim repeated points so your resume fits cleanly on 1 page.");
  }
  if (!tips.length) {
    tips.push("Great structure and keywords! Tailor the top 3 bullets to each job before applying.");
  }

  const summary = `Found ${foundKeywords.length} of ${allTerms.length} target keywords, ${presentCount}/${SECTION_CHECKS.length} key sections, ${actionHits.length} strong action verbs, and ${numberMatches.length} measurable results.`;

  return {
    overall_score: overallScore,
    verdict,
    word_count: wordCount,
    number_count: numberMatches.length,
    scores: {
      keywords: keywordScore,
      impact: impactScore,
      sections: sectionScore,
      length: lengthScore,
    },
    found_keywords: foundKeywords.slice(0, 14),
    missing_keywords: missingKeywords.slice(0, 12),
    sections,
    action_verbs_found: actionHits.slice(0, 10),
    line_fixes: lineFixes,
    tips: tips.slice(0, 5),
    summary,
  };
}
