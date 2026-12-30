export interface SkillDimension {
  key: string;
  label: string;
  hint: string;
}

export interface CareerModule {
  title: string;
  phase: string;
  focus: string;
  topics: string[];
  assignment: string;
  milestone: string;
}

export interface CareerProject {
  slug: string;
  title: string;
  level: string;
  objective: string;
  skills: string[];
  technologies: string[];
  steps: string[];
  outcome: string;
  improvements: string[];
}

export interface CareerResource {
  title: string;
  type: string;
  level: string;
  url: string;
}

export interface Career {
  slug: string;
  title: string;
  domain: string;
  accent: string;
  icon: string;
  tagline: string;
  keywords: string;
  streams: string[];
  subjects: string[];
  activities: string[];
  work_styles: string[];
  learning_styles: string[];
  goals: string[];
  situational_signals: Record<string, string[]>;
  skill_weights: Record<string, number>;
  target_skills: Record<string, number>;
  challenges: string[];
  modules: string[];
  curriculum: CareerModule[];
  resources: CareerResource[];
  projects: CareerProject[];
  interview_questions: { category: string; q: string }[];
  resume_tips: string[];
  aptitude_topics: string[];
}

export interface DiagnosticQuestion {
  id: string;
  skill: string;
  q: string;
  options: string[];
  answer: number;
}

export interface AssessmentInput {
  education_level: string;
  academic_stream: string;
  subjects_studied: string[];
  enjoyed_subjects: string[];
  activities_liked: string[];
  curious_fields: string[];
  interests_summary: string;
  skill_levels: Record<string, number>;
  known_tools: string;
  work_style: string;
  learning_style: string;
  disliked_areas: string[];
  situational_answers: Record<string, string>;
  primary_goal: string;
  study_hours_per_day: number;
  timeline_weeks: number;
}

export interface Attribution {
  factor: string;
  impact: number;
  kind: "positive" | "gap";
}

export interface Recommendation {
  career_slug: string;
  career_title: string;
  domain: string;
  accent: string;
  rank: number;
  match_score: number;
  interest_score: number;
  skill_score: number;
  ml_prob: number;
  reasoning: string;
  existing_strengths: string[];
  skill_gaps: string[];
  challenges: string[];
  attributions: Attribution[];
  alternatives: { slug: string; title: string; match_score: number }[];
}

export interface RoadmapTask {
  id: string;
  day_number: number;
  title: string;
  description: string;
  task_type: string;
  estimated_minutes: number;
  resource_url?: string;
  status: "pending" | "in_progress" | "completed";
  difficulty?: "core" | "reinforcement" | "stretch";
  completed_at?: string | null;
}

export interface RoadmapWeek {
  week_number: number;
  title: string;
  phase: string;
  focus_area: string;
  topics: string[];
  resources: CareerResource[];
  assignment: string;
  milestone: string;
  tasks: RoadmapTask[];
}

export interface UserRoadmap {
  id?: string;
  career_slug: string;
  career_title: string;
  long_term_goal: string;
  starting_level: string;
  hours_per_day: number;
  duration_weeks: number;
  weeks: RoadmapWeek[];
}
