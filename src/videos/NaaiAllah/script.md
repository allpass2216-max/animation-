# NaaiAllah — script

Status: SCRIPT ONLY (2026-11-28). Waiting for the user's recording voice/naaiallah.mp3.
Genre: LESSON / SEEKH reel (story + faith/life lesson). NO puzzle-style ending, NO A-D options.
User instruction: wherever the reference says God / Bhagwan, use **Allah**. Muslim setting, respectful.
Voice language: Hinglish (Roman script). Handle: **@rehanfact** (not given in the brief; the user's handle).
Look: HOUSE STYLE v2 (NOTES.md). Target: 9 lines, 119 words, about 32-35 s after clean_voice (+2 s tail).
**Visual rule (important):** Allah is NEVER drawn or personified (no figure, face, light-being or idol). Faith is shown only
through a masjid, a prayer mat, raised hands in dua, a tasbeeh, and Arabic calligraphy of "اللّٰه" as decoration (Amiri font,
already in src/lib/fonts.ts). On-screen chips stay Roman capitals (CLAUDE.md: no Devanagari; the Arabic is artwork, not a chip).

## Reference study: refs/ref18.mp4 (103 s, 720x1280, "Kya duniya me Bhagwan hote hai ya nahi?")
Whisper is still blocked; the reel has Devanagari captions, read from 1 fps frames.
1. **Main idea:** the classic barber parable: a barber tells his customer "Bhagwan nahi hote, warna duniya mein itna dukh
   (bhookh, bimari, garibi) kyun?"; the customer leaves silently, sees a beggar with long matted hair and beard, comes back:
   "duniya mein naai hote hi nahi"; the barber: "main hoon, woh mere paas aaya hi nahi"; the customer: "wahi baat hai".
2. **Hook:** "Ek naai ne kaha Bhagwan nahi hote, lekin saamne baithe insaan ne aisa jawab diya ki naai ki zubaan atak gayi".
3. **Problem:** blaming God for the world's suffering while never moving towards Him or His guidance.
4. **Seekh:** people who don't walk the path He showed, then ask why He doesn't help; suffering isn't proof He doesn't exist.
5. **Ending:** a man praying at a temple; the depiction of Bhagwan (Krishna) as a figure is used often. Ours: Allah, no
   depiction at all (see visual rule), a Hyderabad setting, new names and wording, and a practical last line (take the first step).

## 1. VIDEO IDEA
In Hyderabad, barber Rafiq bhai tells his customer Salman "Allah hote toh itna dukh kyun?"; Salman answers with the long-haired
faqeer outside: "naai hote toh iske baal itne lambe kyun?", because he never came to the barber.

## 2. SEEKH
Help is there, but it reaches the one who walks towards it: before asking "where is the help?", take the first step yourself:
dua, effort and trust.

## 3. SCRIPT WITH LABELS
**HOOK:**
1. [curious] Ek naai ne kaha, Allah hote hi nahi, aur customer ne aisa jawab diya ki woh chup ho gaya.

**BODY:**
2. Hyderabad mein Salman, Rafiq bhai ki dukaan par baal katwane baitha.
3. Rafiq bole, Allah hote, toh duniya mein itni bhookh, itni bimari kyun?
4. Salman chup raha, paise diye, aur bahar nikal gaya.

**RE-HOOK:**
5. [curious] Bahar ek faqeer baitha tha, lambe ulajhe baal, badi si daadhi.
6. Salman laut ke bola, Rafiq bhai, duniya mein naai hote hi nahi!
7. Rafiq hanse, main toh yahin hoon, woh mere paas aaya hi nahi.

**LESSON:**
8. [softly] Salman muskuraya, bas yahi baat hai, jo Allah ki taraf qadam hi nahi badhata, wahi poochta hai madad kahan hai.

**ENDING:**
9. Dua, mehnat aur bharosa, pehla qadam humein hi uthana hai, follow karo @rehanfact!

## 4. CLEAN VOICEOVER SCRIPT
```
[curious] Ek naai ne kaha, Allah hote hi nahi, aur customer ne aisa jawab diya ki woh chup ho gaya.
Hyderabad mein Salman, Rafiq bhai ki dukaan par baal katwane baitha.
Rafiq bole, Allah hote, toh duniya mein itni bhookh, itni bimari kyun?
Salman chup raha, paise diye, aur bahar nikal gaya.
[curious] Bahar ek faqeer baitha tha, lambe ulajhe baal, badi si daadhi.
Salman laut ke bola, Rafiq bhai, duniya mein naai hote hi nahi!
Rafiq hanse, main toh yahin hoon, woh mere paas aaya hi nahi.
[softly] Salman muskuraya, bas yahi baat hai, jo Allah ki taraf qadam hi nahi badhata, wahi poochta hai madad kahan hai.
Dua, mehnat aur bharosa, pehla qadam humein hi uthana hai, follow karo @rehanfact!
```

## 5. ON-SCREEN TEXT CHIPS (house style v2: karaoke captions on every word + these)
| Line | Chips / UI |
|---|---|
| 1 | top banner `NAAI NE KAHA,` / `ALLAH HOTE HI NAHI?` from frame 0 |
| 2 | name pills `SALMAN` · `RAFIQ BHAI` · shop board `RAFIQ HAIR SALOON` |
| 3 | `ITNI BHOOKH?` · `ITNI BIMARI?` (small thought-bubble vignettes: an empty plate, a hospital bed) |
| 4 | `CHUP RAHA` |
| 5 | name pill `FAQEER` · `LAMBE BAAL, DAADHI` |
| 6 | `NAAI HOTE HI NAHI!` (slams) |
| 7 | `MAIN TOH YAHIN HOON` · `WOH AAYA HI NAHI` |
| 8 | `QADAM HI NAHI BADHAYA` · `MADAD KAHAN HAI?` |
| 9 | `DUA + MEHNAT + BHAROSA` · `PEHLA QADAM HUMARA` · @rehanfact profile card, Follow tapped |

## 6. FRAME ZERO
- **Subject:** Rafiq bhai (chunky, big head, white kurta, skull cap, short beard, comb behind his ear) cutting Salman's hair;
  Salman (chunky, young, neat beard) in the barber chair under a striped cape, looking up at him.
- **Background:** a small Hyderabadi street saloon: mirror with bulbs, scissors and combs, a wall clock, a "RAFIQ HAIR SALOON"
  board; outside the open front, the Charminar-style arches of the old city in soft afternoon light and a busy lane.
- **Main action (moving at frame 0):** the scissors snip, hair falls with gravity, Rafiq waves the comb as he talks, a speech
  bubble pops with a crossed-out question mark.
- **Camera:** eye level from the mirror side, slow push-in towards the two faces.
- **Key visual:** the banner `NAAI NE KAHA, / ALLAH HOTE HI NAHI?` and the falling hair.

## 7. FINAL LESSON
Madad us tak pahunchti hai jo uski taraf qadam badhata hai, isliye shikayat se pehle dua, mehnat aur bharose ka pehla qadam khud uthao.
