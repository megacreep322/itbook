#!/usr/bin/env bash
set -euo pipefail

source /etc/os-release
case "${ID:-}:${VERSION_ID:-}" in
  ubuntu:22.04|ubuntu:24.04) ;;
  *) echo 'Для установки требуется Ubuntu 22.04 или 24.04.' >&2; exit 1 ;;
esac
cd "$(dirname "${BASH_SOURCE[0]}")/.."
test -r .env.example && test -r docker-compose.yml

run_root() {
  if (( EUID == 0 )); then "$@"; else sudo "$@"; fi
}

if ! command -v git >/dev/null || ! command -v curl >/dev/null ||
   ! dpkg-query -W -f='${Status}\n' ca-certificates 2>/dev/null | grep -Fxq 'install ok installed'; then
  run_root apt-get update
  run_root apt-get install -y git curl ca-certificates
fi

if ! command -v dockerd >/dev/null || ! docker compose version >/dev/null 2>&1 ||
   ! docker buildx version >/dev/null 2>&1; then
  run_root install -d -m 0755 /etc/apt/keyrings
  if [[ ! -s /etc/apt/keyrings/docker.asc ]]; then
    keyfile=$(mktemp)
    trap 'rm -f -- "$keyfile"' EXIT
    curl --fail --silent --show-error --location https://download.docker.com/linux/ubuntu/gpg -o "$keyfile"
    run_root install -m 0644 "$keyfile" /etc/apt/keyrings/docker.asc
  fi
  if [[ ! -e /etc/apt/sources.list.d/docker.sources && ! -e /etc/apt/sources.list.d/docker.list ]]; then
    printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu %s stable\n' \
      "$(dpkg --print-architecture)" "$VERSION_CODENAME" | run_root tee /etc/apt/sources.list.d/docker.list >/dev/null
  fi
  run_root apt-get update
  run_root apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

run_root systemctl enable --now docker
student=${SUDO_USER:-$(id -un)}
if [[ $student != root && " $(id -Gn "$student") " != *' docker '* ]]; then
  run_root usermod -aG docker "$student"
  echo 'Чтобы использовать Docker без sudo, заново войдите в систему.'
fi
if [[ ! -e .env ]]; then
  (umask 077; cp .env.example .env)
  if (( EUID == 0 )) && [[ $student != root ]]; then chown "$student" .env; fi
fi

run_root docker compose up -d --build
deadline=$((SECONDS + 120))
while (( SECONDS < deadline )); do
  answer=$(curl -fsS --max-time 2 http://127.0.0.1:3000/api/health 2>/dev/null || true)
  if [[ $answer == '{"status":"ok"}' ]]; then
    printf 'Сервер отвечает: %s\n' "$answer"
    exit 0
  fi
  sleep 2
done
run_root docker compose logs --tail 40 server >&2 || true
echo 'За две минуты API не перешёл в состояние готовности.' >&2
exit 1
