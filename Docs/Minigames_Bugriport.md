# JÁTÉKGYŰJTEMÉNY

Bugriport

A fejlesztés és tesztelés során talált hibák dokumentálása: leírás, reprodukálás, javítás állapota.

|  |  |
|---|---|
| **Projekt** | Játékgyűjtemény (Minigames) |
| **Dokumentum** | Bugriport |
| **Dokumentumverzió** | 1.0 (élő dokumentum, folyamatosan bővül) |
| **Utolsó frissítés** | 2026. november 8. |
| **Kapcsolódó dokumentumok** | Tesztelési jegyzőkönyv (Minigames_Tesztelesi_Jegyzokonyv.docx), Rendszerterv, Funkcionális specifikáció |

Ez a dokumentum folyamatosan bővülő hibalista: minden új hibához új kártyát kell felvenni a 2. fejezetben, a meglévők szerkezetét másolva (lásd a dokumentum végén lévő útmutatót). Az Állapot mező értékei: Nyitott, Folyamatban, Javítva, Újratesztelve, Lezárva. Minden hibához tartozik egy teszteset a Tesztelési jegyzőkönyvben, ahol a javítás utáni újratesztelés is rögzítésre kerül.

## 1. Összefoglaló

| Azonosító | Cím | Súlyosság | Állapot |
|---|---|---|---|
| BUG-01 | Az alkalmazás nem indul: hiányzó users tábla (NoReferencedTableError) | Kritikus | Lezárva |
| BUG-02 | Bejelentkezés után nem a főoldal jelenik meg | Kritikus | Lezárva |
| BUG-03 | Amőba indításakor „ismeretlen hiba történt” hibaüzenet | Kisebb | Lezárva |
| BUG-04 | Amőba: Kattintáskor a tábla eltűnik és nem történik semmi. | Kritikus | Lezárva |
| BUG-05 | Gépelős: Új játék indításakor „Ismeretlen hiba történt…” hibaüzenet. | Kritikus | Lezárva |
| BUG-06 | Linuxon a start.sh nem indította el az alkalmazást | Kritikus | Lezárva |
| BUG-07 | Akasztófa: „JSON.parse: unexpected character at line 1 column 1 of the JSON data” hibaüzenet | Kritikus | Lezárva |
| BUG-08 | Kvíz: „Hiba történt” hibaüzenet. | Kritikus | Lezárva |
| BUG-09 | Számkitalálónál nem jelenik meg a top 3 | Kisebb | Lezárva |
| BUG-10 | Kvíz játékban a válaszlehetőségre kattintva „Érvénytelen kérés” hibaüzenet | Kritikus | Lezárva |
| BUG-11 | Akasztófa: Nem ment pontszámot a játék végén | Közepes | Lezárva |

## 2. Hibák

| BUG-01  –  Az alkalmazás nem indul: hiányzó users tábla (NoReferencedTableError) |  |
|---|---|
| **Leírás** | Az alkalmazás indításakor a `db.create_all()` hívás sqlalchemy.exc.NoReferencedTableError hibával leállt: a score tábla user_id oszlopának külső kulcsa a users.id oszlopra hivatkozott, de a users nevű tábla nem szerepelt az adatbázis-metaadatok között. A User modellben a táblanév megadása `tablename = "users"` alakban szerepelt a `__tablename__ = "users"` helyett (a kettős aláhúzás hiányzott). A SQLAlchemy csak a \_\_tablename\_\_ attribútumot veszi figyelembe, ezért a táblának saját maga adott nevet (user), a külső kulcs viszont a users táblára mutatott. |
| **Reprodukálás lépései** | 1. Töröld a Backend/minigames.db fájlt (vagy indíts üres környezetben).<br>2. Indítsd el az alkalmazást (start.bat vagy python app.py).<br>3. Figyeld a konzolt. |
| **Elvárt viselkedés** | Az alkalmazás hibaüzenet nélkül elindul, létrejönnek az adatbázis táblái (users, scores, game_sessions, words, typing_texts), és a szerver fogadja a kéréseket. |
| **Tényleges viselkedés** | Az indítás a `db.create_all()` hívásnál leáll, a konzolon a következő hiba jelenik meg: NoReferencedTableError: Foreign key associated with column 'score.user_id' could not find table 'users' with which to generate a foreign key to target column 'id'. A folyamat hibakóddal (1) kilép. |
| **Súlyosság** | Kritikus – az alkalmazás nem indul el, így semmilyen funkció nem érhető el. |
| **Érintett modul / fájl** | Backend, models.py (User modell táblaneve), app.py (`db.create_all()` hívás a create_app függvényben). |
| **Talált dátum / tesztelő** | 2026.11.07., backend fejlesztői indítás közben (PyCharm). |
| **Állapot** | Lezárva |
| **Javítás leírása** | A User modellben a tablename attribútum `__tablename__ = "users"` alakra javítva, így a users tábla létrejön, és a Score.user_id külső kulcs feloldható. A javítás után az alkalmazás elindul. |
| **Javítás dátuma** | 2026.11.07. |
| **Kapcsolódó teszteset** | TC-05 |

| BUG-03  –  Amőba indításakor „ismeretlen hiba történt” hibaüzenet |  |
|---|---|
| **Leírás** | Az amőba kiválasztása után a főoldalon a játék sikeresen betölt, de hibaüzenetet ír. (Ismeretlen hiba történt. Próbáld újra.) <br>Egyébként tudsz játékot indítani. A konzol ablakot nézve az a game_session.py és a tictactoe.py-ra hivatkozva TypeError-t ír. A első gyanú az, hogy a backendben egy rossz metódushívás történik. |
| **Reprodukálás lépései** | 1. Indíts el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indíts el az amőba játékot a főoldalon. |
| **Elvárt viselkedés** | A játék betöltődik és a mód és méret kiválasztása után, az Új játék gombra kattintva, a játék elindul |
| **Tényleges viselkedés** | A játék betöltődik, de dob egy hibaüzenetet. (Ismeretlen hiba történt. Próbáld újra.)<br>Játékot tudsz indítani, a megfelelő tábla és játékmód indul el. |
| **Súlyosság** | Kisebb – A játék a hibaüzenetet leszámítva elindul. |
| **Érintett modul / fájl** | Backend, game_sessions.py, illetve tictactoe.py |
| **Talált dátum / tesztelő** | 2026.11.08., A játék tesztelésekor, Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | A game_sessions.py-ban a `GameSession.status._in(“active”, “finished”)` hívás, `GameSession.status._in((“active”, “finished”))` "-re lett cserélve. |
| **Javítás dátuma** | 2026.11.08. |
| **Kapcsolódó teszteset** | TC-08 |

| BUG-04  –  Amőba: Kattintáskor a tábla eltűnik és nem történik semmi. |  |
|---|---|
| **Leírás** | Új játék indítása után egy üres mezőre kattintva a játéktábla eltűnik és a játék nem folytatódik. |
| **Reprodukálás lépései** | 1. Indíts el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indíts el az amőba játékot a főoldalon.<br>4. Indíts új játékot.<br>5. Kattints egy üres mezőre |
| **Elvárt viselkedés** | Az üres mezőre a soron lévő jel elhelyezésre kerül. |
| **Tényleges viselkedés** | Az üres mezőre való kattintás után a tábla eltűnik és a játék nem folytatódik. |
| **Súlyosság** | Kritikus – A játék így nem halad tovább az inicializálástól. |
| **Érintett modul / fájl** | Frontend, tictactoe.js |
| **Talált dátum / tesztelő** | 2026.11.08., A játék tesztelésekor, Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | A tictactoe.js fájlban a makeMove metódusban a lastAIMove változó game.ai helyett game.ai_move lett |
| **Javítás dátuma** | 2026.11.08. |
| **Kapcsolódó teszteset** | TC-09 |

| BUG-05  –  Gépelős: Új játék indításakor „Ismeretlen hiba történt…” hibaüzenet. |  |
|---|---|
| **Leírás** | Új játék indításakor „Ismeretlen hiba történt…” hibaüzenet jelent meg és a játék nem kezdődött meg. |
| **Reprodukálás lépései** | 1. Indíts el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indíts el a gépelős játékot a főoldalon<br>4. Válassz módot (és nehézségi fokot ha szükséges).<br>5. Indíts új játékot. |
| **Elvárt viselkedés** | A begépelendő szöveg megjelenik, a kurzor a szövegdobozra fókuszál, és elindul a játék. |
| **Tényleges viselkedés** | Az „Új játék” gombra kattintáskor az említett hibaüzenet jelenik meg, és a játék nem tud elindulni |
| **Súlyosság** | Kritikus |
| **Érintett modul / fájl** | Backend, typing_game.py |
| **Talált dátum / tesztelő** | 2026.11.14. |
| **Állapot** | Lezárva |
| **Javítás leírása** | A typing_game.py-ban a start végpont logikájánál a text helyett text_id és text változókat kell átadni külön a frontendnek. |
| **Javítás dátuma** | 2026.11.14 |
| **Kapcsolódó teszteset** | TC-23 |

| BUG-06  –  Linuxon a start.sh nem indította el az alkalmazást |  |
|---|---|
| **Leírás** | A start.sh szkript indításakor hibaüzenetet dobott a terminál/konzol Arch Linux rendszeren. |
| **Reprodukálás lépései** | 1. Nyiss meg egy terminált<br>2. Lépj bele a projekt mappájába cd paranccsal<br>3. ./start.sh paranccsal indíts el az alkalmazást |
| **Elvárt viselkedés** | A függőségek ellenőrzése és esetleges telepítése után az alkalmazás elindul |
| **Tényleges viselkedés** | Hibaüzenetet dob a függőségek telepítése közben. |
| **Súlyosság** | Kritikus |
| **Érintett modul / fájl** | start.sh |
| **Talált dátum / tesztelő** | 2026.11.27., Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | A start.sh szkripben egy virtuális python környezetet hoz létre a függőségek telepítéséhez. |
| **Javítás dátuma** | 2026.11.27. |
| **Kapcsolódó teszteset** | - |

| BUG-07 – Akasztófa: „JSON.parse: unexpected character at line 1 column 1 of the JSON data” hibaüzenet |  |
|---|---|
| **Leírás** | Az akasztófa játékban új játék indításakor a fent említett hibaüzenetet kapjuk. |
| **Reprodukálás lépései** | 1. Indítsd el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indítsd el az akasztófa játékot a főoldalon.<br>4. Válassz módot (és nehézségi fokot, ha szükséges).<br>5. Indíts új játékot. |
| **Elvárt viselkedés** | A játék kap az LLM-től egy szót, és ezt átadja a játékosnak, hogy találja ki. |
| **Tényleges viselkedés** | „JSON.parse: unexpected character at line 1 column 1 of the JSON data” hibaüzenet jelenik meg a játék felületén. |
| **Súlyosság** | Kritikus |
| **Érintett modul / fájl** | Frontend, hangman.js; Backend, app.py, hangman.py |
| **Talált dátum / tesztelő** | 2026.11.28., Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | A főbb hiba a backend-ben volt, regisztrálni kellett a játékot az app.py-ban, illetve a hangman.py-ban a hangman_bp Blueprint változó bp-re változott, hogy kompatibilis legyen az app.py modullal. |
| **Javítás dátuma** | 2026.11.28. |
| **Kapcsolódó teszteset** | TC-20 |

| BUG-08 – Kvíz: „Hiba történt” hibaüzenet |  |
|---|---|
| **Leírás** | A kvíz játék indításakor „Hiba történt” hibaüzenetet kapunk. |
| **Reprodukálás lépései** | 1. Indítsd el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indítsd el a kvíz játékot a főoldalon.<br>4. Válassz módot (és nehézségi fokot, ha szükséges).<br>5. Indíts új játékot. |
| **Elvárt viselkedés** | A kvíz megkapja az LLM-től vagy a fallback kérdéseket és válaszokat, majd elindulnak a kvízkérdések. |
| **Tényleges viselkedés** | „Hiba történt” hibaüzenetet kapunk. |
| **Súlyosság** | Kritikus |
| **Érintett modul / fájl** | Backend, quiz.py |
| **Talált dátum / tesztelő** | 2026.11.29., Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | A `generated = content_generator.generate_quiz()` változó `generated = content_pool.pick_quiz_questions(count=QUESTION_COUNT)` értékre változott. |
| **Javítás dátuma** | 2026.11.29. |
| **Kapcsolódó teszteset** | TC-27 |

| BUG-09 – Számkitalálónál nem jelenik meg a top 3 |  |
|---|---|
| **Leírás** | A főoldalon és a számkitaláló játékon belül nem jelennek meg a legmagasabb pontszámok. |
| **Reprodukálás lépései** | 1. Indítsd el az alkalmazást.<br>2. Lépj be, ha szükséges.<br>3. A főoldalon ellenőrizd, hogy megjelenik-e a top 3 lista.<br>4. A játékon belül is ellenőrizd. |
| **Elvárt viselkedés** | Megjelenik a top 3-as lista a legmagasabb pontszámokkal. |
| **Tényleges viselkedés** | „Még nincs eredmény” üzenetet írja ki, mintha nem lenne elért pontszám. |
| **Súlyosság** | Kisebb |
| **Érintett modul / fájl** | Backend, scores.py és Frontend, index.js |
| **Talált dátum / tesztelő** | 2026.12.06., Backend |
| **Állapot** | Lezárva |
| **Javítás leírása** | Az érintett fájlokban a „number” változót „number_guess”-re javítottam. |
| **Javítás dátuma** | 2026.12.06. |
| **Kapcsolódó teszteset** | TC-39 |

| BUG-10 – Kvíz játékban a válaszlehetőségre kattintva „Érvénytelen kérés” hibaüzenet |  |
|---|---|
| **Leírás** | A kvíz játékban bármelyik válaszlehetőségre kattintva „Érvénytelen kérés” hibaüzenetet kapunk. |
| **Reprodukálás lépései** | 1. Indítsd el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indítsd el a kvíz játékot a főoldalon.<br>4. Válassz módot (és nehézségi fokot, ha szükséges).<br>5. Indíts új játékot.<br>6. Válassz ki egy válaszlehetőséget kattintással. |
| **Elvárt viselkedés** | A válasz ellenőrzése után megkapjuk, hogy helyes választ adtunk-e vagy sem. |
| **Tényleges viselkedés** | „Érvénytelen kérés” hibaüzenetet kapunk a válaszok alatt (400-as hibakód). |
| **Súlyosság** | Kritikus |
| **Érintett modul / fájl** | Frontend, quiz.js |
| **Talált dátum / tesztelő** | 2026.12.06., Backend |
| **Állapot** | Lezárva |
| **Javítás leírása** | Az érintett fájlban a `sendAnswer` metódusban rossz változónév volt használva (`answer`), ezt javítottam `choice`-ra, amit az alkalmazás vár. |
| **Javítás dátuma** | 2026.12.06. |
| **Kapcsolódó teszteset** | TC-28 |

| BUG-11 – Akasztófa: Nem ment pontszámot a játék végén |  |
|---|---|
| **Leírás** | Az akasztófa játék sikeres befejezés után nem menti el a pontszámot az adatbázisba. |
| **Reprodukálás lépései** | 1. Indítsd el az alkalmazást.<br>2. Jelentkezz be, ha nem vagy.<br>3. Indítsd el az akasztófa játékot a főoldalon.<br>4. Válassz nehézségi fokot.<br>5. Indíts új játékot.<br>6. Nyerd meg a kört. |
| **Elvárt viselkedés** | A megnyert kör után a hibák alapján értékelve kapunk egy pontot, ami az adatbázisba el lesz mentve, és ha ez a legjobb pontszámunk, akkor a top 3 lista frissül az eredménnyel. |
| **Tényleges viselkedés** | A megnyert kör után a hibák alapján értékelve kapunk egy pontot, de ez nem mentődik el az adatbázisba, így a top 3 lista sem frissül. |
| **Súlyosság** | Közepes |
| **Érintett modul / fájl** | Backend, hangman.py |
| **Talált dátum / tesztelő** | 2026.12.06., Backend fejlesztő |
| **Állapot** | Lezárva |
| **Javítás leírása** | Az említett Python-modulban nem volt megírva a pontmentés logikája, ezért a lehető legkevesebb kód módosításával implementáltam. |
| **Javítás dátuma** | 2026.12.13. |
| **Kapcsolódó teszteset** | TC-22 |



-------------------------------------
## 3. Új hiba felvétele (útmutató)

Új hiba felvételekor:

1. Adj neki egy új, sorban következő azonosítót (BUG-03, BUG-04, …).
2. Töltsd ki a Leírás, a Reprodukálás lépései, az Elvárt és a Tényleges viselkedés mezőket minél konkrétabban, hogy a hiba más gépen is visszakereshető legyen. A konzolon látott hibaüzenetet másold be szó szerint.
3. Állítsd be a Súlyosságot (kritikus / közepes / kisebb) és az Állapotot (kezdetben Nyitott), és add meg a kapcsolódó tesztesetet a Tesztelési jegyzőkönyvből (ha még nincs ilyen, vegyél fel egyet).
4. Javítás után töltsd ki a Javítás leírása és a Javítás dátuma mezőket, az Állapotot állítsd Javítva értékre, majd futtasd újra a kapcsolódó tesztesetet, és rögzítsd az új futtatást a Tesztelési jegyzőkönyvben. Sikeres újratesztelés után az Állapot Lezárva lehet.
5. Frissítsd az 1. fejezet összefoglaló táblázatát és a dokumentum tetején az Utolsó frissítés dátumát.
