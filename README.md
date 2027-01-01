<img src="logo.png" alt="Sankh" width="96">

# Open Nubia · Sankh

A nonprofit, open-source Nubian dictionary and learning app for Android and the browser. Compare Nobiin, Kenzi, Dongolawi and nine additional Nubian collections. Search by Arabic or English meaning, a transcribed form, or a number. Check a word against its source, or practise five questions at a time.

**سانخ** مشروع غير ربحي لتعلّم اللغات النوبية والمساهمة في حفظها. جرّب البحث عن «ماء» أو «يد»، وافتح بطاقة الكلمة لمقارنة الصيغ والتعرّف على مصدر كل صيغة. نرحّب بمراجعات أهل النوبة من كل المناطق.

## What is in version 0.5.0

From the home page, choose Nobiin, Kenzi or Dongolawi for 18, 14 or 14 short lessons. Correct recalls return after 1, 3, 7, 14 and 30 local calendar days. Wrong answers return today. Open Discover Nubia for writing practice, a schematic map, picture quizzes, heritage and stories. The map is a teaching aid. It makes no claim of a village-specific pronunciation. Only two short dialogue pairs are attested in Nobiin. Four contextual exercises use Arabic and English prompts and real dictionary forms. Narration uses local voices in Arabic or English where installed.

Adults may keep a private word, expression, proverb or story and optionally record one consenting adult for up to 60 seconds. Recording and transfers require opening adult tools. Choose a local folder when saving a copy, then carry the JSON by cable, Bluetooth or offline sharing. A recipient imports it for review. No central database, sign-in, automatic publication or in-app messaging is involved. A shared file contains unencrypted audio and text. It is separate from official packs. See [CONTRIBUTING.md](CONTRIBUTING.md).

Run **python3 build_site.py** for the static web edition and 158 per-concept pages. An optional HTTPS base URL adds canonical links and a sitemap. Serve the folder over HTTPS for microphone and modern Web APIs. For offline browser tests run **python3 test_family.py** as well as the original UI and update tests.


Read the [privacy policy in Arabic and English](PRIVACY.md) online or use **Menu → Privacy policy** in the app. A local copy is available without internet access.

من القائمة اختار **تحديث الكلمات والصوتيات**. افحص التحديثات من المشروع أو استورد ملفًا موثوقًا من جهاز تاني. كل حزمة ليها إصدار مستقل، والتقدّم والمحفوظات على جهازك.

**Menu → Word and audio updates** supports independent static snapshots for the dictionary and audio. Check manually or enable a daily index check at launch. Choose what to install. Import trusted JSON files offline, revert one version or restore bundled content. The initial [words pack](sankh-words.json) expands search aliases. The public audio channel is empty until cleared recordings are available. See the [content guide](CONTENT.md) for pack preparation, privacy, limits and distribution.

![Arabic screens showing the Nobiin teacher, first vocabulary card and journey](preview.png)

The **Journey** screen starts an eight-lesson Nobiin course. Preview three words per lesson, then recall their meanings. The Teacher screen offers 72 pronunciation examples at normal or slow speed. Play a matching game in any of 12 collections, or take the existing listening and written quizzes. Revisit saved words and missed questions from the header. The menu contains the language selector, the dedication and the research tools.

The offline dictionary contains **158 distinct concepts and 866 attestations** from 23 word and numeral lists. An attestation is a form in one source. Several sources may record the same form. Coverage varies and the Arabic glosses and mappings await community review. This is a starter dictionary. The counts below overlap across tracks.

| Collection | Code | Meanings | Attestations |
| --- | --- | ---: | ---: |
| Nobiin · الفاديجا والمحس | fia | 91 | 129 |
| Kenzi · الكنزية | xnz | 54 | 77 |
| Dongolawi · الدنقلاوية | dgl | 138 | 189 |
| Midob · الميدوب | mei | 75 | 85 |
| Dilling · الدلنج | dil | 61 | 65 |
| Ghulfan / Uncunwee · الغلفان | ghl | 77 | 79 |
| Kadaru · الكادرو | kdu | 60 | 62 |
| Karko · الكاركو | kko | 40 | 40 |
| Wali (Sudan) · الوالي | wll | 38 | 38 |
| Dair · الدائر | drb | 16 | 16 |
| Birgid / Birked · البرقد | brk | 31 | 31 |
| Old Nubian · النوبية القديمة | onw | 32 | 55 |

Birgid and Old Nubian are presented as historical documentation. The last row uses modern research transcription. ASJP characters such as 5, E and N are phonetic codes. Do not treat them as ordinary spelling or use a generic text-to-speech engine to teach them. The spelling and notation can differ across sources. See the [ASJP project](https://asjp.clld.org/).

- There are 35 interface and listing locales in [play-locales.json](play-locales.json). Translations include machine-assisted drafts. Native-language reviews are welcome. Glosses are in Arabic and English. The dedication, proverb tags and some bibliographic labels remain in Arabic.
- Listen links to 16 Nobiin WAV sessions, 72 timed listening exercises across all 16 sessions, and 14 external videos for Nobiin, Kenzi and Dongolawi. Full context examples in Listen may include questions and repeated pronunciations. Practice isolates the Nobiin response. The recordings illustrate meanings and may differ from the exact headword. Streaming large WAV files may use significant mobile data.
- The proverbs section links 500 Arabic topic entries to the original pages in Maher Habbob’s book. These are search tags. Read the original page to check each interpretation.
- The optional research view opens a pinned 27 MB third-party index with 14,140 records from five references, including the 500 proverbs. It may contain duplication, OCR errors, generated content and mixed languages. KD can combine Kenzi with Dongolawi, and FM can combine Fadijja with Mahas. This material stays separate from the teaching dictionary.

## Listening practice

Choose **Play → Listen and choose the meaning**. The audio quiz uses real Nobiin speech only. It plays a short utterance, then unlocks three meanings. Replay normally or at 0.75× speed. A skipped question is excluded from the score. Retry missed items at the end. All twelve collections retain the separate written quiz.

The timings were checked by ear against the archive and transcript. They are working annotations, pending speaker review. They cover 72 selections, not every word in every recording. The public source tree and default build contain no recordings. Optional local builds can include a speech pack supplied separately.

Without a speech pack, the Android player asks the source for just the required byte range, verifies it against the cue fingerprint and constructs a WAV in memory. Replay uses that in-memory sample. The standalone web edition seeks within the original recording and may transfer extra data. For offline training choose original WAV files you are allowed to use. Selecting local files switches short examples and quizzes to local-only by default for the session. Keep that checkbox selected to prevent network fallback for these clips. Full sessions and longer examples remain available under Listen.

## Optional offline audio

Since version 0.3.1, the app supports a separate local pack of 72 short pronunciation examples plus their 72 longer contexts. When built with this pack, lessons, the teacher, dictionary examples, listening questions and context playback use the local MP3 files without network fallback. Full archive sessions, external videos and source links are separate. No voice files are included in this repository, and the code license does not grant rights to any recordings.

Use only audio you are entitled to use. Keep the pack and any private builds outside the public source tree. The build never downloads recordings. To build with a local pack, set the path to the directory containing its MP3 files and index.

```bash
export SANKH_AUDIO_DIR="/absolute/path/to/mp3"
python3 build.py --audio "$SANKH_AUDIO_DIR"
SANKH_PREVIEW=1 bash build_android.sh
```

The results are `build/offline.html` and `build/Sankh_0.5.0_Offline.apk`. The HTML contains inline audio. Android loads individual files from the APK when tapped. The pack directory contains `voice-001.mp3` through `voice-072.mp3`, `context-001.mp3` through `context-072.mp3` and `index.json`. The index lists one row per cue with its integer `id`, `from`, `to`, `context_from`, `context_to`, `pcm_sha256` of the original short excerpt, and `voice_sha256` and `context_sha256` of the two encoded files. Times are in seconds. Incomplete packs and hash mismatches fail the build.

## Run offline

With Python 3.9 or later, run `python3 build.py` and open `build/index.html` in a modern browser. The build uses the Python standard library. The single HTML file contains all local content, code and artwork. You can copy it between devices without a server. Run `python3 check.py` to validate this release.

For optional browser tests, install Playwright for Python and its Chromium browser, then run `python3 test_ui.py`. Set `CHROMIUM_PATH` if using an existing browser. The suite covers the lesson sequence, resuming progress, matching, the dedication and offline layouts in each interface language.

For a test APK on Ubuntu, install Python, zip, JDK 17 or 21, Android SDK Platform 36 and Build Tools 36.0.0. Run the following from the project directory.

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
bash build_android.sh
```

The script creates `build/Sankh_0.5.0_Test.apk` for Android 7 or newer with a current Android System WebView. Its package ID is `com.atumss.sankh.nubian.dictionary`. The test key goes under `~/.local/share/Sankh/debug`. Never use it for store releases. To install a parallel preview with a different signing key, run `SANKH_PREVIEW=1 bash build_android.sh` for a separate package ending in `.preview`. The store texts in `store-listing.json` are drafts.

## Privacy and contributions

Search and practice work without an account or central database. Preferences, saved word IDs, stars, errors and lesson progress stay in local storage. Clearing app data removes them. This app includes no analytics or ads. Files are selected explicitly and read locally. When you request an external source, lesson, archive or corpus, that provider receives a normal network request, including your IP address. External services may change or disappear.

Choose **ساهم / Contribute** and prepare a JSON suggestion. You decide whether to copy it into a GitHub issue. Nothing is submitted automatically. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first. Reviewed changes can ship as separate data packs. Checking for new content contacts GitHub only on request or at launch if opted in. See [CONTENT.md](CONTENT.md).

## Attribution and licensing

- Code is available under [GPL-3.0-only](LICENSE). This is a nonprofit project. The code license permits commercial reuse on its terms.
- The 826 base dictionary attestations are provided under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [references.json](references.json) for the full list of compilers, source URLs and licenses, and [dictionary.json](dictionary.json) for per-form identifiers. Open Nubia added Arabic glosses, search aliases, categories and concept alignments, separated loan markers and retained source transcriptions.
- [The ASJP Database](https://asjp.clld.org/) v21 (2025), edited by Søren Wichmann, Eric W. Holman, Cecil H. Brown, Matthew S. Dryer and Qibin Ran. [Numeral Systems of the World’s Languages](https://github.com/numeralbank/numerals), Eugene Chan (ed.), curated 2019, [original snapshot](https://doi.org/10.5281/zenodo.3475912).
- The separate Arabic topic and page index in [proverbs.json](proverbs.json) is an adaptation of Maher Habbob, [Nubian Proverbs (Fadijja/Mahas)](https://doi.org/10.53288/0346.1.00), Dotawo / punctum books, 2022, provided under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). This condition applies to the index wherever bundled.
- Original timing annotations and descriptive labels in [listening.json](listening.json) are available under CC BY-NC-SA 4.0. The [ALMA](https://africanlanguagematerials.org/african-languages-in-academia) recordings, third-party videos, PDFs and [research corpus](https://github.com/escalay/nubian) are linked only. This repository contains no recording, book or external corpus. Obtain permission from the respective owners before reuse.
- The 40 additional factual attestations cite Helmut Satzinger on Sai Nobiin and the Mattokki numeral list credited to Marcus Jaeger. See the original source terms. These are kept outside the v1 CC BY channel. The three new stories and their cited proverbs are adaptations under the same CC BY-NC-SA 4.0 terms as the proverb index. The Noto Sans Coptic subset is covered by [OFL](COPTIC-LICENSE.txt). The included Noto fonts are covered by the SIL Open Font License in FONT-LICENSE.txt. The river illustration was AI-generated for the project. The dedication is the project founder’s personal text. The new, AI-assisted icon draws on a hand gesture. The reference photograph is not distributed. The dedication and icon are separate from the code license.

## إهداء

<div dir="rtl">

الي صديقي الذي عرفته ولم يعرفني<br>
الي منير<br>
احببت ان يتذكرك العالم باللغه التي اعرفها<br>
لم استطع حضور عزائك لاني لم اجد من يعزيني ولان الحضور اقتصر علي الشخصيات المشهوره فقط<br>
سامحني<br>
هذا التطبيق اهداء مني لك ولكل اهالي النوبه الكرام<br>
من مصري الي مصري<br>
هذا المشروع غير ربحي مفتوح المصدر لضمان استمرار اللغه النوبيه احد مفاتيح فوز حرب اكتوبر<br>
حتي نلتقي ايها الصديق العزيز

</div>
