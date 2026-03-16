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
  surveyId,
  companyId,
  selectedMap,
  surveyBase,
}) {
  const submittedAt = toISOWithOffset(new Date(), 300);

  const answers = [];

  for (const sdg of surveyBase) {
    for (const q of sdg.questions) {
      const chosenAnswer = selectedMap[q.id];
      if (!chosenAnswer) continue;

      answers.push({
        question_id: q.id,
        sdg_number: q.sdg_number,
        weight: q.weight,
        answer_id: chosenAnswer.id,
        score: chosenAnswer.score,
      });
    }
  }

  return {
    survey_id: surveyId,
    company_id: companyId,
    submitted_at: submittedAt,
    answers,
  };
}