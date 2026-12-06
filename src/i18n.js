// UI strings for the landing page and header. Phase 1: the landing view only.
// Analysis, compare and footer text stays English for now (see docs/I18N.md).
//
// Values are HTML fragments written by us (never user input), so innerHTML is safe.
// Keys are used as data-i18n attributes in index.html.

export const STRINGS = {
  en: {
    'lang.toggle': 'العربية',
    'nav.how': 'How it works',
    'hero.eyebrow': 'Browser-only · no uploads · no backend',
    'hero.h1': 'See inside your<br>Docker image.',
    'hero.lede': 'Drop a <code>docker save</code> tarball and get per-layer file diffs, wasted-space analysis, an efficiency score and the largest files — computed locally, in seconds, on your machine. Your image never leaves the browser.',
    'dz.title': 'Drop your image tarball here',
    'dz.sub': 'the output of <code>docker save image:tag -o image.tar</code>',
    'dz.browse': 'Choose file…',
    'alt.q': 'Nothing to test with?',
    'alt.sample': 'Try a sample image',
    'alt.note': 'bundled <code>layerscope/sample:latest</code> (92&nbsp;KiB) — a real docker&nbsp;save archive with an <code>add → modify → delete</code> history',
    'cmp.q': 'Before/after a rebuild?',
    'cmp.btn': 'Compare two images →',
    'cmp.note': 'both files stay on this device, side by side',
    'kbd.hint': 'Keyboard: <kbd>O</kbd> open a file · <kbd>S</kbd> try the sample · <kbd>Esc</kbd> back from results',
    'fact1.title': 'Legacy + OCI',
    'fact1.body': 'manifest.json and index.json layouts, gzip layers via DecompressionStream',
    'fact2.title': 'Memory-safe',
    'fact2.body': 'Reads the archive in slices; memory scales with the largest layer (tested up to 150 MiB per layer)',
    'fact3.title': 'dive-compatible',
    'fact3.body': 'same size, waste and efficiency definitions — cross-checked in CI',
    'how1.title': 'Parse the tar',
    'how1.body': 'Headers are read sequentially with File.slice. Legacy (manifest.json) and OCI (index.json + blobs/) layouts are both recognized; gzip layers stream through DecompressionStream.',
    'how2.title': 'Diff each layer',
    'how2.body': 'Every layer is compared against the squashed filesystem below it: files added, modified or deleted — including <code>.wh.</code> whiteout files and <code>.wh..wh..opq</code> opaque markers.',
    'how3.title': 'Score it',
    'how3.body': 'Files overwritten or removed in later layers still occupy space in earlier ones. layerscope computes wasted bytes and an efficiency score with dive\'s formula, plus the 20 largest files.',
  },
  ar: {
    'lang.toggle': 'English',
    'nav.how': 'إزاي بيشتغل',
    'hero.eyebrow': 'داخل المتصفح بس · مفيش رفع · مفيش سيرفر',
    'hero.h1': 'شوف جوه<br>الـ Docker image بتاعك.',
    'hero.lede': 'حط ملف <code>docker save</code> وهتشوف الفروق في كل layer، والمساحة الضايعة، ونسبة الكفاءة، وأكبر الملفات — كله بيتحسب على جهازك في ثواني. الصورة بتاعتك ما بتخرجش من المتصفح.',
    'dz.title': 'اسحب ملف الصورة هنا',
    'dz.sub': 'الناتج من <code>docker save image:tag -o image.tar</code>',
    'dz.browse': 'اختار ملف…',
    'alt.q': 'مش عندك ملف تجربه؟',
    'alt.sample': 'جرّب صورة جاهزة',
    'alt.note': 'صورة جاهزة <code>layerscope/sample:latest</code> (92&nbsp;KiB) — ملف docker&nbsp;save حقيقي فيه تاريخ <code>add → modify → delete</code>',
    'cmp.q': 'قبل وبعد إعادة البناء؟',
    'cmp.btn': 'قارن صورتين',
    'cmp.note': 'الملفين بيفضلوا على جهازك، جنب بعض',
    'kbd.hint': 'اختصارات: <kbd>O</kbd> افتح ملف · <kbd>S</kbd> جرّب العينة · <kbd>Esc</kbd> ارجع من النتايج',
    'fact1.title': 'نوعين من الـ layout',
    'fact1.body': 'ملفات manifest.json وindex.json، والـ gzip layers بتتفك بـ DecompressionStream',
    'fact2.title': 'ذاكرة مظبوطة',
    'fact2.body': 'بيقرا الأرشيف على أجزاء؛ الذاكرة بتعتمد على أكبر layer (اتجرب لحد 150 MiB للـ layer)',
    'fact3.title': 'متوافق مع dive',
    'fact3.body': 'نفس تعريف الحجم والمساحة الضايعة والكفاءة — متراجع في CI',
    'how1.title': 'حلّل الـ tar',
    'how1.body': 'الـ headers بتتقري بالترتيب بـ File.slice. بيتعرف على شكلين: legacy (manifest.json) وOCI (index.json + blobs/)، والـ gzip layers بتتقري بـ DecompressionStream.',
    'how2.title': 'قارن كل layer',
    'how2.body': 'كل layer بتتقارن بالملفات اللي تحتها: ملفات اتضافت أو اتعدلت أو اتمسحت — بما فيها ملفات <code>.wh.</code> و<code>.wh..wh..opq</code>.',
    'how3.title': 'احسب الدرجة',
    'how3.body': 'الملفات اللي اتكتبت فوقها أو اتمسحت في layers بعدين لسه بتاخد مساحة في الـ layers اللي قبلها. layerscope بيحسب الـ bytes الضايعة ونسبة الكفاءة بمعادلة dive، بالإضافة لأكبر 20 ملف.',
  },
};

export const LANG_KEY = 'layerscope.lang';

// Pure: which language to use, given a saved value. Anything other than 'ar' is English.
export function resolveLang(saved) {
  return saved === 'ar' ? 'ar' : 'en';
}

export function nextLang(lang) {
  return lang === 'ar' ? 'en' : 'ar';
}
