#!/bin/bash

domains=(aksesuardunyasitr.com api.aksesuardunyasitr.com)
rsa_key_size=4096
data_path="./certbot"
email="info@sezkon.com"
staging=0 

if [ ! -e "$data_path/conf/options-ssl-nginx.conf" ]; then
  echo "### SSL parametreleri indiriliyor..."
  mkdir -p "$data_path/conf"
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > "$data_path/conf/options-ssl-nginx.conf"
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > "$data_path/conf/ssl-dhparams.pem"
fi

echo "### Geçici sertifika oluşturuluyor..."
path="/etc/letsencrypt/live/aksesuardunyasitr.com"
mkdir -p "$data_path/conf/live/aksesuardunyasitr.com"
docker compose run --rm --entrypoint "\
  openssl req -x509 -nodes -newkey rsa:1024 -days 1\
    -keyout '$path/privkey.pem' \
    -out '$path/fullchain.pem' \
    -subj '/CN=localhost'" certbot

echo "### Nginx başlatılıyor..."
docker compose up --force-recreate -d nginx

echo "### Geçici sertifika siliniyor..."
docker compose run --rm --entrypoint "\
  rm -rf /etc/letsencrypt/live/aksesuardunyasitr.com /etc/letsencrypt/archive/aksesuardunyasitr.com /etc/letsencrypt/renewal/aksesuardunyasitr.com.conf" certbot

echo "### Gerçek sertifika isteniyor..."
domain_args=""
for domain in "${domains[@]}"; do
  domain_args="$domain_args -d $domain"
done

docker compose run --rm --entrypoint "\
  certbot certonly --webroot -w /var/www/certbot \
    --email $email \
    $domain_args \
    --rsa-key-size $rsa_key_size \
    --agree-tos \
    --force-renewal" certbot

echo "### Nginx yeniden yükleniyor..."
docker compose exec nginx nginx -s reload
