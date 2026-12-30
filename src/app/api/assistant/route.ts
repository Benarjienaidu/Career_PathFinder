import { NextResponse } from "next/server";
import { z } from "zod";
import { smartCoachReply } from "@/lib/engine";

const BodySchema = z.object({
  question: z.string().min(2).max(600),
  career: z.string().max(120).optional(),
  hours: z.number().min(0.5).max(8).optional(),
  gap: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = BodySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a short question." }, { status: 400 });
    }
    const { question, career, hours, gap } = parsed.data;
    const reply = smartCoachReply(question, { career, hours, gap });
    return NextResponse.json({ ok: true, reply });
  } catch {
    return NextResponse.json({ error: "Could not process question." }, { status: 400 });
  }
}
