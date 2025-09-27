import Link from "next/link"
import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default async function QuizzesPage() {
  const supabase = createServerClient(cookies())

  const { data: quizzes, error } = await supabase
    .from("quizzes")
    .select("id, title, description, created_at, quiz_questions(count)")
    .order("created_at", { ascending: false })

  if (error) {
    return <div className="p-6 text-destructive">Failed to load quizzes.</div>
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Available Quizzes</h1>
        <Button asChild>
          <Link href="/quizzes/new">Create Quiz</Link>
        </Button>
      </header>
      <div className="grid gap-4">
        {quizzes?.map((q: any) => (
          <Card key={q.id}>
            <CardHeader>
              <CardTitle className="text-balance">{q.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{q.description || "No description"}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{q.quiz_questions?.[0]?.count ?? 0} questions</span>
                <Button asChild size="sm">
                  <Link href={`/quizzes/${q.id}/take`}>Take Quiz</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {quizzes?.length === 0 && <p className="text-muted-foreground">No quizzes yet. Create the first one!</p>}
      </div>
    </main>
  )
}
