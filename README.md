# Játékgyűjtemény (MinigamesAFP)

Hat játékot kínáló webalkalmazás, amely regisztrációhoz kötött felület mögött fut. A bejelentkezett játékosok eredményei játékonként mentődnek, és minden játéknál megjelenik a legjobb három játékos (Top 3).

Ez a projekt egy egyetemi kurzus csapatmunkája.

## Játékok

| Játék | Röviden |
| --- | --- |
| Amőba | Gép ellen vagy ketten egy gépen, 3×3-as és 5×5-ös táblán. |
| Akasztófa | Találd ki a szót, mielőtt elfogynak a próbálkozásaid. |
| Gépelős játék | Írd be a szöveget minél gyorsabban és pontosabban, gép ellen vagy gyakorlás módban. |
| Kvíz | 10 kérdés, kérdésenként négy válasz; a pont a helyes válaszok száma. |
| Kő-papír-olló | Öt körös meccs a gép ellen. |
| Számkitaláló | Találd ki a gondolt számot minél kevesebb tippből, három nehézségi szinten. |
| Aknakereső | Találd meg a üres helyeket és ugy, hogy ne lépj aknára. |
| Snake | Egyél minél többet a kigyóval |
## Főbb funkciók

- Regisztráció, bejelentkezés és kijelentkezés
- Játékonkénti Top 3 a főoldalon és a játékoldalakon
- A félbehagyott játék oldalfrissítés után folytatható
- Világos és sötét téma
- Az Akasztófa, a Gépelős játék és a Kvíz tartalmát LLM generálja; ha az LLM nem érhető el, tartalék tartalom áll rendelkezésre

## Technológiák

- **Backend:** Python, Flask, adatbázis SQLAlchemy-n keresztül
- **Frontend:** HTML, CSS és JavaScript (keretrendszer nélkül)
- **Tartalomgenerálás:** szolgáltatófüggetlen LLM-illesztés (Anthropic vagy OpenAI-kompatibilis API)

## Futtatás

1. Töltsd le a repót (`git clone` vagy ZIP).
2. Hozz létre egy `.env` fájlt az LLM beállításaival (lásd lentebb). Nélküle is elindul az alkalmazás, ilyenkor a játékok a tartalék tartalmat használják.
3. Indítsd el a `start.bat` fájlt.
4. Nyisd meg a böngészőben: `http://localhost:[PORT]`

> Előfeltétel: Python 3 és a szükséges csomagok telepítése. [TODO: pontos verzió és `pip install` parancs]

## LLM beállítása

A kulcsot soha ne töltsd fel a repóba: a `.env` fájl legyen a `.gitignore`-ban.

| Változó | Jelentés | Alapérték |
| --- | --- | --- |
| `LLM_PROVIDER` | `anthropic`, `openai` (bármely OpenAI-kompatibilis API) vagy `none` | `none` |
| `LLM_API_KEY` | API-kulcs (helyi Ollamához nem kötelező) | – |
| `LLM_MODEL` | A használt modell neve | – |
| `LLM_BASE_URL` | Csak `openai` esetén: az API címe | `https://api.openai.com/v1` |
| `LLM_TIMEOUT` | Időkorlát másodpercben | `20` |
| `LLM_MAX_ATTEMPTS` | Próbálkozások száma egy generálásnál | `3` |
| `LLM_TEMPERATURE` | Opcionális, megadás nélkül nem kerül a kérésbe | – |

Példa `.env`:

```
LLM_PROVIDER=anthropic
LLM_API_KEY=ide_jon_a_kulcs
LLM_MODEL=ide_jon_a_modell_neve
```

## Mappastruktúra

```
Backend/
  Games/                  játékmodulok (tictactoe, hangman, typing_game, quiz, ...)
  content_generator.py    LLM-es tartalomgenerálás
  content_pool.py         generált tartalom kiszolgálása, tartalék
  fallback_content.json   tartalék tartalom LLM nélkül
Frontend/
  index.html, *.html      főoldal és játékoldalak
  style.css               közös stíluslap
  common.js, theme.js     közös segédfüggvények és témaváltó
```

## Csapat

Csapat: Szadai Dávid (Amóba, gépelős játék, dokumentáció)
        Földházi Zsombor(kviz, számkitaláló, kő-papír-olló,aknakereső, dokumentáció)
        Angyal Marcell(Tesztelő és Akasztófa,Snake,dokumentáció)
        Oláh Károly(Tesztelő és Akasztófa,dokumentáció)
