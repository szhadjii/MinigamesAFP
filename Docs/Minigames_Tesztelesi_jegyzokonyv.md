# JÁTÉKGYŰJTEMÉNY

Tesztelési jegyzőkönyv

Az elvégzett tesztek, tesztesetek, valamint az elvárt és tényleges eredmények dokumentálása.

|  |  |
|---|---|
| **Projekt** | Játékgyűjtemény (Minigames) |
| **Dokumentum** | Tesztelési jegyzőkönyv |
| **Dokumentumverzió** | 1.4 (élő dokumentum, folyamatosan bővül) |
| **Utolsó frissítés** | 2026. december 13. |
| **Kapcsolódó dokumentumok** | Bugriport (Bugriport.md), Rendszerterv, Funkcionális specifikáció |

A tesztesetek a funkcionális specifikáció funkcióinak elfogadási kritériumaiból és a rendszerterv tesztelési tervéből (7.2) készültek, mindegyiknél megadjuk a hivatkozott funkciót vagy használati esetet. A jegyzőkönyv folyamatosan bővül: egy teszteset több alkalommal is futtatható (például javítás előtt és után), ezeket a „Futtatások” táblázat sorai rögzítik. Az eredmény értékei: Sikeres, Sikertelen, Függőben, Nincs tesztelve. A „Megszűnt” érték a már nem releváns tesztesetet jelöli (lásd a 4. fejezetet).

A tesztelés részleges: a „Nincs tesztelve” állapotú tesztesetek még nem lettek lefuttatva. Ahol egy teszteset „Sikeres”, de a futtatás leírása alapforgatókönyvet jelöl, a szélső- és hibaesetek nem voltak a gyors körteszt részei.

## 1. Összefoglaló

| Azonosító | Teszteset | Specifikáció | Állapot | Hiba |
|---|---|---|---|---|
| TC-01 | Regisztráció | F-01, UC-01 | Sikeres | - |
| TC-02 | Bejelentkezés és kijelentkezés | F-02, F-03, UC-02 | Sikeres | - |
| TC-03 | Jogosultság-ellenőrzés | F-04, UC-13 | Nincs tesztelve | - |
| TC-04 | Főoldal és játékválasztó | F-05 | Sikeres | - |
| TC-05 | Rendszer inicializálása első indításkor | F-35 | Sikeres | - |
| TC-06 | Pontszám mentése | F-06, F-07, F-12 | Sikeres | - |
| TC-07 | Top 3 és saját eredmények | F-08, F-09, UC-10 | Nincs tesztelve | - |
| TC-08 | Amőba: új játék indítása | F-10, UC-03, UC-04 | Sikeres | - |
| TC-09 | Amőba: lépés és validálás | F-11 | Sikeres | - |
| TC-10 | Amőba: győzelmi kombinációk és döntetlen | F-12 | Sikeres | - |
| TC-11 | Amőba: gépi ellenfél | F-13 | Sikeres | - |
| TC-12 | Amőba: kétjátékos mód győzelemszámlálója | F-14 | Sikeres | - |
| TC-13 | Amőba: játékállapot megmaradása | F-15 | Sikeres | - |
| TC-14 | Admin: felhasználókezelés | Megszűnt (admin felület) | Megszűnt | - |
| TC-15 | Admin: pontszámkezelés | Megszűnt (admin felület) | Megszűnt | - |
| TC-16 | Admin: szavak és gépelős szövegek kezelése | Megszűnt (admin felület) | Megszűnt | - |
| TC-17 | Admin: statisztika | Megszűnt (admin felület) | Megszűnt | - |
| TC-18 | Hibaüzenetek megjelenítése | F-34, UC-14 | Sikeres | - |
| TC-19 | Világos és sötét téma | Kiegészítő funkció (nincs a specifikációban) | Sikeres | - |
| TC-20 | Akasztófa: új játék indítása | F-16, UC-05 | Sikeres | - |
| TC-21 | Akasztófa: betűtipp kiértékelése | F-17, UC-05 | Sikeres | - |
| TC-22 | Akasztófa: játék vége és pont | F-18, F-07, UC-05 | Sikeres | - |
| TC-23 | Gépelős játék: kör indítása | F-19, UC-06 | Sikeres | - |
| TC-24 | Gépelős játék: élő visszajelzés és a bot haladása | F-20, UC-06 | Sikeres | - |
| TC-25 | Gépelős játék: kiértékelés és pontszámítás | F-21, F-07, UC-06 | Sikeres | - |
| TC-26 | Gépelős játék: érvénytelen és ismételt beküldés | F-21, UC-06 | Nincs tesztelve | - |
| TC-27 | Kvíz: új játék indítása | F-22, UC-07 | Sikeres | - |
| TC-28 | Kvíz: válasz kiértékelése | F-23, UC-07 | Sikeres | - |
| TC-29 | Kvíz: játék vége és pont | F-24, F-07, UC-07 | Sikeres | - |
| TC-30 | Kő-papír-olló: új meccs indítása | F-25, UC-08 | Sikeres | - |
| TC-31 | Kő-papír-olló: kör kiértékelése | F-26, UC-08 | Sikeres | - |
| TC-32 | Kő-papír-olló: meccs vége és pont | F-27, F-07, UC-08 | Sikeres | - |
| TC-33 | Számkitaláló: új játék indítása | F-28, UC-09 | Sikeres | - |
| TC-34 | Számkitaláló: tipp kiértékelése | F-29, UC-09 | Sikeres | - |
| TC-35 | Számkitaláló: játék vége és pont | F-30, F-07, UC-09 | Sikeres | - |
| TC-36 | Tartalomgenerálás indításkor (LLM-hívás) | F-31, UC-11 | Nincs tesztelve | - |
| TC-37 | Generált tartalom ellenőrzése | F-32, UC-11 | Nincs tesztelve | - |
| TC-38 | LLM-hiba kezelése | F-33, UC-12 | Sikeres | - |
| TC-39 | Pontszámok és top 3 az új játékokban | F-07, F-08, UC-10 | Sikeres | - |
| TC-40 | Letiltott fiók | F-02, F-04, UC-02 | Nincs tesztelve | - |
| TC-41 | Aknakereső: új játék indítása | F-42, UC-17 | Sikeres | - |
| TC-42 | Aknakereső: mező felfedése | F-43, UC-17 | Sikeres | - |
| TC-43 | Aknakereső: zászló kihelyezése | F-44, UC-17 | Sikeres | - |
| TC-44 | Aknakereső: játék vége és pont | F-45, F-07, UC-17 | Sikeres | - |
| TC-45 | Aknakereső: top 3 nehézségi szintenként | F-08, UC-17 | Sikeres | - |
| TC-46 | Snake: bejelentkezés-ellenőrzés és irányítás | F-37, UC-15 | Sikeres | - |
| TC-47 | Snake: étel, pont, ütközés és újraindítás | F-37, F-38, UC-15 | Sikeres | - |

## 2. Tesztkörnyezet

| Operációs rendszer | Windows, Arch Linux |
|---|---|
| Python | 3.14 |
| Keretrendszer és adatbázis | Flask, Flask-SQLAlchemy, SQLite (Backend/minigames.db) |
| Böngésző | Firefox 159.0.1 |
| LLM-szolgáltató | Google Gemini API (Google AI Studio), modell: gemini-3.5-flash-lite. Az LLM-es játékok teszteléséhez internet és API-kulcs kell; a hibaesetekhez a kulcs törölhető vagy hibásra állítható, a kapcsolat megszakítható |

## 3. Tesztesetek

| TC-01  –  Regisztráció |  |
|---|---|
| **Specifikáció** | F-01, UC-01 |
| **Módszer** | Kézi (login.html) |
| **Cél** | Új fiók létrehozása érvényes adatokkal, és a hibás esetek elutasítása. |
| **Lépések** | 1. A login.html regisztrációs űrlapján adj meg érvényes felhasználónevet (3–20 karakter) és legalább 8 karakteres jelszót kétszer, majd kattints a Regisztráció gombra.<br>2. Próbálj regisztrálni 2 karakteres felhasználónévvel.<br>3. Próbálj regisztrálni 7 karakteres jelszóval, illetve két eltérő jelszóval.<br>4. Regisztrálj még egyszer ugyanazzal a névvel, majd kis- és nagybetűs változatával is (pl. „anna” és „ANNA”).<br>5. Nézd meg az adatbázisban, milyen formában van eltárolva a jelszó. |
| **Elvárt eredmény** | 1. Sikeres regisztrációt jelző üzenet, a név átkerül a bejelentkező űrlapba. Pontosan egy új, játékos (player) szerepkörű fiók jön létre, automatikus bejelentkezés nincs.<br>2–3. Hibaüzenet, fiók nem jön létre.<br>4. „Ez a felhasználónév már foglalt.” üzenet a kis- és nagybetűs változatra is, második fiók nem jön létre.<br>5. A jelszó csak hash-ként szerepel az adatbázisban. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.12.06. | Backend fejlesztő | A regisztráció működik, az új fiók létrejön (alapforgatókönyv, a szélső- és hibaesetek nem voltak a gyors körteszt részei). | Sikeres | - |

| TC-02  –  Bejelentkezés és kijelentkezés |  |
|---|---|
| **Specifikáció** | F-02, F-03, UC-02 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A bejelentkezés után a felhasználó eljut a főoldalra, a hibás adatok elutasítása, és a kijelentkezés utáni védelem ellenőrzése. |
| **Lépések** | 1. Nyisd meg a /login.html oldalt, és jelentkezz be egy meglévő fiók helyes adataival.<br>2. Jelentkezz be helyes névvel és hibás jelszóval.<br>3. Jelentkezz be nem létező felhasználónévvel.<br>4. A főoldalon kattints a Kijelentkezés gombra.<br>5. Kijelentkezés után nyisd meg a főoldalt és az amőba oldalt. |
| **Elvárt eredmény** | 1. A főoldal (index.html) jelenik meg a játékok listájával, a fejlécben a bejelentkezett felhasználó nevével.<br>2–3. Mindkét esetben ugyanaz az üzenet („Hibás felhasználónév vagy jelszó.”), nem jön létre munkamenet, az üzenet nem árulja el, melyik adat volt hibás.<br>4. A bejelentkező oldalra kerül a felhasználó.<br>5. A védett oldalak a bejelentkező oldalra irányítanak, a /auth/me végpont 401-es hibát ad. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.07. | Tesztelő csapat | Sikeres bejelentkezés után a bejelentkező oldal töltődött újra, a főoldal nem jelent meg (BUG-02). | Sikertelen | BUG-02 |
| 2026.11.07. | Backend fejlesztő | A főoldal bejelentkezés után megfelelően megjelenik és a játékok is választhatóak | Sikeres | - |
| 2026.12.13. | Backend fejlesztő | A főoldal bejelentkezés után megfelelően megjelenik és a játékok is választhatóak | Sikeres | - |

| TC-03  –  Jogosultság-ellenőrzés |  |
|---|---|
| **Specifikáció** | F-04, UC-13 |
| **Módszer** | Kézi (curl vagy Postman, a böngészőn kívülről) |
| **Cél** | Annak ellenőrzése, hogy a védett végpontok bejelentkezés nélkül nem adnak adatot, és hogy admin végpontok nincsenek. |
| **Lépések** | 1. Kijelentkezve hívd meg a védett végpontokat: GET /auth/me, /scores/top?game=tictactoe, /tictactoe/state, valamint POST /api/hangman/start, /typing/start, /quiz/start, /rps/start és /number/start.<br>2. Jelentkezz be egy játékos fiókkal, és hívd meg ugyanezeket.<br>3. Hívd meg a korábban tervezett admin végpontokat (pl. GET /admin/users, /admin/stats), bejelentkezve és kijelentkezve is. |
| **Elvárt eredmény** | 1. Minden védett végpont 401-es hibát ad.<br>2. A végpontok normál választ adnak.<br>3. Az admin végpontok nem léteznek, mindkét esetben 404-es választ adnak. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| – | – | Még nem tesztelt. | Nincs tesztelve | – |

| TC-04  –  Főoldal és játékválasztó |  |
|---|---|
| **Specifikáció** | F-05 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A főoldal csak bejelentkezett felhasználónak érhető el, és innen elérhetők a játékok. |
| **Lépések** | 1. Vendégként nyisd meg a főoldalt (/).<br>2. Jelentkezz be sima játékos fiókkal, és nézd meg a főoldalt.<br>3. Kattints az Amőba „Játék” gombjára. |
| **Elvárt eredmény** | 1. A bejelentkező oldalra irányít.<br>2. Mind a nyolc játék látszik (Amőba, Akasztófa, Gépelős játék, Kvíz, Kő-papír-olló, Számkitaláló, Aknakereső, Snake); az elkészült játékoknál Játék gomb és top 3 jelenik meg, a többinél a „Hamarosan.” felirat.<br>3. Az amőba oldala nyílik meg, bejelentkezve. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.12.06. | Backend fejlesztő | A hat játék elérhető a főoldalról, a gyors körteszt során mindegyik innen indult (a vendég nézet nem volt tesztelve). | Sikeres | - |
| 2026.12.13. | Backend fejlesztő | A nyolc játék elérhető a főoldalról, a gyors körteszt során mindegyik innen indult. | Sikeres | - |

| TC-05  –  Rendszer inicializálása első indításkor |  |
|---|---|
| **Specifikáció** | F-35 |
| **Módszer** | Kézi (indítás, adatbázis-ellenőrzés) |
| **Cél** | Üres környezetben az első indítás után a rendszer használható, és újraindításkor nem duplázódnak az adatok. |
| **Lépések** | 1. Töröld a Backend/minigames.db fájlt, majd indítsd el az alkalmazást (start.bat vagy python app.py).<br>2. Regisztrálj egy új fiókot, és jelentkezz be vele.<br>3. Ellenőrizd az adatbázisban a táblák meglétét (users, scores, game_sessions), és hogy nincs külön tartalomtábla (words, typing_texts, quiz_questions).<br>4. Indítsd újra az alkalmazást, és ellenőrizd az adatokat.<br>5. Indítsd el az alkalmazást API-kulcs nélkül, és próbáld ki az Amőbát, a Kő-papír-ollót, a Számkitalálót és az Aknakeresőt. |
| **Elvárt eredmény** | 1. Az alkalmazás hibaüzenet nélkül elindul, létrejön az adatbázis és a táblák.<br>2. A regisztráció és a bejelentkezés sikeres.<br>3. A három tábla létezik, tartalomtábla nincs.<br>4. A felhasználó és az eredmények megmaradnak, a táblák nem duplázódnak.<br>5. Az alkalmazás hibaüzenet nélkül elindul (a kulcs hiányát naplózza), az LLM-et nem használó játékok működnek. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.06. | Tesztelő csapat | Az indítás a db.create_all() hívásnál leállt: NoReferencedTableError, a users tábla nem jött létre (BUG-01). | Sikertelen | BUG-01 |
| 2026.11.07. | Backend fejlesztő | A rendszer megfelelően inicializálódik. | Sikeres | - |

| TC-06  –  Pontszám mentése |  |
|---|---|
| **Specifikáció** | F-06, F-07, F-12 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | Pont csak befejezett, mentésre jogosult játék után keletkezik, pontosan egyszer. |
| **Lépések** | 1. Játssz végig három gép elleni amőbát: egyet nyerj meg, egyet veszíts el, egyet játssz döntetlenre.<br>2. Nézd meg a saját eredményeidet (GET /scores/me).<br>3. Küldj még egy lépést a már befejezett játékra.<br>4. Játssz végig egy kétjátékos amőbát.<br>5. Indíts új játékot félbehagyott játék közben, majd jelentkezz ki egy másik félbehagyott játékkal. |
| **Elvárt eredmény** | 1–2. Játékonként pontosan egy rekord keletkezik (győzelem: 1 pont, vereség és döntetlen: 0 pont), a helyes játékkal (tictactoe), nehézségi szinttel és méretadattal.<br>3. A lépést a szerver elutasítja, második rekord nem keletkezik.<br>4. Kétjátékos játék után nem keletkezik rekord.<br>5. A félbehagyott játékból nem lesz rekord, az állapota megszakítottra változik. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.26. | Tesztelő csapat | A játékok rendeltetésszerűen mentik a pontszámokat. | Sikeres | – |

| TC-07  –  Top 3 és saját eredmények |  |
|---|---|
| **Specifikáció** | F-08, F-09, UC-10 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A top 3 lista helyes sorrendje és tartalma, valamint a saját eredmények elkülönítése. |
| **Lépések** | 1. Több fiókkal szerezz eredményeket az amőbában.<br>2. Nézd meg a top 3 listát a főoldalon és az amőba oldalon.<br>3. Érj el két fiókkal azonos pontszámot ugyanabban a játékban, különböző időpontban, és nézd meg a listát.<br>4. Kérd le a GET /scores/me végpontot két különböző fiókkal.<br>5. Új adatbázissal nézd meg a top 3 listát. |
| **Elvárt eredmény** | 1–2. A lista csökkenő sorrendű, felhasználónként legfeljebb egyszer szerepel (az amőbánál a győzelmek összege), legfeljebb három sor.<br>3. Azonos pontnál a felhasználónevek betűrendje dönt.<br>4. Mindkét fiók csak a saját eredményeit látja.<br>5. „Még nincs eredmény.” felirat jelenik meg. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| – | – | Még nem tesztelt. | Nincs tesztelve | – |

| TC-08  –  Amőba: új játék indítása |  |
|---|---|
| **Specifikáció** | F-10, UC-03, UC-04 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | Az új játék üres táblával indul a kiválasztott beállításokkal. |
| **Lépések** | 1. Indíts új játékot gép ellen 3×3-as táblán, közepes nehézséggel.<br>2. Indíts új játékot két játékos módban 5×5-ös táblán.<br>3. Indíts új játékot egy félbehagyott játék közben.<br>4. Küldj új játék kérést bejelentkezés nélkül, illetve nem támogatott mérettel és móddal (a böngészőn kívülről). |
| **Elvárt eredmény** | 1–2. Üres tábla jelenik meg (9, illetve 25 mező), X következik, az előző játék eredménye nem látszik.<br>3. Az előző játék megszakad, pont nem keletkezik.<br>4. Bejelentkezés nélkül 401, érvénytelen beállításnál 400 a válasz. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.08. | Backend fejlesztő | A játék betöltődik, de dob egy hibaüzenetet. (Ismeretlen hiba történt. Próbáld újra.)<br>Játékot tudsz indítani, a megfelelő tábla és játékmód indul el. | Sikertelen | BUG-03 |
| 2026.11.08. | Backend fejlesztő | A játék megfelelő módon elindul. | Sikeres | - |
| 2026.12.09. | Backend fejlesztő | A játék megfelelő módon elindul. | Sikeres |  |
| 2026.12.13. | Backend fejlesztő | A játék megfelelő módon elindul. | Sikeres |  |

| TC-09  –  Amőba: lépés és validálás |  |
|---|---|
| **Specifikáció** | F-11 |
| **Módszer** | Kézi (böngésző, curl) |
| **Cél** | Csak érvényes lépés módosítja a játékállapotot. |
| **Lépések** | 1. Lépj egy üres mezőre.<br>2. Lépj egy már foglalt mezőre.<br>3. Küldj tartományon kívüli koordinátát (pl. 3. sor egy 3×3-as táblán) a böngészőn kívülről.<br>4. Küldj lépést egy már befejezett játékra.<br>5. Küldj lépést úgy, hogy nincs aktív játék. |
| **Elvárt eredmény** | 1. Pontosan egy mező módosul, és a soron következő játékos pontosan egyszer vált.<br>2–5. A lépés elutasításra kerül, a tábla és a soron következő játékos nem változik. A felület érthető hibaüzenetet jelenít meg („Ez a mező már foglalt.”, „A játék véget ért. Indíts új játékot.”, „Érvénytelen kérés.”, „Nincs folyamatban lévő játék.”). |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.08. | Backend fejlesztő | Az üres mezőre való kattintás után a tábla eltűnik és a játék nem folytatódik. | Sikertelen | BUG-04 |
| 2026.11.08. | Backend fejlesztő | A játék validálás után megtette a lépést az elvártaknak megfelelően. | Sikeres | - |
| 2026.12.09. | Backend fejlesztő | A játék validálás után megtette a lépést az elvártaknak megfelelően. | Sikeres | - |
| 2026.12.13. | Backend fejlesztő | A játék validálás után megtette a lépést az elvártaknak megfelelően. | Sikeres | - |

| TC-10  –  Amőba: győzelmi kombinációk és döntetlen |  |
|---|---|
| **Specifikáció** | F-12 |
| **Módszer** | Kézi kipróbálás a böngészőben |
| **Cél** | Minden győzelmi kombináció felismerése mindkét játékosnál és mindkét táblaméreten, és a döntetlen helyes kezelése. |
| **Lépések** | 1. 3×3-as táblán alakítsd ki mind a 8 győzelmi kombinációt (3 sor, 3 oszlop, 2 átló) X-szel is és O-val is.<br>2. 5×5-ös táblán alakíts ki négy egymás melletti jelet sorban, oszlopban és mindkét átlóirányban. Ellenőrizd, hogy három egymás melletti jel még nem nyer.<br>3. Játssz le egy játékot úgy, hogy a tábla betelik, és nincs győztes. |
| **Elvárt eredmény** | 1–2. A győztes felismerésre kerül („X won!” vagy „O won!”), a nyerő mezők a válaszban szerepelnek, és a felületen ki vannak emelve; a további lépések le vannak tiltva.<br>3. Döntetlen csak betelt táblán, győztes nélkül áll fenn. Ha az utolsó lépés győzelmet is ad, a győzelem az elsőbbséget élvezi. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.13 | Tesztelő csapat | Az összes kombináció és a döntetlen is elvárt módon működik. | Sikeres | – |
| 2026.12.09. | Backend fejlesztő | Az összes kombináció és a döntetlen is elvárt módon működik. | Sikeres | – |
| 2026.12.13. | Backend fejlesztő | Az összes kombináció és a döntetlen is elvárt módon működik. | Sikeres | – |

| TC-11  –  Amőba: gépi ellenfél |  |
|---|---|
| **Specifikáció** | F-13 |
| **Módszer** | Kézi játék a böngészőben |
| **Cél** | A gépi ellenfél csak szabályos lépést tesz, és a nehézségi szintnek megfelelően játszik. |
| **Lépések** | 1. Játssz több játékot könnyű és közepes szinten, 3×3-as és 5×5-ös táblán, és figyeld, történik-e hiba a gép lépésekor.<br>2. Közepes szinten alakíts ki olyan helyzetet, ahol a gép nyerhet (két O egymás mellett, szabad harmadik mezővel).<br>3. Közepes szinten alakíts ki olyan helyzetet, ahol a gépnek blokkolnia kell.<br>4. 5×5-ös táblán mérd meg a gép lépésének idejét. |
| **Elvárt eredmény** | 1. A gép soha nem lép foglalt mezőre, a játék nem akad el.<br>2. A gép megnyeri a játékot.<br>3. A gép a nyerő mezőre lép.<br>4. A gép lépése 2 másodpercen belül megszületik. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.13. | Tesztelő csapat | A gépi ellenfél a leírtaknak megfelelően működik. | Sikeres | – |
| 2026.12.09. | Backend fejlesztő | A gépi ellenfél a leírtaknak megfelelően működik. | Sikeres | – |
| 2026.12.13. | Backend fejlesztő | A gépi ellenfél a leírtaknak megfelelően működik. | Sikeres | – |

| TC-12  –  Amőba: kétjátékos mód győzelemszámlálója |  |
|---|---|
| **Specifikáció** | F-14 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A számláló csak a böngészőfülben él, és nem kerül az adatbázisba. |
| **Lépések** | 1. Két játékos módban nyerj X-szel, majd O-val, és játssz egy döntetlent.<br>2. Töltsd újra az oldalt.<br>3. Zárd be a böngészőfület, és nyisd meg újra az amőba oldalt.<br>4. Nézd meg az adatbázis scores táblájának tartalmát. |
| **Elvárt eredmény** | 1. A számláló játékonként nő (X, O, döntetlen).<br>2. A számláló megmarad, és újratöltéskor nem számol duplán.<br>3. A számláló nulláról indul.<br>4. A scores tábla nem változott. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.13 | Tesztelő csapat | A számláló megfelelő módon működik. | Sikeres | – |
| 2026.11.13 | Backend fejlesztő | A számláló megfelelő módon működik. | Sikeres | – |

| TC-13  –  Amőba: játékállapot megmaradása |  |
|---|---|
| **Specifikáció** | F-15 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A folyamatban lévő játék újratöltés és szerver-újraindítás után is folytatható, a megszakított játék viszont nem. |
| **Lépések** | 1. Egy folyamatban lévő játék közben töltsd újra az oldalt.<br>2. Indítsd újra a szervert, majd töltsd újra az oldalt.<br>3. Jelentkezz ki és be egy félbehagyott játékkal.<br>4. Nyisd meg az amőba oldalt olyan fiókkal, amelyiknek még nem volt játéka. |
| **Elvárt eredmény** | 1–2. A játék ugyanott folytatódik, a beállítások (mód, méret, nehézség) is a mentett játékból jönnek.<br>3. A megszakított játék nem folytatható, az indítóképernyő jelenik meg.<br>4. Az indítóképernyő látszik, hibaüzenet nélkül. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.13 | Tesztelő csapat | A játék állapota az elvártaknak megfelelve megmarad. | Sikeres | – |
| 2026.12.09. | Backend fejlesztő | A játék állapota az elvártaknak megfelelve megmarad. | Sikeres | – |
| 2026.12.09. | Backend fejlesztő | A játék állapota az elvártaknak megfelelve megmarad. | Sikeres | – |

| TC-23  –  Gépelős játék: kör indítása |  |
|---|---|
| **Specifikáció** | F-19, UC-06 |
| **Módszer** | Kézi (böngésző, curl) |
| **Cél** | A kör szöveggel indul, a kezdési időt a szerver rögzíti, és gép elleni módban megérkezik a bot sebessége. |
| **Lépések** | 1. Indíts gyakorló kört.<br>2. Indíts gép elleni kört mind a három nehézségi szinten (lassú, közepes, gyors), több alkalommal.<br>3. Nézd meg a /typing/start válaszát (session_id, text, bot_wpm).<br>4. Indíts új kört egy félbehagyott kör közben.<br>5. Töröld az API-kulcsot (vagy állíts be hibásat), és indíts kört.<br>6. Mérd az indítás válaszidejét, majd gépeld be a szöveget, és hasonlítsd össze az eredményben szereplő idővel. |
| **Elvárt eredmény** | 1. Rövid betöltés után a válasz szöveget és kör azonosítót tartalmaz, botadatot nem.<br>2. A válasz tartalmazza a bot sebességét (bot_wpm), amely a szinthez tartozó alapérték körül, körönként enyhén (kb. ±10%) ingadozik.<br>3. A kezdési időt a szerver rögzíti a szöveg előállítása után, a kliens nem küld időt.<br>4. Az előző kör megszakad, pont nem keletkezik.<br>5. A kör nem indul el, érthető hibaüzenet jelenik meg (503), az előző aktív kör érintetlen marad.<br>6. Az LLM válaszideje nem számít bele a gépelési időbe: az eredményben szereplő idő a szöveg megjelenésétől számít. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.11.14 | Backend fejlesztő | Az „Új játék” gombra kattintáskor az „Ismeretlen hiba történt” hibaüzenet jelenik meg, és a játék nem tud elindulni | Sikertelen | BUG-05 |
| 2026.11.14. | Backend fejlesztő | A begépelendő szöveg megjelenik, a kurzor a szövegdobozra fókuszál, és elindul a játék. | Sikeres | - |
| 2026.12.13. | Backend fejlesztő | A begépelendő szöveg megjelenik, a kurzor a szövegdobozra fókuszál, és elindul a játék. | Sikeres | - |

| TC-24  –  Gépelős játék: élő visszajelzés és a bot haladása |  |
|---|---|
| **Specifikáció** | F-20, UC-06 |
| **Módszer** | Kézi (böngésző) |
| **Cél** | A felület azonnal jelöli a helyes és a hibás karaktereket, és a bot a kapott sebességgel halad. |
| **Lépések** | 1. Indíts gép elleni kört, és kezdd el helyesen begépelni a szöveget.<br>2. Gépelj szándékosan hibás karaktert.<br>3. Javítsd a hibás karaktert törléssel.<br>4. Figyeld a bot haladását stopperrel (pl. 45 WPM-nél 10 másodperc alatt kb. 37 karakter).<br>5. Tedd a böngészőlapot néhány másodpercre háttérbe, majd vissza. |
| **Elvárt eredmény** | 1. A helyes karakterek helyes jelölést kapnak.<br>2. A hibás karakter eltérő jelölést kap.<br>3. A jelölés a javított állapotot mutatja.<br>4. A bot haladása a kapott sebességnek megfelel (karakterek száma = WPM × 5 × eltelt percek).<br>5. A megjelenített idő és a bot pozíciója csúszhat, de a végeredményt ez nem befolyásolja. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.12.06. | Backend fejlesztő | A begépelt karakterek jelölése és a gépi ellenfél haladása működik (alapforgatókönyv, a szélső- és hibaesetek nem voltak a gyors körteszt részei). | Sikeres | - |
| 2026.12.06. | Backend fejlesztő | A begépelt karakterek jelölése és a gépi ellenfél haladása működik. | Sikeres | - |

| TC-25  –  Gépelős játék: kiértékelés és pontszámítás |  |
|---|---|
| **Specifikáció** | F-21, F-07, UC-06 |
| **Módszer** | Kézi (böngésző, curl) |
| **Cél** | A szerver helyesen számolja a sebességet, a pontosságot és a pontot, gép elleni módban pedig a győztest. |
| **Lépések** | 1. Gyakorló módban gépeld be hibátlanul a teljes szöveget, és nézd meg az eredményt.<br>2. Ismételd meg a kört szándékos hibákkal.<br>3. Számold ki kézzel a WPM-et (karakterek száma / 5 / eltelt percek) és a pontosságot, és hasonlítsd össze az eredménnyel.<br>4. Gép elleni módban gépelj gyorsabban, mint a bot („lassú” szint), majd lassabban („gyors” szint).<br>5. Nézd meg a mentett rekordokat (GET /scores/me). |
| **Elvárt eredmény** | 1. Az eredmény tartalmazza az eltelt időt, a WPM-et, a pontosságot és a pontot (WPM × pontosság).<br>2. Az alacsonyabb pontosság alacsonyabb pontot ad.<br>3. Az értékek kis tűréssel egyeznek a kézi számítással (az időt a szerver méri).<br>4. A győztest a szerver dönti el (gyorsabb gépelésnél a játékos nyer, lassabbnál a gép), és ez az eredmény részleteiben rögzül.<br>5. Körönként pontosan egy rekord szerepel, a Gépelős játékhoz tartozik. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.12.06. | Backend fejlesztő | A kör kiértékelése működik, az eredmény megjelenik (alapforgatókönyv, a szélső- és hibaesetek nem voltak a gyors körteszt részei). | Sikeres | - |
| 2026.12.06. | Backend fejlesztő | A kör kiértékelése működik, az eredmény megjelenik. | Sikeres | - |

| TC-26  –  Gépelős játék: érvénytelen és ismételt beküldés |  |
|---|---|
| **Specifikáció** | F-21, UC-06 |
| **Módszer** | Kézi (curl vagy Postman, a böngészőn kívülről) |
| **Cél** | Érvénytelen, hamisított vagy ismételt eredmény nem hoz létre pontszámot. |
| **Lépések** | 1. Indíts kört, majd azonnal küldd be a /typing/finish kérést a teljes szöveggel (az emberi határt meghaladó sebesség).<br>2. Küldj a kérésben a kliens által kitalált időt is (pl. extra elapsed mező).<br>3. Küldj finish kérést ugyanarra a körre kétszer.<br>4. Küldj finish kérést nem létező vagy lezárt session_id-vel.<br>5. Küldj finish kérést bejelentkezés nélkül. |
| **Elvárt eredmény** | 1. Az eredmény elutasításra kerül („Az eredmény érvénytelen, a kör nem számít.”), rekord nem keletkezik.<br>2. A kliens által küldött idő figyelmen kívül marad, a szerver a saját idejét használja.<br>3. A második beküldést a szerver elutasítja, második rekord nem keletkezik.<br>4. Elutasítás (404 vagy 409), rekord nem keletkezik.<br>5. 401-es válasz. |

**Futtatások**

| Dátum | Tesztelő | Tényleges eredmény | Eredmény | Hibajegy |
|---|---|---|---|---|
| 2026.12.12. | Tesztelő csapat | Minden érvénytelen eredményt vagy kérést elutasított a backend, ami az elvárt eredmény. | Sikeres | – |

## 4. Megszűnt tesztesetek

Az admin felület kikerült a projektből (a játéktartalmat az LLM valós időben generálja, felhasználó- és pontszámkezelő felület nincs, a felhasználó letiltása szükség esetén közvetlenül az adatbázisban történik), ezért az alábbi tesztesetek megszűntek. A részletes leírásukat töröltük, az azonosítók a nyomon követhetőség miatt megmaradnak az 1. fejezet táblázatában. A Memóriajáték kikerült a projektből, a Kő-papír-olló pedig hatodik játékként került be (TC-30–TC-32).

| Teszteset | Korábbi funkció | Indok |
|---|---|---|
| TC-14 Admin: felhasználókezelés | F-28, UC-10 (1.0-s specifikáció) | Az admin felület kikerült; a felhasználó letiltása szükség esetén közvetlenül az adatbázisban történik (TC-40). |
| TC-15 Admin: pontszámkezelés | F-29, UC-12 (1.0-s specifikáció) | Eredmény törlése és ranglista-nullázás nincs. |
| TC-16 Admin: szavak és gépelős szövegek kezelése | F-30, UC-11 (1.0-s specifikáció) | A szót, a szöveget és a kvízkérdéseket az LLM valós időben generálja, nem tárolódnak; ennek tesztelése a TC-36–TC-38. |
| TC-17 Admin: statisztika | F-31 (1.0-s specifikáció) | Statisztikai felület nincs. |

## 5. Új teszteset felvétele (útmutató)

Új teszteset felvételekor:

1. Adj neki egy új, sorban következő azonosítót (TC-48, TC-49, …), és add meg a hivatkozott funkciót vagy használati esetet.

2. Töltsd ki a Cél, a Lépések és az Elvárt eredmény mezőket, mielőtt lefuttatnád a tesztet.

3. Minden futtatáshoz vegyél fel egy új sort a Futtatások táblázatban: dátum, tesztelő neve, a ténylegesen tapasztalt eredmény, az eredmény minősítése, és sikertelen esetén a kapcsolódó hibajegy azonosítója a Bugriportból.

4. Ha a teszt sikertelen, vegyél fel hibát a Bugriportba, javítás után pedig futtasd újra a tesztet, és az újabb futtatást is rögzítsd.

5. Frissítsd az 1. fejezet összefoglaló táblázatát és az Utolsó frissítés dátumát.
