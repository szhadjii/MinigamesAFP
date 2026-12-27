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
