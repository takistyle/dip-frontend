import i18n from "../../i18n";
import { useState, useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  submitSurvey,
  getGeneralQuestions,
  getSdgQuestions,
  getQuestionnaireRecommendations,
} from "../../api/surveyApi";
import "./TestPage.css";

const QUESTIONS_PER_PAGE = 7;

const DEFAULT_ANSWER_OPTIONS = [
  {
    id: 1,
    text: "Не реализовано",
    score: 1,
  },
  {
    id: 2,
    text: "Реализовано частично",
    score: 2,
  },
  {
    id: 3,
    text: "Средний уровень реализации",
    score: 3,
  },
  {
    id: 4,
    text: "Реализовано в значительной степени",
    score: 4,
  },
  {
    id: 5,
    text: "Полностью реализовано",
    score: 5,
  },
];

const BUBBLE_CONFIG = [
  {
    size: 66,
    borderColor: "#c0392b",
    fillColor: "rgba(192,57,43,0.12)",
    selectedFill: "rgba(192,57,43,0.18)",
    glow: "rgba(192,57,43,0.25)",
  },
  {
    size: 52,
    borderColor: "#e67e22",
    fillColor: "rgba(230,126,34,0.10)",
    selectedFill: "rgba(230,126,34,0.18)",
    glow: "rgba(230,126,34,0.2)",
  },
  {
    size: 38,
    borderColor: "#95a5a6",
    fillColor: "rgba(149,165,166,0.08)",
    selectedFill: "rgba(149,165,166,0.18)",
    glow: "rgba(149,165,166,0.2)",
  },
  {
    size: 52,
    borderColor: "#2e86c1",
    fillColor: "rgba(46,134,193,0.10)",
    selectedFill: "rgba(46,134,193,0.18)",
    glow: "rgba(46,134,193,0.2)",
  },
  {
    size: 66,
    borderColor: "#1a5fa8",
    fillColor: "rgba(26,95,168,0.12)",
    selectedFill: "rgba(26,95,168,0.18)",
    glow: "rgba(26,95,168,0.28)",
  },
];

const normalizeApiLang = (value) => {
  const normalized = String(value || "ru").toLowerCase().split("-")[0];

  if (normalized === "kk" || normalized === "kz") return "kz";
  if (normalized === "en") return "en";
  return "ru";
};

function normalizeArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.questions)) return data.questions;
  if (Array.isArray(data?.goals)) return data.goals;
  return [];
}

function normalizeOptions(options) {
  if (!Array.isArray(options)) return [];

  return options.map((opt, index) => ({
    id: opt.id ?? opt.answer_id ?? opt.answerId ?? index + 1,
    text:
      opt.text ??
      opt.answer_text ??
      opt.answerText ??
      opt.title ??
      opt.name ??
      opt.label ??
      `Ответ ${index + 1}`,
    score: Number(opt.score ?? opt.value ?? opt.id ?? index + 1),
  }));
}

function getQuestionText(q, index, fallbackPrefix) {
  return (
    q.text ??
    q.question_text ??
    q.questionText ??
    q.title ??
    q.name ??
    `${fallbackPrefix} ${index + 1}`
  );
}

function getSdgNumber(q) {
  return Number(
    q.sdg_Number ??
      q.sdg_number ??
      q.sdgNumber ??
      q.sdg ??
      q.number
  );
}

function extractSdgQuestions(sdg) {
  if (Array.isArray(sdg.questions)) return sdg.questions;
  if (Array.isArray(sdg.sdg_questions)) return sdg.sdg_questions;
  if (Array.isArray(sdg.sdgQuestions)) return sdg.sdgQuestions;
  if (Array.isArray(sdg.items)) return sdg.items;
  return [];
}

export default function TestPage() {
  const navigate = useNavigate();

  const [lang, setLang] = useState(() => normalizeApiLang(i18n.language));
  const [questionsData, setQuestionsData] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentPage, setCurrentPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleLanguageChange = (lng) => {
      setLang(normalizeApiLang(lng));
    };

    i18n.on("languageChanged", handleLanguageChange);

    return () => {
      i18n.off("languageChanged", handleLanguageChange);
    };
  }, []);

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setLoading(true);
        setError("");

        const [generalResponse, sdgResponse] = await Promise.all([
          getGeneralQuestions(lang),
          getSdgQuestions(lang),
        ]);

        console.log("GENERAL QUESTIONS:", generalResponse);
        console.log("SDG GOALS:", sdgResponse);

        const generalQuestions = normalizeArray(generalResponse);
        const sdgGoals = normalizeArray(sdgResponse);

        const normalizedGeneral = generalQuestions.map((q, index) => {
          const questionOptions =
            Array.isArray(q.options) && q.options.length
              ? q.options
              : Array.isArray(q.answers) && q.answers.length
              ? q.answers
              : DEFAULT_ANSWER_OPTIONS;

          return {
            id: `general_${q.id ?? index + 1}`,
            originalId: q.id ?? index + 1,
            text: getQuestionText(q, index, "Общий вопрос"),
            is_general: true,
            weight: 0,
            sdg_number: null,
            answers: normalizeOptions(questionOptions),
          };
        });

        const normalizedSdg = sdgGoals.flatMap((sdg, sdgIndex) => {
          const sdgNumber = getSdgNumber(sdg) || sdg.id || sdgIndex + 1;
          const innerQuestions = extractSdgQuestions(sdg);

          return innerQuestions.map((q, qIndex) => {
            const questionOptions =
              Array.isArray(q.answers) && q.answers.length
                ? q.answers
                : Array.isArray(q.options) && q.options.length
                ? q.options
                : DEFAULT_ANSWER_OPTIONS;

            return {
              id: `sdg_${sdgNumber}_${q.id ?? qIndex + 1}`,
              originalId: q.id ?? q.question_id ?? q.questionId ?? qIndex + 1,
              text: getQuestionText(q, qIndex, `SDG ${sdgNumber} вопрос`),
              is_general: false,
              weight: Number(q.weight ?? sdg.weight) || 0,
              sdg_number: Number(
                q.sdg_number ?? q.sdgNumber ?? q.sdg ?? sdgNumber
              ),
              answers: normalizeOptions(questionOptions),
            };
          });
        });

        setQuestionsData([...normalizedGeneral, ...normalizedSdg]);
        setAnswers({});
        setCurrentPage(0);
      } catch (err) {
        console.error(err);
        setError(err?.message || "Ошибка загрузки вопросов");
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const flatQuestions = useMemo(() => questionsData, [questionsData]);

  const totalPages = Math.ceil(flatQuestions.length / QUESTIONS_PER_PAGE);

  const startIdx = currentPage * QUESTIONS_PER_PAGE;
  const endIdx = Math.min(startIdx + QUESTIONS_PER_PAGE, flatQuestions.length);
  const pageQuestions = flatQuestions.slice(startIdx, endIdx);

  const progress = flatQuestions.length
    ? (Object.keys(answers).length / flatQuestions.length) * 100
    : 0;

  const pageAnsweredCount = pageQuestions.filter(
    (q) => answers[q.id] !== undefined
  ).length;

  const selectAnswer = useCallback((questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  }, []);

  const handleNextPage = () => {
    if (
      currentPage < totalPages - 1 &&
      pageAnsweredCount === pageQuestions.length
    ) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const waitForRecommendations = async (submittedId, maxAttempts = 10) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      console.log(`Проверка рекомендаций (${attempt}/${maxAttempts})`);

      const data = await getQuestionnaireRecommendations(submittedId);

      console.log("RECOMMENDATIONS RESPONSE:", data);

      if (data?.status !== "processing") {
        return data;
      }

      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    return await getQuestionnaireRecommendations(submittedId);
  };

  const finishTest = async () => {
    const sdgQuestionsOnly = flatQuestions.filter((q) => !q.is_general);

    const allAnswered = flatQuestions.every((q) => answers[q.id]);

    if (!allAnswered) {
      alert("Ответьте на все вопросы перед отправкой");
      return;
    }

    const invalidQuestion = sdgQuestionsOnly.find(
      (q) => !Number.isInteger(q.sdg_number) || q.sdg_number < 1
    );

    if (invalidQuestion) {
      console.error("Некорректный SDG-вопрос:", invalidQuestion);
      alert("Ошибка: у части SDG-вопросов отсутствует корректный sdg_number.");
      return;
    }

    const totalScore = sdgQuestionsOnly.reduce(
      (sum, q) => sum + (Number(answers[q.id]?.score) || 0),
      0
    );

    const maxScore = sdgQuestionsOnly.length * 5;
    const percent = maxScore ? Math.round((totalScore / maxScore) * 100) : 0;

    const payload = {
      language: lang,
      submitted_at: new Date().toISOString(),
      answers: sdgQuestionsOnly.map((q) => ({
        question_id: q.originalId,
        sdg_number: q.sdg_number,
        weight: Number(q.weight) || 0,
        question_text: q.text || "",
        answer_text: answers[q.id]?.text || "",
        score: Number(answers[q.id]?.score) || 0,
      })),
    };

    console.log("=== SURVEY PAYLOAD ===");
    console.log(JSON.stringify(payload, null, 2));

    try {
      setSubmitting(true);

      const result = await submitSurvey(payload);

      const submittedId =
        result?.submission_id ??
        result?.submitted_id ??
        result?.id ??
        result?.questionnaire_id ??
        result?.data?.submission_id ??
        result?.data?.submitted_id ??
        result?.data?.id ??
        null;

      let recommendations = null;

      if (submittedId) {
        recommendations = await waitForRecommendations(submittedId);
      }

      navigate("/test/result", {
        state: {
          score: totalScore,
          maxScore,
          percent,
          payload,
          backendResult: result,
          submittedId,
          recommendations,
        },
      });
    } catch (error) {
      console.error(error);
      alert(error.message || "Ошибка отправки анкеты");
    } finally {
      setSubmitting(false);
    }
  };

  const isLastPage = currentPage === totalPages - 1;
  const canProceed = pageAnsweredCount === pageQuestions.length;

  if (loading) {
    return (
      <div className="tp-page">
        <div className="tp-loading-card">Загрузка вопросов...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tp-page">
        <div className="tp-error-card">Ошибка: {error}</div>
      </div>
    );
  }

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
          const globalIdx = startIdx + qIdx + 1;

          return (
            <div key={question.id} className="tp-card">
              <div className="tp-card-header">
                <span className="tp-question-label">
                  {question.is_general ? "Общий вопрос" : "Критерий"}{" "}
                  {globalIdx}
                </span>
              </div>

              <h3 className="tp-question-text">{question.text}</h3>

              {question.is_general ? (
                <div className="tp-radio-grid">
                  {question.answers.map((option, index) => {
                    const cfg = BUBBLE_CONFIG[index % BUBBLE_CONFIG.length];
                    const isSelected = answer?.id === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`tp-radio-card${
                          isSelected ? " tp-radio-card--selected" : ""
                        }`}
                        style={{
                          "--radio-border": cfg.borderColor,
                          "--radio-fill": isSelected
                            ? cfg.selectedFill
                            : cfg.fillColor,
                          "--radio-glow": cfg.glow,
                        }}
                        onClick={() => selectAnswer(question.id, option)}
                        aria-label={option.text}
                        title={option.text}
                      >
                        <span className="tp-radio-mark">
                          <span className="tp-radio-dot" />
                        </span>
                        <span className="tp-radio-text">{option.text}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="tp-scale-section">
                  <div className="tp-scale-labels">
                    <span className="tp-label tp-label--low">
                      Не реализовано
                    </span>
                    <span className="tp-label tp-label--high">
                      Полностью реализовано
                    </span>
                  </div>

                  <div className="tp-scale">
                    <div className="tp-scale-line" />

                    {[...question.answers]
                      .sort((a, b) => a.score - b.score)
                      .map((option, i) => {
                        const cfg = BUBBLE_CONFIG[i] ?? BUBBLE_CONFIG[2];
                        const isSelected = answer?.score === option.score;

                        return (
                          <button
                            key={option.id}
                            type="button"
                            className={`tp-bubble${
                              isSelected ? " tp-bubble--selected" : ""
                            }`}
                            style={{
                              "--size": `${cfg.size}px`,
                              "--border-color": cfg.borderColor,
                              "--fill": isSelected
                                ? cfg.selectedFill
                                : cfg.fillColor,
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

                  <div className="tp-scale-answer">
                    {answer?.text || "Выберите степень реализации"}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="tp-nav">
        <button
          className="tp-nav-btn tp-nav-btn--prev"
          onClick={handlePrevPage}
          disabled={currentPage === 0 || submitting}
        >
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
            disabled={!canProceed || submitting}
          >
            {submitting ? "Ожидание результата..." : "Завершить"}
          </button>
        ) : (
          <button
            className="tp-nav-btn tp-nav-btn--next"
            onClick={handleNextPage}
            disabled={!canProceed || submitting}
          >
            Далее
          </button>
        )}
      </div>
    </div>
  );
}