"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <section className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-pretty">Online Quiz Maker</h1>
        <p className="text-muted-foreground">Create quizzes, share them, and get instant results.</p>
        <div className="flex items-center justify-center gap-3">
          <Button asChild>
            <Link href="/quizzes/new">Create a Quiz</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/quizzes">Browse Quizzes</Link>
          </Button>
        </div>
      </section>

      <section className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <ol className="list-decimal pl-6 space-y-2">
              <li>Create a quiz with multiple-choice questions.</li>
              <li>Share the quiz link.</li>
              <li>Participants take the quiz and get scores instantly.</li>
            </ol>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
