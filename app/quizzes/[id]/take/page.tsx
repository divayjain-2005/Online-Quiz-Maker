import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"
import QuizTaker from "@/components/quiz-taker"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function TakeQuizPage({ params }: { params: { id: string } }) {
  const supabase = createServerClient(cookies())

  const { data: quiz, error } = await supabase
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

  if (error) {
    return <div className="p-6 text-destructive">Unable to load quiz.</div>
  }

  // sort questions by order_index to ensure correct sequence
  quiz.quiz_questions?.sort((a: any, b: any) => a.order_index - b.order_index)

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" asChild>
          <Link href="/quizzes">Back</Link>
        </Button>
      </div>
      <QuizTaker quiz={quiz as any} />
    </main>
  )
}
