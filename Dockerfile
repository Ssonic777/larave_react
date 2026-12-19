FROM php:8.3-fpm

ARG UID=1000
ARG GID=1000

# Устанавливаем системные зависимости и расширения PHP
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libzip-dev \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Устанавливаем расширения PHP, необходимые для Laravel
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip

# Подгоняем UID/GID www-data под пользователя хоста
RUN groupmod -g ${GID} www-data && usermod -u ${UID} -g ${GID} www-data

# Скачиваем свежий Composer внутрь контейнера
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Задаём рабочую директорию
WORKDIR /var/www

EXPOSE 9000
CMD ["php-fpm"]