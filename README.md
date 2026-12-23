<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

## 1. Git clone

```bash
git clone git@github.com:Ssonic777/larave_react.git

cd larave_react

cp .env.example .env
```
Проверьте в .env параметры подключения к БД (имя хоста сервиса БД из docker-compose.yml, порт, логин/пароль) и внешний порт приложения (если используется 8081, как в локальных проверках).
```apacheconf
DB_CONNECTION=mysql
DB_HOST=mysql-laravel
DB_PORT=3306
DB_DATABASE=cars_db
DB_USERNAME=cars_user
DB_PASSWORD=user_password
```

## 2. Start docker containers

### start 3 containers: `cars-backend`, `cars-db` (mysql:8.0), `cars-webserver` (nginx:alpine)
```bash
docker compose up -d --build
```

### Проверить статус сервисов:
```bash
docker compose ps
docker compose logs -f --tail=100
```

## 3. Инициализация Laravel и базы данных
```bash
docker compose exec app-laravel composer install
docker compose exec app-laravel php artisan key:generate
docker compose exec app-laravel php artisan migrate:fresh --seed
```

## 4. Фронтенд (Vite)
### Локально в папке:
```bash
npm ci
npm run build
```

## 5. Проверка после запуска
```bash
curl -s -H "Accept: application/json" http://localhost:8081/api/dealers
curl -s -H "Accept: application/json" "http://localhost:8081/api/cars?page=1&per_page=15"
```

## 6. Переходим в браузере по ссылке

- **Фронтенд:** [http://localhost:8081/cars](http://localhost:8081/cars)
- **API автомобилей:** [GET http://localhost:8081/api/cars](http://localhost:8081/api/cars)
- **API производителей:** [GET http://localhost:8081/api/manufacturers](http://localhost:8081/api/manufacturers)
- **API дилеров:** [GET http://localhost:8081/api/dealers](http://localhost:8081/api/dealers)

## Добавляем производителей диллеры машины, проверяем как все фильтруется
