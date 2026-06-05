import { useEffect, useState } from "react";

const SPUTNIK_KAZAKHSTAN_NEWS_URL = "https://ru.sputnik.kz/";

function NewsFeed() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiKey = "6ea58aef4a1f4dbda1371c61323f7855";

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch(
          `https://api.worldnewsapi.com/search-news?source-country=kz&language=ru&number=6&api-key=${apiKey}`
        );

        if (!response.ok) {
          throw new Error(`Ошибка: ${response.status}`);
        }

        const data = await response.json();
        setNews(data.news || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  if (loading) return <p>Загрузка новостей...</p>;
  if (error) return <p>Ошибка: {error}</p>;
  if (!news.length) return <p>Новостей нет</p>;

  const mainNews = news.slice(0, 2);
  const sideNews = news.slice(2);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const truncateText = (text, maxLength = 100) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <div className="news">
      <div className="news-header">
        <h1>Новости</h1>
        <a
          href={SPUTNIK_KAZAKHSTAN_NEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="news-all-link"
        >
          Все новости
        </a>
      </div>

      <div className="news-grid">
        <div className="news-main">
          {mainNews.map((item, index) => (
            <a
              key={index}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card-main"
            >
              <div className="news-card-image">
                <img
                  src={
                    item.image ||
                    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop"
                  }
                  alt={item.title}
                />
              </div>
              <div className="news-card-content">
                <h3>{item.title}</h3>
                <p>{truncateText(item.text, 120)}</p>
                <span className="news-date">{formatDate(item.publish_date)}</span>
              </div>
            </a>
          ))}
        </div>

        <div className="news-side">
          {sideNews.map((item, index) => (
            <a
              key={index}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card-side"
            >
              <div className="news-card-side-content">
                <span className="news-date-small">
                  {formatDate(item.publish_date)}
                </span>
                <h4>{item.title}</h4>
                <p>{truncateText(item.text, 80)}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NewsFeed;
