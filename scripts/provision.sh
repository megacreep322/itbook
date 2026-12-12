#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# TODO(день 2): ПОДГОТОВКА ЧИСТОЙ СИСТЕМЫ (Ubuntu 22.04/24.04, ВМ)
# Требования (TASK.md, день 2):
#   - set -euo pipefail; идемпотентность - повторный запуск не ломает;
#   - установка git, docker, docker compose (проверяй "уже стоит?");
#   - systemctl enable --now docker; usermod -aG docker "$USER";
#   - cp .env.example .env (если .env нет);
#   - docker compose up -d --build;
#   - цикл ожидания + curl http://localhost:3000/api/health -> {"status":"ok"}.
# Приёмка: чистая ВМ -> bash scripts/provision.sh -> health ok;
# второй запуск - без ошибок. Состав ПО опиши в главе 1 (таблица версий).
# ═══════════════════════════════════════════════════════════════════
set -euo pipefail
echo "provision.sh не реализован - это задание дня 2 (см. TASK.md)" >&2
exit 1