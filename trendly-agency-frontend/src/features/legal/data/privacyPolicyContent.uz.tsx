import type {
  PolicyAppendixRow,
  PolicyContent,
  PolicyMeta,
  PolicySection,
  PolicyUiStrings,
} from "@/features/legal/data/types";

const META: PolicyMeta = {
  revision: "№1",
  effectiveDate: "20.04.2026",
  operator: '"USER GENERATED CONTENT" MChJ',
  platformUrl: "https://trendly.uz/",
  contactEmail: "trendlyuzbekistan@gmail.com",
  contactAddress: "Posira MFY, Bogʻishamol koʻchasi, 260-a uy",
  legalAddress: "Posira MFY, Bogʻishamol koʻchasi, 260-a uy",
  postalAddress:
    "100054, Oʻzbekiston Respublikasi, Toshkent sh., Yunusobod tumani, Posira MFY, Bogʻishamol koʻchasi, 260-a uy.",
  inn: "312619985",
  responsiblePerson: "Mirjalilov Aziz Dilafkor oʻgʻli, Direktor",
};

const UI: PolicyUiStrings = {
  documentTitle: "Maxfiylik siyosati — Trendly",
  pageHeading:
    "Trendly platformasining shaxsiy maʼlumotlarni qayta ishlash va himoya qilishga oid maxfiylik siyosati",
  revisionLabel: "Tahrir",
  effectiveDateLabel: "Kuchga kirish sanasi",
  operatorLabel: "Shaxsiy maʼlumotlar operatori",
  platformLabel: "Platforma",
  platformValuePrefix: "Trendly, manzili boʻyicha joylashgan:",
  contactEmailLabel: "Aloqa uchun e-mail",
  contactAddressLabel: "Murojaatlar uchun manzil",
  introParagraph:
    "Ushbu Maxfiylik siyosati Trendly Platformasi Foydalanuvchilarining shaxsiy maʼlumotlarini qayta ishlash va himoya qilish tartibini, shuningdek shaxsiy maʼlumotlarni qayta ishlashda Foydalanuvchilar huquqlari va Operatorning majburiyatlarini belgilaydi. Hujjat Oʻzbekiston Respublikasining shaxsiy maʼlumotlar toʻgʻrisidagi qonunchiligi va, qoʻllanilishi mumkin boʻlgan hollarda, Yevropa Ittifoqining Maʼlumotlarni himoya qilish boʻyicha umumiy reglamenti (GDPR) talablarini hisobga olgan holda tayyorlangan.",
  operatorDetailsHeading: "18. Operatorning rekvizitlari",
  fullNameLabel: "Toʻliq nomi",
  legalAddressLabel: "Yuridik manzili",
  postalAddressLabel: "Pochta manzili",
  innLabel: "INN",
  responsiblePersonLabel: "Mas’ul shaxs / lavozimi",
  appendixHeading: "1-ilova. Shaxsiy maʼlumotlarni qayta ishlash xaritasi",
  appendixIntro:
    "Ushbu xarita shaxsiy maʼlumotlarning asosiy toifalari, qayta ishlash maqsadlari, huquqiy asoslari, taxminiy saqlash muddatlari va oluvchilar toifalarini tavsiflaydi. Maʼlumotlarning aniq tarkibi va saqlash muddatlari Foydalanuvchining roli, Platforma funksionali, Kampaniya shartlari, qonunchilik talablari va Operatorning haqiqiy jarayonlariga bogʻliq.",
  appendixColumns: {
    category: "Maʼlumotlar toifasi",
    purpose: "Qayta ishlash maqsadi",
    legalBasis: "Huquqiy asos",
    retention: "Saqlash muddati / mezoni",
    recipients: "Oluvchilar toifalari",
  },
};

const SECTIONS: PolicySection[] = [
  {
    number: "1",
    title: "Umumiy qoidalar",
    paragraphs: [
      {
        id: "1.1",
        text: "Ushbu Maxfiylik siyosati (keyingi oʻrinlarda — Siyosat) Trendly Platformasi Foydalanuvchilarining shaxsiy maʼlumotlariga nisbatan qoʻllaniladi. Ushbu Siyosat maqsadlarida Foydalanuvchi deganda Platformaga tashrif buyurish, roʻyxatdan oʻtish yoki Platformadan foydalanish bilan bogʻliq holda shaxsiy maʼlumotlari qayta ishlanadigan har qanday jismoniy shaxs, jumladan Influenserlar, Brendlarning vakillari, Agentliklarning vakillari, sayt tashrifchilari, arizachilar va qoʻllab-quvvatlash xizmatiga murojaat qiluvchilar tushuniladi. Boshqa atamalar, agar ushbu Siyosatda boshqacha aniq belgilanmagan boʻlsa, Trendly Ofertasida belgilangan maʼnoda qoʻllaniladi.",
      },
      {
        id: "1.2",
        text: "Ushbu Siyosat maqsadlarida Foydalanuvchilarning rollari Trendly Ofertasi va Platformaning boshqa hujjatlariga muvofiq aniqlanadi. Agar ushbu Siyosatda boshqacha aniq belgilanmagan boʻlsa, Brend, Influenser, Agentlik, Hamkor, Qayta ishlovchi va shaxsiy maʼlumotlar Oluvchisi deganda Trendly Platformasining tegishli hujjatlarida belgilangan shaxslar va rollar tushuniladi. Atamalardagi nomuvofiqlik yuzaga kelganda, shaxsiy maʼlumotlarni qayta ishlash qismida ushbu Siyosat, Platformadan foydalanish shartlari va shartnoma munosabatlari qismida esa Trendly Ofertasi qoʻllaniladi.",
      },
      {
        id: "1.3",
        text: "Platformada roʻyxatdan oʻtishni yakunlashdan oldin Foydalanuvchiga ushbu Siyosat bilan tanishish imkoniyati taqdim etiladi, Foydalanuvchi esa Platforma interfeysida faol tasdiqlovchi harakatni amalga oshirish orqali u bilan tanishganini va shaxsiy maʼlumotlarni qayta ishlashga roziligini bildiradi. Ushbu Siyosatni qabul qilish orqali Foydalanuvchi Siyosatda belgilangan va Oʻzbekiston Respublikasi qonunchiligiga muvofiq shaxsiy maʼlumotlar hisoblanadigan maʼlumotlarni Siyosatda nazarda tutilgan maqsadlar, tartib va shartlarda qayta ishlashga rozilik bildiradi. Bunday rozilik boʻlmasa, shaxsiy maʼlumotlarni qayta ishlashni talab qiladigan funksionaldan foydalanish va roʻyxatdan oʻtish mumkin emas. Agar alohida operatsiyalar uchun Foydalanuvchining alohida roziligi talab qilinsa, bunday rozilik tegishli qayta ishlash boshlanishidan oldin alohida soʻraladi.",
      },
      {
        id: "1.4",
        text: "Ushbu Siyosat Trendly Ofertasi, Cookie Policy va Foydalanuvchining alohida roziliklari bilan birgalikda qoʻllaniladi, agar tegishli hujjatlar yoki roziliklar Platforma doirasida shaxsiy maʼlumotlarni qayta ishlashni tartibga solsa. Shaxsiy maʼlumotlarni qayta ishlashga oid masalalar boʻyicha ushbu Siyosat va Platformaning boshqa hujjatlari oʻrtasida nomuvofiqlik yuzaga kelganda, ushbu Siyosat qoidalari va qoʻllaniladigan qonunchilik talablari qoʻllaniladi.",
      },
      {
        id: "1.5",
        text: "Operator shaxsiy maʼlumotlarni qayta ishlash, saqlash va uzatishni Oʻzbekiston Respublikasining shaxsiy maʼlumotlar toʻgʻrisidagi qonunchiligiga muvofiq tashkil etadi. Shaxsiy maʼlumotlarning ayrim toifalari, shaxsiy maʼlumotlar bazalari yoki qayta ishlash jarayonlariga Oʻzbekiston Respublikasi hududida saqlash, shaxsiy maʼlumotlar bazalarini roʻyxatdan oʻtkazish va/yoki transchegaraviy uzatishning maxsus qoidalari qoʻllanilishi kerak boʻlganda, Operator bunday talablarga rioya qilish chora-tadbirlarini koʻradi. Shaxsiy maʼlumotlarni qayta ishlashga GDPR yoki maʼlumotlarni himoya qilish toʻgʻrisidagi boshqa xorijiy qonunchilik talablari qoʻllanilganda, Operator bunday talablarga qoʻllaniladigan hajmda rioya qilish chora-tadbirlarini koʻradi.",
      },
    ],
  },
  {
    number: "2",
    title: "Atamalar va taʼriflar",
    paragraphs: [
      {
        id: "2.1",
        text: (
          <>
            <p>Ushbu Siyosat maqsadlarida quyidagi atamalar qoʻllaniladi:</p>
            <dl className="flex flex-col gap-3">
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlar</dt>
                <dd>
                  elektron, qogʻoz va/yoki boshqa moddiy tashuvchida qayd etilgan, muayyan jismoniy
                  shaxsga taalluqli yoki uni bevosita yoki bilvosita aniqlash imkonini beruvchi har
                  qanday maʼlumot.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlar subyekti</dt>
                <dd>
                  shaxsiy maʼlumotlar taalluqli boʻlgan jismoniy shaxs. Platforma doirasida bunday
                  subyekt Foydalanuvchi, Influenser, Brend vakili, Agentlik vakili, sayt
                  tashrifchisi, arizachi, qoʻllab-quvvatlashga murojaat qiluvchi yoki Operator
                  tomonidan shaxsiy maʼlumotlari qayta ishlanadigan boshqa jismoniy shaxs boʻlishi
                  mumkin.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Foydalanuvchi</dt>
                <dd>
                  Platformaga tashrif buyuradigan, unda roʻyxatdan oʻtadigan, tizimga kiradigan,
                  Platforma funksionalidan foydalanadigan, Brend yoki Agentlik nomidan ish
                  koʻradigan, Kampaniya shartlarini joylashtiradigan yoki qabul qiladigan,
                  materiallarni yuklaydigan, toʻlovlarni oladigan, murojaatlar yuboradigan yoki
                  Platforma bilan boshqa tarzda muloqot qiladigan har qanday jismoniy shaxs.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Operator</dt>
                <dd>
                  shaxsiy maʼlumotlarni qayta ishlashni mustaqil ravishda yoki jalb qilingan
                  shaxslar bilan birgalikda tashkil etadigan va/yoki amalga oshiradigan, shuningdek
                  qayta ishlash maqsadlari, tarkibi va usullarini belgilaydigan yuridik shaxs.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlar bazasining egasi
                </dt>
                <dd>
                  shaxsiy maʼlumotlar bazasi unga tegishli boʻlgan va bunday bazani egalik qilish,
                  foydalanish va tasarruf etish tartibini qonunchilikda belgilangan doirada
                  belgilaydigan shaxs.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlar bazasi</dt>
                <dd>
                  shaxsiy maʼlumotlar texnik vositalar yordamida va/yoki ulardan foydalanmagan holda
                  saqlanadigan va qayta ishlanadigan axborot tizimi yoki tuzilgan shaxsiy
                  maʼlumotlar massivi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlarni qayta ishlash
                </dt>
                <dd>
                  shaxsiy maʼlumotlar bilan amalga oshiriladigan har qanday harakat yoki harakatlar
                  majmui, jumladan yigʻish, qayd etish, tizimlashtirish, saqlash, oʻzgartirish,
                  toʻldirish, foydalanish, taqdim etish, uzatish, tarqatish, shaxsiyatsizlantirish,
                  bloklash va yoʻq qilish.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlarni yigʻish</dt>
                <dd>
                  Operatorning shaxsiy maʼlumotlarni bevosita Foydalanuvchidan, Foydalanuvchining
                  Platformadagi harakatlari orqali, Platforma interfeyslari orqali, hamkorlardan
                  va/yoki uchinchi shaxslardan qonuniy asos boʻlganda, shuningdek qoʻllaniladigan
                  qonunchilik tomonidan ruxsat berilgan boshqa manbalardan olishi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlardan foydalanish
                </dt>
                <dd>
                  oldindan eʼlon qilingan qayta ishlash maqsadlariga erishishga qaratilgan shaxsiy
                  maʼlumotlar bilan harakatlar, jumladan Foydalanuvchini roʻyxatdan oʻtkazish,
                  Platformaga kirish huquqini taqdim etish, Kampaniyalarni qoʻllab-quvvatlash,
                  toʻlovlarni amalga oshirish, moderatsiya, tahlil, qoʻllab-quvvatlash, nizolarni
                  hal qilish, xavfsizlikni taʼminlash va qonunchilik talablarini bajarish.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlar subyektining roziligi
                </dt>
                <dd>
                  shaxsiy maʼlumotlar subyektining oʻz shaxsiy maʼlumotlarini qayta ishlashga
                  irodasining erkin, aniq, xabardor va bir maʼnoli ifodasi boʻlib, u faol
                  tasdiqlovchi harakat orqali — interfeysda oldindan toʻldirilmagan alohida belgi
                  qoʻyish, elektron hujjatni imzolash, kod/OTP orqali tasdiqlash yoki rozilik fakti,
                  mazmuni, sanasi va versiyasini tasdiqlash imkonini beradigan boshqa harakat orqali
                  amalga oshiriladi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Uchinchi shaxs</dt>
                <dd>
                  shaxsiy maʼlumotlar subyekti, Operator yoki Operator topshirigʻi bilan harakat
                  qilayotgan shaxs boʻlmagan, qonuniy asos boʻlganda va eʼlon qilingan qayta ishlash
                  maqsadlari doirasida shaxsiy maʼlumotlar uzatilishi mumkin boʻlgan har qanday
                  shaxs.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Qayta ishlovchi / jalb qilingan shaxs
                </dt>
                <dd>
                  Operatorning topshirigʻiga binoan va Operator belgilab bergan maqsadlar va
                  yoʻriqnomalar doirasida shaxsiy maʼlumotlarni qayta ishlovchi shaxs.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlar oluvchilari</dt>
                <dd>
                  eʼlon qilingan qayta ishlash maqsadlari doirasida Operator shaxsiy maʼlumotlarni
                  uzatishi mumkin boʻlgan shaxslar yoki shaxslar toifalari, jumladan toʻlov
                  provayderlari, banklar, SMS va elektron pochta operatorlari, bulutli va server
                  infratuzilmasi yetkazib beruvchilari, CRM/helpdesk tizimlari, tahlil xizmatlari,
                  moderatsiya pudratchilari, texnik pudratchilar, buxgalterlik va yuridik
                  maslahatchilar, shuningdek qonunchilikda nazarda tutilgan hollarda davlat
                  organlari.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlarni transchegaraviy uzatish
                </dt>
                <dd>
                  shaxsiy maʼlumotlarni qoʻllaniladigan qonunchilikda nazarda tutilgan hollar va
                  tartibda Oʻzbekiston Respublikasi hududidan tashqariga xorijiy davlatga, xorijiy
                  jismoniy yoki yuridik shaxsga yoki xalqaro tashkilotga uzatish.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlarni shaxsiyatsizlantirish
                </dt>
                <dd>
                  qoʻshimcha maʼlumotdan foydalanmasdan shaxsiy maʼlumotlarning muayyan subyektga
                  taalluqliligini aniqlash imkonsiz boʻlib qoladigan harakatlar.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlarni bloklash</dt>
                <dd>
                  shaxsiy maʼlumotlarning aniqligini, qayta ishlash qonuniyligini tekshirish,
                  subyekt murojaatini koʻrib chiqish yoki qonunchilik talablarini bajarish uchun
                  zarur boʻlganda shaxsiy maʼlumotlarni qayta ishlashning vaqtinchalik
                  toʻxtatilishi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Shaxsiy maʼlumotlarni yoʻq qilish</dt>
                <dd>
                  shaxsiy maʼlumotlar qayta tiklab boʻlmaydigan holatga keladigan va endilikda
                  shaxsiy maʼlumotlar subyektini aniqlash uchun foydalanib boʻlmaydigan harakatlar.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Shaxsiy maʼlumotlar xavfsizligi hodisasi
                </dt>
                <dd>
                  shaxsiy maʼlumotlarning tasodifiy yoki noqonuniy yoʻq qilinishi, yoʻqolishi,
                  oʻzgartirilishi, ruxsatsiz oshkor qilinishi yoki ularga kirish bilan natijalangan
                  yoki bunday natijaga olib kelishi mumkin boʻlgan xavfsizlik buzilishi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Platforma</dt>
                <dd>
                  Trendly raqamli platformasi, jumladan sayt, mobil ilova, shaxsiy kabinetlar,
                  interfeyslar, maʼlumotlar bazalari, integratsiyalar, shakllar, xizmatlar, texnik
                  yechimlar va Brendlar, Influenserlar, Agentliklar va boshqa Foydalanuvchilarning
                  oʻzaro hamkorligi uchun foydalaniladigan boshqa raqamli vositalar.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Kampaniya</dt>
                <dd>
                  Platforma orqali joylashtiriladigan taklif, vazifa, loyiha yoki Brend, Influenser
                  va/yoki Agentlikning oʻzaro hamkorligining boshqa shakli boʻlib, hamkorlik
                  shartlari, materiallarga qoʻyiladigan talablar, muddatlar, mukofot,
                  bajarilganlikni tasdiqlash tartibi va tegishli hamkorlikni bajarish uchun zarur
                  boʻlgan boshqa shartlarni oʻz ichiga oladi.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Hamkorlar</dt>
                <dd>
                  banklar, toʻlov tashkilotlari, bulutli va kommunikatsion xizmatlar, tahlil
                  xizmatlari, reklama kabinetlari, davlat organlari va vakolatli tashkilotlar kabi
                  shaxslar va tashkilotlar boʻlib, Operator ular bilan shartnoma munosabatlarida
                  yoki boshqa qonuniy asosda hamkorlik qiladi va ularning xizmatlari, tizimlari yoki
                  funksiyalari Platforma ishini taʼminlash uchun ishlatiladi. Xizmatlar tabiati va
                  qayta ishlash maqsadlariga qarab, Hamkorlar mustaqil kontrollerlar/operatorlar,
                  qoʻshma kontrollerlar/operatorlar, qayta ishlovchilar/protsessorlar, shaxsiy
                  maʼlumotlar oluvchilari yoki uchinchi shaxslar sifatida ish koʻrishlari mumkin va
                  qayta ishlashni qoʻllaniladigan qonunchilik, oʻz siyosatlari, agar qoʻllanilsa,
                  va/yoki Operator bilan tuzilgan shartnomalarga muvofiq amalga oshiradilar.
                </dd>
              </div>
            </dl>
          </>
        ),
      },
      {
        id: "2.2",
        text: "Ushbu Siyosatda qoʻllaniladigan asosiy atamalar Siyosatning 2-boʻlimida, Trendly Ofertasida, Foydalanuvchi shartnomasida va/yoki Platformaning boshqa hujjatlarida belgilangan. Koʻrsatilgan hujjatlarda aniq belgilanmagan atamalar oʻzining umumiy qabul qilingan maʼnosida, bunday atamalar maxsus huquqiy maʼnoga ega boʻlgan hollarda esa — qoʻllaniladigan qonunchilikda belgilangan maʼnoda qoʻllaniladi.",
      },
    ],
  },
  {
    number: "3",
    title: "Shaxsiy maʼlumotlarning tarkibi",
    paragraphs: [
      {
        id: "3.1",
        text: (
          <>
            <p>
              Foydalanuvchining roli, foydalanilayotgan funksional va Platforma bilan muloqot
              tabiatiga qarab Operator quyidagi shaxsiy maʼlumotlar toifalarini qayta ishlashi
              mumkin:
            </p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">3.1.1.</span> identifikatsion
                maʼlumotlar: familiya, ism, otasining ismi, tugʻilgan sanasi, jinsi, fuqaroligi,
                muloqot tili, profil fotosurati, tasvir va Foydalanuvchi akkauntda ixtiyoriy
                ravishda koʻrsatadigan boshqa maʼlumotlar;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.2.</span> aloqa maʼlumotlari:
                telefon raqami, elektron pochta manzili, yozishmalar uchun pochta manzili, loginlar,
                akkaunt identifikatorlari, aloqa usullari va bildirishnoma kanallari haqidagi
                maʼlumotlar;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.3.</span> kompaniya, Brend yoki
                Agentlik haqidagi maʼlumotlar: nomi, vakilning lavozimi, INN, rekvizitlar, vakil
                haqidagi maʼlumotlar, shartnomalarni tuzish va bajarish uchun zarur maʼlumotlar;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.4.</span> Kampaniyalarni
                joylashtirish, koʻrib chiqish, qabul qilish, bajarish va yakunlash uchun zarur
                maʼlumotlar, jumladan Kampaniya shartlari, javoblar, materiallar,
                joylashtirilganlikni tasdiqlash, statuslar, hisobotlar va mukofotni hisoblash uchun
                maʼlumotlar;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.5.</span> identifikatsiya,
                ishonchlilikni tekshirish, qonunchilik talablarini bajarish, KYC/AML protseduralari,
                soliq hisobi va buxgalterlik uchun zarur boʻlgan hujjat maʼlumotlari va maʼlumotlar,
                agar bunday qayta ishlash zarur boʻlsa;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.6.</span> Foydalanuvchi/Operator
                tomonidan ulangan ijtimoiy tarmoqlar, reklama kabinetlari, API-integratsiyalar,
                toʻlov, identifikatsion, tahlil va boshqa hamkor xizmatlar orqali olinadigan
                maʼlumotlar, jumladan akkaunt identifikatorlari, ommaviy va olishga ruxsat berilgan
                profil maʼlumotlari, statistika, koʻrsatkichlar, hisobotlar, statuslar, ulanishlar
                haqidagi maʼlumotlar va Foydalanuvchi tomonidan kirish huquqi berilgan yoki Operator
                tomonidan boshqa qonuniy asosda olingan boshqa maʼlumotlar;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.7.</span> texnik maʼlumotlar va
                qurilma haqidagi maʼlumotlar: IP-manzil, cookie, user agent, brauzer haqidagi
                maʼlumotlar, operatsion tizim, vaqt mintaqasi, interfeys tili, jurnal fayllari,
                tarmoq parametrlari, qurilma identifikatorlari, Platformadagi harakatlarning sana va
                vaqti;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.8.</span> Foydalanuvchining
                Platformadagi harakatlari haqidagi maʼlumotlar: roʻyxatdan oʻtish, kirish, sahifa
                koʻrishlar, oʻtishlar, bosishlar, fayllarni yuklash, javoblar, Kampaniyalar
                statuslari, yozishmalar, qoʻllab-quvvatlashga murojaatlar, fikrlar, shikoyatlar,
                moderatsiya natijalari, operatsiyalar va toʻlovlar tarixi;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.9.</span> Foydalanuvchi
                Platformaning aniq funksionali doirasida Operatorga ixtiyoriy ravishda taqdim
                etadigan va oldindan eʼlon qilingan qayta ishlash maqsadlari uchun zarur boʻlgan
                boshqa maʼlumotlar.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "3.2",
        text: "Operator ortiqcha shaxsiy maʼlumotlarni yigʻishga intilmaydi va qayta ishlashning yetarlilik tamoyilidan kelib chiqadi. Agar muayyan maʼlumotlar aniq maqsad uchun talab qilinmasa, Operator ularni soʻramaslik yoki zaruriyat tugaganidan keyin oʻchirib tashlash huquqiga ega.",
      },
      {
        id: "3.3",
        text: "Foydalanuvchi ishonchli, dolzarb va qonuniy olingan maʼlumotlarni taqdim etishi shart. Agar Foydalanuvchi Operatorga uchinchi shaxslarning shaxsiy maʼlumotlarini taqdim etsa, u bunday uzatish uchun qonuniy asos mavjudligini, jumladan, agar bunday rozilik qonunchilik bilan talab qilingan boʻlsa, tegishli shaxsning roziligini tasdiqlaydi. Foydalanuvchi ishonchsiz, dolzarbsiz, qonunsiz olingan yoki uchinchi shaxslar huquqlarini buzuvchi maʼlumotlarni taqdim etish oqibatlari uchun javobgardir.",
      },
    ],
  },
  {
    number: "4",
    title: "Shaxsiy maʼlumotlarni qayta ishlash maqsadlari",
    paragraphs: [
      {
        id: "4.1",
        text: (
          <>
            <p>
              Operator shaxsiy maʼlumotlarni oldindan belgilangan, qonuniy va halol maqsadlar uchun,
              jumladan quyidagilar uchun qayta ishlaydi:
            </p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">4.1.1.</span> Foydalanuvchi hisob
                yozuvini yaratish, tasdiqlash va xizmat koʻrsatish, Platformaga va uning
                funksionaliga kirish huquqini taqdim etish;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.2.</span> Kampaniyalarni
                joylashtirish, koʻrib chiqish, qabul qilish, bajarish va yakunlash, jumladan Brend
                tomonidan Kampaniya shartlarini eʼlon qilish, Influenser tomonidan Kampaniyaga javob
                berish yoki uni qabul qilish, materiallar almashinuvi, vazifa bajarilganini
                tasdiqlash, mukofotni hisoblash, nizolarni hal qilish, hisobotlarni shakllantirish
                va tomonlar Platforma funksionali orqali kelishilgan shartlarni bajarish;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.3.</span> shartnomalarni
                (kampaniyalarni) tuzish, bajarish, oʻzgartirish va tugatish, buyurtmalarni,
                arizalarni, toʻlovlarni, qaytarishlarni, nizolarni, daʼvolarni va murojaatlarni
                qayta ishlash;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.4.</span> tekshirish, moderatsiya
                oʻtkazish, firibgarlikning, suiisteʼmollarning, qoidalarni chetlab oʻtishning,
                takroriy va soxta faollikning, halol boʻlmagan harakatlarning va uchinchi shaxslar
                huquqlarini buzishning oldini olish;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.5.</span> buxgalterlik, soliq,
                boshqaruv va boshqa majburiy hisobni yuritish, qonunchilik talablari va vakolatli
                organlarning qonuniy soʻrovlarini bajarish;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.6.</span> servis xabarlarini,
                akkauntdagi harakatlar haqidagi bildirishnomalarni, tasdiqlash kodlarini, xavfsizlik
                ogohlantirishlarini, Kampaniya statuslari, hisob-kitoblar va boshqa muhim harakatlar
                haqidagi xabarlarni yuborish;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.7.</span> Platforma sifatini
                yaxshilash, sinash, tahlil qilish, audit, yangi funksiyalarni ishlab chiqish,
                statistik tadqiqotlar, shaxsiyatsizlantirilgan hisobotlar va marketing
                yaxshilanishlari;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.8.</span> axborot xavfsizligini,
                zaxira nusxalashni, tiklashni, hodisalarni tekshirishni va Operator,
                Foydalanuvchilar va Hamkorlarning huquqlari va qonuniy manfaatlarini himoya qilishni
                taʼminlash;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.9.</span> alohida rozilik yoki
                boshqa tegishli huquqiy asos boʻlganda yangiliklar, takliflar, marketing va reklama
                materiallarini yuborish, Foydalanuvchining bunday xabarlardan voz kechish huquqini
                hisobga olgan holda.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "4.2",
        text: "Operator shaxsiy maʼlumotlarni ularning dastlabki yigʻish maqsadlariga zid maqsadlarda qayta ishlamaydi, agar bu qonunchilik, ushbu Siyosat yoki shaxsiy maʼlumotlar subyektining alohida roziligi bilan aniq nazarda tutilmagan boʻlsa.",
      },
      {
        id: "4.3",
        text: "Agar Operator shaxsiy maʼlumotlarni avval eʼlon qilingan maqsadlarga zid yangi maqsad uchun qayta ishlamoqchi boʻlsa, Operator bunday qayta ishlash boshlanishidan oldin Foydalanuvchining alohida roziligini oladi, agar qoʻllaniladigan qonunchilik bilan boshqacha nazarda tutilmagan boʻlsa.",
      },
    ],
  },
  {
    number: "5",
    title: "Qayta ishlashning huquqiy asoslari",
    paragraphs: [
      {
        id: "5.1",
        text: (
          <>
            <p>
              Operator shaxsiy maʼlumotlarni quyidagi asoslardan bir yoki bir nechtasiga koʻra qayta
              ishlaydi:
            </p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">5.1.1.</span> Foydalanuvchining
                roziligi;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.2.</span> Foydalanuvchi tomoni
                yoki vakili boʻlgan shartnoma, Oferta, Kampaniya shartlari yoki boshqa kelishuvni
                tuzish va bajarish zarurati;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.3.</span> Operatorga Oʻzbekiston
                Respublikasi qonunchiligi yoki boshqa qoʻllaniladigan qonunchilik tomonidan
                yuklatilgan majburiyatlarni bajarish zarurati;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.4.</span> Operator,
                Foydalanuvchilar, Hamkorlar va uchinchi shaxslarning huquqlari va qonuniy
                manfaatlarini himoya qilish zarurati, bunda shaxsiy maʼlumotlar subyektining
                huquqlari va erkinliklari buzilmasligi sharti bilan;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.5.</span> murojaatlarni,
                daʼvolarni, shikoyatlarni, nizolarni koʻrib chiqish, firibgarlikning oldini olish,
                Platformaning xavfsizligini va himoyasini taʼminlash zarurati;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.6.</span> qoʻllaniladigan
                qonunchilikda aniq nazarda tutilgan boshqa asoslar.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "5.2",
        text: "Qayta ishlash Foydalanuvchining roziligini talab qilganda, bunday rozilik Foydalanuvchining faol tasdiqlovchi harakati orqali ifoda etiladi: interfeysda alohida toʻldirilmagan belgini qoʻyish, aniq rozilik matni mavjud boʻlganda tasdiqlash tugmasini bosish, elektron hujjatni imzolash, OTP/kod orqali tasdiqlash yoki rozilik fakti, mazmuni, sanasi va versiyasini tasdiqlash imkonini beradigan boshqa usul.",
      },
      {
        id: "5.3",
        text: "Sukut saqlash, harakatsizlik, oldindan qoʻyilgan belgilar va Platformadan oddiy davom etib foydalanish qoʻllaniladigan qonunchilik alohida rozilikni talab qilganda rozilik hisoblanmaydi.",
      },
      {
        id: "5.4",
        text: "Foydalanuvchi rozilikni ushbu Siyosatda yoki Platforma interfeysida koʻrsatilgan tartibda qaytarib olish huquqiga ega. Rozilikni qaytarib olish uni qaytarib olishdan oldin amalga oshirilgan qayta ishlashning qonuniyligiga taʼsir qilmaydi va agar u Operator uchun boshqa qonuniy asosda zarur boʻlsa, jumladan shartnomani bajarish, qonunchilikka rioya qilish, buxgalterlik va soliq hisobi, huquqlarni himoya qilish yoki nizolarni koʻrib chiqish uchun qayta ishlashni toʻxtatmaydi.",
      },
      {
        id: "5.5",
        text: "Marketing xat-tarqatishlari, ixtiyoriy cookie/analytics, profil maʼlumotlarining ayrim qismlarini eʼlon qilish, ayrim Hamkorlardan maʼlumotlarni olish va alohida rozilikni talab qiladigan boshqa operatsiyalar bunday rozilik mavjud boʻlgandagina amalga oshiriladi, agar qoʻllaniladigan qonunchilik bilan boshqacha nazarda tutilmagan boʻlsa.",
      },
    ],
  },
  {
    number: "6",
    title: "Shaxsiy maʼlumotlarni qayta ishlash tartibi",
    paragraphs: [
      {
        id: "6.1",
        text: "Shaxsiy maʼlumotlar Operator tomonidan Platforma va uning axborot tizimlaridan foydalangan holda avtomatik tarzda, shuningdek Operator xodimlari va/yoki jalb qilingan shaxslar tomonidan qoʻlda qayta ishlanadi, agar bu qoʻllab-quvvatlash, moderatsiya koʻrsatish, murojaatlar va nizolarni koʻrib chiqish, toʻlovlarni amalga oshirish, hisob yuritish, Platforma xavfsizligini taʼminlash yoki qonunchilik talablarini bajarish uchun zarur boʻlsa.",
      },
      {
        id: "6.2",
        text: (
          <>
            <p>Operator shaxsiy maʼlumotlarni quyidagilardan oladi:</p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">6.2.1.</span> Foydalanuvchidan
                bevosita roʻyxatdan oʻtishda, profilni toʻldirishda, Kampaniyaga javob berishda,
                materiallar yuklashda, tekshiruvdan oʻtishda yoki qoʻllab-quvvatlashga murojaat
                qilishda;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.2.</span> Foydalanuvchining
                Platformadagi harakatlaridan;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.3.</span> Brendlardan,
                Agentliklardan va boshqa Foydalanuvchilardan, agar ular bunday maʼlumotlarni uzatish
                uchun qonuniy asosga ega boʻlsa;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.4.</span> toʻlov, kommunikatsion,
                tahliliy, identifikatsion xizmatlardan, ijtimoiy tarmoqlardan, reklama
                kabinetlaridan, API-integratsiyalardan va boshqa Hamkorlardan, agar bunday uzatish
                Platforma uchun zarur boʻlsa, Foydalanuvchining roziligi yoki boshqa qonuniy asosda
                amalga oshirilsa va qoʻllaniladigan qonunchilikka mos kelsa;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.5.</span> qonun ruxsat bersa va
                oldindan eʼlon qilingan qayta ishlash maqsadlari bilan bogʻliq boʻlsa, umumiy
                foydalanishdagi manbalardan.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "6.3",
        text: "Ushbu Siyosatda koʻrsatilgan maqsadlar doirasida Operator shaxsiy maʼlumotlarni qayta ishlash uchun zarur boʻlgan harakatlarni, jumladan yigʻish, qayd etish, tizimlashtirish, saqlash, aniqlashtirish, yangilash, foydalanish, uzatish, taqdim etish, taqqoslash, shaxsiyatsizlantirish, bloklash, oʻchirish va yoʻq qilishni amalga oshirish huquqiga ega.",
      },
      {
        id: "6.4",
        text: "Operator shaxsiy maʼlumotlarning aniqligini saqlash uchun oqilona chora-tadbirlarni koʻradi va majburiyatlarni bajarish, xavfsizlikni taʼminlash yoki qonunchilikka rioya qilish uchun zarur boʻlsa, maʼlumotlarni tasdiqlash yoki yangilashni talab qilish huquqiga ega.",
      },
    ],
  },
  {
    number: "7",
    title: "Cookies, tahlil va oʻxshash texnologiyalar",
    paragraphs: [
      {
        id: "7.1",
        text: "Platforma servis ishlashini, avtorizatsiyani, sozlamalarni eslab qolishni, akkauntni himoya qilishni, tahlilni, statistikani, interfeysni yaxshilashni va huquqiy asos boʻlganda reklama muloqotini taʼminlash uchun cookie, SDK, piksellar, teglar, brauzer mahalliy xotirasi, hodisalar jurnali va boshqa oʻxshash texnologiyalardan foydalanishi mumkin.",
      },
      {
        id: "7.2",
        text: "Platforma ishlashi uchun zarur boʻlgan cookie va oʻxshash texnologiyalardan qoʻllaniladigan qonunchilik ruxsat bergan taqdirda alohida rozilik olmasdan foydalanish mumkin. Ixtiyoriy tahliliy, reklama va marketing cookie agar bunday rozilik qonun bilan talab qilingan boʻlsa, Foydalanuvchining roziligi mavjud boʻlganda foydalaniladi.",
      },
      {
        id: "7.3",
        text: "Foydalanuvchi brauzer yoki qurilma sozlamalarini oʻzgartirish, cookie saqlanishini cheklash yoki ularni oʻchirish huquqiga ega. Biroq, bunday harakatlar Platformaning ayrim funksiyalarining mavjudligiga yoki uning toʻgʻri ishlashiga taʼsir qilishi mumkin.",
      },
      {
        id: "7.4",
        text: "Agar Platforma interfeysida cookie yoki oʻxshash texnologiyalarni boshqarishning alohida mexanizmi qoʻllanilsa, Foydalanuvchining bunday mexanizm orqali qabul qilingan qarorlari tegishli interfeys yoki Cookie Policy tomonidan nazarda tutilgan hajm va muddatda qoʻllaniladi.",
      },
    ],
  },
  {
    number: "8",
    title: "Shaxsiy maʼlumotlarni uchinchi shaxslarga uzatish",
    paragraphs: [
      {
        id: "8.1",
        text: "Operator shaxsiy maʼlumotlarni uchinchi shaxslarga uzatadi yoki ularning qayta ishlashni topshirilishi faqat shu hollarda amalga oshiriladi: eʼlon qilingan qayta ishlash maqsadlariga erishish, shartnomani yoki Kampaniya shartlarini bajarish, Platforma funksionalini taqdim etish, toʻlovlarni amalga oshirish, Foydalanuvchi bilan aloqa qilish, kontentni joylashtirish, hosting, maʼlumotlarni saqlash, tahlil, texnik qoʻllab-quvvatlash, xavfsizlik, nizolarni hal qilish, qarzdorlikni undirish yoki qonunchilik talablarini bajarish uchun.",
      },
      {
        id: "8.2",
        text: "Bunday shaxslar qatoriga banklar va toʻlov provayderlari, SMS va elektron pochta operatorlari, bulutli va server infratuzilmasi yetkazib beruvchilari, CRM- va helpdesk-tizimlari, veb-tahlil xizmatlari, antifirib yechimlari, moderatsiya va texnik qoʻllab-quvvatlash pudratchilari, buxgalterlik va yuridik maslahatchilar, integratsiya hamkorlari, reklama kabinetlari, shuningdek Operatorning qonuniy qayta ishlash maqsadi uchun uzatish zarur boʻlgan boshqa kontragentlari kirishi mumkin.",
      },
      {
        id: "8.3",
        text: "Operator shaxsiy maʼlumotlarni davlat organlariga, sudlarga, huquqni muhofaza qiluvchi, soliq, nazorat qiluvchi va boshqa vakolatli organlarga faqat qonunchilikda nazarda tutilgan hollar, tartib va hajmda uzatadi. Agar bu qonun, sud akti yoki vakolatli organning talabi bilan taqiqlanmagan boʻlsa, Operator Foydalanuvchini bunday soʻrov olinganligi haqida xabardor qilish huquqiga ega.",
      },
      {
        id: "8.4",
        text: "Vakolatli organning qonuniy soʻroviga binoan shaxsiy maʼlumotlarni uzatish, agar bunday uzatish qonunchilikda nazarda tutilgan tartib va hajmda amalga oshirilsa, shaxsiy maʼlumotlar xavfsizligi hodisasi hisoblanmaydi.",
      },
      {
        id: "8.5",
        text: "Operator jalb qilingan shaxslardan maxfiylikka rioya qilish, tegishli himoya chora-tadbirlarini qoʻllash va shaxsiy maʼlumotlarni faqat olingan topshiriq doirasida yoki mustaqil qonuniy asosda foydalanishni talab qiladi.",
      },
      {
        id: "8.6",
        text: "Shaxsiy maʼlumotlar oluvchilarining asosiy toifalari, uzatish maqsadlari va uzatiladigan maʼlumotlar toifalarining roʻyxati ushbu Siyosatga 1-ilovada keltirilgan. Operator Platformada asosiy yetkazib beruvchilarning, qayta ishlovchilarning va boshqa shaxsiy maʼlumotlar oluvchilarining alohida dolzarb roʻyxatini, jumladan ularning nomi, shaxsiy maʼlumotlarni qayta ishlashdagi roli, uzatiladigan maʼlumotlar toifalari, uzatish maqsadlari va zarur boʻlsa, bunday oluvchining joylashgan davlatini joylashtirish huquqiga ega. Bunday roʻyxat yetkazib beruvchilar, qayta ishlovchilar, integratsiya hamkorlari va boshqa shaxsiy maʼlumotlar oluvchilari tarkibidagi oʻzgarishlarga qarab Operator tomonidan yangilanishi mumkin.",
      },
    ],
  },
  {
    number: "9",
    title: "Transchegaraviy uzatish va maʼlumotlarni mahalliylashtirish",
    paragraphs: [
      {
        id: "9.1",
        text: "Agar Platformaning ishlashi, zaxira nusxalarni saqlash, tahlil, kommunikatsiya, bulutli infratuzilma yoki boshqa qonuniy maqsadlar uchun shaxsiy maʼlumotlarni transchegaraviy uzatish talab qilinsa, bunday uzatish Oʻzbekiston Respublikasi qonunchiligi va, qoʻllanilsa, GDPR talablariga rioya qilgan holda amalga oshiriladi.",
      },
      {
        id: "9.2",
        text: "Operator shaxsiy maʼlumotlarni saqlash va qayta ishlashni Oʻzbekiston Respublikasi qonunchiligi talablariga, jumladan, agar bunday talablar tegishli maʼlumotlar va qayta ishlash jarayonlariga qoʻllanilsa, shaxsiy maʼlumotlarning ayrim toifalarini mahalliylashtirish talablariga muvofiq taʼminlaydi.",
      },
      {
        id: "9.3",
        text: "Oʻzbekiston Respublikasi hududida majburiy saqlash talabi qoʻllanilmaydigan shaxsiy maʼlumotlar qonun tomonidan nazarda tutilgan shartlar va himoya chora-tadbirlari mavjudligida uning hududidan tashqarida qayta ishlanishi mumkin.",
      },
      {
        id: "9.4",
        text: "Platformadan foydalanish va talab qilinganda tegishli rozilikni berish orqali Foydalanuvchi ayrim texnologik provayderlar, kommunikatsion xizmatlar va Operatorning boshqa kontragentlari Oʻzbekiston Respublikasi hududidan tashqarida joylashishi mumkinligini tushunadi, agar qayta ishlashning bunday tashkil etilishi qoʻllaniladigan qonunchilikka zid boʻlmasa.",
      },
      {
        id: "9.5",
        text: "Agar qayta ishlashga GDPR qoʻllanilsa va shaxsiy maʼlumotlar Yevropa iqtisodiy zonasidan tashqariga uzatilsa, Operator bunday uzatishning qonuniyligini taʼminlash uchun qoʻllaniladigan chora-tadbirlarni, jumladan GDPR boʻyicha talab qilinadigan hajmda shartnoma, tashkiliy va texnik kafolatlardan foydalanishni amalga oshiradi.",
      },
    ],
  },
  {
    number: "10",
    title: "Shaxsiy maʼlumotlarni saqlash muddatlari",
    paragraphs: [
      {
        id: "10.1",
        text: "Shaxsiy maʼlumotlar ularning qayta ishlash maqsadlari, shartnoma shartlari, rozilikning amal qilish muddati, hujjatlar va maʼlumotlarni saqlashning majburiy muddatlari, shuningdek Operator va boshqa shaxslarning huquqlari va qonuniy manfaatlarini himoya qilish zarurati talab qilgan muddatdan ortiq saqlanmaydi.",
      },
      {
        id: "10.2",
        text: "Qayta ishlash maqsadlariga erishilganda, saqlash muddati tugaganda, rozilik qaytarib olinganda yoki boshqa huquqiy asoslar qoʻllanilmasligida shaxsiy maʼlumotlar yoʻq qilinishi, shaxsiyatsizlantirilishi yoki bloklanishi shart, agar uzoqroq saqlash qonun, nizoni hal qilish, majburiyatni bajarish, buxgalterlik, soliq yoki boshqa majburiy hisob uchun talab qilinmasa.",
      },
      {
        id: "10.3",
        text: "Operator agar bunday maʼlumotlar shaxsiy maʼlumotlar subyektini bevosita yoki bilvosita aniqlash imkonini bermasa, shaxsiyatsizlantirilgan maʼlumotlarni muddatsiz saqlash huquqiga ega.",
      },
      {
        id: "10.4",
        text: "Maʼlumotlar toifalari boʻyicha saqlash muddatlarining taxminiy mezonlari 1-ilovada keltirilgan. Aniq muddatlar qoʻllaniladigan qonunchilik, shartnoma tabiati, Kampaniya holati, nizoning, daʼvoning, tekshiruvning yoki majburiy hisobning mavjudligiga qarab farqlanishi mumkin.",
      },
    ],
  },
  {
    number: "11",
    title: "Shaxsiy maʼlumotlar subyektining huquqlari",
    paragraphs: [
      {
        id: "11.1",
        text: (
          <>
            <p>Shaxsiy maʼlumotlar subyekti quyidagi huquqlarga ega:</p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">11.1.1.</span> qonunchilikda nazarda
                tutilgan doirada oʻzining shaxsiy maʼlumotlari qayta ishlanishi haqida maʼlumot
                olish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.2.</span> oʻzining shaxsiy
                maʼlumotlari toʻliq boʻlmasa, eskirgan, notoʻgʻri, qonunsiz olingan yoki eʼlon
                qilingan qayta ishlash maqsadi uchun zarur boʻlmasa, ularni aniqlashtirish,
                toʻldirish, tuzatish, bloklash yoki yoʻq qilishni talab qilish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.3.</span> shaxsiy maʼlumotlarni
                qayta ishlashga avval berilgan rozilikni qonun yoʻl qoʻyilgan shaklda qaytarib
                olish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.4.</span> qonunchilikda nazarda
                tutilgan hollarda qayta ishlashga eʼtiroz bildirish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.5.</span> agar bunday huquq
                qoʻllaniladigan qonunchilikda nazarda tutilgan boʻlsa, qayta ishlashni toʻxtatish
                yoki cheklashni talab qilish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.6.</span> agar bunday huquq GDPR
                yoki boshqa qoʻllaniladigan qonunchilikka muvofiq qoʻllanilsa, oʻz shaxsiy
                maʼlumotlarining nusxasini olish yoki maʼlumotlarni koʻchirib oʻtkazishni talab
                qilish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.7.</span> Operatorning
                harakatlari yoki harakatsizligi ustidan vakolatli davlat organiga yoki sudga
                shikoyat qilish;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.8.</span> Oʻzbekiston
                Respublikasi qonunchiligi, GDPR yoki boshqa qoʻllaniladigan qonunchilikda nazarda
                tutilgan boshqa huquqlardan foydalanish.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "11.2",
        text: "Oʻz huquqlarini amalga oshirish uchun shaxsiy maʼlumotlar subyekti ushbu Siyosatda koʻrsatilgan kontaktlar boʻyicha Operatorga murojaat yuborish huquqiga ega. Operator arizachini identifikatsiya qilish va uning vakolatlarini tasdiqlash uchun zarur maʼlumotlarni soʻrash huquqiga ega.",
      },
      {
        id: "11.3",
        text: "Operator shaxsiy maʼlumotlar subyektlari murojaatlarini qoʻllaniladigan qonunchilikda belgilangan muddatlarda koʻrib chiqadi va oʻz majburiyatlari va texnik imkoniyatlari doirasida murojaat natijalari boʻyicha chora-tadbirlar koʻradi.",
      },
    ],
  },
  {
    number: "12",
    title: "Foydalanuvchining majburiyatlari",
    paragraphs: [
      {
        id: "12.1",
        text: "Foydalanuvchi ishonchli va dolzarb shaxsiy maʼlumotlarni taqdim etishi, ular oʻzgarganda oʻz vaqtida yangilashi, qonunchilik talablariga rioya qilishi va Platformada uchinchi shaxslar haqidagi maʼlumotlarni yetarlicha huquqiy asossiz joylashtirmasligi shart.",
      },
      {
        id: "12.2",
        text: "Foydalanuvchi oʻzining hisob maʼlumotlari, qurilmalari, parollari, tasdiqlash kodlari va Platformaga kirish boshqa vositalari xavfsizligi uchun javobgardir. Ruxsatsiz kirishga shubha tugʻilgan taqdirda Foydalanuvchi darhol Operatorga xabar berishi shart.",
      },
      {
        id: "12.3",
        text: "Foydalanuvchi Platformani uchinchi shaxslarning shaxsiy maʼlumotlarini qonunga zid yigʻish, eʼlon qilish, tarqatish yoki uzatish uchun foydalanmasligi shart.",
      },
    ],
  },
  {
    number: "13",
    title: "Shaxsiy maʼlumotlarni himoya qilish chora-tadbirlari",
    paragraphs: [
      {
        id: "13.1",
        text: "Operator shaxsiy maʼlumotlarni tasodifiy yoki qonunga xilof kirish, yoʻq qilish, oʻzgartirish, bloklash, koʻchirish, tarqatish, taqdim etish, yoʻqotish va boshqa qonunga xilof harakatlardan himoya qilish uchun zarur huquqiy, tashkiliy va texnik chora-tadbirlarni koʻradi.",
      },
      {
        id: "13.2",
        text: "Bunday chora-tadbirlar qatoriga kirish huquqlarini chegaralash, foydalanuvchilar va administratorlarning harakatlarini hisobga olish, ichki nizomlar, maxfiylik boʻyicha shartnoma majburiyatlari, zaxira nusxalash, antivirus himoyasi, hodisalarni aniqlash vositalari, texnik imkoniyat boʻlganda shifrlash, jurnallar auditi, xodimlarni oʻqitish va qayta ishlanadigan maʼlumotlarning tabiati va xavf-xatarlarga mutanosib boshqa xavfsizlik chora-tadbirlari kirishi mumkin.",
      },
      {
        id: "13.3",
        text: "Operator Platforma, uning axborot tizimlari va Operator nazoratidagi qayta ishlash jarayonlari doirasida shaxsiy maʼlumotlarni himoya qilish uchun zarur tashkiliy va texnik chora-tadbirlarni koʻradi. Operator Operator nazorati hududidan tashqarida yuzaga kelgan harakatlar, harakatsizlik, nosozliklar, xavfsizlik hodisalari yoki boshqa holatlar, jumladan aloqa tarmoqlari, Foydalanuvchi qurilmalari, uchinchi tomon saytlari, ilovalari, toʻlov, kommunikatsion, tahliliy, ijtimoiy, reklama va boshqa tashqi xizmatlarning ishi uchun javobgar emas.",
      },
      {
        id: "13.4",
        text: "Shaxsiy maʼlumotlar xavfsizligi hodisasi aniqlangan taqdirda Operator uni lokalizatsiya qilish, oqibatlarini baholash, sabablarini bartaraf etish va qoʻllaniladigan qonunchilik tomonidan talab qilingan boʻlsa, shaxsiy maʼlumotlar subyektlarini va/yoki vakolatli organlarni xabardor qilish chora-tadbirlarini koʻradi.",
      },
    ],
  },
  {
    number: "14",
    title: "Voyaga yetmaganlarning maʼlumotlarini qayta ishlash",
    paragraphs: [
      {
        id: "14.1",
        text: "Agar Platforma funksionalidan voyaga yetmaganlar foydalanishi mumkin boʻlsa, ularning shaxsiy maʼlumotlarini qayta ishlash qonunchilik talablari va talab qilingan taqdirda ota-onalar, farzandlikka oluvchilar, vasiylar yoki boshqa qonuniy vakillarning roziligi bilan amalga oshiriladi.",
      },
      {
        id: "14.2",
        text: "Operator qayta ishlashning qonuniyligi uchun zarur boʻlsa, yosh, qonuniy vakil maqomi yoki tegishli rozilikning tasdiqlanishini talab qilish huquqiga ega.",
      },
      {
        id: "14.3",
        text: "Agar Operatorga voyaga yetmaganning shaxsiy maʼlumotlari qonuniy vakilining zarur roziligisiz qayta ishlanayotgani maʼlum boʻlsa, Operator tegishli funksionalga kirishni cheklash, rozilikni tasdiqlashni soʻrash yoki keyingi qayta ishlashga qonuniy asos boʻlmasa, tegishli maʼlumotlarni oʻchirish huquqiga ega.",
      },
    ],
  },
  {
    number: "15",
    title: "Uchinchi tomon resurslariga havolalar",
    paragraphs: [
      {
        id: "15.1",
        text: "Platforma saytlar, ilovalar, toʻlov sahifalari, ijtimoiy tarmoqlar, messenjerlar va boshqa uchinchi tomon resurslariga havolalarni oʻz ichiga olishi mumkin. Operator bunday resurslarni nazorat qilmaydi va ularning mazmuni, xavfsizligi va shaxsiy maʼlumotlarni qayta ishlash siyosati uchun javobgar emas.",
      },
      {
        id: "15.2",
        text: "Foydalanuvchi tegishli uchinchi tomon resursidan foydalanishni boshlashdan oldin uning maxfiylik siyosati bilan mustaqil tanishib chiqishi shart.",
      },
    ],
  },
  {
    number: "16",
    title: "Foydalanuvchilarning murojaatlari va aloqa tartibi",
    paragraphs: [
      {
        id: "16.1",
        text: "Shaxsiy maʼlumotlarni qayta ishlashga oid masalalar boʻyicha Foydalanuvchi ushbu Siyosatning oxiridagi «Operatorning rekvizitlari» boʻlimida koʻrsatilgan rekvizitlar boʻyicha Operatorga murojaat qilish huquqiga ega.",
      },
      {
        id: "16.2",
        text: "Murojaat arizachini identifikatsiya qilish imkonini beruvchi maʼlumotlarni, soʻrov mohiyatining tavsifini va javob yuborish uchun aloqani oʻz ichiga olishi kerak. Operator shaxsi yoki vakolatlari yetarli darajada tasdiqlanmagan shaxsga maʼlumotlarni oshkor qilmaslik huquqiga ega.",
      },
    ],
  },
  {
    number: "17",
    title: "Siyosatga oʻzgartirish kiritish",
    paragraphs: [
      {
        id: "17.1",
        text: "Operator ushbu Siyosatga istalgan vaqtda, jumladan qonunchilik, biznes-jarayonlar, xizmatlar tarkibi, maʼlumotlarni qayta ishlash usullari yoki Platforma tuzilishi oʻzgarganda oʻzgartirish va qoʻshimchalar kiritish huquqiga ega.",
      },
      {
        id: "17.2",
        text: "Siyosatning yangi tahriri, agar yangi tahrirda boshqa muddat aniq koʻrsatilmagan boʻlsa, Platformada joylashtirilgan paytdan kuchga kiradi. Agar oʻzgartirishlar Foydalanuvchining alohida roziligini talab qiladigan qayta ishlashga taʼsir qilsa, Operator tegishli qayta ishlash boshlanishidan oldin bunday rozilikni soʻraydi.",
      },
      {
        id: "17.3",
        text: "Siyosatning dolzarb versiyasi Platformada doimiy ravishda quyidagi manzilda mavjud: https://trendly.uz/privacy-policy.",
      },
    ],
  },
];

const APPENDIX_ROWS: PolicyAppendixRow[] = [
  {
    category: "Telefon, e-mail, login, akkaunt identifikatorlari",
    purpose: "Roʻyxatdan oʻtish, kirish, harakatlarni tasdiqlash, servis bildirishnomalari",
    legalBasis: "Rozilik; shartnoma; xavfsizlik",
    retention: "Akkaunt amal qilish muddati va majburiy saqlash muddatlari",
    recipients: "SMS/e-mail provayderlari, hosting, CRM/helpdesk",
  },
  {
    category: "Foydalanuvchi / Influenser profili maʼlumotlari",
    purpose: "Profilni yaratish, Kampaniyalarda ishtirok etish, tanlash va aloqa",
    legalBasis: "Rozilik; shartnoma; Kampaniya shartlari",
    retention: "Akkaunt amal qilish muddati va nizolarni hal qilish davri",
    recipients: "Brendlar, Agentliklar, funksional doirasida texnik yetkazib beruvchilar",
  },
  {
    category: "Brend, Agentlik va vakillar maʼlumotlari",
    purpose: "Yuridik shaxs/vakilni roʻyxatdan oʻtkazish, shartnomalarni tuzish va bajarish, aloqa",
    legalBasis: "Shartnoma; qonun; qonuniy manfaatlar",
    retention: "Shartnoma muddati va majburiy hisob muddatlari",
    recipients: "Buxgalterlik/yuridik maslahatchilar, CRM, toʻlov provayderlari",
  },
  {
    category: "Kampaniyalar, javoblar, materiallar va hisobotlar maʼlumotlari",
    purpose:
      "Kampaniyalarni joylashtirish, qabul qilish, bajarish va yakunlash, bajarilganlikni tasdiqlash, hisobot",
    legalBasis: "Shartnoma; Kampaniya shartlari; qonuniy manfaatlar",
    retention: "Kampaniya muddati, daʼvolar muddati va majburiy hisob davri",
    recipients: "Brendlar, Influenserlar, Agentliklar, moderatsiya, texnik qoʻllab-quvvatlash",
  },
  {
    category: "Toʻlov va hisob-kitob maʼlumotlari",
    purpose: "Toʻlovlar, qaytarishlar, oʻzaro hisob-kitoblar, buxgalterlik va soliq hisobi",
    legalBasis: "Shartnoma; qonun majburiyati",
    retention: "Majburiy buxgalterlik, soliq va shartnoma saqlash muddatlari",
    recipients: "Banklar, toʻlov provayderlari, buxgalterlik maslahatchilari",
  },
  {
    category: "Hujjatlar va tekshiruv maʼlumotlari",
    purpose: "Identifikatsiya, KYC/AML, soliq talablari, vakolat va ishonchlilikni tekshirish",
    legalBasis: "Qonun; shartnoma; zarur boʻlganda rozilik",
    retention: "Tekshirish va majburiy saqlash uchun zarur muddatlar",
    recipients:
      "Toʻlov/KYC provayderlari, yuridik maslahatchilar, qonuniy soʻrov boʻyicha davlat organlari",
  },
  {
    category: "IP, cookie, user agent, device ID, jurnallar",
    purpose: "Xavfsizlik, antifirib, avtorizatsiya, diagnostika, tahlil",
    legalBasis: "Qonuniy manfaatlar; shartnoma; ixtiyoriy cookie uchun rozilik",
    retention: "Xavfsizlik va tahlil bilan belgilanadigan cheklangan muddat",
    recipients: "Hosting, antifirib, tahlil, texnik qoʻllab-quvvatlash",
  },
  {
    category: "Yozishmalar, murojaatlar, shikoyatlar, nizolar",
    purpose:
      "Qoʻllab-quvvatlash, shikoyatlarni koʻrib chiqish, nizolarni hal qilish, huquqlarni himoya qilish",
    legalBasis: "Shartnoma; qonuniy manfaatlar; qonun",
    retention: "Murojaatni koʻrib chiqish muddati va mumkin boʻlgan daʼvolar davri",
    recipients: "Helpdesk/CRM, yuridik maslahatchilar, zarur hajmda nizo tomonlari",
  },
  {
    category: "Marketing afzalliklari va xat-tarqatishlar",
    purpose: "Yangiliklar, takliflar, marketing xabarlari",
    legalBasis: "Rozilik; xat-tarqatishdan voz kechish huquqi",
    retention: "Rozilik qaytarib olinguncha yoki obunadan voz kechilguncha",
    recipients: "E-mail/SMS provayderlari, CRM",
  },
  {
    category: "Shaxsiyatsizlantirilgan statistik maʼlumotlar",
    purpose: "Tahlil, mahsulotni yaxshilash, hisobotlar, tadqiqotlar",
    legalBasis:
      "Qonuniy manfaatlar; shaxsiyatsizlantirishdan keyin subyektni identifikatsiya qilish yoʻqligi",
    retention: "Agar maʼlumotlar subyektni identifikatsiya qilish imkonini bermasa, muddatsiz",
    recipients:
      "Tahlil xizmatlari, ichki jamoalar, shaxsiyatsizlantirilgan koʻrinishdagi hamkorlar",
  },
];

export const UZ_POLICY: PolicyContent = {
  meta: META,
  ui: UI,
  sections: SECTIONS,
  appendixRows: APPENDIX_ROWS,
};
