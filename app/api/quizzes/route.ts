import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = createServerClient(cookies())
  const { data, error } = await supabase
    .from("quizzes")
    .select("id, title, description, created_at, quiz_questions(count)")
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const supabase = createServerClient(cookies())
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  if (!body?.title || !Array.isArray(body?.questions) || body.questions.length === 0) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  const { title, description, questions } = body as {
    title: string
    description?: string
    questions: Array<{ prompt: string; options: Array<{ text: string; isCorrect: boolean }> }>
  }

  const { data: quiz, error: createError } = await supabase
    .from("quizzes")
    .insert({ title, description, creator_id: user.id })
    .select("id")
    .single()

  if (createError || !quiz) {
    return NextResponse.json({ error: createError?.message ?? "Failed to create quiz" }, { status: 400 })
  }

  // Insert questions and options sequentially per question
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]
    const { data: question, error: qErr } = await supabase
      .from("quiz_questions")
      .insert({ quiz_id: quiz.id, prompt: q.prompt, order_index: i })
      .select("id")
      .single()
    if (qErr || !question) {
      return NextResponse.json({ error: qErr?.message ?? "Failed to create question" }, { status: 400 })
    }

    const optionsPayload = q.options.map((opt) => ({
      question_id: question.id,
      text: opt.text,
      is_correct: !!opt.isCorrect,
    }))
    const { error: oErr } = await supabase.from("quiz_options").insert(optionsPayload)
    if (oErr) {
      return NextResponse.json({ error: oErr.message ?? "Failed to create options" }, { status: 400 })
    }
  }

  return NextResponse.json({ id: quiz.id })
}
