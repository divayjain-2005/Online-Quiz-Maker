import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const supabase = createServerClient(cookies())

  const { data, error } = await supabase
    .from("quizzes")
    .select(`
      id, title, description,
      quiz_questions (
        id, prompt, order_index,
        quiz_options ( id, text )
      )
    `)
    .eq("id", params.id)
    .single()

  if (error || !data) return NextResponse.json({ error: error?.message ?? "Not found" }, { status: 404 })
  return NextResponse.json(data)
}
