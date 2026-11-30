# HallProfit sync report

- Final: out/HallProfit_vertical.mp4 (re-encoded yuv420p), 4341 frames @ 60 fps (expected 4341), video 72.350 s, audio 72.362 s, diff 12.0 ms
- Loudness -14.0 LUFS integrated, true peak -2.5 dBTP. Voice offset vs the untouched voice file: +0.0 ms (+0.00 frames)
- Video stream: {'codec_name': 'h264', 'profile': 'High', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '60/1', 'side_data_list': [{}]}

Visual-change frame = the frame (word-6..word+7) with the largest picture change, measured on the final MP4.
Cues are keyed in code to the word's start frame; scene cuts and continuous camera motion also change the picture, so the measured peak is evidence, the code key is exact.

| Word | Spoken (s) | Word frame | Biggest change at | Diff (f) | Visual |
|---|---|---|---|---|---|
| ATHASI | 3.03 | 182 | 181 | -1 | Hook counter lands on ₹88,000 + stack appears |
| DIYE | 4.53 | 272 | 276 | +4 | Papa slides the money to Uncle |
| KITNE | 8.34 | 500 | 504 | +4 | KITNE PAISE KAMAAYE? + coins swirl |
| KIRAYE | 11.79 | 707 | 711 | +4 | KIRAYE PAR + golden key |
| KUL | 14.97 | 898 | 901 | +3 | KUL KAMAAI chip |
| AATH | 18.69 | 1121 | 1125 | +4 | ₹8,000 pill + notes fly to staff |
| SAAT | 21.42 | 1285 | 1285 | +0 | ₹7,000 pill + notes into meter |
| PAANCH | 24.54 | 1472 | 1472 | +0 | ₹5,000 pill + notes into toolbox |
| ADSATH | 28.29 | 1697 | 1700 | +3 | BACHE ₹68,000 |
| RUKO | 29.94 | 1796 | 1796 | +0 | Barrier slams, red light, shake |
| LOAN | 34.71 | 2083 | 2086 | +3 | LOAN EMI chip + stamp |
| FIXED | 37.59 | 2255 | 2259 | +4 | FIXED KHARCH chip + bills rain |
| TEEN | 40.50 | 2430 | 2434 | +4 | 3 SHAADIYAN, tiles pop |
| DO | 43.02 | 2581 | 2583 | +2 | ₹2,64,000 pill |
| SAATH | 46.20 | 2772 | 2775 | +3 | ₹60,000 printed |
| EK | 49.32 | 2959 | 2959 | +0 | ₹1,20,000 printed, Uncle shocked |
| CHAURASI | 52.50 | 3150 | 3153 | +3 | ₹84,000 pill |
| OPERATING | 54.48 | 3269 | 3272 | +3 | OPERATING PROFIT! + jump |
| ATHAAIS | 59.40 | 3564 | 3568 | +4 | ₹28,000 x3 |
| ASLI | 61.56 | 3694 | 3689 | -5 | ASLI TWIST + spotlight |
| NAHI | 66.54 | 3992 | 3995 | +3 | RENT NAHI! + bill crossed |
| KEEMAT | 68.70 | 4122 | 4125 | +3 | ZAMEEN KI KEEMAT |
| PROPE | 70.11 | 4207 | 4210 | +3 | PROPE— glitch freeze |

Notes: positive diffs (+3/+4 f) are the pop-in animations, which start on the word frame and reach their biggest
change mid-pop. ASLI (-5 f) is by design: the spotlight switches on 4 f before "asli" so the chip lands in light.
Voice: unedited original, 0.0 ms offset. No music. Render log: Remotion 4.0.544 + @remotion/three (Three.js r171,
WebGL via ANGLE), 1080x1920 vertical, 60 fps, H.264 High yuv420p CRF 17, AAC 320k 48 kHz. Not used: true depth of field
and motion blur (fog haze + cut streaks instead).
