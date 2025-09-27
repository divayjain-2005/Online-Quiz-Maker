import QuizBuilder from "@/components/quiz-builder"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NewQuizPage() {
  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Create Quiz</h1>
        <Button variant="secondary" asChild>
          <Link href="/quizzes">Back to list</Link>
        </Button>
      </header>
      <QuizBuilder />
    </main>
  )
}
