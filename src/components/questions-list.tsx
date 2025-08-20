import { useRoomQuestions } from "@/http/hooks/use-room-questions";
import { QuestionItem } from "./question-item";

type QuestionsListProps = {
  roomId: string
}
export function QuestionsList(props: QuestionsListProps) {
  const { data: questions } = useRoomQuestions(props.roomId)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-2xl text-foreground">
          Perguntas & Respostas
        </h2>
      </div>

      {questions?.length === 0 && <p className="text-muted-foreground text-sm">Nada por aqui...</p>}

      {questions?.map((question) => {
        return (
          <QuestionItem key={question.id} question={question} />
        )
      })}
    </div>
  )
}