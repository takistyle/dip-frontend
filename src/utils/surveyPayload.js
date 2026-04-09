function toISOWithOffset(date = new Date(), offsetMinutes = 300) {
  const shifted = new Date(date.getTime() + offsetMinutes * 60000);
  const iso = shifted.toISOString().replace("Z", "");

  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");

  return `${iso}${sign}${hh}:${mm}`;
}

export function buildSurveyPayload({
  companyId,
  selectedMap,
  questions,
}) {
  const submittedAt = toISOWithOffset(new Date(), 300);

  const answers = questions
    .filter((q) => !q.is_general)
    .map((q) => {
      const chosenAnswer = selectedMap[q.id];
      if (!chosenAnswer) return null;

      return {
        sdg_number: q.sdg_number,
        weight: q.weight,
        question_text: q.text,
        answer_text: chosenAnswer.text,
        score: chosenAnswer.score,
      };
    })
    .filter(Boolean);

  return {
    company_id: companyId,
    submitted_at: submittedAt,
    answers,
  };
}