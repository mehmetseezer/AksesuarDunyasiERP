#!/bin/bash

domains=(aksesuardunyasitr.com api.aksesuardunyasitr.com)
rsa_key_size=4096
data_path="./certbot"
email="info@sezkon.com" # Burayı güncelledim
staging=0 # Gerçek sertifika için 0 kalsın

if [ -d "$data_path" ]; then
  read -p "Mevcut sertifikalar silinsin mi? (y/N) " decision
  if [ "$decision" != "Y" ] && [ "$decision" != "y" ]; then
    exit
  fi
fi

if [ ! -e "$data_path/conf/options-ssl-nginx.conf" ]; then
  echo "### SSL parametreleri indiriliyor..."
  mkdir -p "$data_path/conf"
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > "$data_path/conf/options-ssl-nginx.conf"
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > "$data_path/conf/ssl-dhparams.pem"
fi

echo "### Geçici sertifika oluşturuluyor..."
path="/etc/letsencrypt/live/$domains"
mkdir -p "$data_path/conf/live/$domains"
docker compose run --rm --entrypoint "\
  openssl req -x509 -nodes -newkey rsa:1024 -days 1\
    -keyout '$path/privkey.pem' \
    -out '$path/fullchain.pem' \
    -subj '/CN=localhost'" certbot

echo "### Nginx başlatılıyor..."
docker compose up --force-recreate -d nginx

echo "### Geçici sertifika siliniyor..."
docker compose run --rm --entrypoint "\
  rm -rf /etc/letsencrypt/live/$domains /etc/letsencrypt/archive/$domains /etc/letsencrypt/renewal/$domains.conf" certbot

echo "### Gerçek sertifika isteniyor..."
domain_args=""
for domain in "${domains[@]}"; do
  domain_args="$domain_args -d $domain"
done

case "$email" in
  "") email_arg="--register-unsafely-without-email" ;;
  *) email_arg="--email $email" ;;
esac

if [ $staging != "0" ]; then staging_arg="--test-cert"; fi

docker compose run --rm --entrypoint "\
  certbot certonly --webroot -w /var/www/certbot \
    $staging_arg \
    $email_arg \
    $domain_args \
    --rsa-key-size $rsa_key_size \
    --agree-tos \
    --force-renewal" certbot

echo "### Nginx yeniden yükleniyor..."
docker compose exec nginx nginx -s reload
