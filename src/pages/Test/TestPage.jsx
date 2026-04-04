import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import questions from "../../data/questions.json";
import { submitSurvey } from "../../api/surveyApi";
import { buildSurveyPayload } from "../../utils/surveyPayload";
import "./TestPage.css";

const QUESTIONS_PER_PAGE = 5;
const BUBBLE_CONFIG = [
  { size: 66, borderColor: "#c0392b", fillColor: "rgba(192,57,43,0.12)", selectedFill: "rgba(192,57,43,0.18)", glow: "rgba(192,57,43,0.25)" },
  { size: 52, borderColor: "#e67e22", fillColor: "rgba(230,126,34,0.10)", selectedFill: "rgba(230,126,34,0.18)", glow: "rgba(230,126,34,0.2)" },
  { size: 38, borderColor: "#95a5a6", fillColor: "rgba(149,165,166,0.08)", selectedFill: "rgba(149,165,166,0.18)", glow: "rgba(149,165,166,0.2)" },
  { size: 52, borderColor: "#2e86c1", fillColor: "rgba(46,134,193,0.10)", selectedFill: "rgba(46,134,193,0.18)", glow: "rgba(46,134,193,0.2)" },
  { size: 66, borderColor: "#1a5fa8", fillColor: "rgba(26,95,168,0.12)", selectedFill: "rgba(26,95,168,0.18)", glow: "rgba(26,95,168,0.28)" },
];

export default function TestPage() {
  const navigate = useNavigate();

  const flatQuestions = questions.flatMap((sdg) => sdg.questions);
  const totalPages = Math.ceil(flatQuestions.length / QUESTIONS_PER_PAGE);

  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});

  const startIdx = currentPage * QUESTIONS_PER_PAGE;
  const endIdx = Math.min(startIdx + QUESTIONS_PER_PAGE, flatQuestions.length);
  const pageQuestions = flatQuestions.slice(startIdx, endIdx);
  
  const progress = ((Object.keys(answers).length) / flatQuestions.length) * 100;
  const pageAnsweredCount = pageQuestions.filter((q) => answers[q.id] !== undefined).length;

  const selectAnswer = useCallback(
    (questionId, option) => {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: option,
      }));
    },
    []
  );

  const handleNextPage = () => {
    if (currentPage < totalPages - 1 && pageAnsweredCount === pageQuestions.length) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const finishTest = async () => {
    const allAnswered = flatQuestions.every((q) => answers[q.id]);

    if (!allAnswered) {
      alert("Ответьте на все вопросы перед отправкой");
      return;
    }

    const totalScore = Object.values(answers).reduce(
      (sum, answer) => sum + (answer?.score || 0),
      0
    );

    const maxScore = flatQuestions.length * 5;
    const percent = Math.round((totalScore / maxScore) * 100);

    const payload = buildSurveyPayload({
      surveyId: 1,
      companyId: 1,
      selectedMap: answers,
      surveyBase: questions,
    });

    try {
      console.log("PAYLOAD TO BACKEND:", payload);
      const result = await submitSurvey(payload);
      console.log("BACKEND RESULT:", result);

      navigate("/test/result", {
        state: {
          score: totalScore,
          maxScore,
          percent,
          payload,
          backendResult: result,
          companyId: payload.company_id,
        },
      });
    } catch (error) {
      console.error(error);
      alert(error.message || "Ошибка отправки анкеты");
    }
  };

  const isLastPage = currentPage === totalPages - 1;
  const canProceed = pageAnsweredCount === pageQuestions.length;

  return (
    <div className="tp-page">
      <div className="tp-progress-track">
        <div className="tp-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="tp-header">
        <div className="tp-header-left" />
        <div className="tp-header-right">
          <span className="tp-answered">
            {Object.keys(answers).length} / {flatQuestions.length} отвечено
          </span>
        </div>
      </div>

      <div className="tp-content">
        {pageQuestions.map((question, qIdx) => {
          const answer = answers[question.id];
          const sortedOptions = [...question.answers].sort((a, b) => a.score - b.score);
          const globalIdx = startIdx + qIdx + 1;

          return (
            <div key={question.id} className="tp-card">
              <div className="tp-card-header">
                <span className="tp-question-label">Критерий {globalIdx}</span>
              </div>

              <h3 className="tp-question-text">{question.text}</h3>

              <div className="tp-scale-section">
                <div className="tp-scale-labels">
                  <span className="tp-label tp-label--low">Не реализовано</span>
                  <span className="tp-label tp-label--high">Полностью реализовано</span>
                </div>

                <div className="tp-scale">
                  <div className="tp-scale-line" />

                  {sortedOptions.map((option, i) => {
                    const cfg = BUBBLE_CONFIG[i] ?? BUBBLE_CONFIG[2];
                    const isSelected = answer?.score === option.score;

                    return (
                      <button
                        key={option.id}
                        className={`tp-bubble${isSelected ? " tp-bubble--selected" : ""}`}
                        style={{
                          "--size": `${cfg.size}px`,
                          "--border-color": cfg.borderColor,
                          "--fill": isSelected ? cfg.selectedFill : cfg.fillColor,
                          "--glow": cfg.glow,
                          "--i": i,
                        }}
                        onClick={() => selectAnswer(question.id, option)}
                        aria-label={option.text}
                        title={option.text}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="tp-nav">
        <button
          className="tp-nav-btn tp-nav-btn--prev"
          onClick={handlePrevPage}
          disabled={currentPage === 0}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Назад
        </button>

        <div className="tp-nav-counter">
          <span className="tp-nav-current">{currentPage + 1}</span>
          <span className="tp-nav-sep"> из </span>
          <span className="tp-nav-total">{totalPages}</span>
        </div>

        {isLastPage ? (
          <button
            className="tp-nav-btn tp-nav-btn--finish"
            onClick={finishTest}
            disabled={!canProceed}
          >
            Завершить
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l4 4 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        ) : (
          <button
            className="tp-nav-btn tp-nav-btn--next"
            onClick={handleNextPage}
            disabled={!canProceed}
          >
            Далее
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}