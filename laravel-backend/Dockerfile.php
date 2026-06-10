FROM php:8.2-cli

RUN apt-get update && apt-get install -y \
    libpq-dev \
    unzip \
    git \
    && docker-php-ext-install pdo pdo_pgsql

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Hot-reload ve development için standard dev sunucusu başlatıyoruz
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
