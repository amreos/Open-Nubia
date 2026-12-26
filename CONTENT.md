# تحديث القاموس والصوتيات

من القائمة اختار «تحديث الكلمات والصوتيات» ثم «فحص التحديثات». نزّل الحزمة اللي محتاجها وراجع رقمها واضغط «تثبيت الحزمة». ممكن كمان تستخدم «استيراد ملف» لو حد بعت لك الحزمة من جهاز تاني. اختار ملف JSON نفسه من مصدر موثوق. بصمة الملف بتكشف التلف، لكنها مش دليل على هوية صاحبه.

التحديث شغال من سانخ 0.4.0. القاموس والصوتيات مستقلّين. كل حزمة بتحل محل الإصدار اللي قبلها من نفس النوع، والتطبيق بيحتفظ بنسخة سابقة واحدة على الجهاز. تقدر ترجع للمحتوى المدمج. مسح بيانات التطبيق بيمسح الحزم والتقدّم. لو تسجيل مرتبط بكلمة جديدة، حدّث القاموس الأول.

لتجربة أول تحديث للقاموس، ابحث عن «كويس» بعد التثبيت. هتلاقي «جيد». التحديث بيضيف طرق بحث مصرية، من غير تغيير الصيغ النوبية. مفيش صوتيات منشورة في القناة العامة حاليًا.

## Publishing reviewed data

The app reads [the channel index](sankh-index.json) from the main branch over HTTPS. There is no server-side database, sync service or account for learners. GitHub hosts ordinary files. Each release is a complete snapshot of **one** type. Another device can send the identical JSON file directly, subject to its licence. A fork can publish its own files and distribute them for manual import. To change the default online channel in a fork, edit the fixed root in updates.js before building.

1. Review the words, dialect, attribution and permissions under [CONTRIBUTING.md](CONTRIBUTING.md). Use a separate branch and request review. A proposed issue is never installed directly.
2. Edit dictionary.json and references.json for words or sources. Keep concept and form IDs stable, never recycle IDs, preserve old records and use the existing language and topic keys. Search synonyms can also be edited in search-aliases.json. The first snapshot retains the original 138 meanings and 826 forms.
3. To publish the **next** words snapshot, run the following from the repository root. Use a greater number than the words version currently in the index. Keep the audio entry untouched.

```sh
python3 pack.py words 2
python3 check.py
python3 test_ui.py
python3 test_updates.py
```

4. Update check.py count expectations for intentional coverage changes. The two browser suites use Playwright and Chromium. The update suite simulates the static channel without internet and exercises a generated silent fixture if ffmpeg is installed. Review the generated data, then merge the source edits, sankh-words.json and sankh-index.json in **one commit**. No rebuild of the APK or Play submission is needed. The app keeps the old version if a cached index and file disagree. Try again after the host cache expires.
5. To correct an already published mistake, repackage corrected contents under a higher version. A user can also restore the previous version locally. Saved words absent in the restored dictionary are hidden until their IDs return.

## Publishing new audio

The public audio slot starts empty. The following process is for new recordings with documented permission. Keep signed consents and private identifying details off GitHub. Provide an approved credit, public HTTPS source, permission to distribute the voice, and a CC0-1.0 or CC-BY-4.0 release. The packer requires a consent flag but does not verify ownership. Retain all still-current recordings in each new snapshot.

Use a folder outside the repository with recordings.json and one MP3 per form, named form-N.mp3 where N is the integer form ID from the dictionary. This example uses the first Dongolawi entry and dummy credit and source. Replace those details with actual approved information and set consent to true only after review.

```json
[
  {
    "formId": 1,
    "language": "dgl",
    "form": "ai",
    "credit": "Approved credit",
    "source": "https://example.org/replace-me",
    "license": "CC-BY-4.0",
    "consent": false
  }
]
```

```sh
python3 pack.py audio 1 --folder /path/to/cleared-recordings
```

Inspect the output, test installation on a device and commit sankh-audio.json and sankh-index.json together. Audio versions advance independently. Prefer short mono MP3s. Each file must be 512 to 1,500,000 bytes and decode to between 0.07 and 90 seconds. A form recording works on its dictionary card and on matching lesson cards. The listening quiz uses separate timed cues. New forms need a compatible dictionary installed first. Form ID, language, concept and exact text must match. Mismatches after a dictionary change disable the affected sound until compatible content is restored.

## Personal listening packs

Owners of an authorized local set of the 72 short examples and their 72 longer contexts can convert the existing indexed MP3 directory described in the README. This private command refuses to write inside this repository and never updates the channel.

```sh
python3 pack.py study 1 --folder /path/to/mp3 --out /path/to/private-directory
```

Use **Import file** on the resulting JSON. It stays on the device. A personal pack replaces the current audio snapshot just like any other audio pack. If a different pack has the same version, restore built-in audio before switching. Never share or publish these recordings without the required permission.

## Format, trust and limits

- The channel is a small JSON index with nullable words and audio entries. Each entry has an independent positive integer version, file byte count and SHA-256 digest. The files are named sankh-words.json and sankh-audio.json. A pack contains format, kind, version, digest and body. The digest covers UTF-8 encoded `sankh/1:<kind>:<version>\n<body>`, where body is the exact JSON payload string. The format carries data only.
- Online trust rests on the fixed HTTPS repository and its maintainers. The index and packs are **not digitally signed**. Check the source of offline copies independently. The app bounds downloads, rejects redirects, validates the schema and digest, and decodes MP3s before switching. Limits are 6 MiB per words file and 24 MiB per audio file including encoding. Content updates cannot introduce code, UI translations or new curriculum logic.
- Each install uses one local IndexedDB transaction per type. The app retains a previous snapshot and a built-in fallback. No server receives learning progress or local imports. Opt-in daily checks fetch only the index at launch. No background service or push notification runs when the app is closed. Manual downloads require user action. A normal request discloses the device IP to GitHub. Browser storage depends on the origin and profile and may be cleared by the browser. Keep copies of personal files.
