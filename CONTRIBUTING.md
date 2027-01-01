# شارك في حفظ اللغات النوبية

لو بتتكلم لغة نوبية، نرحّب بتصحيح كلمة واحدة حتى لو ما بتكتبش كود. ابحث عن الكلمة، وافتح «المصادر والصيغ». اذكر اللغة والمنطقة العامة والصيغة اللي تعرفها، ومعناها بالعربي أو الإنجليزي ومصدرها إن أمكن. لو اقتراحك بيختلف عن صيغة موجودة، وضّح هل ده اختلاف منطقة أو كتابة أو معنى.

من «احفظ صوت جدك» يقدر البالغ يكتب كلمة أو عبارة أو مثل أو قصة، ويضيف تسجيل اختياري بعد موافقة المتحدث البالغ. اختار حفظ على الجهاز. لو معاك إذن إعادة الاستخدام بترخيص CC BY 4.0، افتح المدخل وصدّر نسخة. انقل الملف بنفسك، وفي الجهاز التاني اختار استيراد مساهمة. الملف غير مشفّر. ما تبعتش تسجيلات أطفال أو معلومات خاصة. المراجعة المحلية لا تضيف الكلمة تلقائيًا للقاموس العام.

The portable record uses format org.open-nubia.family/1, license CC-BY-4.0 and item fields lang, kind, form, meaning, origin, notes, credit and audio. Audio is empty or canonical mono 16 kHz 16-bit PCM WAV encoded as base64. A receiver assigns a fresh pending state. The file provides no proof of permission. Check rights and provenance independently before incorporating a reviewed contribution into a versioned pack. There is no registry or server.

 المشاركة في المستودع العام ظاهرة للجميع. تجنّب الأسماء الشخصية والعناوين وأرقام الموبايلات. ما ترفعش تسجيل أو صورة من كتاب قبل التأكد من موافقة صاحب الحقوق والمتحدث على النشر وإعادة الاستخدام.

## Review checklist

1. Search existing issues and terms. Give the language code, the form, the meaning and a source or broad region. Mark original transcriptions and uncertainties clearly. Avoid precise addresses and private details.
2. Submit your own work or compatible, attributed open material. Use GPL-3.0-only for code, CC BY 4.0 for dictionary contributions, and CC BY-NC-SA 4.0 for original listening annotations and the separate proverb index. Do not paste text from restricted dictionaries.
3. Discuss recordings before uploading. Obtain explicit permission to record, identify, publish and license the voice. Include only the attribution the speaker approved. A public video alone is insufficient authorization to rehost its audio.
4. Keep proposals out of the released dictionary until checked. For a new variety or disputed form, seek a speaker familiar with it. Preserve alternate forms and regional distinctions. Record the source in references.json and the locator on the form.
5. Run `python3 check.py`, update the expected coverage when data changes, then run `python3 build.py`. Check the Arabic and English layouts, dictionary results and a quiz. Keep test keys and generated packages out of source control.

## Independent content releases

See [CONTENT.md](CONTENT.md) to publish reviewed changes as separate, versioned word or audio packs. Do not include private study packs, raw consent forms or contact information in a commit.
