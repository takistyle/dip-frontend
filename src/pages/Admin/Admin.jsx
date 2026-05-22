import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { adminApi } from "../../api/adminApi";
import { useAuth } from "../../context/AuthContext";
import "./Admin.css";

const USER_EMPTY = {
  username: "",
  email: "",
  password: "",
  active: true,
};

const QUESTION_EMPTY = {
  type: "general",
  texts: { ru: "", en: "", kz: "" },
  sdgNumber: "",
  weight: "",
  options: [],
  optionInput: "",
};

const DICT = {
  ru: {
    title: "Админ-панель",
    subtitle: "Базовое управление пользователями и вопросами.",
    usersTab: "Пользователи",
    questionsTab: "Вопросы",
    usersCreate: "Новый пользователь",
    usersEdit: "Редактировать пользователя",
    usersList: "Список пользователей",
    username: "Имя пользователя",
    email: "Email",
    status: "Статус",
    active: "Активен",
    add: "Добавить",
    save: "Сохранить",
    cancel: "Отмена",
    edit: "Изменить",
    del: "Удалить",
    blocked: "Заблокирован",
    questionsCreate: "Новый вопрос",
    questionsEdit: "Редактировать вопрос",
    questionType: "Тип",
    questionText: "Текст вопроса",
    answerOptions: "Варианты ответов",
    optionPlaceholder: "Введите вариант ответа",
    addOption: "Добавить вариант",
    optionsHelp: "Добавьте варианты кнопкой. При необходимости их можно удалить.",
    sdgNumber: "Номер SDG",
    weight: "Вес",
    list: "Список вопросов",
    all: "Все",
    errorLoad: "Не удалось загрузить данные админ-панели",
    errorUserRequired: "Заполните имя пользователя и email",
    errorQuestionRequired: "Заполните хотя бы один перевод вопроса",
    errorOptionRequired: "Добавьте хотя бы один вариант ответа",
    errorUserSave: "Ошибка сохранения пользователя",
    errorQuestionSave: "Ошибка сохранения вопроса",
    loading: "Загрузка админ-панели...",
    languageRu: "Русский",
    languageEn: "English",
    languageKz: "Қазақша",
  },
  en: {
    title: "Admin panel",
    subtitle: "Basic management for users and questions.",
    usersTab: "Users",
    questionsTab: "Questions",
    usersCreate: "New user",
    usersEdit: "Edit user",
    usersList: "Users list",
    username: "Username",
    email: "Email",
    status: "Status",
    active: "Active",
    add: "Add",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    del: "Delete",
    blocked: "Blocked",
    questionsCreate: "New question",
    questionsEdit: "Edit question",
    questionType: "Type",
    questionText: "Question text",
    answerOptions: "Answer options",
    optionPlaceholder: "Type answer option",
    addOption: "Add option",
    optionsHelp: "Use the button to add options. You can remove any option later.",
    sdgNumber: "SDG number",
    weight: "Weight",
    list: "Questions list",
    all: "All",
    errorLoad: "Failed to load admin data",
    errorUserRequired: "Fill username and email",
    errorQuestionRequired: "Fill at least one question translation",
    errorOptionRequired: "Add at least one answer option",
    errorUserSave: "Failed to save user",
    errorQuestionSave: "Failed to save question",
    loading: "Loading admin panel...",
    languageRu: "Russian",
    languageEn: "English",
    languageKz: "Kazakh",
  },
  kz: {
    title: "Әкімші панелі",
    subtitle: "Пайдаланушылар мен сұрақтарды базалық басқару.",
    usersTab: "Пайдаланушылар",
    questionsTab: "Сұрақтар",
    usersCreate: "Жаңа пайдаланушы",
    usersEdit: "Пайдаланушыны өңдеу",
    usersList: "Пайдаланушылар тізімі",
    username: "Пайдаланушы аты",
    email: "Email",
    status: "Күйі",
    active: "Белсенді",
    add: "Қосу",
    save: "Сақтау",
    cancel: "Бас тарту",
    edit: "Өзгерту",
    del: "Жою",
    blocked: "Бұғатталған",
    questionsCreate: "Жаңа сұрақ",
    questionsEdit: "Сұрақты өңдеу",
    questionType: "Түрі",
    questionText: "Сұрақ мәтіні",
    answerOptions: "Жауап нұсқалары",
    optionPlaceholder: "Жауап нұсқасын енгізіңіз",
    addOption: "Нұсқа қосу",
    optionsHelp: "Нұсқаларды батырма арқылы қосыңыз. Қажет болса өшіруге болады.",
    sdgNumber: "SDG нөмірі",
    weight: "Салмақ",
    list: "Сұрақтар тізімі",
    all: "Барлығы",
    errorLoad: "Админ деректерін жүктеу мүмкін болмады",
    errorUserRequired: "Пайдаланушы аты мен email толтырыңыз",
    errorQuestionRequired: "Сұрақтың кемінде бір тілдегі мәтінін толтырыңыз",
    errorOptionRequired: "Кемінде бір жауап нұсқасын қосыңыз",
    errorUserSave: "Пайдаланушыны сақтау қатесі",
    errorQuestionSave: "Сұрақты сақтау қатесі",
    loading: "Әкімші панелі жүктелуде...",
    languageRu: "Орысша",
    languageEn: "English",
    languageKz: "Қазақша",
  },
};

function getTextByLang(question, lang) {
  const texts = question?.texts || {};
  return texts[lang] || texts.ru || texts.en || texts.kz || question?.text || "";
}

export default function Admin() {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const currentLang = (i18n.language || "ru").slice(0, 2);
  const ui = DICT[currentLang] || DICT.ru;
  const caps = adminApi.getCapabilities();
  const resetOverridesLabel =
    currentLang === "ru"
      ? "Сбросить локальные правки"
      : currentLang === "kz"
      ? "Жергілікті түзетулерді өшіру"
      : "Reset local edits";
  const resetOverridesConfirm =
    currentLang === "ru"
      ? "Сбросить все локальные правки вопросов и загрузить чистые данные с backend?"
      : currentLang === "kz"
      ? "Сұрақтар бойынша барлық жергілікті түзетулерді өшіріп, backend-тен таза деректерді жүктейсіз бе?"
      : "Reset all local question edits and reload clean backend data?";
  const resetOverridesError =
    currentLang === "ru"
      ? "Не удалось сбросить локальные правки"
      : currentLang === "kz"
      ? "Жергілікті түзетулерді өшіру мүмкін болмады"
      : "Failed to reset local edits";

  const [tab, setTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [questionActionLoading, setQuestionActionLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [userForm, setUserForm] = useState(USER_EMPTY);
  const [editingUserId, setEditingUserId] = useState(null);

  const [questionForm, setQuestionForm] = useState(QUESTION_EMPTY);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionFilter, setQuestionFilter] = useState("all");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [usersData, questionsData] = await Promise.all([
          adminApi.getUsers(user),
          adminApi.getQuestions(),
        ]);
        setUsers(usersData);
        setQuestions(questionsData);
      } catch (err) {
        setError(err?.message || ui.errorLoad);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, ui.errorLoad]);

  const filteredQuestions = useMemo(() => {
    if (questionFilter === "all") return questions;
    return questions.filter((item) => item.type === questionFilter);
  }, [questions, questionFilter]);

  const resetUserForm = () => {
    setEditingUserId(null);
    setUserForm(USER_EMPTY);
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQuestionForm(QUESTION_EMPTY);
  };

  const onSubmitUser = async (event) => {
    event.preventDefault();
    setError("");

    if (!userForm.username.trim() || !userForm.email.trim()) {
      setError(ui.errorUserRequired);
      return;
    }
    if (!editingUserId && !userForm.password.trim()) {
      setError("Введите пароль для нового пользователя");
      return;
    }

    try {
      if (editingUserId) {
        if (!caps.users.update) {
          setError(caps.users.reason);
          return;
        }
        const updated = await adminApi.updateUser(editingUserId, userForm);
        setUsers((prev) => prev.map((item) => (item.id === editingUserId ? updated : item)));
      } else {
        if (!caps.users.create) {
          setError(caps.users.reason);
          return;
        }
        const created = await adminApi.createUser(userForm);
        setUsers((prev) => [created, ...prev]);
      }

      resetUserForm();
    } catch (err) {
      setError(err?.message || ui.errorUserSave);
    }
  };

  const onEditUser = (item) => {
    if (!caps.users.update) {
      setError(caps.users.reason);
      return;
    }
    setEditingUserId(item.id);
    setUserForm({
      username: item.username || "",
      email: item.email || "",
      password: "",
      active: item.active !== false,
    });
  };

  const onDeleteUser = async (userId) => {
    if (!caps.users.delete) {
      setError(caps.users.reason);
      return;
    }
    await adminApi.deleteUser(userId);
    setUsers((prev) => prev.filter((item) => item.id !== userId));
    if (editingUserId === userId) resetUserForm();
  };

  const addOption = () => {
    const value = questionForm.optionInput.trim();
    if (!value) return;
    setQuestionForm((prev) => ({
      ...prev,
      options: [...prev.options, { id: Date.now(), text: value, score: prev.options.length + 1 }],
      optionInput: "",
    }));
  };

  const removeOption = (optionId) => {
    setQuestionForm((prev) => {
      const nextOptions = prev.options.filter((option) => option.id !== optionId);
      return {
        ...prev,
        options: nextOptions.map((option, index) => ({ ...option, score: index + 1 })),
      };
    });
  };

  const onSubmitQuestion = async (event) => {
    event.preventDefault();
    setError("");
    if (!caps.questions.create && !editingQuestionId) {
      setError(caps.questions.reason);
      return;
    }
    if (!caps.questions.update && editingQuestionId) {
      setError(caps.questions.reason);
      return;
    }

    const hasQuestionText = Object.values(questionForm.texts).some((text) => text.trim().length > 0);
    if (!hasQuestionText) {
      setError(ui.errorQuestionRequired);
      return;
    }

    if (questionForm.options.length === 0) {
      setError(ui.errorOptionRequired);
      return;
    }

    const payload = {
      type: questionForm.type,
      text: questionForm.texts.ru || questionForm.texts.en || questionForm.texts.kz || "",
      texts: questionForm.texts,
      sdgNumber: questionForm.type === "sdg" ? questionForm.sdgNumber : null,
      weight: questionForm.type === "sdg" ? questionForm.weight : null,
      options: questionForm.options.map((option, index) => ({
        ...option,
        score: index + 1,
      })),
    };

    try {
      if (editingQuestionId) {
        const updated = await adminApi.updateQuestion(editingQuestionId, payload);
        setQuestions((prev) =>
          prev.map((item) => (item.id === editingQuestionId ? updated : item))
        );
      } else {
        const created = await adminApi.createQuestion(payload);
        setQuestions((prev) => [created, ...prev]);
      }

      resetQuestionForm();
    } catch (err) {
      setError(err?.message || ui.errorQuestionSave);
    }
  };

  const onEditQuestion = (item) => {
    if (!caps.questions.update) {
      setError(caps.questions.reason);
      return;
    }
    setEditingQuestionId(item.id);
    setQuestionForm({
      type: item.type || "general",
      texts: {
        ru: item.texts?.ru || item.text || "",
        en: item.texts?.en || "",
        kz: item.texts?.kz || "",
      },
      sdgNumber: item.sdgNumber ?? "",
      weight: item.weight ?? "",
      options: Array.isArray(item.options) ? item.options : [],
      optionInput: "",
    });
  };

  const onDeleteQuestion = async (questionId) => {
    if (!caps.questions.delete) {
      setError(caps.questions.reason);
      return;
    }
    await adminApi.deleteQuestion(questionId);
    setQuestions((prev) => prev.filter((item) => item.id !== questionId));
    if (editingQuestionId === questionId) resetQuestionForm();
  };

  const onResetQuestionOverrides = async () => {
    if (!window.confirm(resetOverridesConfirm)) return;
    setError("");
    setQuestionActionLoading(true);
    try {
      await adminApi.resetQuestionOverrides();
      const questionsData = await adminApi.getQuestions();
      setQuestions(questionsData);
      resetQuestionForm();
    } catch (err) {
      setError(err?.message || resetOverridesError);
    } finally {
      setQuestionActionLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-page">{ui.loading}</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>{ui.title}</h1>
        <p>{ui.subtitle}</p>
      </div>

      <div className="admin-tabs">
        <button type="button" className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>
          {ui.usersTab}
        </button>
        <button
          type="button"
          className={tab === "questions" ? "active" : ""}
          onClick={() => setTab("questions")}
        >
          {ui.questionsTab}
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {tab === "users" && (
        <div className="admin-grid">
          <section className="admin-card">
            <h2>{editingUserId ? ui.usersEdit : ui.usersCreate}</h2>
            <form onSubmit={onSubmitUser} className="admin-form">
              <label>
                {ui.username}
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, username: e.target.value }))}
                />
              </label>

              <label>
                {ui.email}
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </label>

              {!editingUserId && (
                <label>
                  Password
                  <input
                    type="password"
                    value={userForm.password}
                    onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))}
                  />
                </label>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={userForm.active}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, active: e.target.checked }))}
                />
                {ui.active}
              </label>

              <div className="actions">
                <button type="submit">{editingUserId ? ui.save : ui.add}</button>
                {editingUserId && (
                  <button type="button" className="secondary" onClick={resetUserForm}>
                    {ui.cancel}
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="admin-card">
            <h2>{ui.usersList}</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{ui.username}</th>
                    <th>{ui.email}</th>
                    <th>{ui.status}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.username}</td>
                      <td>{item.email}</td>
                      <td>{item.active ? ui.active : ui.blocked}</td>
                      <td className="row-actions">
                        {caps.users.update && (
                          <button type="button" onClick={() => onEditUser(item)}>
                            {ui.edit}
                          </button>
                        )}
                        {caps.users.delete && (
                          <button type="button" className="danger" onClick={() => onDeleteUser(item.id)}>
                            {ui.del}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === "questions" && (
        <div className="admin-grid">
          <section className="admin-card">
            <h2>{editingQuestionId ? ui.questionsEdit : ui.questionsCreate}</h2>
            {(editingQuestionId || caps.questions.create) ? (
            <form onSubmit={onSubmitQuestion} className="admin-form">
              <label>
                {ui.questionType}
                <select
                  value={questionForm.type}
                  onChange={(e) =>
                    setQuestionForm((prev) => ({
                      ...prev,
                      type: e.target.value,
                      sdgNumber: e.target.value === "sdg" ? prev.sdgNumber : "",
                      weight: e.target.value === "sdg" ? prev.weight : "",
                    }))
                  }
                >
                  <option value="general">general</option>
                  <option value="sdg">sdg</option>
                </select>
              </label>

              <div className="translations-grid">
                <label>
                  {ui.questionText} ({ui.languageRu})
                  <textarea
                    rows="3"
                    value={questionForm.texts.ru}
                    onChange={(e) =>
                      setQuestionForm((prev) => ({
                        ...prev,
                        texts: { ...prev.texts, ru: e.target.value },
                      }))
                    }
                  />
                </label>

                <label>
                  {ui.questionText} ({ui.languageEn})
                  <textarea
                    rows="3"
                    value={questionForm.texts.en}
                    onChange={(e) =>
                      setQuestionForm((prev) => ({
                        ...prev,
                        texts: { ...prev.texts, en: e.target.value },
                      }))
                    }
                  />
                </label>

                <label>
                  {ui.questionText} ({ui.languageKz})
                  <textarea
                    rows="3"
                    value={questionForm.texts.kz}
                    onChange={(e) =>
                      setQuestionForm((prev) => ({
                        ...prev,
                        texts: { ...prev.texts, kz: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>

              {questionForm.type === "sdg" && (
                <>
                  <label>
                    {ui.sdgNumber}
                    <input
                      type="number"
                      min="1"
                      value={questionForm.sdgNumber}
                      onChange={(e) =>
                        setQuestionForm((prev) => ({ ...prev, sdgNumber: e.target.value }))
                      }
                    />
                  </label>

                  <label>
                    {ui.weight}
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={questionForm.weight}
                      onChange={(e) =>
                        setQuestionForm((prev) => ({ ...prev, weight: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              <label>
                {ui.answerOptions}
                {caps.questions.create ? (
                  <>
                    <div className="option-row">
                      <input
                        type="text"
                        placeholder={ui.optionPlaceholder}
                        value={questionForm.optionInput}
                        onChange={(e) =>
                          setQuestionForm((prev) => ({ ...prev, optionInput: e.target.value }))
                        }
                      />
                      <button type="button" className="secondary add-option-btn" onClick={addOption}>
                        {ui.addOption}
                      </button>
                    </div>
                    <small className="options-help">{ui.optionsHelp}</small>
                  </>
                ) : (
                  <small className="options-help">
                    В безопасном режиме доступно редактирование существующих подписей вариантов.
                  </small>
                )}
              </label>

              {questionForm.options.length > 0 && (
                <div className="options-list">
                  {questionForm.options.map((option, index) => (
                    <div className="option-item" key={option.id}>
                      <span>{index + 1}.</span>
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) =>
                          setQuestionForm((prev) => ({
                            ...prev,
                            options: prev.options.map((item) =>
                              item.id === option.id ? { ...item, text: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      {caps.questions.create && (
                        <button type="button" className="danger" onClick={() => removeOption(option.id)}>
                          {ui.del}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="actions">
                <button type="submit">{editingQuestionId ? ui.save : ui.add}</button>
                {editingQuestionId && (
                  <button type="button" className="secondary" onClick={resetQuestionForm}>
                    {ui.cancel}
                  </button>
                )}
              </div>
            </form>
            ) : (
              <p>Выберите вопрос в таблице и нажмите «{ui.edit}», чтобы отредактировать текст и переводы.</p>
            )}
          </section>

          <section className="admin-card">
            <div className="card-head">
              <h2>{ui.list}</h2>
              <div className="card-controls">
                <button
                  type="button"
                  className="secondary reset-overrides-btn"
                  onClick={onResetQuestionOverrides}
                  disabled={questionActionLoading}
                >
                  {questionActionLoading ? "..." : resetOverridesLabel}
                </button>
                <select
                  value={questionFilter}
                  onChange={(e) => setQuestionFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">{ui.all}</option>
                  <option value="general">general</option>
                  <option value="sdg">sdg</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{ui.questionType}</th>
                    <th>{ui.questionText}</th>
                    <th>{ui.sdgNumber}</th>
                    <th>{ui.weight}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.type}</td>
                      <td>{getTextByLang(item, currentLang)}</td>
                      <td>{item.sdgNumber ?? "-"}</td>
                      <td>{item.weight ?? "-"}</td>
                      <td className="row-actions">
                        {caps.questions.update && (
                          <button type="button" onClick={() => onEditQuestion(item)}>
                            {ui.edit}
                          </button>
                        )}
                        {caps.questions.delete && (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => onDeleteQuestion(item.id)}
                          >
                            {ui.del}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
