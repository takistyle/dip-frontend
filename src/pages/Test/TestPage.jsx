import { useState } from "react";
import { useNavigate } from "react-router-dom";
import questions from "../../data/questions.json";
import "./TestPage.css";

export default function TestPage() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  const currentQuestion = questions[currentIndex];

  const selectAnswer = (option) => {
    setAnswers({
      ...answers,
      [currentIndex]: option.score,
    });
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = () => {
    const totalScore = Object.values(answers).reduce(
      (sum, value) => sum + value,
      0
    );

    const maxScore = questions.length * 5;
    const percent = Math.round((totalScore / maxScore) * 100);

    navigate("/test/result", {
      state: {
        score: totalScore,
        maxScore,
        percent,
      },
    });
  };

  return (
    <div className="test-wrapper">
      <div className="test-card">
        <h1 className="test-title">Тестирование</h1>

        <div className="test-progress">
          Вопрос {currentIndex + 1} из {questions.length}
        </div>

        <div className="question-box">
          <div className="question-text">
            {currentQuestion.text}
          </div>

          <div className="answers">
            {currentQuestion.answer_options.map((option) => (
              <div
                key={option.id}
                className={`answer ${
                  answers[currentIndex] === option.score ? "selected" : ""
                }`}
                onClick={() => selectAnswer(option)}
              >
                {option.text}
              </div>
            ))}
          </div>
        </div>

        <div className="test-actions">
          <button
            className={`test-btn ${
              currentIndex === questions.length - 1
                ? "finish"
                : "next"
            }`}
            onClick={nextQuestion}
            disabled={answers[currentIndex] === undefined}
          >
            {currentIndex === questions.length - 1
              ? "Завершить тест"
              : "Следующий вопрос"}
          </button>
        </div>
      </div>
    </div>
  );
}
