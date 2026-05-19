# Диаграммы для страниц: Главная, Тест, Профиль, Админ-панель

Ниже готовый набор диаграмм в стиле вашего примера. Формат `Mermaid` поддерживается в GitHub, Notion и многих UML-редакторах.

## 1) Диаграмма вариантов использования

```mermaid
flowchart LR
    U[Пользователь]
    A[Администратор]

    subgraph APP[SDG Platform]
      H1((Просмотр главной страницы))
      H2((Просмотр новостей и блока аналитики))

      T1((Запуск тестирования))
      T2((Ответы на вопросы))
      T3((Отправка анкеты))
      T4((Просмотр результатов))

      P1((Просмотр профиля))
      P2((Редактирование профиля))
      P3((Смена пароля))

      AD1((Открытие админ-панели))
      AD2((Управление пользователями))
      AD3((Добавление/редактирование/удаление вопросов))
    end

    U --> H1
    U --> H2
    U --> T1
    U --> T2
    U --> T3
    U --> T4
    U --> P1
    U --> P2
    U --> P3

    A --> AD1
    A --> AD2
    A --> AD3
```

## 2) Диаграмма последовательности

```mermaid
sequenceDiagram
    participant User as Пользователь
    participant UI as Интерфейс (React)
    participant API as Backend (Django/Services)
    participant DB as База данных

    User->>UI: Открывает Главную
    UI-->>User: Контент главной страницы

    User->>UI: Переходит в Тест
    UI->>API: GET /portal/general-questions?lang=...
    API->>DB: Чтение вопросов
    DB-->>API: Вопросы
    API-->>UI: JSON с вопросами
    UI-->>User: Отображение теста

    User->>UI: Завершает тест
    UI->>API: POST /api/Answers/Memorize
    API->>DB: Сохранение результатов
    DB-->>API: OK
    API-->>UI: Результат/аналитика
    UI-->>User: Экран результатов

    User->>UI: Открывает Профиль
    UI->>API: GET /portal/organization/
    API->>DB: Чтение профиля
    DB-->>API: Данные профиля
    API-->>UI: JSON профиля

    alt Админ
        User->>UI: Открывает Админ-панель
        UI->>API: GET/POST/PUT/DELETE для пользователей и вопросов
        API->>DB: CRUD операции
        DB-->>API: OK
        API-->>UI: Обновленные данные
    end
```

## 3) Диаграмма активности

```mermaid
flowchart TD
    S([Старт]) --> O[Открытие приложения]
    O --> C{Пользователь авторизован?}

    C -- Нет --> L[Вход / Регистрация]
    L --> H[Главная страница]

    C -- Да --> H

    H --> CH{Выбор раздела}
    CH --> T[Тест]
    CH --> P[Профиль]
    CH --> AD[Админ-панель]
    CH --> HX[Остаться на главной]

    T --> T1[Ответы на вопросы]
    T1 --> T2[Отправка анкеты]
    T2 --> T3[Просмотр результатов]
    T3 --> E([Завершение сценария])

    P --> P1[Просмотр / Редактирование профиля]
    P1 --> P2[Сохранение изменений]
    P2 --> E

    AD --> AD1{Пользователь админ?}
    AD1 -- Нет --> E
    AD1 -- Да --> AD2[CRUD пользователей]
    AD2 --> AD3[CRUD вопросов]
    AD3 --> E

    HX --> E
```

## 4) Диаграмма компонентов (архитектура)

```mermaid
flowchart LR
    subgraph FE[Frontend (React)]
      HOME[Главная]
      TEST[Тест]
      PROFILE[Профиль]
      ADMIN[Админ-панель]
      AUTH[AuthContext + Route Guards]
      API_CLIENT[API client / surveyApi / adminApi]
    end

    subgraph BE[Backend / Services]
      DJ[Gateway (Django)]
      RS[Recommendation Service]
      AN[Anketa Service]
    end

    subgraph DATA[Data Layer]
      DB[(MySQL / SQLite)]
      LS[(LocalStorage)]
    end

    HOME --> AUTH
    TEST --> AUTH
    PROFILE --> AUTH
    ADMIN --> AUTH

    HOME --> API_CLIENT
    TEST --> API_CLIENT
    PROFILE --> API_CLIENT
    ADMIN --> API_CLIENT

    API_CLIENT --> DJ
    API_CLIENT --> RS
    API_CLIENT --> AN

    DJ --> DB
    RS --> DB
    AN --> DB

    AUTH --> LS
    ADMIN --> LS
```

---

Если нужно, следующим шагом сделаю вторую версию:
1. Отдельный набор диаграмм для **каждой** страницы по-отдельности (4 x 4 диаграммы).
2. Экспорт в формат для презентации (структура с подписями, как на вашем примере).
