<div align="center">

<img src="docs/portfolio/banner-pl.png" alt="TeleFix — SKLEP, SKUP, SERWIS" width="100%">

[**Strona internetowa**](https://telefixgliwice.pl/) · [**Dokumentacja API**](https://telefix.onrender.com/docs) · [**Wyniki CI**](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml) · [Stan API](https://telefix.onrender.com/health)

[English](README.md) · **Polski**

[![Backend CI](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml)

<img src="docs/portfolio/technology-stack.png" alt="JavaScript, Node.js, Express.js, MongoDB, Stripe, Resend, Docker i GitHub Actions" width="100%">

</div>

---

<table>
<tr>
<td align="center" width="33%"><h3>72/72</h3><strong>Automatyczne testy</strong><br><a href="https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml">Wynik CI</a></td>
<td align="center" width="33%"><h3>21</h3><strong>Modeli w katalogu sklepu</strong><br><a href="catalog-variants.json">Warianty produktów</a></td>
<td align="center" width="33%"><h3>13</h3><strong>Endpointów REST</strong><br><a href="docs/openapi.json">Specyfikacja OpenAPI</a></td>
</tr>
</table>

## Zobacz aplikację w działaniu

<table>
<tr>
<td width="33%" align="center"><a href="docs/portfolio/catalog.jpg"><img src="docs/portfolio/catalog.jpg" alt="Rzeczywisty widok katalogu TeleFix" width="100%"></a><br><strong>Sklep — katalog i dostępność</strong></td>
<td width="33%" align="center"><a href="docs/portfolio/trade-in.jpg"><img src="docs/portfolio/trade-in.jpg" alt="Rzeczywisty widok wyceniarki TeleFix" width="100%"></a><br><strong>Skup — wycena telefonu</strong></td>
<td width="33%" align="center"><a href="docs/portfolio/repair.jpg"><img src="docs/portfolio/repair.jpg" alt="Rzeczywisty wynik wyceny naprawy TeleFix" width="100%"></a><br><strong>Serwis — wycena naprawy</strong></td>
</tr>
</table>

Zrzuty pochodzą z działającej strony TeleFix (20 grudnia 2026 r.). Grafiki telefonów to ilustracje wygenerowane przez AI, a nie zdjęcia konkretnych egzemplarzy z magazynu. [Pochodzenie grafik](docs/portfolio/ASSET_SOURCES.md).

_Zrzuty publicznej, wdrożonej strony z 19 grudnia 2026 r. Kliknij obraz, aby zobaczyć pełny rozmiar. Ceny i dostępność mogą ulec zmianie._

[Otwórz sklep](https://telefixgliwice.pl/#sklep) · [Wyceń telefon](https://telefixgliwice.pl/wycen.html) · [Wyceń naprawę](https://telefixgliwice.pl/#serwis)

## O projekcie

TeleFix to kompleksowa platforma full-stack stworzona na potrzeby rzeczywistej działalności handlowo-serwisowej. Automatyzuje kluczowe procesy biznesowe, obejmujące sprzedaż smartfonów, wycenę urządzeń i kosztów napraw, obsługę płatności, realizację zamówień oraz komunikację z klientami. Zintegrowany panel administracyjny umożliwia centralne zarządzanie ofertą, cenami i dostępnością produktów, a także monitorowanie zamówień oraz analizę wyników sprzedaży.

| Funkcjonalności dla klienta | Panel administracyjny |
| --- | --- |
| Przeglądanie oferty smartfonów, personalizacja wariantów produktowych, dynamiczne przeliczanie cen oraz składanie zamówień za pośrednictwem koszyka zakupowego. | Centralne zarządzanie cenami oraz włączanie i wyłączanie dostępności całych produktów i poszczególnych wariantów. Zmiany aktualizują możliwość zakupu na kartach produktowych bez edycji kodu stron. |
| Wybór formy realizacji zamówienia: wysyłka do paczkomatu, wysyłka kurierska za pobraniem lub odbiór osobisty. W przypadku skupu — wysyłka urządzenia lub dojazd do klienta. | Automatyczne przekazywanie wybranej formy dostawy lub odbioru oraz danych niezbędnych do realizacji zamówienia bądź zgłoszenia skupu do panelu administracyjnego. |
| Płatności przez Stripe Checkout lub wybór obsługiwanej ręcznej metody płatności. | Zarządzanie procesem realizacji zamówień, monitorowanie historii zmian statusów oraz weryfikacja płatności niezależnie od wybranej metody — automatyczna dla Stripe i ręczna dla pozostałych metod. |
| Szacunkowa wycena sprawnego lub uszkodzonego telefonu i wysłanie zgłoszenia skupu. | Analiza sprzedaży i zamówień w przedziałach 7, 30 i 90 dni, wizualizacja danych za pomocą wykresów oraz możliwość eksportu danych do plików CSV. |
| Wybór modelu i rodzaju usterki oraz szacunkowa wycena naprawy z możliwością kontaktu telefonicznego. | Kontakt serwisowy odbywa się poza panelem. |
| Powiadomienia transakcyjne o spójnym wyglądzie marki. | Rozróżnienie opłaconych zamówień online, transakcji ręcznych oraz zgłoszeń skupu. |

## Architektura systemu

Projekt oddziela statyczny frontend od backendu zarządzającego danymi. OVH hostuje frontend, a Render uruchamia API Node.js. Przeglądarka komunikuje się przez HTTPS, wymieniając dane w formacie JSON. Dane dostępowe do bazy i usług zewnętrznych pozostają na serwerze.

[![Architektura aplikacji TeleFix — frontend OVH, API Render, MongoDB, Stripe, Resend i CI](docs/portfolio/architecture-pl.png)](docs/portfolio/architecture-pl.png)

<details>
<summary><strong>Kod źródłowy diagramu (Mermaid)</strong></summary>

```mermaid
flowchart LR
    B["Klient / administrator<br/>Przeglądarka"]
    F["OVH<br/>Statyczny frontend"]
    A["Render<br/>Express REST API"]
    D[("MongoDB Atlas")]
    S["Stripe Checkout"]
    E["Resend Email API"]
    G["GitHub"]
    C["GitHub Actions"]

    F -->|HTML / CSS / JS| B
    B -->|HTTPS / JSON| A
    B -->|Płatność online| S
    A -->|Utworzenie i weryfikacja sesji| S
    S -->|Podpisany webhook| A
    A -->|Mongoose| D
    A -->|Powiadomienia e-mail| E
    G -->|Push / PR| C
    G -->|Wdrożenie main| A

    classDef client fill:#14283d,stroke:#4a79a7,color:#e6edf3
    classDef api fill:#152b25,stroke:#438d78,color:#e6edf3
    classDef provider fill:#29223a,stroke:#8972b9,color:#e6edf3
    classDef tooling fill:#20262e,stroke:#68788d,color:#e6edf3
    class B,F client
    class A,D api
    class S,E provider
    class G,C tooling
```

</details>

| Warstwa | Technologie |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Backend | Node.js, Express.js, REST API |
| Baza danych | MongoDB Atlas, Mongoose |
| Płatności | Stripe Checkout, podpisane webhooki |
| Powiadomienia | Resend API, konfigurowalny adapter SMTP (Nodemailer) |
| Testy i dokumentacja | Node.js test runner, GitHub Actions, OpenAPI, Swagger UI |
| Wdrożenie i utrzymanie | Render, OVH, Git/GitHub, Docker do tworzenia kopii bazy i testów odtwarzania |

Repozytorium zawiera kopię źródeł frontendu w katalogu [`telefix-gliwice/`](telefix-gliwice/). Wersja wdrożona niezależnie na OVH może zawierać nowsze zmiany frontendu.

## Najważniejsze rozwiązania

| Wyzwanie | Zastosowane rozwiązanie |
| --- | --- |
| 1. Integralność płatności i idempotencja | Weryfikacja płatności Stripe i atomowy zapis zamówienia z unikalnym identyfikatorem. |
| 2. Cennik i dostępność produktów | Centralny katalog, konfiguracja kart produktowych i niezależne przeliczanie cen przez API. |
| 3. Wieloetapowe wyceny skupu i napraw | Dynamiczne formularze i kalkulatory orientacyjnych cen w JavaScript. |
| 4. Spójność statusów zamówień | Atomowe aktualizacje, historia zmian i odrębne potwierdzanie płatności ręcznych. |
| 5. Niezawodność powiadomień e-mail | Szablony transakcyjne, ograniczone ponawianie wysyłki i idempotencja Resend. |
| 6. Uwierzytelnianie i zarządzanie sekretami | Podpisane tokeny administratora, chronione endpointy i konfiguracja środowiskowa. |
| 7. Ochrona danych osobowych | Szyfrowanie wybranych danych kontaktowych za pomocą AES-256-GCM. |
| 8. Kontrakt API i ochrona żądań | REST API z OpenAPI, walidacją danych, limitami żądań i polityką CORS. |
| 9. Analityka sprzedaży i zamówień | Agregacja w MongoDB, osobne kategorie transakcji i statystyki okresowe. |
| 10. Testy automatyczne i ciągła integracja | Testy jednostkowe oraz integracyjne HTTP uruchamiane przez GitHub Actions. |
| 11. Kopie zapasowe i odtwarzanie danych | Ręczny backup MongoDB i test odtworzenia w odizolowanym kontenerze Docker. |

Aplikacja egzekwuje reguły biznesowe na poziomie API, zamiast polegać na danych z przeglądarki lub przekierowaniach zewnętrznych. Pozwala to zapobiegać manipulacji cenami, fałszywym potwierdzeniom płatności, zakupom niedostępnych produktów oraz duplikowaniu zamówień, zapewniając integralność danych i poprawność procesów biznesowych.

### 1. Integralność płatności i idempotencja

**Problem:** Porzucenie strony płatności nie oznacza zakupu. Stripe może wysłać to samo zdarzenie kilkukrotnie, a strona powrotu może równocześnie poprosić o potwierdzenie płatności.

**Rozwiązanie:** Backend zapisuje osobną sesję oczekującą wraz z obliczoną ceną. Weryfikuje podpis webhooka lub pobiera sesję bezpośrednio ze Stripe, sprawdzając jej identyfikator, status płatności, kwotę i walutę. Zamówienie tworzy za pomocą atomowego upsertu MongoDB (zapis, jeśli rekord jeszcze nie istnieje), z identyfikatorem sesji oczekującej jako unikalnym kluczem.

[![Przebieg płatności Stripe — walidacja, sesja oczekująca, potwierdzenie i atomowy zapis](docs/portfolio/payment-pl.png)](docs/portfolio/payment-pl.png)

<details>
<summary><strong>Kod źródłowy sekwencji (Mermaid)</strong></summary>

```mermaid
sequenceDiagram
    autonumber
    participant B as Przeglądarka
    participant A as TeleFix API
    participant D as MongoDB
    participant S as Stripe
    B->>A: Rozpocznij płatność
    A->>A: Walidacja koszyka i obliczenie ceny
    A->>D: Zapis sesji oczekującej
    A->>S: Utworzenie sesji płatności
    S-->>A: Identyfikator sesji i URL
    A->>D: Powiązanie sesji Stripe
    A-->>B: URL płatności
    B->>S: Dokonanie płatności
    alt Podpisany webhook
        S->>A: Zdarzenie płatności
    else Potwierdzenie ze strony powrotu
        B->>A: Identyfikator sesji
        A->>S: Pobranie sesji
        S-->>A: Informacje o płatności
    end
    A->>A: Weryfikacja tożsamości sesji, płatności, kwoty i waluty
    A->>D: Atomowy upsert z identyfikatorem sesji oczekującej
    Note over A,D: Zamówienie powstaje tylko po zweryfikowanej płatności online
```

</details>

**Efekt:** Zamówienie online powstaje dopiero po zweryfikowanej płatności. Powtórzone i równoczesne potwierdzenia nie tworzą kolejnego zamówienia — mechanizm jest idempotentny. Zamówienia za pobraniem i przy odbiorze mają odrębną ścieżkę.

**Kod i dokumentacja:** [Obsługa płatności](src/services/checkout-payment.js) · [Webhook](src/controllers/webhook.js) · [Potwierdzenie ze strony powrotu](src/controllers/checkout-confirmation.js) · [Testy współbieżności](tests/checkout-payment.test.js)

### 2. Cennik i dostępność produktów

**Problem:** Cena lub stan dostępności zapisane w przeglądarce mogą być nieaktualne albo zmodyfikowane przez klienta. Ręczna edycja każdej strony produktowej przy zmianie oferty jest czasochłonna.

**Rozwiązanie:** Panel umożliwia zmianę ceny bazowej i dopłat oraz włączanie i wyłączanie możliwości zakupu całych produktów na kartach produktowych i poszczególnych wariantów: koloru, pamięci, baterii oraz stanu. API łączy katalog bazowy z nadpisaniami zapisanymi w MongoDB. Frontend pobiera aktualną konfigurację, a backend niezależnie przelicza koszyk i odrzuca niedostępne warianty, niedostępne produkty oraz rozbieżności oczekiwanej kwoty. W przypadku awarii odczytu katalogu zakup nie jest akceptowany na podstawie niezweryfikowanej ceny.

**Efekt:** Administrator zarządza ofertą bez modyfikowania HTML. Wyłączenie produktu nie usuwa jego karty, lecz blokuje możliwość zakupu. Zapisane wcześniej zamówienia zachowują swoje ceny.

**Kod i dokumentacja:** [Katalog](src/services/catalog.js) · [Endpointy katalogu](src/routes/catalog.js) · [Kalkulacja cen](pricing.js) · [Testy katalogu](tests/catalog.test.js) · [Testy cen](tests/pricing.test.js)

### 3. Wieloetapowe wyceny skupu i napraw

**Problem:** Wycena używanego telefonu zależy od wielu parametrów, a koszt naprawy od modelu i rodzaju usterki. Zwykły formularz kontaktowy wymaga ręcznego zebrania tych informacji.

**Rozwiązanie:** Wyceniarka skupu prowadzi klienta przez wybór urządzenia, parametrów i stanu technicznego, oblicza orientacyjną kwotę oraz umożliwia przesłanie zgłoszenia i wybranie formy odbioru. Konfigurator serwisu obsługuje siedem serii i siedem kategorii napraw, dynamicznie generuje dostępne modele i oblicza koszt według cennika w przeglądarce. JavaScript zarządza danymi i nawigacją między krokami.

**Efekt:** Klient samodzielnie uzyskuje wstępną wycenę, a zgłoszenie skupu trafia do panelu. Obie wyceny mają charakter orientacyjny; naprawa wymaga kontaktu z serwisem, a skup ostatecznej oceny urządzenia.

**Kod i dokumentacja:** [Wyceniarka skupu](https://telefixgliwice.pl/wycen.html) · [Konfigurator napraw](https://telefixgliwice.pl/#serwis) · [Kontroler zgłoszeń](src/controllers/orders.js)

### 4. Spójność statusów zamówień

**Problem:** Dwie równoczesne zmiany statusu mogą nadpisać się nawzajem. Ponowienie tego samego żądania może niepotrzebnie uruchomić kolejną wiadomość do klienta.

**Rozwiązanie:** Backend aktualizuje status tylko wtedy, gdy poprzednia wartość nadal odpowiada odczytanej (compare-and-set). W tej samej operacji dopisuje poprzedni i nowy status wraz z datą. Ponowny wybór identycznego statusu nie wykonuje kolejnej aktualizacji, a potwierdzenie płatności ręcznej jest przechowywane oddzielnie od etapu realizacji.

**Efekt:** Historia pozwala prześledzić zmiany zamówienia, a równoczesne żądania nie nadpisują po cichu nowszych danych. Płatność online nie może zostać ręcznie oznaczona jako opłacona bez potwierdzenia Stripe.

**Kod i dokumentacja:** [Logika statusów](src/services/order-status.js) · [Kontroler administratora](src/controllers/admin.js) · [Testy](tests/order-status.test.js)

### 5. Niezawodność powiadomień e-mail

**Problem:** Awaria sieci lub chwilowa niedostępność dostawcy poczty może przerwać wysyłkę. Ponowienie po utracie odpowiedzi może spowodować dostarczenie tej samej wiadomości dwa razy.

**Rozwiązanie:** Powiadomienia korzystają z firmowych szablonów HTML z osadzonym logo i alternatywą tekstową. Dane klientów w HTML są escapowane. Adapter Resend w przypadku przejściowych błędów wykonuje maksymalnie trzy próby wysyłki łącznie, z ośmiosekundowym budżetem czasowym, respektowaniem opóźnień i tym samym kluczem idempotencji dla kolejnych prób.

**Efekt:** Błędy przejściowe nie muszą oznaczać utraty powiadomienia, a ponowienia nie tworzą zbędnych duplikatów po stronie Resend. Mechanizm nie jest trwałą kolejką; dłuższa awaria może wymagać interwencji.

**Kod i dokumentacja:** [Adapter e-mail](src/services/email.js) · [Ponawianie Resend](src/services/resend-retry.js) · [Szablony](src/templates/emails/) · [Testy retry](tests/resend-retry.test.js)

### 6. Uwierzytelnianie i zarządzanie sekretami

**Problem:** Samo ukrycie panelu administracyjnego nie ogranicza dostępu do jego API. Umieszczenie kluczy Stripe, Resend lub danych bazy we frontendzie ujawniłoby je klientom.

**Rozwiązanie:** Logowanie jest weryfikowane na backendzie, który wydaje token Bearer podpisany HMAC-SHA256 i ważny przez osiem godzin. Chronione endpointy sprawdzają podpis oraz czas ważności tokena. Dane dostępowe i klucze są dostarczane przez zmienne środowiskowe, a konfiguracja wymaganych sekretów jest walidowana przy uruchomieniu.

**Efekt:** Przeglądanie danych zamówień, statystyk i zmiana katalogu wymagają uwierzytelnienia. Poufne dane dostępowe nie muszą być przechowywane w kodzie przeglądarki ani Gicie.

**Kod i dokumentacja:** [Uwierzytelnianie](src/middleware/auth.js) · [Konfiguracja](src/config/env.js) · [Przykładowe zmienne](.env.example)

### 7. Ochrona danych osobowych

**Problem:** Dane zamówień zawierają dane kontaktowe klientów. Wyciek samej zawartości bazy nie powinien automatycznie ujawniać wszystkich zapisanych danych w postaci jawnej.

**Rozwiązanie:** Wybrane pola — imię i nazwisko, e-mail, telefon oraz adres — są szyfrowane po stronie serwera przed zapisem. Nowe rekordy korzystają z AES-256-GCM, losowego wektora inicjalizacyjnego i znacznika uwierzytelnienia. Zachowano odczyt starszego formatu AES-CTR; odszyfrowanie danych do obsługi zamówień odbywa się na backendzie.

**Efekt:** Ogranicza to ryzyko odczytu chronionych pól w przypadku ujawnienia samej bazy bez klucza. Mechanizm nie zastępuje kontroli dostępu ani ochrony sekretów.

**Kod i dokumentacja:** [Szyfrowanie](src/services/encryption.js) · [Zapis danych zamówień](src/controllers/orders.js) · [Odczyt administracyjny](src/controllers/admin.js)

### 8. Kontrakt API i ochrona żądań

**Problem:** Frontend i backend są wdrażane niezależnie, a publiczne API może otrzymać błędne, zbyt duże lub nadmiernie częste żądania.

**Rozwiązanie:** Interfejs REST opisano w OpenAPI. Express waliduje dane i ogranicza rozmiar żądań; odrębne limity częstotliwości obejmują m.in. logowanie i składanie zamówień. Middleware stosuje listę dozwolonych źródeł CORS, nagłówki bezpieczeństwa i ujednoliconą obsługę błędów. CORS kontroluje dostęp z przeglądarek, ale nie zastępuje autoryzacji.

**Efekt:** Kontrakt ułatwia rozwój niezależnych komponentów, a kontrola żądań ogranicza skutki błędów i nadużyć. Limity działają w pamięci pojedynczego procesu, nie jako rozproszona ochrona.

**Kod i dokumentacja:** [Aplikacja Express](src/app.js) · [Rate limiting](src/middleware/rate-limit.js) · [CORS i nagłówki](src/middleware/security.js) · [OpenAPI](docs/openapi.json)

### 9. Analityka sprzedaży i zamówień

**Problem:** Kalkulacja statystyk na podstawie ograniczonej listy zamówień może pomijać dane. Zgłoszenie skupu lub nieopłacony zakup nie powinny zwiększać wartości potwierdzonej sprzedaży.

**Rozwiązanie:** Endpoint analityczny wykorzystuje agregację MongoDB niezależnie od limitu listy zamówień. Rozdziela sprzedaż, zgłoszenia skupu i płatności potwierdzone, a zestawienia grupuje według dni kalendarzowych w strefie Europe/Warsaw dla okresów 7, 30 i 90 dni. Wyniki stanowią podstawę wykresów panelu, który umożliwia także eksport danych CSV.

**Efekt:** Administrator otrzymuje czytelny obraz sprzedaży bez mylenia wycen skupu z wpływami ze sprzedaży. Błąd bazy jest zwracany jako błąd, zamiast generować pozornie poprawne zerowe statystyki.

**Kod i dokumentacja:** [Agregacja](src/services/analytics.js) · [Endpoint statystyk](src/controllers/admin.js) · [Testy analityki](tests/analytics.test.js)

### 10. Testy automatyczne i ciągła integracja

**Problem:** Zmiana cennika, integracji płatniczej lub logiki zamówień może nieświadomie zepsuć wcześniej działające mechanizmy.

**Rozwiązanie:** Testy Node.js obejmują logikę biznesową i HTTP, m.in. fałszywe ceny, nieopłacone sesje, współbieżne potwierdzenia, autoryzację, agregację statystyk i błędy wysyłki maili. CI instaluje zależności zgodnie z lockfile, sprawdza poprawność kodu i uruchamia testy. Adaptery testowe izolują testy od produkcyjnego Stripe, MongoDB i poczty.

**Efekt:** Zmiany można weryfikować przed wdrożeniem. Ostatni dokumentowany przebieg CI zakończył się wynikiem 72/72 testów. Testy automatyczne nie zastępują pełnych testów end-to-end z rzeczywistymi dostawcami.

**Kod i dokumentacja:** [Testy](tests/) · [Workflow CI](.github/workflows/ci.yml) · [Wyniki CI](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml)

### 11. Kopie zapasowe i odtwarzanie danych

**Problem:** Błąd administracyjny lub awaria mogą doprowadzić do utraty danych. Sam fakt utworzenia pliku kopii nie potwierdza jeszcze, że da się z niego odzyskać dane.

**Rozwiązanie:** Wykonano archiwum MongoDB za pomocą użytkownika z uprawnieniami odczytu do bazy TeleFix i narzędzia mongodump uruchomionego w Dockerze. Kopię odtworzono poleceniem mongorestore w oddzielnym lokalnym kontenerze, bez modyfikowania bazy produkcyjnej.

**Efekt:** Próba zakończyła się odtworzeniem 14 dokumentów z trzech kolekcji bez błędów. Procedurę można powtórzyć w razie potrzeby; harmonogram automatycznych kopii nie jest obecnie włączony.

**Kod i dokumentacja:** [Procedura kopii i odtwarzania](README_SECURITY.md)

## Bezpieczeństwo aplikacji

Szczegóły eksploatacyjne, konfigurację sekretów i procedurę odtwarzania danych opisano w [przewodniku bezpieczeństwa](README_SECURITY.md). Mechanizmy ochronne ograniczają konkretne zagrożenia, ale nie stanowią niezależnego audytu bezpieczeństwa.

## Jakość i weryfikacja

**72 testy zakończone powodzeniem, 0 błędów** w Node.js 22 w poprzednim zweryfikowanym przebiegu (19 grudnia 2026). [Aktualne wyniki GitHub Actions](https://github.com/bdrak1501/TeleFix/actions/workflows/ci.yml).

<details>
<summary><strong>Zakres testów automatycznych</strong></summary>

| Obszar | Przykładowe przypadki |
| --- | --- |
| Ceny i katalog | Zmienione ceny, błędne warianty, niedostępne produkty, błędy odczytu i zapisu |
| API i uwierzytelnianie | Logowanie, chronione endpointy, CORS, nieprawidłowe żądania, OpenAPI |
| Stripe | Nieprawidłowy podpis, nieopłacona sesja, niezgodność kwoty lub waluty, współbieżne potwierdzenie |
| Zamówienia i statystyki | Atomowa historia statusu, powtarzane aktualizacje, ręczne potwierdzenie, statystyki zbiorcze |
| E-mail | Escapowanie HTML, zawartość żądań, błędy sieciowe, limity prób i idempotencja |

</details>

CI uruchamia się dla pull requestów kierowanych do `main` oraz określonych gałęzi push. Instaluje zależności zgodnie z lockfile, sprawdza składnię i uruchamia testy. Testy używają odizolowanych adapterów, a nie rzeczywistych kont Stripe, MongoDB i e-mail.

<details>
<summary><strong>Wyniki wydajności frontendu</strong></summary>

Ręczny pomiar mobilny Lighthouse dla wdrożonej strony z 19 grudnia 2026 r.:

| Wydajność | Dostępność | Dobre praktyki | SEO |
| :---: | :---: | :---: | :---: |
| 80 | 95 | 100 | 100 |

LCP: 5,0 s. To pojedynczy pomiar laboratoryjny, a nie ciągły benchmark ani dowód bezpieczeństwa. LCP można jeszcze poprawić.

</details>

## Uruchomienie lokalne

**Wymagania:** Git, Node.js 22 oraz npm.

```bash
git clone https://github.com/bdrak1501/TeleFix.git
cd TeleFix
npm ci
npm run check
npm test
npm audit --omit=dev
```

Uruchomienie testów nie wymaga produkcyjnych danych dostępowych.

Aby uruchomić REST API, utwórz lokalny plik `.env` na podstawie [`.env.example`](.env.example), jeśli plik jeszcze nie istnieje. Ustaw osobną bazę MongoDB do rozwoju, testowe klucze Stripe, niezależne sekrety administratora i szyfrowania oraz właściwe originy frontendu. Dostawcę maili konfiguruj przy testowaniu ich wysyłki.

```bash
node --env-file=.env server.js
```

| Lokalny adres | Zastosowanie |
| --- | --- |
| [localhost:3000/docs](http://localhost:3000/docs) | Dokumentacja Swagger |
| [localhost:3000/health](http://localhost:3000/health) | Sprawdzenie działania procesu |
| [localhost:3000/catalog](http://localhost:3000/catalog) | Aktualny katalog |

Adresy powrotu Stripe prowadzą obecnie do wdrożonego sklepu. Przed przeprowadzeniem pełnego lokalnego procesu płatności skonfiguruj odizolowane adresy środowiska testowego i testowy webhook. Nie używaj produkcyjnych sekretów ani rzeczywistych danych klientów w prezentacji.

## Dokumentacja REST API

[![Rzeczywista dokumentacja Swagger — TeleFix API](docs/portfolio/swagger.jpg)](https://telefix.onrender.com/docs)

_Podgląd publicznej dokumentacji OpenAPI/Swagger. Zrzut z 19 grudnia 2026 r._

Protokół API jest opisany w [specyfikacji OpenAPI](docs/openapi.json). Endpointy wraz z rodzajem dostępu znajdują się w rozwijanej tabeli poniżej.

<details>
<summary><strong>Endpointy REST API</strong></summary>

| Metoda | Ścieżka | Zastosowanie | Dostęp |
| --- | --- | --- | --- |
| GET | `/health` | Stan procesu API | Publiczny |
| GET | `/catalog` | Ceny i dostępność | Publiczny |
| POST | `/quote-cart` | Kwota obliczona przez serwer | Publiczny |
| POST | `/create-checkout-session` | Rozpoczęcie płatności online | Publiczny |
| POST | `/confirm-checkout-session` | Weryfikacja płatności | Publiczny |
| POST | `/create-manual-order` | Zamówienie za pobraniem / odbiór | Publiczny |
| POST | `/create-skup-order` | Zgłoszenie skupu | Publiczny |
| POST | `/login` | Uwierzytelnienie administratora | Dane logowania |
| GET | `/orders` | Lista zamówień | Token Bearer |
| GET | `/admin/analytics` | Statystyki zbiorcze | Token Bearer |
| POST | `/admin/catalog` | Zmiana konfiguracji katalogu | Token Bearer |
| POST | `/status` | Aktualizacja statusu | Token Bearer |
| POST | `/webhook` | Zdarzenia płatności Stripe | Podpis Stripe |

Pełna [specyfikacja OpenAPI](docs/openapi.json) jest dostępna pod `/openapi.json`. [Swagger UI](https://telefix.onrender.com/docs) pełni funkcję dokumentacji do odczytu, a nie konsoli wysyłającej żądania produkcyjne.

</details>

<details>
<summary><strong>Struktura repozytorium</strong></summary>

```text
TeleFix/
├── server.js                # Uruchomienie i połączenie z bazą
├── src/
│   ├── app.js               # Fabryka aplikacji Express
│   ├── config/              # Walidacja środowiska
│   ├── controllers/         # Obsługa żądań
│   ├── routes/              # Endpointy REST
│   ├── middleware/          # Auth, limity, CORS i błędy
│   ├── models/              # Schematy MongoDB
│   ├── services/            # Logika biznesowa i adaptery
│   ├── templates/emails/    # Szablony maili transakcyjnych
│   └── validators/          # Walidacja danych wejściowych
├── pricing.js / payment.js  # Logika cen i płatności
├── catalog*.json            # Bazowe modele i warianty
├── docs/                    # OpenAPI i Swagger UI
├── tests/                   # Testy jednostkowe i integracyjne HTTP
├── .github/workflows/       # Ciągła integracja
└── telefix-gliwice/         # Kopia źródeł frontendu
```

</details>

## Wdrożenie i zakres eksploatacji

Render wdraża aplikację z gałęzi GitHub `main`, a OVH hostuje osobno przesyłany frontend. MongoDB przechowuje zamówienia, zmiany katalogu i oczekujące sesje płatności.

Obecny zakres ma jasno określone ograniczenia: wyceny skupu wymagają ręcznej oceny, a konfigurator napraw działa w przeglądarce i kieruje do kontaktu telefonicznego; aplikacja nie śledzi ilości magazynowych ani rezerwacji i nie wystawia etykiet przez API przewoźnika. Krótkie ponawianie maili nie jest trwałą kolejką, limity zapytań działają w obrębie procesu, a zaplanowane automatyczne kopie i zewnętrzny monitoring nie są włączone. Endpoint health sprawdza działanie procesu, nie gotowość wszystkich zależności. Pełne testy end-to-end na usługach testowych oraz niezależny audyt bezpieczeństwa pozostają odrębnymi etapami.

---

<div align="center">

**TeleFix · Rzeczywista platforma sklepu, skupu i serwisu smartfonów.**

[Odwiedź TeleFix](https://telefixgliwice.pl/) · [Zobacz API](https://telefix.onrender.com/docs) · [English version](README.md)

</div>

