"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

type Option = { id: string; text: string }
type Question = { id: string; prompt: string; order_index: number; quiz_options: Option[] }
type Quiz = { id: string; title: string; description?: string; quiz_questions: Question[] }

export default function QuizTaker({ quiz }: { quiz: Quiz }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const { toast } = useToast()

  const current = quiz.quiz_questions[index]
  const total = quiz.quiz_questions.length
  const isLast = index === total - 1

  const onNext = () => {
    if (!answers[current.id]) {
      toast({ title: "Pick an answer", description: "Please select an option to proceed." })
      return
    }
    if (!isLast) setIndex((i) => i + 1)
  }

  const onPrev = () => setIndex((i) => Math.max(0, i - 1))

  const onSubmit = async () => {
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId })),
      }
      const res = await fetch(`/api/quizzes/${quiz.id}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Submission failed")
      const data = await res.json()
      window.location.href = `/quizzes/${quiz.id}/results?attempt=${data.attemptId}`
    } catch (e: any) {
      toast({ title: "Error", description: e?.message ?? "Unable to submit", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-pretty">{quiz.title}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>
              Question {index + 1} of {total}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{current.prompt}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={answers[current.id] ?? ""}
            onValueChange={(val) => setAnswers((a) => ({ ...a, [current.id]: val }))}
          >
            {current.quiz_options.map((opt) => (
              <div key={opt.id} className="flex items-center gap-2">
                <RadioGroupItem id={opt.id} value={opt.id} />
                <Label htmlFor={opt.id}>{opt.text}</Label>
              </div>
            ))}
          </RadioGroup>

          <div className="flex items-center justify-between">
            <Button variant="secondary" onClick={onPrev} disabled={index === 0}>
              Previous
            </Button>
            {isLast ? <Button onClick={onSubmit}>Submit</Button> : <Button onClick={onNext}>Next</Button>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
