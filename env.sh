 
# Подставляем REACT_APP_PORTAL_API_URL в собранные JS файлы при старте контейнера
# Placeholder __PORTAL_API_URL__ заменяется на реальное значение переменной
 
PLACEHOLDER="__PORTAL_API_URL__"
REAL_URL="${REACT_APP_PORTAL_API_URL:-http://localhost:8000}"
 
echo "Setting PORTAL_API_URL to: $REAL_URL"
 
find /usr/share/nginx/html -name "*.js" -exec \
  sed -i "s|$PLACEHOLDER|$REAL_URL|g" {} \;
 