# JÁTÉKGYŰJTEMÉNY

Funkcionális specifikáció

A rendszer funkcióinak, felhasználói szerepköreinek, folyamatainak és használati eseteinek leírása.

|  |  |
|---|---|
| **Projekt** | Játékgyűjtemény webalkalmazás (8 játék) |
| **Dokumentumverzió** | 1.4 |
| **Készítés dátuma** | 2026. december 13. |
| **Felhasználás** | Tantárgyi dokumentáció és beadás |
| **Kapcsolódó dokumentum** | Rendszerterv (Minigames_Rendszerterv), Tesztelési jegyzőkönyv, Bugriport |

A dokumentum célja: a Játékgyűjtemény webalkalmazás működésének pontos, ellenőrizhető leírása. A specifikáció a megvalósított állapotot írja le, és a fejlesztés és a tesztelés közös alapja: minden funkcióhoz tartozik elfogadási kritérium, amelyből a tesztesetek közvetlenül levezethetők.

## 1. Bevezetés

### 1.1 A rendszer célja

A Játékgyűjtemény egy böngészőben futó webalkalmazás, amely nyolc játékot (Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső, Snake) kínál. A bejelentkezett felhasználók játszhatnak, az Amőba, az Akasztófa, a Gépelős játék, a Kvíz, a Kő-papír-olló, a Számkitaláló és az Aknakereső eredményei játékonként mentésre kerülnek, és ezeknél megjelenik a legjobb három játékos listája (top 3). Az Amőba, a Gépelős játék és a Kő-papír-olló gépi ellenféllel is játszható, az Amőba emellett helyi kétjátékos módot is kínál. Az Akasztófa szavait, a Gépelős játék szövegeit és a Kvíz kérdéseit nagy nyelvi modell (LLM, Google Gemini) generálja; a generált tartalom memóriabeli készletbe kerül, LLM-hiba esetén pedig beépített tartalék tartalom áll rendelkezésre. Az Aknakereső háromféle nehézségi szinten játszható, az aknák helyét és a pontszámítást a szerver kezeli. A Snake önálló, a böngészőben futó játék, amely nem ment pontot. Az adminisztrációs funkciók REST API-n keresztül érhetők el, felületük nincs. A játékszabályokat, az állapotot, az időmérést és a pontszámítást a Python/Flask backend kezeli (a Snake kivételével), a megjelenítés a HTML/CSS/JS frontend feladata.

### 1.2 Hatókör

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

### 1.3 Fogalmak

| Fogalom | Jelentés |
|---|---|
| Felhasználó | Regisztrált fiók felhasználónévvel, jelszóval és szerepkörrel. |
| Munkamenet | A bejelentkezés után a backend által kezelt állapot, amely azonosítja a felhasználót a kérések között. |
| Játékmenet | Egy játék egy lejátszása az indítástól a befejezésig vagy megszakításig; szerveroldali állapota a game_sessions táblában él (az Akasztófáé a szerver memóriájában). |
| Státusz | Folyamatban, befejezett (győzelem, vereség, döntetlen) vagy megszakított. |
| Pont | A játék végén a szabályok szerint számolt érték, amelyet a rendszer a scores táblában ment. |
| Top 3 | Egy játék három legjobb játékosa; az Amőbánál a győzelmek összege, a többi mentett játéknál a felhasználó legjobb egyedi eredménye alapján (nehézségi szint megadásakor szintenként). |
| Gépi ellenfél | A rendszer által vezérelt ellenfél (az Amőbában gépi játékos, a Gépelős játékban „szellem” bot, a Kő-papír-ollóban véletlenszerűen választó gép). |
| Nehézségi szint | A játék paramétere (pl. gép erőssége, szám tartománya, szó hossza), amely az eredmény kategóriáját is meghatározhatja. |
| LLM | Nagy nyelvi modell, amely a szavakat, gépelős szövegeket és kvízkérdéseket generálja. A szolgáltató a Google Gemini (modell: gemini-3.5-flash-lite), a rendszer szolgáltatófüggetlen interfészen keresztül használja. |
| Tartalomkészlet | A szerver memóriájában tartott, ellenőrzött szavak, szövegek és kvízkérdések, amelyekből a játékok indításkor választanak; háttérben töltődik. |
| Tartalék tartalom | A rendszerrel együtt érkező, beépített szavak, szövegek és kvízkérdések (fallback_content.json), amelyek az LLM kiesése esetén is lehetővé teszik a játékot. |
| Letiltott fiók | Olyan felhasználó, akinek az is_active mezője hamis; nem tud bejelentkezni. A letiltás az admin API-val vagy közvetlenül az adatbázisban történik. |
| WPM | Gépelési sebesség: szavanként 5 karakterrel számolt szó percenként. |
| Pontosság | A begépelt szöveg helyes karaktereinek aránya a célszöveghez képest. |

## 2. Felhasználói szerepkörök

A rendszernek három szerepköre van: vendég, játékos és admin. A szerepkört a users tábla role mezője tárolja (player vagy admin), a jogosultságot a backend minden védett kérésnél ellenőrzi.

### 2.1 Szerepkörök

| Szerepkör | Cél | Jellemzők |
|---|---|---|
| Vendég (nem bejelentkezett) | Regisztráció és bejelentkezés | A főoldalt, a regisztrációs és a bejelentkezési oldalt éri el; a játékok és a ranglisták nem érhetők el (a játékoldalak átirányítanak a bejelentkezésre). |
| Játékos (regisztrált felhasználó) | Játék, eredmények mentése, ranglisták megtekintése | Mind a nyolc játékot játszhatja, látja a saját eredményeit és a játékonkénti top 3-at. |
| Admin | A rendszer felhasználóinak, eredményeinek és statisztikáinak kezelése | Minden játékos funkciót használhat, ezen felül az adminisztrációs API-t (felhasználók, eredmények, statisztika). Felülete nincs, a végpontok közvetlenül hívhatók. |

### 2.2 Jogosultsági mátrix

| Funkció | Vendég | Játékos | Admin |
|---|---|---|---|
| Regisztráció, bejelentkezés (F-01, F-02) | Igen | Nem (már bejelentkezett) | Nem (már bejelentkezett) |
| Kijelentkezés (F-03) | Nem | Igen | Igen |
| Főoldal megtekintése (F-05) | Igen (játékok nélkül) | Igen | Igen |
| A pontot mentő játékok: Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső (F-10–F-30, F-42–F-45) | Nem | Igen | Igen |
| Snake (F-36–F-38) | A játékoldal átirányít a bejelentkezésre; közvetlen hívással a backend nem kér bejelentkezést (lásd a 7. fejezetet) | Igen | Igen |
| Top 3 és saját eredmények (F-08, F-09) | Nem | Igen | Igen |
| Adminisztrációs API (F-39–F-41) | Nem | Nem | Igen |

A korlátozást a backend érvényesíti minden védett kérésnél (F-04); a frontend rejtett vagy letiltott elemei csak a kényelmet szolgálják. A tartalomgenerálás (F-31–F-33) belső rendszerfunkció, külön felülete vagy végpontja nincs.

## 3. Funkciók részletes leírása

Az alábbi táblázatok minden funkcióhoz megadják a leírást, a bemenetet, a feldolgozást, a kimenetet, a hibaeseteket, az elfogadási kritériumot és a felelős fejlesztői oldalt. A funkciók csoportokba rendezve szerepelnek; a számozás a specifikáció fejlődését követi, ezért a későbbi funkciók (F-36–F-45) a saját játékuk vagy szerepkörük szakaszában találhatók.

### 3.1 Közös funkciók

| F-01 Regisztráció |  |
|---|---|
| **Leírás** | A vendég új felhasználói fiókot hoz létre felhasználónévvel és jelszóval. |
| **Bemenet** | Felhasználónév (3–20 karakter), jelszó (legalább 8 karakter). |
| **Feldolgozás** | A backend ellenőrzi a hosszakat és azt, hogy a felhasználónév szabad-e, a jelszóból hash-t készít, és új, játékos szerepkörű rekordot hoz létre a users táblában. |
| **Kimenet** | Sikeres regisztráció visszajelzése (201), a létrehozott felhasználó azonosítója és neve; a felhasználó ezután bejelentkezhet (F-02). |
| **Hibaesetek** | Foglalt felhasználónév (409), szabálytalan hosszúságú felhasználónév (400) vagy túl rövid jelszó (400) esetén a fiók nem jön létre, és érthető hibaüzenet jelenik meg. |
| **Elfogadási kritérium** | Érvényes adatokkal pontosan egy új, játékos szerepkörű fiók jön létre, a jelszó az adatbázisban csak hash-ként szerepel; a három hibaeset egyikénél sem jön létre fiók. |
| **Felelős** | Backend: auth.py (POST /auth/register), models.py. Frontend: regisztrációs oldal. |

| F-02 Bejelentkezés |  |
|---|---|
| **Leírás** | A regisztrált felhasználó felhasználónévvel és jelszóval bejelentkezik, a backend munkamenetet hoz létre. |
| **Bemenet** | Felhasználónév, jelszó. |
| **Feldolgozás** | A backend megkeresi a felhasználót, ellenőrzi, hogy a fiók aktív-e (is_active), összeveti a jelszót a tárolt hash-sel; siker esetén a Flask munkamenetbe írja a felhasználó azonosítóját. |
| **Kimenet** | A felhasználó adatai (azonosító, név, szerepkör, aktív állapot), átirányítás a főoldalra. |
| **Hibaesetek** | Hibás felhasználónév vagy jelszó (401, a rendszer nem árulja el, melyik); letiltott fiók (403, „A fiókod le van tiltva.”). |
| **Elfogadási kritérium** | Helyes adatokkal a felhasználó a bejelentkezés után eléri a játékokat; hibás adatoknál nem jön létre munkamenet, és az üzenet nem árulja el, melyik adat volt hibás; letiltott fiók nem tud bejelentkezni. |
| **Felelős** | Backend: auth.py (POST /auth/login). Frontend: bejelentkezési oldal. |

| F-03 Kijelentkezés és bejelentkezett felhasználó lekérdezése |  |
|---|---|
| **Leírás** | A felhasználó kijelentkezhet; a frontend bármikor lekérdezheti, ki van bejelentkezve (pl. oldalbetöltéskor). |
| **Bemenet** | Nincs (a kérés munkamenete azonosítja a felhasználót). |
| **Feldolgozás** | Kijelentkezéskor a backend törli a munkamenetet, és a felhasználó folyamatban lévő játékait pontszám nélkül megszakítottra állítja (F-06). Lekérdezéskor visszaadja a munkamenethez tartozó felhasználót. |
| **Kimenet** | Kijelentkezéskor megerősítés („Sikeresen kijelentkeztél.”) és átirányítás a bejelentkezési oldalra; lekérdezéskor a felhasználó adatai és szerepköre. |
| **Hibaesetek** | Bejelentkezés nélküli lekérdezés 401 választ ad. |
| **Elfogadási kritérium** | Kijelentkezés után a védett oldalak és végpontok nem érhetők el, a megszakított játék nem hoz pontot. |
| **Felelős** | Backend: auth.py (POST /auth/logout, GET /auth/me), game_sessions.py. Frontend: kijelentkezés gomb, oldalbetöltéskori ellenőrzés. |

| F-04 Jogosultság-ellenőrzés |  |
|---|---|
| **Leírás** | A backend minden védett végpontnál ellenőrzi, hogy a kérést bejelentkezett, aktív fiókú felhasználó küldte-e, az admin végpontoknál pedig azt is, hogy admin szerepkörű-e. |
| **Bemenet** | A kérés munkamenete és a kért végpont. |
| **Feldolgozás** | A bejelentkezést ellenőrző dekorátor a kérés feldolgozása előtt lefut, és a munkamenet meglétét, valamint a fiók aktív állapotát vizsgálja; az admin dekorátor ezen felül a szerepkört. Hiba esetén a kérés megszakad. |
| **Kimenet** | Jogosult kérésnél a végpont normál válasza, egyébként hibakód. |
| **Hibaesetek** | Bejelentkezés nélkül vagy letiltott fiók munkamenetével 401 („Nem vagy bejelentkezve. Kérlek jelentkezz be a folytatáshoz.”); nem admin felhasználó az admin végponton 401 („Admin jogosultság szükséges!”). |
| **Elfogadási kritérium** | Egyetlen védett vagy admin végpont sem ad adatot jogosultság nélkül, akkor sem, ha a kérést a böngészőn kívülről küldik; a menet közben letiltott fiók munkamenete a következő kérésnél érvényét veszti. |
| **Felelős** | Backend: auth.py (jogosultság-ellenőrző dekorátorok). |

| F-05 Főoldal és játékválasztó |  |
|---|---|
| **Leírás** | A főoldalon a bejelentkezett felhasználó látja a nyolc játékot, és innen indíthatja őket; a pontot mentő játékok mellett megjelenik a hozzájuk tartozó top 3 (F-08). Vendég számára a főoldal a bejelentkezést és a regisztrációt kínálja. |
| **Bemenet** | A bejelentkezett felhasználó adatai (F-03). |
| **Feldolgozás** | A frontend a bejelentkezés ténye alapján építi fel a menüt, és játékonként lekéri a top 3-at. |
| **Kimenet** | Nyolc játékhivatkozás és játékonként top 3; vendégnél bejelentkezési és regisztrációs hivatkozás. |
| **Hibaesetek** | Ha a top 3 lekérdezése nem sikerül, a játékok attól még elérhetők, a lista helyén hibaüzenet jelenik meg. A Snake-nél nincs top 3 (lásd a 7. fejezetet), ezért ott üres lista, illetve hibaüzenet látszik. |
| **Elfogadási kritérium** | Vendég nem tud játékot indítani a főoldalról; bejelentkezett felhasználó mind a nyolc játékot egy kattintással eléri. |
| **Felelős** | Frontend: főoldal. Backend: auth.py (GET /auth/me), scores.py. |

| F-06 Aktív játékállapot kezelése |  |
|---|---|
| **Leírás** | A rendszer minden folyamatban lévő játékhoz szerveroldali állapotot tart nyilván, felhasználónként és játékonként egy aktív játékmenettel. A játékmenet indításkor létrejön, befejezéskor lezárul, megszakításkor pontszám nélkül lezárul. Az Akasztófa kivétel: állapota a szerver memóriájában él, azonosítóval (sessionId). |
| **Bemenet** | Játék indítása, befejezése vagy megszakítása (új játék indítása vagy kijelentkezés). |
| **Feldolgozás** | Új játék indításakor a backend a felhasználó adott játékának korábbi aktív állapotát megszakítottra állítja, és új rekordot hoz létre a game_sessions táblában (kezdési időbélyeggel és játékspecifikus állapottal, az LLM-es játékoknál a kiválasztott tartalommal). Befejezéskor a státusz befejezettre vált, és a befejezési időbélyeg rögzül. |
| **Kimenet** | Az aktív játékállapot, illetve annak lezárása. |
| **Hibaesetek** | Lezárt vagy nem létező játékmenetre érkező kérés elutasításra kerül (404 vagy 409). |
| **Elfogadási kritérium** | Egy felhasználónak egy játékból legfeljebb egy aktív játékmenete van; lezárt játékmenetre nem lehet lépni, és pontot sem lehet menteni. |
| **Felelős** | Backend: game_sessions.py, models.py. |

| F-07 Pontszám mentése |  |
|---|---|
| **Leírás** | A játék befejezésekor a backend elmenti a felhasználó eredményét a scores táblába. A kliens pontot nem küldhet be. |
| **Bemenet** | A lezárt játékmenet adatai: felhasználó, játék, nehézségi szint, a játékmodul által kiszámolt pont és részletek. |
| **Feldolgozás** | A játékmodul kiszámolja a pontot a rendszerterv 4.2 szabálya szerint, a game_sessions.py (az Akasztófánál a hangman.py a scores.py save_score függvényével) egy rekordot ír a scores táblába (user_id, game, points, difficulty, details, created_at), a játékmenet lezárul. Egy játékmenet legfeljebb egy rekordot hoz létre. Az Akasztófánál a megnyert játék pontja a hibák száma szerint 0–5 hibánál 100, 80, 60, 40, 20 vagy 10, az elveszített játék 0 pont. A kétjátékos amőba, a gyakorló gépelős kör, a megszakított játékok, a Snake eredménye nem mentődik. |
| **Kimenet** | A mentett pont a játék végi válaszban. |
| **Hibaesetek** | Második mentési kísérlet ugyanarra a játékmenetre: elutasítás, nem keletkezik új rekord. |
| **Elfogadási kritérium** | Minden befejezett, mentésre jogosult játékmenet után pontosan egy rekord keletkezik a helyes pontszámmal és játékkal; kétszeri beküldésnél nem keletkezik második rekord. |
| **Felelős** | Backend: game_sessions.py, scores.py, a játékmodulok (Games/\*.py). |

| F-08 Top 3 megjelenítése |  |
|---|---|
| **Leírás** | A pontot mentő játékokhoz megjelenik a legjobb három játékos listája. |
| **Bemenet** | A játék azonosítója (tictactoe, typing, rps, hangman, quiz, number_guess, minesweeper), opcionálisan a nehézségi szint (a Számkitalálónál és az Aknakeresőnél a felület szintenként kéri). |
| **Feldolgozás** | A backend az Amőbánál a felhasználónkénti pontok összege (azaz a győzelmek száma), a többi játéknál a felhasználónkénti legjobb egyedi eredmény szerint csökkenő sorrendet készít, és az első hármat adja vissza. Csak a 0 pontnál többet elért felhasználók szerepelnek. Azonos pontnál a felhasználónevek betűrendje dönt. Nehézségi szint megadásakor a lista szintenként külön készül (a Számkitalálónál és az Aknakeresőnél a felület így kéri), megadás nélkül az összes szint legjobb eredménye számít. |
| **Kimenet** | Legfeljebb három sor: helyezés, felhasználónév, pont. |
| **Hibaesetek** | Ha még nincs eredmény, a lista üres, és „Még nincs eredmény” felirat jelenik meg. Ismeretlen játék azonosítóra (pl. snake) a végpont 400-as hibát ad („Ismeretlen játék.”). |
| **Elfogadási kritérium** | A lista mindig csökkenő sorrendű, és felhasználónként legfeljebb egyszer szerepel. |
| **Felelős** | Backend: scores.py (GET /scores/top). Frontend: főoldal, játékoldalak. |

| F-09 Saját eredmények megtekintése |  |
|---|---|
| **Leírás** | A felhasználó megtekintheti a saját mentett eredményeit. |
| **Bemenet** | Opcionálisan a játék azonosítója. |
| **Feldolgozás** | A backend a munkamenethez tartozó felhasználó rekordjait adja vissza időrendben, legújabbal kezdve. |
| **Kimenet** | Eredménylista: játék, pont, nehézségi szint, dátum. |
| **Hibaesetek** | Bejelentkezés nélkül 401; ha nincs eredmény, a lista üres. |
| **Elfogadási kritérium** | A felhasználó csak a saját eredményeit látja, másokét nem. |
| **Felelős** | Backend: scores.py (GET /scores/me). |

### 3.2 Amőba

| F-10 Amőba: új játék indítása |  |
|---|---|
| **Leírás** | A játékos új játékot indít: kiválasztja a módot (gép ellen vagy két játékos), a tábla méretét, gép elleni módban a nehézségi szintet. A rendszer üres táblát hoz létre, és X-et jelöli meg kezdő játékosként. |
| **Bemenet** | Mód (gép ellen: ai, vagy két játékos: two_player; alapértelmezés: two_player), táblaméret (3×3 vagy 5×5; alapértelmezés: 3×3), nehézségi szint (könnyű, közepes, nehéz; csak gép elleni módban, alapértelmezés: könnyű). |
| **Feldolgozás** | A backend üres N×N mátrixot hoz létre, a státuszt „folyamatban”, a soron következő játékost X-re állítja, és létrehozza az aktív játékállapotot (F-06). Gép elleni módban a játékos az X és ő kezd, a gép az O. |
| **Kimenet** | Üres tábla, mód, táblaméret, nehézségi szint, soron következő játékos (X), státusz: folyamatban; kétjátékos módban a munkamenet győzelemszámlálója is. |
| **Hibaesetek** | Nem támogatott mód („Ismeretlen játékmód.”), táblaméret („Ez a táblaméret nem támogatott.”) vagy nehézségi szint („Ez a nehézségi szint nem támogatott.”) esetén 400-as hiba, és a jelenlegi játék változatlan marad. |
| **Elfogadási kritérium** | Új játék után minden mező üres, X következik, az előző játék eredménye nem látszik; a játék csak bejelentkezett felhasználónál indul. |
| **Felelős** | Backend: Games/tictactoe.py (POST /tictactoe/new-game). Frontend: Új játék gomb, mód-, méret- és nehézségválasztó. |

| F-11 Amőba: lépés megtétele és validálása |  |
|---|---|
| **Leírás** | A soron következő játékos egy üres mezőre kattintva jelöli meg azt a saját jelével. A backend minden lépés előtt validál; a döntést mindig a backend hozza, a frontend nem előz meg. |
| **Bemenet** | A kattintott mező sor- és oszlopindexe (row, column). |
| **Feldolgozás** | Ellenőrzés sorrendben: (1) van-e aktív játék, (2) a játék még folyamatban van-e, (3) a koordináták a tábla határain belül vannak-e, (4) a mező üres-e. Érvényes lépésnél a backend beírja a jelet, kiértékeli a játék végét (F-12), különben játékost vált; gép elleni módban ezután a gép lép (F-13). |
| **Kimenet** | Frissített tábla, soron következő játékos, státusz, gép elleni módban a gép lépése. |
| **Hibaesetek** | Aktív játék nélküli kérés (409, „Nincsen aktív játék. Indíts egy újat!”), játék vége utáni lépés (409, „A játék véget ért. Kezdj egy új játékot!”), tartományon kívüli koordináta (400, „Érvénytelen mező.”), foglalt mező (409, „Ez a mező foglalt!”): a lépés elutasításra kerül, a tábla és a soron következő játékos nem változik. |
| **Elfogadási kritérium** | Egy érvényes lépés pontosan egy mezőt módosít, és pontosan egyszer vált játékost; mind a négy hibaeset elutasításra kerül, és az állapot egyikben sem változik. |
| **Felelős** | Backend: Games/tictactoe.py (POST /tictactoe/turn). Frontend: kattintáskezelés, állapotsor a soron következő játékossal. |

| F-12 Amőba: győzelem, döntetlen és pont |  |
|---|---|
| **Leírás** | Minden érvényes lépés után a backend megvizsgálja, hogy a lépést tevő játékos nyert-e, illetve hogy a tábla megtelt-e. Gép elleni módban a befejezett játék pontot ér. |
| **Bemenet** | A frissített tábla és a lépést tevő játékos jele. |
| **Feldolgozás** | Sorok, oszlopok és átlók ellenőrzése: 3×3 táblán 3, 5×5 táblán 4 egymás melletti azonos jel jelent győzelmet. Ha nincs győztes és nincs üres mező, a státusz „döntetlen”; ha az utolsó lépés győzelmet is ad, a győzelem élvez elsőbbséget. Gép elleni módban a játékos győzelme 1 pont, vereség és döntetlen 0 pont, amelyet a rendszer elment (F-07), a nehézségi szinttel és a táblamérettel együtt. |
| **Kimenet** | Státusz („X won!”, „O won!” vagy „draw”), a nyerő mezők koordinátái, gép elleni módban a megszerzett pont. |
| **Hibaesetek** | Nincs; ha nincs nyerő kombináció és van üres mező, a játék folytatódik. |
| **Elfogadási kritérium** | Minden győzelmi kombináció felismerésre kerül mindkét játékosnál mindkét táblaméreten; döntetlen csak betelt táblán, győztes nélkül áll fenn; gép elleni játék után pontosan egy rekord keletkezik (1 vagy 0 ponttal), kétjátékos módban egy sem. |
| **Felelős** | Backend: Games/tictactoe.py, scores.py. Frontend: nyerő mezők kiemelése, eredményüzenet, Újrajátszás gomb. |

| F-13 Amőba: gépi ellenfél lépése |  |
|---|---|
| **Leírás** | Gép elleni módban a játékos lépése után a gépi ellenfél (O) a nehézségi szintnek megfelelően lép. |
| **Bemenet** | A tábla aktuális állapota és a nehézségi szint. |
| **Feldolgozás** | Könnyű szint: véletlen szabad mező.<br>Közepes szint: ha nyerni tud, nyer; ha az ellenfél a következő lépésben nyerne, blokkol; különben a középre vagy a saját jelei mellé lép.<br>Nehéz szint: a nyerő és a blokkoló lépést felismeri, a többi szabad mezőt heurisztikus szakaszpontozással értékeli (a saját és az ellenfél jeleinek számát súlyozva, a támadást és a védekezést is figyelembe véve), és a legjobb mezőt választja.<br>A gép lépése után a backend ugyanúgy kiértékeli a játék végét (F-12). |
| **Kimenet** | A gép lépésének koordinátái a frissített táblával, ugyanabban a válaszban, mint a játékos lépése. |
| **Hibaesetek** | A gép nem lép, ha a játék már a játékos lépésével véget ért. |
| **Elfogadási kritérium** | A gép soha nem lép foglalt mezőre; közepes és nehéz szinten nyerhető helyzetben nyer, kötelező védekezésnél blokkol; a lépése 5×5-ös táblán is 2 másodpercen belül megszületik. |
| **Felelős** | Backend: Games/tictactoe.py. Frontend: a gép lépésének megjelenítése. |

| F-14 Amőba: kétjátékos mód győzelemszámlálója |  |
|---|---|
| **Leírás** | Kétjátékos módban a két játékos felváltva lép ugyanazon a gépen. A rendszer a győzelmeket csak a bejelentkezett felhasználó szerveroldali munkamenetében (Flask session) számolja, és az adatbázisba nem menti. |
| **Bemenet** | Befejezett kétjátékos játék eredménye (X nyert / O nyert / döntetlen). |
| **Feldolgozás** | A backend a játék végén növeli a munkamenetben az X győzelmeinek, az O győzelmeinek és a döntetlenek számlálóját, és a válaszban visszaadja (session_wins). A frontend az állapotsorban megjeleníti. |
| **Kimenet** | Látható számlálók (X, O, döntetlen). |
| **Hibaesetek** | Nincs külön hibaág; a számláló a munkamenet megszűnésével (kijelentkezés, süti törlése) nullázódik. |
| **Elfogadási kritérium** | A számlálók a lap újratöltése után megmaradnak, a munkamenet megszűnésekor nullázódnak, és semmilyen adat nem kerül a scores táblába. |
| **Felelős** | Backend: Games/tictactoe.py. Frontend: játékoldal script. |

| F-15 Amőba: játékállapot lekérdezése |  |
|---|---|
| **Leírás** | A frontend bármikor lekérdezheti az aktuális (vagy legutóbbi) játékállapotot, például az oldal újratöltése után. |
| **Bemenet** | Nincs. |
| **Feldolgozás** | A backend a felhasználó legutóbbi amőbajátékának állapotát olvassa ki a game_sessions táblából. |
| **Kimenet** | Tábla, táblaméret, mód, nehézségi szint, soron következő játékos, státusz. |
| **Hibaesetek** | Ha még nincs játék, a backend ezt jelzi (404, „Még nincs aktív játék. Indíts újat!”), és a frontend az indítóképernyőt mutatja. |
| **Elfogadási kritérium** | Oldal újratöltése után a folyamatban lévő játék változatlanul folytatható, a szerver újraindítása után is, mert az állapot az adatbázisban él. |
| **Felelős** | Backend: Games/tictactoe.py (GET /tictactoe/state). Frontend: betöltéskori lekérdezés. |

### 3.4 Gépelős játék

| F-19 Gépelős játék: kör indítása |  |
|---|---|
| **Leírás** | A játékos gépelési kört indít gép ellen vagy gyakorló módban; a szerver kiválaszt egy szöveget a tartalomkészletből, és rögzíti a kezdést. |
| **Bemenet** | Mód (gép ellen: bot, vagy gyakorlás: practice; alapértelmezés: bot), gép elleni módban nehézségi szint (slow, medium, fast; alapértelmezés: medium). |
| **Feldolgozás** | A backend a készletből szöveget választ (F-31; a szöveg hossza véletlenszerűen kb. 75, 150 vagy 250 karakter), létrehozza az aktív játékállapotot, és a szöveg kiválasztása után rögzíti a kezdési időbélyeget, így az LLM válaszideje nem számít bele a gépelési időbe. Gép elleni módban a bot sebességét is rögzíti: lassú szinten 25, közepesen 45, gyorsan 70 WPM, körönként ±10% ingadozással. |
| **Kimenet** | A szöveg, gép elleni módban a bot sebessége (WPM), a kör azonosítója. |
| **Hibaesetek** | Érvénytelen mód vagy szint (400, „Érvénytelen kérés.”); ha a készlet és a tartalék sem tartalmaz szöveget (503, „Jelenleg nincs elérhető tartalom.”). |
| **Elfogadási kritérium** | A kezdési időt mindig a szerver rögzíti, a szöveg kiválasztása után; gyakorló módban a válasz nem tartalmaz botadatot. |
| **Felelős** | Backend: Games/typing_game.py (POST /typing/start), content_pool.py. Frontend: módválasztó, indítógomb. |

| F-20 Gépelős játék: élő visszajelzés és a bot haladása |  |
|---|---|
| **Leírás** | Gépelés közben a frontend azonnal jelzi, melyik karakter helyes és melyik hibás; gép elleni módban a bot haladását is mutatja. |
| **Bemenet** | A játékos billentyűleütései, a kör kezdete óta eltelt idő, a bot sebessége. |
| **Feldolgozás** | A script minden karakternél összeveti a begépeltet a szöveggel, és színezi (helyes és hibás karakter eltérő színnel). A bot pozícióját az eltelt időből és a sebességéből számolja (karakterek száma = WPM × 5 × eltelt percek). Ez csak megjelenítés: a végeredményt mindig a szerver állapítja meg (F-21). |
| **Kimenet** | Színezett szöveg, haladásjelző a játékosnak és gép elleni módban a botnak is. |
| **Hibaesetek** | Ha a böngészőlap háttérbe kerül, az időzítés csúszhat; ez csak a megjelenítést érinti, az eredményt nem. |
| **Elfogadási kritérium** | A helyes és hibás jelölés pontosan megfelel a begépelt szövegnek; a bot haladása a kapott sebességnek megfelel. |
| **Felelős** | Frontend: játékoldal script, stíluslap. |

| F-21 Gépelős játék: kör befejezése és kiértékelése |  |
|---|---|
| **Leírás** | A játékos a szöveg végére ér; a szerver kiszámolja az eredményt, gép elleni módban eldönti a győztest, és elmenti a pontot. |
| **Bemenet** | A begépelt szöveg és a kör azonosítója. |
| **Feldolgozás** | A szerver az eltelt időt a saját időbélyegeiből számolja. Sebesség: WPM = (karakterek száma / 5) / eltelt percek. Pontosság: karakterenként a helyes karakterek aránya a célszöveghez képest. Pont: a sebesség és a pontosság szorzata, egészre kerekítve.<br>Gép elleni módban a szerver a szöveg hosszából kiszámolja a bot befejezési idejét, és az összehasonlítás alapján dönt a győztesről; az eredmény a nehézségi szinttel és a részletekkel együtt mentődik. Gyakorló módban az eredmény megjelenik, de nem mentődik.<br>A 250 WPM feletti, illetve a szöveg hosszához képest elfogadhatatlan hosszúságú beküldést a szerver elutasítja; 250 WPM felett a kört pont nélkül lezárja. |
| **Kimenet** | Eltelt idő, WPM, pontosság, pont, gép elleni módban a győztes (játékos vagy gép). |
| **Hibaesetek** | Érvénytelen bemenet (400, „Érvénytelen kérés.”), túl gyors eredmény (400, „Az eredmény érvénytelen, a kör nem számít.”), nem létező kör (404, „Nincs folyamatban lévő játék.”), már lezárt kör (409, „A játék véget ért. Indíts új játékot.”). |
| **Elfogadási kritérium** | Az eredmény csak a szerver időméréséből adódik, a kliens által küldött idő nem számít; érvénytelen vagy ismételt beküldésre nem keletkezik pontszám; gép elleni módban körönként pontosan egy rekord jön létre, gyakorló módban egy sem. |
| **Felelős** | Backend: Games/typing_game.py (POST /typing/finish), scores.py. Frontend: eredményképernyő, Új kör gomb. |

## 5. Használati esetek

## 6. Felület és adatcsere

### 6.1 API végpontok

Minden végpont JSON-t fogad és ad vissza. A kérésmezők neve megegyezik a kódban használttal. Az Akasztófa végpontjai az /api/hangman előtagot használják, a paramétereket lekérdezési paraméterként várják. Az Akasztófánál csak az indítás kér bejelentkezést, a tipp és a segítség végpontja nem.

| Végpont | Metódus | Kérés | Válasz |
|---|---|---|---|
| /auth/register | POST | username, password | 201: id, username |
| /auth/login | POST | username, password | user (id, username, role, is_active, created_at) |
| /auth/logout | POST | nincs | message |
| /auth/me | GET | nincs | user |
| /tictactoe/new-game | POST | mode (ai / two_player), size (3 / 5), difficulty (easy / medium / hard) | table, size, mode, difficulty, next, status, session_wins (két játékos módban) |
| /tictactoe/turn | POST | row, column | table, next, status, winning_fields, ai_move, points, session_wins |
| /tictactoe/state | GET | nincs | table, size, mode, difficulty, next, status |
| /api/hangman/start | POST | difficulty (lekérdezési paraméter) | sessionId, wordLength, maxMistakes, hint |
| /api/hangman/guess | POST | sessionId, letter (lekérdezési paraméterek) | display, mistakes, maxMistakes, finished, won, message; befejezéskor target_word |
| /api/hangman/hint | POST | sessionId (lekérdezési paraméter) | letter, display, mistakes, maxMistakes, finished, won, message („Segítség: …”); befejezéskor target_word |
| /typing/start | POST | mode (bot / practice), difficulty (slow / medium / fast) | session_id, text, bot_wpm (bot módban), mode, difficulty |
| /typing/finish | POST | session_id, typed_text | elapsed_seconds, wpm, accuracy, points, winner (bot módban) |
| /quiz/start | POST | nincs | question_count, question (id, text, options), index, correct_count, status |
| /quiz/current | GET | nincs | question, index, correct_count, status |
| /quiz/answer | POST | choice (0–3), question_id | correct, correct_index, correct_count, next_question, status, points (játék végén) |
| /rps/start | POST | nincs | 201: round, total, score, history |
| /rps/current | GET | nincs | round, total, score, history |
| /rps/play | POST | move (rock / paper / scissors) | player, computer, outcome, gained, round, total, score, finished, points (meccs végén) |
| /number/start | POST | difficulty (easy / medium / hard) | min, max, difficulty, guesses, status |
| /number/current | GET | nincs | min, max, difficulty, guesses, status |
| /number/guess | POST | guess (egész szám) | result (lower / higher / correct), guesses, status, points és secret (találatnál) |
| /minesweeper/start | POST | difficulty (easy / medium / hard) | 201: difficulty, rows, cols, mines, mines_left, board, started, elapsed, status |
| /minesweeper/current | GET | nincs | a folyamatban lévő játék állapota (mint a start válasza) |
| /minesweeper/reveal | POST | row, col | az állapot; befejezéskor won, points és a teljes tábla |
| /minesweeper/flag | POST | row, col | az állapot (zászló ki-be kapcsolva) |
| /scores/top | GET | game, difficulty (opcionális, szintenkénti lista) | lista: rank, username, points |
| /scores/me | GET | game (opcionális) | lista: game, points, difficulty, created_at |
| /admin/users | GET | nincs | felhasználók listája |
| /admin/users/&lt;id> | PATCH, DELETE | role vagy is_active (PATCH) | a módosított felhasználó, illetve message |
| /admin/scores | GET, DELETE | game, user_id (GET); id vagy game (DELETE) | eredménylista, illetve a törlés eredménye |
| /admin/stats | GET | nincs | játékonkénti mutatók, felhasználók száma |

### 6.2 Hibaválaszok

| Eset | HTTP státusz | Felhasználónak mutatott üzenet |
|---|---|---|
| Nincs bejelentkezve (vagy a fiók letiltva a munkamenet alatt) | 401 | Nem vagy bejelentkezve. Kérlek jelentkezz be a folytatáshoz. |
| Nem admin az admin végponton | 401 | Admin jogosultság szükséges! |
| Hibás felhasználónév vagy jelszó | 401 | Hibás felhasználónév vagy jelszó. |
| Letiltott fiók bejelentkezéskor | 403 | A fiókod le van tiltva. |
| Foglalt felhasználónév | 409 | Ez a felhasználónév már foglalt. |
| Szabálytalan hosszúságú felhasználónév | 400 | A felhasználónév 3 és 20 karakter között legyen. |
| Túl rövid jelszó | 400 | A jelszó legalább 8 karakter legyen. |
| Amőba: ismeretlen mód, méret vagy szint | 400 | Ismeretlen játékmód. / Ez a táblaméret nem támogatott. / Ez a nehézségi szint nem támogatott. |
| Amőba: foglalt mező | 409 | Ez a mező foglalt! |
| Amőba: tartományon kívüli mező | 400 | Érvénytelen mező. |
| Amőba: lépés a játék vége után | 409 | A játék véget ért. Kezdj egy új játékot! |
| Amőba: lépés aktív játék nélkül | 409 | Nincsen aktív játék. Indíts egy újat! |
| Amőba: állapot lekérdezése játék nélkül | 404 | Még nincs aktív játék. Indíts újat! |
| Akasztófa: ismeretlen játék | 404 | Nincs ilyen játék. |
| Akasztófa: befejezett játék | 400 | A játék már véget ért. |
| Akasztófa: nincs tippelhető betű a segítséghez | 400 | Nincs több tippelhető betű. |
| Akasztófa: nincs elérhető szó | 503 | Nincs elérhető szó a készletben. |
| Gépelős: érvénytelen kérés | 400 | Érvénytelen kérés. |
| Gépelős: érvénytelen (túl gyors) eredmény | 400 | Az eredmény érvénytelen, a kör nem számít. |
| Gépelős: nincs folyamatban lévő kör | 404 | Nincs folyamatban lévő játék. |
| Gépelős: lezárt kör | 409 | A játék véget ért. Indíts új játékot. |
| Gépelős: nincs elérhető tartalom | 503 | Jelenleg nincs elérhető tartalom. |
| Kvíz, Számkitaláló és Aknakereső: nincs folyamatban lévő játék | 404 | Nincs folyamatban lévő játék. |
| Kvíz: érvénytelen választás | 400 | Érvénytelen választás. |
| Kvíz: már megválaszolt kérdés | 409 | Erre a kérdésre már válaszoltál. |
| Kvíz: a tartalom nem állítható elő | 503 | A tartalom generálása most nem sikerült. Próbáld újra. |
| Számkitaláló és Aknakereső: érvénytelen tipp, szint vagy mező | 400 | Érvénytelen kérés. |
| Kő-papír-olló: nincs folyamatban lévő meccs | 404 | Nincs folyamatban lévő meccs. |
| Kő-papír-olló: érvénytelen választás | 400 | A move értéke rock, paper vagy scissors lehet. |
| Ranglista vagy admin: ismeretlen játék | 400 | Ismeretlen játék. |
| Admin: nincs ilyen felhasználó vagy eredmény | 404 | Nincs ilyen felhasználó. / Nincs ilyen eredmény. |
| Admin: érvénytelen szerepkör vagy is_active érték | 400 | A szerepkör csak player vagy admin lehet. / Az is_active csak igaz vagy hamis lehet. |
| Admin: saját fiók letiltása, leléptetése vagy törlése | 409 | Saját magadat nem fokozhatod le és nem tilthatod le. / Saját magadat nem törölheted |
| Szerver nem érhető el | (nincs válasz) | A szerver nem érhető el. |

A pontos mezőnevek a 6.1 táblázatban szereplő, a kódban használt nevek.

## 7. Ismert korlátok

- A Snake kizárólag a böngészőben fut: nem ment pontot, nincs ranglistája (a főoldali top 3 doboza ezért hibaüzenetet mutat), és csak a frontend ellenőrzi a bejelentkezést.
- A tartalomkészlet a szerver memóriájában él, újraindításkor üres; a beépített tartalék tartalom mennyisége véges, ezért LLM nélkül a Kvíz egy futás alatt csak egyszer játszható végig.
- A kvíz tartalmának ténybeli helyességét a rendszer nem ellenőrzi.
- Az adminisztrációs funkciókhoz nincs felület, csak API.
