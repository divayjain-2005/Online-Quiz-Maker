import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(_: Request, { params }: { params: { attemptId: string } }) {
  const supabase = createServerClient(cookies())

  // Load attempt (ensures RLS: owner only)
  const { data: attempt, error: attErr } = await supabase
    .from("quiz_attempts")
    .select("id, score, quiz_id")
    .eq("id", params.attemptId)
    .single()
  if (attErr || !attempt) return NextResponse.json({ error: attErr?.message ?? "Not found" }, { status: 404 })

  // Load answers with question and options
  const { data: answers, error: ansErr } = await supabase
    .from("quiz_attempt_answers")
    .select(`
      id,
      question:quiz_questions ( id, prompt ),
      selected:quiz_options ( id, text ),
      question_id
    `)
    .eq("attempt_id", attempt.id)

  if (ansErr) return NextResponse.json({ error: ansErr.message }, { status: 400 })

  // Load correct options for these questions
  const qIds = answers?.map((a: any) => a.question_id) ?? []
  const { data: correctOpts, error: corrErr } = await supabase
    .from("quiz_options")
    .select("id, text, question_id, is_correct")
    .in("question_id", qIds)

  if (corrErr) return NextResponse.json({ error: corrErr.message }, { status: 400 })

  const correctMap = new Map<string, { id: string; text: string }>()
  correctOpts?.forEach((o: any) => {
    if (o.is_correct) correctMap.set(o.question_id, { id: o.id, text: o.text })
  })

  const questions = (answers ?? []).map((a: any) => {
    const corr = correctMap.get(a.question_id)
    const correct = corr?.id === a.selected?.id
    return {
      id: a.question?.id,
      prompt: a.question?.prompt,
      selected_option_text: a.selected?.text,
      correct_option_text: corr?.text,
      correct,
    }
  })

  return NextResponse.json({
    score: attempt.score,
    total: questions.length,
    questions,
  })
}
