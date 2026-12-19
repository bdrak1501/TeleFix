# TeleFix — konfiguracja, bezpieczeństwo i utrzymanie

Instrukcja administracyjna projektu. Aktualny opis architektury i API znajduje się w [README — PL](README.pl.md) oraz [README — EN](README.md). Ten dokument nie stanowi gwarancji pełnego bezpieczeństwa ani niezależnego audytu.

## 1. Konfiguracja środowiska

Backend jest wdrażany z GitHuba na Render, a frontend jest osobno hostowany na OVH. Sekrety produkcyjne ustawiamy w **Render → Environment**, a do pracy lokalnej używamy osobnej bazy i kluczy testowych.

| Zmienna | Znaczenie |
| --- | --- |
| `MONGODB_URI` | Połączenie z właściwą bazą MongoDB |
| `STRIPE_SECRET_KEY` | Klucz API Stripe (testowy lokalnie, produkcyjny wyłącznie na produkcji) |
| `STRIPE_WEBHOOK_SECRET` | Sekret odpowiedniego endpointu webhooka Stripe (rozpoczyna się od whsec_) |
| `ADMIN_LOGIN` | Login administratora |
| `ADMIN_PASSWORD` | Silne, unikalne hasło (minimum 12 znaków) |
| `ADMIN_SESSION_SECRET` | Oddzielny sekret podpisywania tokenów (minimum 32 bajty) |
| `ENCRYPT_KEY` | Klucz szyfrowania danych klientów (32 bajty, zapis 64 znakami HEX) |
| `LEGACY_ENCRYPT_KEY` | Opcjonalny historyczny klucz do odczytu starszych rekordów (64 znaki HEX) |
| `FRONTEND_ORIGINS` | Lista dozwolonych originów, rozdzielona przecinkami |
| `EMAIL_PROVIDER` | `resend` lub `smtp` |
| `RESEND_API_KEY` | Klucz API Resend przy wyborze `resend` |
| `EMAIL_FROM` | Adres nadawcy Resend z domeny zweryfikowanej w usłudze |
| `EMAIL_HOST`, `EMAIL_PORT` | Konfiguracja SMTP (jeśli wybrano SMTP) |
| `EMAIL_USER`, `EMAIL_PASS` | Dane logowania SMTP (jeśli wybrano SMTP) |
| `PORT` | Port API (domyślnie 3000 lokalnie, na Render ustawiany przez platformę) |

Wzór: [.env.example](.env.example). Domyślna lista CORS obejmuje `https://telefixgliwice.pl` i `https://www.telefixgliwice.pl`. Do testów dodaj dokładny lokalny origin frontendu, nie ustawiaj globalnego wildcarda.

Nowe, niezależne sekrety **do środowiska testowego** można wygenerować poniższym poleceniem (uruchom osobno dla każdego sekretu):

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Nie udostępniaj wartości ze środowiska produkcyjnego, nie dodawaj pliku `.env` do GitHuba i nie umieszczaj kluczy w JavaScript frontendu.

**Ważne:** nie zmieniaj istniejącego `ENCRYPT_KEY` ani `LEGACY_ENCRYPT_KEY` bez zaplanowanej i przetestowanej migracji danych. Klucze są potrzebne do odszyfrowania zapisanych rekordów. Zmiana `ADMIN_SESSION_SECRET` unieważnia dotychczasowe tokeny administratora. Przechowuj potrzebne sekrety bezpiecznie, niezależnie od kopii bazy.

## 2. Mechanizmy ochronne

- Logowanie administratora i tokeny Bearer podpisywane HMAC-SHA256, ważne osiem godzin.
- Limitowanie prób logowania i zapytań, walidacja danych, limity rozmiaru JSON oraz nagłówki bezpieczeństwa backendu.
- CORS ogranicza dostęp z przeglądarek do określonych originów; nie zastępuje uwierzytelniania.
- Wybrane pola kontaktowe zamówień są szyfrowane AES-256-GCM, z kompatybilnością odczytu starszych rekordów. Nie oznacza to szyfrowania każdego pola dokumentu.
- Cena i dostępność wariantu są sprawdzane na backendzie. Dane karty są obsługiwane przez Stripe Checkout; TeleFix ich nie zapisuje.
- Płatność online tworzy zamówienie dopiero po weryfikacji sesji Stripe. Podpis webhooka, tożsamość sesji, kwota, waluta oraz status płatności są sprawdzane. Powtórne potwierdzenia nie tworzą kolejnych zamówień. Oczekujące sesje zapisujemy oddzielnie w `pendingcheckouts`.
- Resend ponawia przejściowe błędy w łącznym budżecie ośmiu sekund (maksymalnie trzy próby łącznie). Powtórzenia tej samej operacji używają tego samego klucza idempotencji. Akceptacja przez dostawcę nie jest gwarancją dostarczenia wiadomości. Brak trwałej kolejki oznacza, że awaria procesu może przerwać powiadomienie.

Limity zapytań przechowywane są w pamięci procesu, a testy aplikacji nie zastępują audytu produkcyjnego. Konto bazy powinno mieć minimalne niezbędne uprawnienia; dostęp do archiwów i kluczy należy ograniczać.

## 3. Kontrola przed wdrożeniem

```powershell
npm ci
npm run check
npm test
npm audit --omit=dev
```

Weryfikuj wynik audytu i testów po każdej aktualizacji pakietów. Nie używaj automatycznie `npm audit fix --force` bez sprawdzenia zmian łamiących kompatybilność.

Po wdrożeniu sprawdź:

1. Status wdrożenia i logi usługi Render.
2. [API /health](https://telefix.onrender.com/health) oraz [dokumentację API](https://telefix.onrender.com/docs).
3. [Katalog](https://telefix.onrender.com/catalog) i stronę sklepu.
4. Logowanie do panelu i odczyt danych. Płatności, webhooki oraz wysyłkę maili testuj w odizolowanym środowisku testowym.

Darmowa instancja Render może potrzebować czasu na uruchomienie po bezczynności. Samo `/health` nie zapewnia pełnej kontroli dostępności MongoDB, Stripe ani Resend. Automatyczny zewnętrzny monitoring nie został włączony.

Przy problemach z e-mailem sprawdź konfigurację dostawcy, domenę nadawcy i status wiadomości w Resend. Przy problemach z płatnością przejrzyj zdarzenia webhooka i logi backendu; nie oznaczaj ręcznie niedokończonych zamówień online jako opłacone.

## 4. Ręczna kopia zapasowa MongoDB (Windows / Docker)

W projekcie wykonano ręczny eksport i próbne odtworzenie 14 dokumentów z kolekcji `orders`, `catalogoverrides` i `pendingcheckouts` w odizolowanym lokalnym MongoDB (0 błędów odtwarzania). Nie włączono harmonogramu codziennych kopii.

Do ręcznego backupu użyj osobnego konta MongoDB Atlas z uprawnieniami tylko do odczytu bazy `telefix` (np. `telefix_backup`). Uruchom Docker Desktop, zapewnij dostęp sieciowy do klastra z komputera i w PowerShell wykonaj:

```powershell
$backupDir = Join-Path $env:LOCALAPPDATA "TeleFixBackups"
New-Item -ItemType Directory -Force $backupDir | Out-Null
$fileName = "telefix-" + (Get-Date -Format "yyyy-MM-dd_HHmmss") + ".archive.gz"
$clusterHost = Read-Host "Host klastra Atlas (bez mongodb+srv://)"
docker run --rm -it --mount "type=bind,source=$backupDir,target=/backup" mongo:8.0 mongodump --uri "mongodb+srv://telefix_backup@${clusterHost}/telefix?authSource=admin" --archive="/backup/$fileName" --gzip
if ($LASTEXITCODE -ne 0) { throw "Backup nie powiodl sie." }
Get-Item (Join-Path $backupDir $fileName)
```

Podaj hasło w interaktywnym zapytaniu narzędzia. Nie wpisuj hasła do URI w historii terminala. Archiwum GZIP jest skompresowane, ale nie jest zaszyfrowane przez samo GZIP. Zawiera dane firmy i nie może trafić do publicznego repozytorium. Przechowuj je w chronionym miejscu i rozważ niezależny szyfrowany nośnik. Eksport logiczny nie jest gwarancją spójnego punktu w czasie przy równoczesnych zapisach.

### Sprawdzenie odtwarzania wyłącznie lokalnie

W tej samej sesji PowerShell (z ustawionymi `$backupDir` i `$fileName`) uruchom tymczasowy kontener:

```powershell
docker run -d --rm --name telefix-restore-test --network none --tmpfs /data/db --tmpfs /data/configdb --mount "type=bind,source=$backupDir,target=/backup,readonly" mongo:8.0
docker exec telefix-restore-test mongosh --quiet --eval "db.adminCommand({ping:1})"
```

Jeśli MongoDB jeszcze startuje, powtórz drugie polecenie aż zwróci `ok: 1`. Następnie:

```powershell
docker exec telefix-restore-test mongorestore --archive="/backup/$fileName" --gzip --stopOnError
docker exec telefix-restore-test mongosh --quiet --eval "db.getSiblingDB('telefix').getCollectionNames()"
docker stop telefix-restore-test
```

Sprawdź liczbę odtworzonych dokumentów i brak błędów w logu. Kontener nie udostępnia portu ani nie ma dostępu do sieci; jego dane są tymczasowe. Archiwum wejściowe pozostaje w katalogu kopii. Nie uruchamiaj `mongorestore` wobec produkcyjnego klastra bez odrębnego planu odtwarzania i aktualnej kopii bezpieczeństwa.

Docker służy tutaj do obsługi narzędzi MongoDB i izolacji prób odtwarzania, a nie do produkcyjnego hostowania TeleFix.

## 5. Dalsza eksploatacja

- Wykonuj ręczną kopię przed zmianami bazy, kluczy i istotnymi wdrożeniami; częstotliwość dopasuj do swojej tolerancji utraty danych.
- Okresowo sprawdzaj odtwarzanie kopii i stan zależności npm.
- Rozważ staging z prawdziwymi dostawcami w środowisku testowym, trwałą kolejkę powiadomień i monitoring, jeśli skala działania tego wymaga.
