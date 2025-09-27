import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const supabase = createServerClient(cookies())

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const answers = body?.answers as Array<{ questionId: string; optionId: string }> | undefined
  if (!Array.isArray(answers) || answers.length === 0) {
    return NextResponse.json({ error: "No answers submitted" }, { status: 400 })
  }

  // Load correct answers for provided questions
  const questionIds = answers.map((a) => a.questionId)
  const { data: options, error: optErr } = await supabase
    .from("quiz_options")
    .select("id, question_id, is_correct")
    .in("question_id", questionIds)

  if (optErr) return NextResponse.json({ error: optErr.message }, { status: 400 })

  const correctByQuestion = new Map<string, string | null>()
  options?.forEach((o: any) => {
    if (o.is_correct) correctByQuestion.set(o.question_id, o.id)
  })

  let score = 0
  for (const a of answers) {
    if (correctByQuestion.get(a.questionId) === a.optionId) score += 1
  }

  // Create attempt
  const { data: attempt, error: attErr } = await supabase
    .from("quiz_attempts")
    .insert({ quiz_id: params.id, user_id: user.id, finished_at: new Date().toISOString(), score })
    .select("id")
    .single()

  if (attErr || !attempt) return NextResponse.json({ error: attErr?.message ?? "Attempt failed" }, { status: 400 })

  // Save answers
  const answersPayload = answers.map((a) => ({
    attempt_id: attempt.id,
    question_id: a.questionId,
    selected_option_id: a.optionId,
  }))
  const { error: saveErr } = await supabase.from("quiz_attempt_answers").insert(answersPayload)
  if (saveErr) return NextResponse.json({ error: saveErr.message }, { status: 400 })

  return NextResponse.json({ attemptId: attempt.id, score })
}
