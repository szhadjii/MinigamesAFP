# JÁTÉKGYŰJTEMÉNY

Rendszerterv

Műszaki terv a Játékgyűjtemény webalkalmazás rendszeréhez, amely nyolc játékot, felhasználókezelést, pontszámmentést, adminisztrációs API-t és LLM-mel generált játéktartalmat tartalmaz.

|  |  |
|---|---|
| **Projekt** | Játékgyűjtemény webalkalmazás (8 játék) |
| **Dokumentumverzió** | 1.4 |
| **Készítés dátuma** | 2026. december 13. |
| **Felhasználás** | Tantárgyi dokumentáció és beadás |
| **Csapatlétszám** | 4 fő |

A dokumentum célja: a Játékgyűjtemény webalkalmazás működésének, felépítésének és ellenőrizhető követelményeinek részletes, beadásra kész leírása. A leírás a megvalósított rendszer állapotát követi: a Python/Flask backend, az adatbázis, a tartalomgenerálás és a HTML/CSS/JS frontend működését, valamint az ismert korlátokat.

## 1. Projektcél és tervezési alapelvek

### 1.1 Célkitűzés

- A Játékgyűjtemény egy böngészőben futó webalkalmazás, amely nyolc játékot (Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső, Snake) fog össze egy közös, regisztrációhoz kötött főoldal mögött.
- A bejelentkezett felhasználók eredményei mentésre kerülnek (az Amőba, az Akasztófa, a Gépelős játék, a Kvíz, a Kő-papír-olló, a Számkitaláló és az Aknakereső esetén), és ezeknél a játékoknál megjelenik a legjobb három játékos listája (top 3). Összesített, a játékokon átívelő pontszám nincs.
- Az Amőba, a Gépelős játék és a Kő-papír-olló gépi ellenféllel játszható; az Amőba emellett helyi kétjátékos módot is kínál, ennek eredményét a rendszer nem menti az adatbázisba.
- Az Akasztófa szavait, a Gépelős játék szövegeit és a Kvíz kérdéseit nagy nyelvi modell (LLM, Google Gemini) generálja. A generált tartalom a szerver memóriájában tartott készletbe kerül, és onnan szolgálja ki a játékokat; LLM-hiba esetén beépített tartalék tartalom áll rendelkezésre.
- A Snake egy önálló, kizárólag a böngészőben futó játék: nincs backend része, nem ment pontot, és nincs hozzá ranglista; az oldal betöltésekor viszont ellenőrzi a bejelentkezést.
- Az Aknakereső háromféle nehézségi szinten játszható: az aknák elhelyezését, a mezők felfedését és a pontszámítást a backend végzi, a kliens csak a kész, számkódokkal leírt táblát kapja.
- A rendszer része egy adminisztrációs backend (REST API) felhasználók, eredmények és statisztikák kezelésére. Ehhez nem készült felület: a végpontok közvetlenül (pl. curl vagy Postman) hívhatók.
- A projekt a félév nagyobbik feladata, ezért a kliens-szerver felépítés, az adatbázis-kezelés, a felhasználókezelés, a külső szolgáltatás szolgáltatófüggetlen illesztése és a csapaton belüli munkamegosztás is értékelhető szempont.

### 1.2 Tervezési alapelvek

- Egyetlen központi Flask alkalmazás szolgálja ki a teljes rendszert (az API-t és a statikus frontendet is); minden játék saját Python modulban (Flask Blueprint) él, így a játékok egymástól függetlenül fejleszthetők és bővíthetők.
- A backend felelős a játéklogikáért, a pontszámításért és a jogosultságkezelésért; a frontend megjelenítésért és felhasználói interakcióért felel. Kivétel a Snake, amelynek teljes logikája a böngészőben fut.
- Az időmérést (gépelés) és az eredmények kiértékelését (kvízválasz, kő-papír-olló kör) a szerver végzi, hogy a pontszám ne legyen egyszerűen hamisítható. Ehhez nincs szükség folyamatos szerverkapcsolatra (WebSocket): a szerver a kérések időbélyegeiből számol. A gépelés időmérése a szöveg kiválasztása után kezdődik, így az LLM válaszideje nem számít bele.
- A frontend és a backend kommunikációja JSON alapú REST végpontokon keresztül történik.
- A pontot mentő játékok (Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső) csak bejelentkezett felhasználónak érhetők el, a jogosultságot a szerver minden védett kérésnél ellenőrzi (az Akasztófánál csak az indítás védett, a tipp és a segítség végpontja nem). A Snake backend oldalról nem kér bejelentkezést, a frontendjük viszont az oldal betöltésekor bejelentkezéshez köti őket (lásd 7.5).
- A játéktartalmat az LLM generálja, de a játékok nem közvetlenül hívják: a tartalom a szerver memóriájában tartott készletből érkezik, amelyet a rendszer háttérben tölt fel. Ha a készlet üres, a szerver szinkron generál, LLM-hiba esetén pedig a beépített tartalék tartalommal (fallback_content.json) szolgál ki. A generált tartalom nem kerül adatbázisba.
- Az LLM-szolgáltató (Google Gemini) a szolgáltatófüggetlen content_generator.py modulon keresztül érhető el, amely csak egy általános, OpenAI-kompatibilis kapcsolattól függ; a szolgáltató vagy a modell környezeti változókkal cserélhető.
- Új játék hozzáadása a meglévő struktúra átírása nélkül, egy új modullal és egy új oldallal megoldható.

### 1.3 Hatókör

| Hatókörben | Hatókörön kívül |
|---|---|
| Regisztráció, bejelentkezés, kijelentkezés | Adminisztrációs felület (frontend); az admin végpontok csak API-n keresztül használhatók |
| Nyolc játék: Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső, Snake | Hálózaton keresztüli, több gépes többjátékos mód |
| Gépi ellenfél az Amőbában, a Gépelős játékban és a Kő-papír-ollóban | Összesített (játékokon átívelő) pontszám vagy ranglista |
| LLM-mel generált játéktartalom (szó, gépelős szöveg, kvízkérdések) memóriabeli készlettel és tartalék tartalommal | Pontmentés és top 3 a Snake-nél (jelenleg nincs) |
| Pontszámok mentése és top 3 az Amőbánál, az Akasztófánál, a Gépelős játéknál, a Kvíznél, a Kő-papír-ollónál, a Számkitalálónál és az Aknakeresőnél | A generált tartalom tartós tárolása adatbázisban |
| Helyi kétjátékos Amőba (mentés nélkül) | Valós idejű szerverkapcsolat (WebSocket), szerveroldali játékciklus |
| Adminisztrációs API: felhasználók, eredmények, statisztika | Jelszó-visszaállítás e-mailben, e-mail cím megerősítése |
| Snake: böngészőben futó, egyjátékos játék (bejelentkezéshez kötött oldal) | Memóriajáték, Wordle-szerű szójáték, 2048 és további játékok (későbbi bővítés) |

## 2. Felhasználók és rendszerkörnyezet

### 2.1 Szerepkörök

| Szerepkör | Cél | Hozzáférés |
|---|---|---|
| Vendég (nem bejelentkezett) | Regisztráció és bejelentkezés | Főoldal, regisztrációs és bejelentkezési oldal; a játékok és a ranglisták nem érhetők el (a játékoldalak átirányítanak a bejelentkezésre) |
| Játékos (regisztrált felhasználó) | Játék, eredmények mentése, ranglisták megtekintése | Mind a nyolc játék, a saját eredmények és a játékonkénti top 3 |
| Admin | A rendszer felhasználóinak, eredményeinek és statisztikáinak kezelése | Minden játékos funkció, valamint az adminisztrációs API (felhasználók, eredmények, statisztika); felülete nincs |

A szerepkört a users tábla role mezője tárolja (player vagy admin). Az első indításkor a seed.py létrehoz egy admin fiókot, amelynek adatai környezeti változóból érkeznek (ADMIN_USERNAME, ADMIN_PASSWORD). A letiltott felhasználó (is_active hamis) nem tud bejelentkezni, meglévő munkamenete a következő kérésnél érvényét veszti.

### 2.2 Futási környezet

- Kliens: modern böngésző (Chrome, Firefox, Edge), JavaScript és fetch API támogatással.
- Szerver: helyi fejlesztői környezet (localhost, 5000-es port), Python 3 futtatókörnyezet, Flask keretrendszer; a statikus frontendet is a Flask szolgálja ki.
- Adatbázis: helyi SQLite fájl, külön adatbázis-szerver telepítése nélkül.
- Külső szolgáltatás: Google Gemini API, OpenAI-kompatibilis végponton keresztül (modell: gemini-3.5-flash-lite). A beállítások (szolgáltató, végpont, modell, API-kulcs, időkorlát, próbálkozások száma) a Backend/.env fájlban vannak (minta: env.example); a kulcs nem kerül a repositoryba. Internetkapcsolat csak a tartalom generálásához kell; anélkül a tartalék tartalom működik.
- Fejlesztőeszközök: JetBrains PyCharm, VS Code.
- Verziókezelés és feladatkövetés: Git és GitHub (külön Backend és Frontend mappával), a feladatok követése Kanban táblán.

### 2.3 Minőségi célok

| Terület | Mérhető cél |
|---|---|
| Használhatóság | Egy lépés, tipp vagy válasz egyetlen művelettel megtehető, azonnali vizuális visszajelzéssel; mind a nyolc játék ugyanabból a főoldalról érhető el. |
| Megbízhatóság | Érvénytelen kérés (foglalt mező, befejezett játékra érkező lépés, kétszer beküldött eredmény) nem módosítja a játékállapotot és nem hoz létre pontszámot. |
| Rendelkezésre állás | Az LLM-szolgáltatás kiesése nem akadályozza a játékot: a rendszer a készletből, szükség esetén a beépített tartalék tartalomból szolgál ki. A tartalék tartalom mennyisége véges, ezért hosszabb LLM-kiesés alatt ismétlődhet (a Kvíz tartalékból egy futás alatt csak egyszer játszható végig). |
| Biztonság | A jelszavak csak hash-elve tárolódnak; a védett és az admin végpontok jogosultságát a szerver minden kérésnél ellenőrzi; az API-kulcs és a titkos kulcsok .env fájlban vannak, nem a repositoryban; a kvíz helyes válasza a megválaszolásig nem jut el a klienshez; a letiltott fiók nem tud belépni. |
| Teljesítmény | A legtöbb API-hívás válaszideje localhoston 200 ms alatt marad. Az LLM-es játékok indítása a készletből gyors; ha a készlet üres, a szinkron generálás ideje az LLM válaszától függ (időkorlát: alapértelmezés 20 másodperc, legfeljebb 3 próbálkozás). Az amőba gépi ellenfelének lépése 5×5-ös táblán is 2 másodpercen belül megszületik. |
| Karbantarthatóság | Minden játék külön modul (Blueprint); a közös részek (felhasználók, pontszámok, játékállapot, tartalomgenerálás) elkülönülnek. |
| Bővíthetőség | Új játék, új nehézségi szint, másik LLM-szolgáltató vagy modell a meglévő struktúra jelentős átírása nélkül hozzáadható. |

## 4. Adatmodell és adatbázis

### 4.1 Entitások

| Tábla | Fő mezők | Feladat |
|---|---|---|
| users | id, username (egyedi, 3–20 karakter), password_hash, role (player / admin), is_active, created_at | Felhasználói fiókok, szerepkörök és a letiltás |
| scores | id, user_id, game, points, difficulty, details, created_at | Mentett eredmények játékonként; a details a játékspecifikus adatokat (pl. WPM, pontosság, helyes válaszok száma, tippek száma, kör-eredmények) tárolja |
| game_sessions | id, user_id, game, state, started_at, finished_at, status | A folyamatban lévő játékok szerveroldali állapota (pl. gondolt szám, a gépelős szöveg, a kvízkérdések helyes válaszokkal, kő-papír-olló állás, az aknakereső aknái, felfedett mezői és zászlói, időbélyeg) |

Kapcsolatok: egy felhasználóhoz több pontszám és több játékállapot tartozik (egy-több kapcsolat). A generált tartalom (szó, szöveg, kvízkérdések) nem adatbázistáblában van: a memóriabeli készletből érkezik, és a játékmenet állapotába kerül. A models.py tartalmaz words, typing_texts és quiz_questions táblákat is, de a játékok ezeket jelenleg nem használják. Az Akasztófa játékállapota nem a game_sessions táblában, hanem a szerver memóriájában él.

### 4.2 Pontozási szabályok

| Játék | Pont számítása | Mentés | Top 3 alapja |
|---|---|---|---|
| Amőba (gép ellen) | Győzelem 1 pont, vereség és döntetlen 0 pont | Minden befejezett játék után | A felhasználó győzelmeinek összege |
| Amőba (két játékos) | A győzelmeket a rendszer csak a bejelentkezett felhasználó szerveroldali munkamenetében (Flask session) számolja | Nem mentődik az adatbázisba | Nem része a ranglistának |
| Akasztófa | Győzelemnél a backend a hibák számából számol pontot (0 hiba: 100, 1: 80, 2: 60, 3: 40, 4: 20, 5: 10); vereségnél 0 | Minden befejezett kör után | Legjobb egyedi eredmény |
| Gépelős játék | A gépelési sebesség (WPM) és a pontosság szorzata, egészre kerekítve | Csak a gép elleni mód befejezett köre; gyakorló módban nem mentődik | Legjobb egyedi eredmény |
| Kvíz | A helyes válaszok száma a 10 kérdésből (0–10) | Befejezett játék után | Legjobb egyedi eredmény |
| Kő-papír-olló | A meccs 5 körös: a nyert kör 10, a döntetlen 3, a vesztett kör 0 pont; a meccs pontja a körök összege (0–50) | Befejezett meccs után | Legjobb egyedi eredmény |
| Számkitaláló | pont = max(1, alap − (tippek száma − 1) × lépés); könnyű: alap 60, lépés 5; közepes: 100 és 8; nehéz: 200 és 12 | Befejezett játék után | Legjobb egyedi eredmény (nehézségi szint megadásakor szintenként) |
| Aknakereső | Győzelemnél max(1, alappont − eltelt másodpercek), az alappont könnyű szinten 60, közepesen 150, nehéz szinten 400; vereségnél 0 | Befejezett játék után (győzelem és vereség is) | Legjobb egyedi eredmény, nehézségi szintenként külön lista |
| Snake | 10 pont minden megevett ételért; a végén csak megjelenik | Nem mentődik | Nincs top 3 |

Összesített pontszám nincs: az eredményeket a rendszer játékonként menti és jeleníti meg. Azonos pontszámnál a ranglistán a felhasználónevek betűrendje dönt.

### 4.3 Tárolási stratégia

A tartós adatok (felhasználók, pontszámok) SQLite adatbázisban tárolódnak, az SQLAlchemy-n keresztül. A folyamatban lévő játékok állapota a game_sessions táblában él (az Akasztófa kivételével), felhasználónként és játékonként; az LLM-es játékoknál a kiválasztott szöveg vagy a kvízkérdések (a helyes válaszokkal) is ebben az állapotban vannak. A generált játéktartalom készlete a szerver memóriájában él, ezért a szerver újraindításakor üres, és újra feltöltődik; a beépített tartalék tartalom addig is használható. A szerver leállítása után a mentett eredmények megmaradnak. A kétjátékos amőba győzelemszámlálója a Flask munkamenetben van, az adatbázisba nem kerül. A táblákat az alkalmazás az első indításkor automatikusan létrehozza.

### 5. Komponens és szolgáltatástervezés

#### 5.1 Modulok felelőssége

| Fájl / modul | Felelősség | Fő elemek |
|---|---|---|
| app.py | Flask alkalmazás összeállítása | Blueprintek regisztrálása, konfiguráció, adatbázis inicializálása, a statikus frontend kiszolgálása |
| models.py | Adatmodell | User, Score, GameSession osztályok (valamint a jelenleg nem használt Word, TypingText, QuizQuestion) |
| auth.py | Hitelesítés | Regisztráció, bejelentkezés, kijelentkezés, bejelentkezést és admin jogot ellenőrző dekorátorok |
| admin.py | Adminisztrációs API | Felhasználók listázása, szerepkör és letiltás módosítása, törlés; eredmények listázása és törlése; statisztika |
| seed.py | Kezdőadatok | Az admin fiók létrehozása az első indításkor |
| Games/tictactoe.py | Amőba | Tábla, lépés-validálás, győzelmi és döntetlen feltételek, gépi ellenfél (könnyű, közepes, nehéz) |
| Games/hangman.py | Akasztófa | Szó kérése a készletből, tipp és segítség kiértékelése, hibaszámlálás (állapot a szerver memóriájában) |
| Games/typing_game.py | Gépelős játék | Szövegválasztás, szerveroldali időmérés, sebesség és pontosság számítása, gépi ellenfél |
| Games/quiz.py | Kvíz | Kérdések kérése a készletből, válaszlehetőségek keverése, válasz kiértékelése |
| Games/rock_paper_scissors.py | Kő-papír-olló | Gép választásának sorsolása, kör és meccs kiértékelése, állás kezelése |
| Games/number_guess.py | Számkitaláló | Szám sorsolása, tipp kiértékelése, pontszámítás |
| Games/minesweeper.py | Aknakereső | Táblák és aknák kezelése, az első felfedéskor történő aknasorsolás, felfedés és zászlózás, időmérés, pontszámítás |
| scores.py | Pontszámok | Eredmény mentése, top 3 lekérdezése, saját eredmények |
| game_sessions.py | Játékállapot-kezelés | A folyamatban lévő játékok állapotának kezelése (aktív, befejezett, megszakított), a pont mentése a játék lezárásával |
| content_pool.py | Tartalomkészlet | Memóriabeli készlet szavakhoz, szövegekhez és kvízkérdésekhez, háttérben történő feltöltés, a legutóbb használt elemek kizárása, tartalék tartalom |
| content_generator.py | Tartalomgenerálás | Szolgáltatófüggetlen LLM-kapcsolat, kérés összeállítása, válasz feldolgozása és ellenőrzése, időkorlát és újrapróbálás |
| fallback_content.json | Tartalék tartalom | Beépített szavak, szövegek és kvízkérdések LLM nélküli működéshez |
| Frontend (HTML/CSS/JS) | Megjelenés és interakció | Főoldal, regisztrációs és bejelentkezési oldal, játékonkénti oldal és script (pl. rps.js, minesweeper.js, snake.js), közös stíluslap és téma |

#### 5.2 API végpontok

| Végpont | Metódus | Feladat |
|---|---|---|
| /auth/register | POST | Új felhasználó regisztrálása (felhasználónév, jelszó) |
| /auth/login | POST | Bejelentkezés, munkamenet létrehozása |
| /auth/logout | POST | Kijelentkezés |
| /auth/me | GET | A bejelentkezett felhasználó adatai |
| /tictactoe/new-game | POST | Új játék indítása (mód: gép ellen vagy két játékos, tábla mérete, gépi nehézségi szint) |
| /tictactoe/turn | POST | Lépés fogadása és validálása; gép elleni módban a gépi válaszlépés visszaadása, befejezéskor a pont mentése |
| /tictactoe/state | GET | Az aktuális tábla és játékállapot lekérdezése |
| /api/hangman/start | POST | Új játék indítása (nehézségi szint paraméterrel), szó kérése a készletből, a szó hosszának visszaadásával |
| /api/hangman/guess | POST | Betűtipp kiértékelése (sessionId és letter paraméterrel), hibák és állapot visszaadása |
| /api/hangman/hint | POST | Segítség: egy még fel nem fedett betű felfedése hibapont nélkül |
| /typing/start | POST | Kör indítása: szöveg kiválasztása, kezdési időbélyeg rögzítése, gép elleni módban a bot sebességének visszaadása |
| /typing/finish | POST | A begépelt szöveg fogadása, idő és pontosság számítása, győztes eldöntése, eredmény mentése (gép elleni módban) |
| /quiz/start | POST | Új játék indítása, 10 kérdés kiválasztása, az első kérdés visszaadása |
| /quiz/current | GET | A folyamatban lévő kvíz aktuális kérdésének lekérdezése |
| /quiz/answer | POST | Válasz kiértékelése, a helyes válasz és a következő kérdés visszaadása, befejezéskor a pont mentése |
| /rps/start | POST | Új, 5 körös kő-papír-olló meccs indítása |
| /rps/current | GET | A folyamatban lévő meccs állásának lekérdezése |
| /rps/play | POST | Egy kör lejátszása: a játékos és a gép választása, a kör és a meccs állása, befejezéskor a pont mentése |
| /number/start | POST | Új játék indítása, szám sorsolása a nehézségi szintnek megfelelő tartományból |
| /number/current | GET | A folyamatban lévő játék állapotának lekérdezése |
| /number/guess | POST | Tipp kiértékelése (kisebb / nagyobb / talált), találatkor a pont mentése |
| /minesweeper/start | POST | Új játék indítása a választott nehézségi szinten (tábla méret és aknák száma a szinttől függ) |
| /minesweeper/current | GET | A folyamatban lévő játék állapotának lekérdezése |
| /minesweeper/reveal | POST | Egy mező felfedése (sor, oszlop); az első felfedéskor az aknák sorsolása; befejezéskor a pont mentése |
| /minesweeper/flag | POST | Zászló ki- és bekapcsolása egy mezőn |
| /scores/top | GET | Egy játék top 3 eredménye (paraméter: game, opcionálisan difficulty a szintenkénti listához) |
| /scores/me | GET | A bejelentkezett felhasználó saját eredményei |
| /admin/users | GET | Felhasználók listázása (csak admin) |
| /admin/users/<id> | PATCH, DELETE | Szerepkör módosítása, letiltás és visszaengedés, törlés (csak admin) |
| /admin/scores | GET, DELETE | Eredmények listázása (játék és felhasználó szerint szűrhető); egy eredmény vagy egy játék összes eredményének törlése (csak admin) |
| /admin/stats | GET | Statisztika: játékonkénti játékszám, játékosok, átlagos és legjobb eredmény; felhasználók száma (csak admin) |

#### 5.3 Játéklogika és számított értékek

| Játék | Játéklogika és működés |
|---|---|
| Amőba | A tábla N×N mátrix (3×3 vagy 5×5). Győzelemhez 3×3-on 3, 5×5-ön 4 egymás melletti azonos jel kell. Minden érvényes lépés után a backend sorok, oszlopok és átlók vizsgálatával ellenőrzi a győzelmet. Döntetlen áll fenn, ha a tábla betelt és nincs győztes. Gép elleni módban a játékos az X és ő kezd. |
| Amőba – gépi ellenfél | Könnyű szinten véletlen szabad mezőre lép; közepes szinten nyerni próbál, az ellenfél nyerését blokkolja, egyébként a középre vagy a saját jelei mellé lép; nehéz szinten felismeri a nyerő és blokkoló lépéseket, a többi mezőt heurisztikus szakaszpontozással értékeli, és a legjobb mezőt választja. |
| Akasztófa | Induláskor a szerver szót kér a készletből. A szó hossza a nehézségi szinttől függ (könnyű: 4–6, közepes: 7–9, nehéz: 10–14 betű; alapértelmezés: közepes). A frontendnek csak a szó hosszát és az eltalált betűk helyét adja vissza. A hibás tippek száma 6-ra korlátozott, a határ elérésekor a játék véget ér. A segítség egy fel nem fedett betűt tár fel hibapont nélkül. |
| Gépelős játék | A /typing/start szöveget választ a készletből (a szöveg hossza véletlenszerűen könnyű, közepes vagy nehéz: kb. 75, 150, illetve 250 karakter), majd a szerver időbélyeggel rögzíti a kezdést. A /typing/finish a szerver idejéből kiszámítja az eltelt időt, a gépelési sebességet (WPM = karakterek száma / 5 / eltelt percek) és a pontosságot (karakterenként a célszöveghez viszonyítva). |
| Gépelős játék – gépi ellenfél | A bot sebessége a nehézségi szinttől függ (lassú: 25, közepes: 45, gyors: 70 WPM), körönként ±10%-os ingadozással. A szerver a szöveg hosszából kiszámolja a bot befejezési idejét, és az összehasonlítás alapján dönt a győztesről. A frontend a bot haladását az eltelt időből és a sebességből jeleníti meg, a végeredményt viszont mindig a szerver állapítja meg. Gyakorló módban nincs bot, az eredmény nem mentődik. |
| Kvíz | A szerver 10 különböző kérdést kér a készletből (alapértelmezett nehézség: közepes). A kliens a kérdést és a négy válaszlehetőséget kapja meg, a szerver a válaszlehetőségek sorrendjét megkeveri. A helyes választ nem küldi el előre; a kiértékelést a backend végzi, és csak a válasz beérkezése után adja vissza a helyes választ. A pont a helyes válaszok száma. |
| Kő-papír-olló | A meccs 5 körös. A játékos választását a kliens küldi, a gép választását a szerver egyenletes véletlennel sorsolja. A kő üti az ollót, az olló a papírt, a papír a követ. A nyert kör 10, a döntetlen 3, a vesztett kör 0 pontot ér, és a döntetlen kör is az 5 kör egyike. A meccs pontja a körök pontjainak összege. |
| Számkitaláló | A szerver sorsolja és tárolja a gondolt számot a nehézségi szintnek megfelelő tartományból (könnyű: 1–50, közepes: 1–100, nehéz: 1–1000). Minden tippre kisebb / nagyobb / talált választ ad, számolja a tippeket, és a pont a tippek számából adódik. |
| Aknakereső | Három szinttel rendelkezik: könnyű 5×5 (6 akna), közepes 7×7 (17 akna), nehéz 9×9 (40 akna). Az aknákat az első felfedéskor sorsolja a szerver úgy, hogy az első mező és szomszédai biztosan aknamentesek legyenek. A kliens a kész táblát számkódokkal kapja meg. A 0 szomszédos aknás mező felfedése a szomszédokra is továbbterjed. A győzelem feltétele az összes aknamentes mező felfedése, aknára lépés vereség. |
| Snake | A böngészőben, 20×20-as rácson futó játék. A kígyó 100 ms-onként lép, nyilakkal vagy WASD billentyűkkel irányítható. A fal vagy a saját test elérése véget vet a játéknak. Minden megevett étel 10 pontot ér. A játék nem kommunikál a szerverrel, de a játékoldal betöltéskor ellenőrzi a bejelentkezést. |

#### 5.4 Hibakezelés és visszajelzés

| Eset | Működés |
|---|---|
| Bejelentkezés nélküli kérés | A védett végpontokon a backend 401 hibaüzenettel utasítja el a kérést. Az admin végpontok ugyanezt az üzenetet adják akkor is, ha a felhasználó nem admin. |
| Érvénytelen kérés | Foglalt mező, tartományon kívüli koordináta vagy tipp, érvénytelen válasz- vagy választássorszám, illetve befejezett játékra érkező lépés esetén a backend hibaüzenetet ad vissza, a játékállapot pedig nem változik. |
| Pontszám mentése | Egy játékmenethez pontszám csak egyszer, a befejezéskor menthető. A lezárt játékra érkező további kérést a szerver elutasítja. |
| Regisztrációs és bejelentkezési hibák | Foglalt vagy szabálytalan hosszúságú felhasználónév, illetve túl rövid jelszó esetén érthető hibaüzenet érkezik. Hibás bejelentkezésnél a rendszer nem árulja el, hogy a felhasználónév vagy a jelszó volt hibás. |
| LLM-hiba | Nem elérhető szolgáltatás, túlterheltség, kvótakorlát, időtúllépés, hiányzó kulcs vagy érvénytelen válasz esetén a generáló legfeljebb három próbálkozásig újrapróbálkozik, majd a beépített tartalék tartalomra vált. |
| Tartalék tartalom hiánya | Csak akkor jelenik meg 503-as hibaüzenet, ha a készlet és a tartalék tartalom sem elegendő (például a kvíz tartalékából egy futás alatt csak egyszer lehet játszani). |
| Hálózati vagy szerverhiba | A frontend felhasználóbarát hibaüzenetet jelenít meg a konzolhiba helyett. |

# 6. Folyamatok és állapotátmenetek

## 6.1 Regisztráció és bejelentkezés

| Lépés | Folyamat |
|---|---|
| 1. | A vendég megnyitja a regisztrációs oldalt, és megadja a felhasználónevét (3–20 karakter) és a jelszavát (legalább 8 karakter). |
| 2. | A frontend POST kérést küld az `/auth/register` végpontra. |
| 3. | A backend ellenőrzi, hogy a felhasználónév szabad-e, és az adatok megfelelnek-e a szabályoknak, majd a jelszó hash-ét elmenti a users táblába. |
| 4. | A felhasználó bejelentkezik (`/auth/login`); sikeres hitelesítés után a backend munkamenetet hoz létre. |
| 5. | A frontend a főoldalra irányít, ahol a nyolc játék és (a pontot mentő játékoknál) a top 3 látható. |

## 6.2 Játékmenet általános lefolyása

| Lépés | Folyamat |
|---|---|
| 1. | A bejelentkezett felhasználó a főoldalon kiválasztja a játékot és a beállításait (pl. nehézségi szint, tábla mérete). |
| 2. | A frontend a játék start végpontját hívja; a backend létrehozza az aktív játékállapotot a game_sessions táblában, és visszaadja a kezdő adatokat. |
| 3. | A felhasználó lép, tippel, válaszol vagy választ; a frontend minden műveletet a megfelelő végpontra küld, a backend validálja és kiértékeli. |
| 4. | A játék befejezésekor a backend kiszámolja a pontot, elmenti a scores táblába, lezárja az aktív játékállapotot, és visszaadja az eredményt. |
| 5. | A frontend megjeleníti az eredményt és a frissített top 3-at, majd új játékot kínál fel. |

## 6.3 Amőba gép ellen és két játékos módban

| Lépés | Folyamat |
|---|---|
| 1. | Új játék indításakor a felhasználó kiválasztja a módot (gép ellen vagy két játékos), a tábla méretét és gép elleni módban a nehézségi szintet. |
| 2. | A felhasználó lépése után a backend validálja a lépést, és kiértékeli a győzelmi és döntetlen feltételeket. |
| 3. | Ha a játék folytatódik, gép elleni módban a gépi ellenfél kiszámítja és végrehajtja a lépését; a válasz mindkét lépést tartalmazza. |
| 4. | Befejezéskor a rendszer győzelem esetén 1 pontot, vereségnél vagy döntetlennél 0 pontot ment. |
| Kétjátékos mód | A két játékos felváltva lép ugyanazon a gépen; az eredményt a rendszer nem menti az adatbázisba, a győzelmek számát csak a felhasználó szerveroldali munkamenete tartja nyilván. |

## 6.4 Gépelős kör

| Lépés | Folyamat |
|---|---|
| 1. | A játékos kiválasztja a módot (gép ellen vagy gyakorlás) és a nehézségi szintet, majd elindítja a kört. |
| 2. | A szerver kiválaszt egy szöveget a készletből, utána rögzíti a kezdési időt, és gép elleni módban visszaadja a bot sebességét. |
| 3. | A játékos begépeli a szöveget; a frontend élő visszajelzést ad (helyes és hibás karakterek, a bot haladása). |
| 4. | Befejezéskor a frontend elküldi a begépelt szöveget; a szerver az eltelt időből és a pontosságból kiszámolja az eredményt, gép elleni módban eldönti a győztest, és elmenti a pontot (gyakorló módban nem ment). |

## 6.5 Kvíz

| Lépés | Folyamat |
|---|---|
| 1. | A játékos új kvízt indít; a szerver 10 különböző kérdést választ a készletből. |
| 2. | A frontend megjeleníti az első kérdést és a négy válaszlehetőséget (a helyes válasz nélkül). |
| 3. | A játékos kiválaszt egy választ; a frontend elküldi a `/quiz/answer` végpontra. |
| 4. | A szerver kiértékeli a választ, visszaadja, hogy helyes volt-e, melyik a helyes válasz, és a következő kérdést. |
| 5. | A tizedik válasz után a szerver pontként elmenti a helyes válaszok számát, és visszaadja az eredményt. |

## 6.6 Kő-papír-olló meccs

| Lépés | Folyamat |
|---|---|
| 1. | A játékos új meccset indít; a meccs 5 körös, az állás 0 pont. |
| 2. | A játékos választ (kő, papír vagy olló); a frontend elküldi a `/rps/play` végpontra. |
| 3. | A szerver sorsolja a gép választását, kiértékeli a kört (nyert 10, döntetlen 3, vesztett 0 pont), és frissíti az állást. |
| 4. | A frontend megjeleníti a két választást, a kör eredményét és az új állást. |
| 5. | Az ötödik kör után a meccs véget ér, a körök pontjainak összege mentődik. |

## 6.7 Tartalom előállítása az LLM-es játékokhoz

| Lépés | Folyamat |
|---|---|
| 1. | A játékos elindít egy LLM-es játékot (Akasztófa, Gépelős játék vagy Kvíz). |
| 2. | A játékmodul a készletből kér tartalmat; ha a készlet a küszöb alá csökkent, a háttérben új köteg generálása indul. |
| 3. | Ha a készlet nem elég, a szerver szinkron generál az LLM-mel (időkorlát és legfeljebb 3 próbálkozás). |
| 4. | A válasz ellenőrzése után az érvényes tartalom a készletbe, illetve a játékmenet állapotába kerül, és a játék elindul. |
| 5. | LLM-hiba esetén a rendszer a beépített tartalék tartalomból szolgál ki; ha az sem elég, a játék nem indul el, és hibaüzenet jelenik meg. |

## 6.8 Snake

| Lépés | Folyamat |
|---|---|
| 1. | A játékos megnyitja a Snake oldalát, és a Start gombbal elindítja a játékot. |
| 2. | A böngészőben futó játékciklus 100 ms-onként léptet; a játékos nyilakkal vagy WASD billentyűkkel irányít. |
| 3. | Az étel megevése 10 pontot ér, és a kígyó nő. |
| 4. | Ha a kígyó falnak vagy saját testének ütközik, a játék véget ér, és megjelenik az elért pontszám. |
| 5. | A játékos az Újra gombbal új játékot indíthat. Semmi nem kerül a szerverre. |

## 6.9 Aknakereső

| Lépés | Folyamat |
|---|---|
| 1. | A játékos kiválasztja a nehézségi szintet, és új játékot indít; a szerver üres, minden mezőt rejtett táblát küld, az aknák helye még nincs sorsolva. |
| 2. | Az első mező felfedésekor a szerver sorsolja az aknákat (az első mező és a szomszédai aknamentesek), elindítja az időmérést, és felfedi a mezőt. |
| 3. | A játékos felfedi a mezőket, vagy zászlót tesz rájuk (jobb gombbal vagy zászló móddal); a szerver minden lépés után a kész táblát küldi vissza. |
| 4. | Ha a játékos aknára lép, a játék vereséggel ér véget, 0 pont mentődik. Ha az összes aknamentes mező fel van fedve, győzelem: a pont max(1, alappont − eltelt másodpercek). |
| 5. | A játék végén a tábla minden aknát megmutat, a felület kiírja az időt és a pontot, és megjeleníti az adott nehézségi szint top 3 listáját. |

## 6.10 Állapotátmenetek

| Forrás állapot | Cél állapot | Eredmény |
|---|---|---|
| Nincs aktív játék | Folyamatban | A játék indul, a szerver létrehozza az aktív játékállapotot. |
| Folyamatban | Befejezett (győzelem / vereség / döntetlen) | A szerver kiértékeli az eredményt, menti a pontot és lezárja az állapotot. |
| Folyamatban | Megszakított | Új játék indításakor vagy kijelentkezéskor az előző állapot pontszám nélkül lezárul. |
| Befejezett | Új játék | Az újrajátszás gombra új aktív játékállapot jön létre. |

## 6.11 Nézetállapotok

| Nézet | Megjelenés és működés |
|---|---|
| Vendég nézet | Regisztrációs és bejelentkezési oldal, a pontot mentő játékok nem érhetők el. |
| Főoldal | A nyolc játék listája és a pontot mentő játékok top 3-a. |
| Folyamatban lévő játék | A játékfelület és az aktuális állapot (idő, hibák, tippek száma, állás, soron következő játékos, aktuális kérdés). |
| Játék vége | Az eredmény és a szerzett pont megjelenítése, új játék lehetősége. |
| Hibaállapot | Érvénytelen művelet vagy sikertelen tartalomgenerálás esetén rövid hibaüzenet. |

# 7. Minőség, tesztelés és továbbfejlesztés

### 7.1 Nem funkcionális követelmények

| Követelmény | Leírás |
|---|---|
| Karbantarthatóság | A játékok külön modulokban élnek, a közös részek elkülönülnek, a frontend és a backend közös API-szerződéssel dolgozik. |
| Tesztelhetőség | A játéklogikai modulok a végpontokon keresztül (curl vagy Postman) is kipróbálhatók; a tartalomgenerálás kézzel megadott (hamis) LLM-válaszokkal is kipróbálható, valódi API-hívás nélkül. |
| Biztonság | A jelszavak hash-elve tárolódnak, a jogosultságot a szerver ellenőrzi, a pont csak szerveroldali kiértékelés után mentődik, az API-kulcs nem kerül a repositoryba. |
| Teljesítmény | Localhost futtatás mellett a legtöbb válaszidő érzékelhetetlen; az LLM-es játékok indítása a készletből gyors. |
| Használhatóság | Minden műveletre azonnali, egyértelmű vizuális visszajelzés érkezik. |

### 7.2 Tesztelési terv (összefoglaló)

| Tesztelt modul | Ellenőrzési szempontok |
|---|---|
| Amőba | Győzelmi kombinációk 3×3 és 5×5-ös táblán, érvénytelen lépések, döntetlen, a gépi ellenfél soha nem lép foglalt mezőre, mindhárom nehézségi szint, a két játékos mód győzelemszámlálója. |
| Akasztófa | Helyes és hibás tippek, hibahatár, a segítség, győzelem és vereség, a szó nem jut el a klienshez a játék végéig. |
| Gépelős játék | Sebesség- és pontosságszámítás, szerveroldali időmérés, szélsőségesen gyors eredmény és dupla beküldés elutasítása, a gépi ellenfél elleni győztes eldöntése, a gyakorló mód nem ment. |
| Kvíz | 10 különböző kérdés, a helyes válasz nem jut el a klienshez a válaszig, helyes és helytelen válasz kiértékelése, pontszámítás, kétszer megválaszolt kérdés elutasítása. |
| Kő-papír-olló | Mind a 9 választáspár kiértékelése, 5 körös meccs, a pontozás (10 / 3 / 0), érvénytelen választás elutasítása, pont mentése. |
| Számkitaláló | Tippek kiértékelése, pontszámítás a tippek számából mindhárom szinten, határesetek. |
| Aknakereső | Mindhárom nehézségi szint, az első lépés biztonsága, a 0 szomszédos aknás mezők kiterjedése, zászlózás, aknára lépés, győzelem és pontszámítás, érvénytelen koordináta elutasítása, top 3 szintenként. |
| Snake | Bejelentkezés-ellenőrzés, indítás, irányítás, ételevés és pontszámítás, ütközés fallal és saját testtel, újraindítás. |
| Tartalomgenerálás | Valódi szolgáltatóval és kézzel megadott, hamis LLM-válaszokkal: hibás JSON és érvénytelen tétel kiszűrése, az ellenőrzési szabályok, LLM-hiba (hiányzó kulcs, kapcsolat nélkül) esetén a tartalék tartalom használata, a készlet feltöltése. |
| Felhasználókezelés és jogosultság | Regisztráció (foglalt név, rövid jelszó), hibás bejelentkezés, letiltott fiók, védett és admin végpontok elérése jogosultság nélkül, az admin végpontok működése. |
| Pontszámok | Mentés csak befejezett játék után, a top 3 helyes sorrendje, a kétjátékos amőba eredményének nem mentése. |

**Tesztelés módja és dokumentálása**

| Szempont | Leírás |
|---|---|
| Tesztelés módja | A tesztelés kézi: böngészőben végigjátszott forgatókönyvek és a böngészőn kívüli API-hívások (curl vagy Postman). |
| Hibák dokumentálása | A talált hibák a Bugriportban szerepelnek. |
| Eredmények dokumentálása | A tesztelés eredményei a Tesztelési jegyzőkönyvben szerepelnek. |

### 7.3 Kockázatok

| Kockázat | Hatás | Kezelés |
|---|---|---|
| A csapattagok eltérő tapasztalata API- és adatbázis-fejlesztésben | Csúszás, félreértések a backend és a frontend határán | Közös API-dokumentáció, egyeztetett JSON-formátum és közös adatmodell. |
| Nyolc játék, tartalomgenerálás és több fejlesztő egyidejű munkája | Nem egységes megvalósítás (pl. a Snake nem illeszkedik a pontmentéshez). | A közös alap (felhasználók, pontszámok, játékállapot) használata minden játéknál; a hiányosságok az ismert korlátok között szerepelnek (7.5). |
| Pontszám-hamisítás | Torzított ranglista | Szerveroldali időmérés és kiértékelés, érvénytelen értékek elutasítása. |
| Az LLM-szolgáltatás elérhetősége és korlátai (túlterheltség, 503-as hibák, ingyenes keret kérésszám-korlátja, késleltetés) | Az LLM-es játékok tartalma nem frissül, vagy lassan indulnak. | Memóriabeli készlet háttérben történő feltöltéssel, időkorlát és legfeljebb 3 próbálkozás, beépített tartalék tartalom; a modell és a szolgáltató .env fájlból cserélhető. |
| Az LLM hibás vagy nem megfelelő tartalmat ad (pl. téves kvízválasz, értelmetlen szó) | Rossz játékélmény, igazságtalan pontszám | Formai ellenőrzés a válasz feldolgozásakor; a ténybeli helyességet nem lehet automatikusan ellenőrizni, ez ismert korlát. |
| A tartalék tartalom véges, és a készlet memóriában él | LLM nélkül a tartalom gyorsan kimerül (a Kvíz egy futás alatt egyszer játszható). | A szolgáltatás elérhetőségének ellenőrzése a bemutató előtt, a tartalék bővíthetősége. |
| Az admin fiók alapértelmezett adatai és a titkos kulcsok nem megfelelő kezelése | Jogosulatlan hozzáférés | Az admin adatok és a kulcsok a .env fájlból érkeznek, a .env nem kerül a repositoryba. |
| Az adatbázis felépítésének menet közbeni változása | Átírások, adatvesztés | A séma korai rögzítése és közös felülvizsgálata. |
| Böngésző-kompatibilitási eltérés | Eltérő megjelenés vagy hibás működés | Tesztelés több gyakori böngészőben (Chrome, Firefox, Edge). |

### 7.4 Roadmap

| Tervezett továbbfejlesztés | Leírás |
|---|---|
| Adminisztrációs felület | Adminisztrációs felület kialakítása az admin végpontokhoz. |
| Snake pontmentése | Pontmentés és top 3 ranglista kialakítása a Snake játékhoz. |
| Tartalomkezelés fejlesztése | A generált tartalom tartós tárolása és bővebb tartalék tartalom biztosítása. |
| További játékok | Új játékok hozzáadása (pl. Memóriajáték, Wordle-szerű szójáték, 2048). |
| Összesített ranglista | A játékok eredményeit összesítő ranglista kialakítása. |
| Jelszó-visszaállítás | Jelszó-visszaállítás biztosítása e-mailen keresztül. |
| Többjátékos mód | Hálózaton keresztüli többjátékos mód kialakítása. |

### 7.5 Ismert korlátok

| Korlát | Leírás |
|---|---|
| Snake pontmentése és ranglistája | A Snake kizárólag a böngészőben fut: nem ment pontot, nincs ranglistája (a főoldali top 3 doboza ezért hibaüzenetet mutat), és csak a frontend védi bejelentkezéssel. |
| Tartalomkészlet tárolása | A tartalomkészlet a szerver memóriájában él, ezért újraindításkor üres; a beépített tartalék tartalom mennyisége véges. |
| Kvíztartalom ellenőrzése | A kvíz tartalmának ténybeli helyességét a rendszer nem ellenőrzi. |
| Adminisztrációs felület | Az adminisztrációs funkciókhoz nincs felület, csak API. |
