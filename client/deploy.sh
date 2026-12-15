#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm ci
npm run lint
npm run build
target=/var/www/itbook
sudo install -d "$target"
sudo cp -R dist/assets "$target/"
sudo cp dist/*.webp dist/favicon.svg "$target/"
sudo install -m 644 dist/index.html "$target/index.next"
sudo mv "$target/index.next" "$target/index.html"
sudo install -m 644 nginx.conf /etc/nginx/conf.d/itbook.conf
sudo nginx -t
sudo systemctl reload nginx
