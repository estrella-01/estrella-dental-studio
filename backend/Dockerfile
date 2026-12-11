# syntax=docker/dockerfile:1
FROM composer:2 AS composer-bin

FROM php:8.5-apache-trixie AS php-base
WORKDIR /var/www/html
RUN docker-php-ext-install -j"$(nproc)" pdo_mysql

FROM php-base AS dependencies
COPY --from=composer-bin /usr/bin/composer /usr/local/bin/composer
RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/*
COPY composer.json composer.lock ./
RUN COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --prefer-dist --no-interaction --no-progress --no-plugins --no-scripts --optimize-autoloader \
    && composer check-platform-reqs --no-dev

FROM php-base AS runtime
ENV APP_ENV=production \
    PORT=10000

COPY --from=dependencies /var/www/html/vendor/ ./vendor/
COPY config/ ./config/
COPY controllers/ ./controllers/
COPY middleware/ ./middleware/
COPY models/ ./models/
COPY public/ ./public/
COPY routes/ ./routes/
COPY utils/ ./utils/

RUN <<'SH'
set -eu
cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
a2dismod -f autoindex
a2enmod rewrite
# Render mounts Docker secret files with access for group 1000.
if ! getent group 1000 >/dev/null; then
    groupadd --gid 1000 render-secrets
fi
usermod -a -G "$(getent group 1000 | cut -d: -f1)" www-data
install -d -o www-data -g www-data -m 0700 /var/www/html/var/login-rate
cat > /etc/apache2/ports.conf <<'APACHE'
Listen 0.0.0.0:${PORT}
APACHE
cat > /etc/apache2/sites-available/000-default.conf <<'APACHE'
<VirtualHost *:${PORT}>
    DocumentRoot /var/www/html/public
    <Directory /var/www/html>
        AllowOverride None
        Require all denied
    </Directory>
    <Directory /var/www/html/public>
        Options -Indexes +FollowSymLinks
        AllowOverride None
        Require all granted
        CGIPassAuth On
        Include /var/www/html/public/.htaccess
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/error.log
    CustomLog ${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
APACHE
apache2ctl -t
SH

EXPOSE 10000
CMD ["apache2-foreground"]
