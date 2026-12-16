# Регрессионные тесты «Двое»

Нужны Chrome и Playwright. Запусти локальный сервер из папки проекта:

    python3 -m http.server 8770 --bind 127.0.0.1

Затем:

    export PLAYWRIGHT_PATH=$(npm root -g)/playwright
    export BASE_URL=http://127.0.0.1:8770/
    export SUPABASE_URL=https://bvoyxvpuozhqgicwhyvo.supabase.co
    export SUPABASE_KEY=<публичный ключ проекта>
    node tests/regression.cjs

localSmoke проверяет вкладки и ошибки консоли. counterSync — что минус счётчика не воскресает после синхронизации. scrollSync — что чат не прыгает к новому сообщению, если ты читаешь выше.

Без SUPABASE_URL/SUPABASE_KEY sync-тесты пропускаются. Тесты создают уникальную комнату с кодом REG-..., поэтому рабочие данные пары не затрагиваются.
