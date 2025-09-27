import { notFound } from "next/navigation"

export default async function ResultsPage({
  params,
  searchParams,
}: { params: { id: string }; searchParams: { attempt?: string } }) {
  const attemptId = searchParams.attempt
  if (!attemptId) return notFound()

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/attempts/${attemptId}`, {
    cache: "no-store",
  })

  if (!res.ok) return <div className="p-6 text-destructive">Could not load results.</div>
  const data = await res.json()

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Results</h1>
      <p className="text-muted-foreground">
        Score: {data.score} / {data.total}
      </p>

      <div className="space-y-4">
        {data.questions.map((q: any) => (
          <div key={q.id} className="rounded-md border p-4">
            <p className="font-medium">{q.prompt}</p>
            <div className="mt-2 text-sm">
              <p>
                Your answer:{" "}
                <span className={q.correct ? "text-green-600" : "text-red-600"}>{q.selected_option_text ?? "—"}</span>
              </p>
              {!q.correct && (
                <p className="mt-1">
                  Correct answer: <span className="text-green-600">{q.correct_option_text}</span>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
