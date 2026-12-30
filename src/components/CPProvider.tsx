"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { buildRoadmapForCareer, recommendCareers } from "@/lib/engine";
import type { AssessmentInput, Recommendation, UserRoadmap } from "@/lib/types";

interface CPState {
  ready: boolean;
  userEmail: string | null;
  userName: string;
  assessment: AssessmentInput | null;
  recommendations: Recommendation[];
  roadmap: UserRoadmap | null;
  projectProgress: Record<string, { status: string; repo_url: string; notes: string }>;
  prepChecklist: Record<string, boolean>;
  diagnostics: { overall_score_pct: number; correct_count: number; total_count: number; created_at: string; calibration: unknown[] }[];
  interviews: { career_slug: string; question: string; overall_score: number; created_at: string }[];
  saveAssessment: (input: AssessmentInput) => Promise<Recommendation[]>;
  selectCareer: (slug: string) => Promise<void>;
  updateTaskStatus: (weekNum: number, taskId: string, status: "pending" | "in_progress" | "completed") => Promise<void>;
  addAdaptiveTask: (mode: "reinforce" | "stretch") => Promise<void>;
  saveProject: (key: string, val: { status: string; repo_url: string; notes: string }) => Promise<void>;
  togglePrep: (key: string, done: boolean) => Promise<void>;
  addDiagnostic: (row: { overall_score_pct: number; correct_count: number; total_count: number; calibration: unknown[] }) => Promise<void>;
  addInterview: (row: { career_slug: string; question: string; overall_score: number }) => Promise<void>;
  toast: (msg: string) => void;
  signOut: () => Promise<void>;
}

const DEFAULT_ASSESSMENT: AssessmentInput = {
  education_level: "Undergraduate (Year 3–4)",
  academic_stream: "AI / Data Science",
  subjects_studied: ["Programming", "Mathematics", "Statistics", "Databases & SQL"],
  enjoyed_subjects: ["Programming", "Mathematics", "Statistics"],
  activities_liked: ["Analyzing data & finding patterns", "Building apps or websites"],
  curious_fields: ["AI", "Machine Learning", "Data Science"],
  interests_summary: "Building intelligent apps and solving practical problems with data.",
  skill_levels: {
    programming: 3, mathematics: 3, logical_reasoning: 4, analytical: 3,
    communication: 3, creativity: 3, domain_engineering: 2, business_finance: 2,
    research: 2, leadership: 3,
  },
  known_tools: "Python, SQL, Git, HTML/CSS",
  work_style: "balanced",
  learning_style: "practical",
  disliked_areas: [],
  situational_answers: { sit_problem: "data", sit_reward: "insight", sit_stuck: "hands_on" },
  primary_goal: "internship",
  study_hours_per_day: 2.5,
  timeline_weeks: 6,
};

const CPContext = createContext<CPState | null>(null);
const LS_KEY = "career_pathfinder_state_v2";

export function CPProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState("Explorer");
  const [assessment, setAssessment] = useState<AssessmentInput | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [roadmap, setRoadmap] = useState<UserRoadmap | null>(null);
  const [projectProgress, setProjectProgress] = useState<Record<string, { status: string; repo_url: string; notes: string }>>({});
  const [prepChecklist, setPrepChecklist] = useState<Record<string, boolean>>({});
  const [diagnostics, setDiagnostics] = useState<CPState["diagnostics"]>([]);
  const [interviews, setInterviews] = useState<CPState["interviews"]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const toast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2800);
  };

  const persistRemote = async (patch: Record<string, unknown>, uid = userId) => {
    const supabase = createClient();
    if (supabase && uid) {
      await supabase.from("cp_profiles").upsert({ user_id: uid, ...patch }, { onConflict: "user_id" });
    }
  };

  const persistLocal = (next: Record<string, unknown>) => {
    try {
      const prev = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      localStorage.setItem(LS_KEY, JSON.stringify({ ...prev, ...next }));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      // Wipe old pre-filled v1 cache so every user starts genuinely fresh
      try {
        localStorage.removeItem("career_pathfinder_state_v1");
        const cached = JSON.parse(localStorage.getItem(LS_KEY) || "null");
        if (cached && active) {
          if (cached.assessment) setAssessment(cached.assessment);
          if (Array.isArray(cached.recommendations)) setRecommendations(cached.recommendations);
          if (cached.roadmap) setRoadmap(cached.roadmap);
          if (cached.projectProgress) setProjectProgress(cached.projectProgress);
          if (cached.prepChecklist) setPrepChecklist(cached.prepChecklist);
          if (Array.isArray(cached.diagnostics)) setDiagnostics(cached.diagnostics);
          if (Array.isArray(cached.interviews)) setInterviews(cached.interviews);
        }
      } catch {
        /* ignore */
      }

      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (data.user && active) {
          setUserId(data.user.id);
          setUserEmail(data.user.email ?? null);
          setUserName((data.user.user_metadata?.full_name as string) || data.user.email?.split("@")[0] || "Student");
          const { data: prof } = await supabase.from("cp_profiles").select("*").eq("user_id", data.user.id).maybeSingle();
          if (prof && active) {
            if (prof.assessment) setAssessment(prof.assessment);
            if (Array.isArray(prof.recommendations) && prof.recommendations.length) setRecommendations(prof.recommendations);
            if (prof.roadmap) setRoadmap(prof.roadmap);
            if (prof.project_progress) setProjectProgress(prof.project_progress);
            if (prof.prep_checklist) setPrepChecklist(prof.prep_checklist);
            if (Array.isArray(prof.diagnostics)) setDiagnostics(prof.diagnostics);
            if (Array.isArray(prof.interviews)) setInterviews(prof.interviews);
          }
        }
      }
      if (active) setReady(true);
    };
    init();
    return () => { active = false; };
  }, []);

  const saveAssessment = async (input: AssessmentInput) => {
    const recs = recommendCareers(input, 4);
    setAssessment(input);
    setRecommendations(recs);
    persistLocal({ assessment: input, recommendations: recs });
    await persistRemote({ assessment: input, recommendations: recs });
    toast("Career matches updated with ML scoring!");
    return recs;
  };

  const selectCareer = async (slug: string) => {
    const a = assessment ?? DEFAULT_ASSESSMENT;
    const rm = buildRoadmapForCareer(slug, a.study_hours_per_day, a.timeline_weeks, a.skill_levels);
    setRoadmap(rm);
    persistLocal({ roadmap: rm });
    await persistRemote({ roadmap: rm });
    toast(`Roadmap built for ${rm.career_title}!`);
  };

  const updateTaskStatus = async (weekNum: number, taskId: string, status: "pending" | "in_progress" | "completed") => {
    if (!roadmap) return;
    const next: UserRoadmap = {
      ...roadmap,
      weeks: roadmap.weeks.map((w) =>
        w.week_number !== weekNum
          ? w
          : {
              ...w,
              tasks: w.tasks.map((t) =>
                t.id !== taskId ? t : { ...t, status, completed_at: status === "completed" ? new Date().toISOString() : null }
              ),
            }
      ),
    };
    setRoadmap(next);
    persistLocal({ roadmap: next });
    await persistRemote({ roadmap: next });
    toast(status === "completed" ? "Task completed! Streak updated." : "Task status saved.");
  };

  const addAdaptiveTask = async (mode: "reinforce" | "stretch") => {
    if (!roadmap) return;
    const targetWeek = roadmap.weeks.find((w) => w.tasks.some((t) => t.status !== "completed")) ?? roadmap.weeks[0];
    if (!targetWeek) return;
    const newTask = {
      id: `adapt-${Date.now()}`,
      day_number: targetWeek.tasks.length + 1,
      title: mode === "reinforce" ? `Revision Drill: ${targetWeek.title}` : `Stretch Challenge: ${targetWeek.title}`,
      description:
        mode === "reinforce"
          ? "Re-solve 2 core exercises without notes and write a 4-line summary."
          : "Extend this week's deliverable with one extra feature or edge-case test.",
      task_type: mode === "reinforce" ? "revision" : "project",
      estimated_minutes: Math.max(30, Math.round(roadmap.hours_per_day * 40)),
      status: "pending" as const,
      difficulty: mode === "reinforce" ? ("reinforcement" as const) : ("stretch" as const),
    };
    const next = {
      ...roadmap,
      weeks: roadmap.weeks.map((w) => (w.week_number === targetWeek.week_number ? { ...w, tasks: [...w.tasks, newTask] } : w)),
    };
    setRoadmap(next);
    persistLocal({ roadmap: next });
    await persistRemote({ roadmap: next });
    toast(`Added: ${newTask.title}`);
  };

  const saveProject = async (key: string, val: { status: string; repo_url: string; notes: string }) => {
    const next = { ...projectProgress, [key]: val };
    setProjectProgress(next);
    persistLocal({ projectProgress: next });
    await persistRemote({ project_progress: next });
    toast("Project progress saved!");
  };

  const togglePrep = async (key: string, done: boolean) => {
    const next = { ...prepChecklist, [key]: done };
    setPrepChecklist(next);
    persistLocal({ prepChecklist: next });
    await persistRemote({ prep_checklist: next });
    toast("Checklist updated.");
  };

  const addDiagnostic = async (row: { overall_score_pct: number; correct_count: number; total_count: number; calibration: unknown[] }) => {
    const entry = { ...row, created_at: new Date().toISOString() };
    const next = [entry, ...diagnostics].slice(0, 8);
    setDiagnostics(next);
    persistLocal({ diagnostics: next });
    await persistRemote({ diagnostics: next });
    toast("Diagnostic calibration saved!");
  };

  const addInterview = async (row: { career_slug: string; question: string; overall_score: number }) => {
    const entry = { ...row, created_at: new Date().toISOString() };
    const next = [entry, ...interviews].slice(0, 12);
    setInterviews(next);
    persistLocal({ interviews: next });
    await persistRemote({ interviews: next });
    toast("Interview attempt graded & saved!");
  };

  const signOut = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setUserId(null);
    setUserEmail(null);
    setUserName("Explorer");
    setAssessment(null);
    setRecommendations([]);
    setRoadmap(null);
    setProjectProgress({});
    setPrepChecklist({});
    setDiagnostics([]);
    setInterviews([]);
    try { localStorage.removeItem(LS_KEY); } catch { /* ignore */ }
    toast("Signed out safely.");
  };

  return (
    <CPContext.Provider
      value={{
        ready, userEmail, userName, assessment, recommendations, roadmap,
        projectProgress, prepChecklist, diagnostics, interviews,
        saveAssessment, selectCareer, updateTaskStatus, addAdaptiveTask,
        saveProject, togglePrep, addDiagnostic, addInterview, toast, signOut,
      }}
    >
      {children}
      {toastMsg ? (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
          {toastMsg}
        </div>
      ) : null}
    </CPContext.Provider>
  );
}

export function useCP() {
  const ctx = useContext(CPContext);
  if (!ctx) throw new Error("useCP must be used inside CPProvider");
  return ctx;
}
