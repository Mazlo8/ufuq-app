// Every word shown on the site lives here (approved by the owner 2026-12-29).
// A second language later = one more file like this.
export default {
  lang:'ar', dir:'rtl',
  draft:'معاينة خاصة. لم يراجع مختصّ هذه الأذكار بعد.',
  siteName:'أُفُق', tagline:'أذكار ومواقيت الصلاة', settings:'الإعدادات', timesTitle:'مواقيت الصلاة اليوم', categories:'أقسام الأذكار',
  choosePlace:'اختر مدينتك', noPlace:'اختر مدينتك لعرض مواقيت الصلاة',
  placeTitle:'المدينة', useLocation:'استخدام موقعي الحالي', locationPrivacy:'تُحسب المواقيت على جهازك، ولا يصلنا موقعك.', privacy:'سياسة الخصوصية', legal:'البيانات القانونية / Impressum',
  searchCity:'أو ابحث عن مدينة', close:'إغلاق', done:'تم', noCity:'لا توجد مدينة بهذا الاسم. جرّب اسم أقرب مدينة كبيرة.',
  locating:'جارٍ تحديد الموقع', geoDenied:'لم يُسمح باستخدام الموقع. ابحث عن مدينتك بالاسم.', geoFail:'تعذّر تحديد الموقع. ابحث عن مدينتك بالاسم.', near:'قرب',
  prayers:{fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'},
  until:p=>`باقٍ على ${p}`, at:t=>`الساعة ${t}`, methodLine:m=>`طريقة الحساب: ${m}`, change:'تغيير',
  summer:'مواقيت الفجر والعشاء في هذه المدينة تقريبية خلال الصيف، وقد تختلف كثيرًا عن مسجدك. راجع جدول مسجدك.',
  northAmerica:'تختلف المساجد هنا في طريقة الحساب. اختر الطريقة التي يتبعها مسجدك.',
  polar:'لا تشرق الشمس أو لا تغرب في هذه المدينة اليوم، والمواقيت محسوبة على أقرب مكان تشرق فيه وتغرب.',
  method:'طريقة الحساب', auto:m=>`تلقائي حسب البلد: ${m}`, asr:'وقت العصر', asrs:{shafi:'الجمهور (الوقت الأول)',hanafi:'الحنفي (الوقت الثاني)'},
  high:'الفجر والعشاء حين يقصر الليل', highs:{middleofthenight:'منتصف الليل',seventhofthenight:'سُبع الليل',twilightangle:'حسب زاوية الشفق'},
  adjust:'تعديل بالدقائق', look:'ألوان الموقع', looks:{auto:'تتغير مع الوقت',dawn:'الفجر',noon:'النهار',sunset:'الغروب',night:'الليل'},
  methods:{MuslimWorldLeague:'رابطة العالم الإسلامي',Egyptian:'الهيئة المصرية العامة للمساحة',Karachi:'جامعة العلوم الإسلامية بكراتشي',UmmAlQura:'أم القرى',Dubai:'الإمارات',Qatar:'قطر',Kuwait:'الكويت',MoonsightingCommittee:'لجنة رؤية الهلال',Singapore:'سنغافورة وماليزيا وإندونيسيا',Turkey:'رئاسة الشؤون الدينية التركية (ديانت)',Tehran:'جامعة طهران',NorthAmerica:'أمريكا الشمالية (إسنا)',France:'فرنسا (12 درجة)',Morocco:'المغرب',Algeria:'الجزائر',Tunisia:'تونس'},
  cats:{morning:'الصباح',evening:'المساء',afterPrayer:'بعد الصلاة',sleep:'النوم',anytime:'في كل وقت',special:'أوقات خاصة'},
  countOf:(a,b)=>`${a} من ${b}`, tap:'اضغط للعد', free:'لم يُذكر عدد في هذا الحديث', finished:'اكتمل', restart:'البدء من جديد', next:'التالي', prev:'السابق',
  full:'الحديث كاملًا', attribution:'التخريج', grade:'الدرجة', source:'المصدر: موسوعة الأحاديث النبوية',
  quranCredit:'نص القرآن الكريم: مشروع تنزيل (tanzil.net)',
  credits:'الأحاديث من HadeethEnc.com. بيانات المدن من GeoNames، وأسماؤها العربية من Wikidata. حساب المواقيت بمكتبة Adhan.'
};
