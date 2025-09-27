"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

type Option = { text: string; isCorrect: boolean }
type Question = { prompt: string; options: Option[] }

export default function QuizBuilder() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [questions, setQuestions] = useState<Question[]>([
    {
      prompt: "",
      options: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
      ],
    },
  ])
  const { toast } = useToast()

  const addQuestion = () => {
    setQuestions((q) => [
      ...q,
      {
        prompt: "",
        options: [
          { text: "", isCorrect: true },
          { text: "", isCorrect: false },
        ],
      },
    ])
  }

  const removeQuestion = (idx: number) => {
    setQuestions((q) => q.filter((_, i) => i !== idx))
  }

  const addOption = (qi: number) => {
    setQuestions((qs) => {
      const copy = [...qs]
      copy[qi].options.push({ text: "", isCorrect: false })
      return copy
    })
  }

  const markCorrect = (qi: number, oi: number) => {
    setQuestions((qs) => {
      const copy = [...qs]
      copy[qi].options = copy[qi].options.map((opt, idx) => ({ ...opt, isCorrect: idx === oi }))
      return copy
    })
  }

  const removeOption = (qi: number, oi: number) => {
    setQuestions((qs) => {
      const copy = [...qs]
      copy[qi].options = copy[qi].options.filter((_, idx) => idx !== oi)
      if (!copy[qi].options.some((o) => o.isCorrect) && copy[qi].options.length > 0) {
        copy[qi].options[0].isCorrect = true
      }
      return copy
    })
  }

  const onSubmit = async () => {
    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, questions }),
      })
      if (!res.ok) throw new Error("Failed to create quiz")
      const data = await res.json()
      toast({ title: "Quiz created", description: "Redirecting to your quiz..." })
      window.location.href = `/quizzes/${data.id}/take`
    } catch (e: any) {
      toast({ title: "Error", description: e?.message ?? "Could not create quiz", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create a new quiz</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., JavaScript Basics"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>
        </CardContent>
      </Card>

      {questions.map((q, qi) => (
        <Card key={qi}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Question {qi + 1}</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => removeQuestion(qi)}>
              Remove
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Prompt</Label>
              <Input
                value={q.prompt}
                onChange={(e) => {
                  const v = e.target.value
                  setQuestions((qs) => {
                    const copy = [...qs]
                    copy[qi].prompt = v
                    return copy
                  })
                }}
                placeholder="Type your question"
              />
            </div>

            <div className="space-y-3">
              <Label>Options</Label>
              <div className="space-y-2">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={opt.isCorrect}
                      onChange={() => markCorrect(qi, oi)}
                      aria-label="Mark as correct"
                    />
                    <Input
                      value={opt.text}
                      onChange={(e) => {
                        const v = e.target.value
                        setQuestions((qs) => {
                          const copy = [...qs]
                          copy[qi].options[oi].text = v
                          return copy
                        })
                      }}
                      placeholder={`Option ${oi + 1}`}
                    />
                    <Button variant="ghost" size="icon" aria-label="Remove option" onClick={() => removeOption(qi, oi)}>
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="secondary" onClick={() => addOption(qi)}>
                Add option
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={addQuestion}>
          Add question
        </Button>
        <Button onClick={onSubmit}>Save quiz</Button>
      </div>
    </div>
  )
}
