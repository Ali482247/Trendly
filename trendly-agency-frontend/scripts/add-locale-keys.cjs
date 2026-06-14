// One-shot helper to add missing locale keys to en/ru/uz simultaneously.
// Safe to re-run - only inserts keys that are missing.

const fs = require("fs");
const path = require("path");

const LOCALES_DIR = path.resolve(__dirname, "../src/locales");

// Each entry is { key, en, ru, uz }. Dotted key paths are created as nested objects.
const ENTRIES = [
  // common
  { key: "common.download", en: "Download", ru: "Скачать", uz: "Yuklab olish" },
  {
    key: "common.downloadFailed",
    en: "Download failed",
    ru: "Не удалось скачать",
    uz: "Yuklab olishda xato",
  },
  {
    key: "common.somethingWentWrong",
    en: "Something went wrong",
    ru: "Что-то пошло не так",
    uz: "Xatolik yuz berdi",
  },

  // disputes
  { key: "disputes.reason", en: "Reason", ru: "Причина", uz: "Sabab" },
  {
    key: "disputes.sendError",
    en: "Failed to send",
    ru: "Не удалось отправить",
    uz: "Yuborib bo'lmadi",
  },
  { key: "disputes.details", en: "Details", ru: "Подробности", uz: "Tafsilotlar" },
  {
    key: "disputes.selectApplication",
    en: "Select application",
    ru: "Выберите заявку",
    uz: "Arizani tanlang",
  },
  {
    key: "disputes.noApplications",
    en: "No eligible applications",
    ru: "Подходящих заявок нет",
    uz: "Mos arizalar yo'q",
  },

  // disputes.detail (additional)
  { key: "disputes.detail.title", en: "Dispute", ru: "Спор", uz: "Bahs" },
  { key: "disputes.detail.resolvedAt", en: "Resolved", ru: "Решено", uz: "Hal qilingan" },
  { key: "disputes.detail.resolutionNote", en: "Resolution", ru: "Решение", uz: "Qaror" },
  { key: "disputes.detail.chatTitle", en: "Conversation", ru: "Переписка", uz: "Suhbat" },
  {
    key: "disputes.detail.chatUnavailable",
    en: "Chat not available",
    ru: "Чат недоступен",
    uz: "Chat mavjud emas",
  },
  {
    key: "disputes.detail.chatEmpty",
    en: "No messages yet.",
    ru: "Сообщений пока нет.",
    uz: "Hozircha xabarlar yo'q.",
  },
  { key: "disputes.detail.applicationId", en: "Application", ru: "Заявка", uz: "Ariza" },
  { key: "disputes.detail.initiator", en: "Initiator", ru: "Инициатор", uz: "Tashabbuskor" },
  { key: "disputes.detail.respondent", en: "Respondent", ru: "Ответчик", uz: "Javobgar" },

  // disputes.reasons
  { key: "disputes.reasons.lateDelivery", en: "Late delivery", ru: "Просрочка", uz: "Kechikish" },
  {
    key: "disputes.reasons.qualityIssue",
    en: "Quality issue",
    ru: "Проблема качества",
    uz: "Sifat muammosi",
  },
  {
    key: "disputes.reasons.nonDelivery",
    en: "Non-delivery",
    ru: "Не выполнено",
    uz: "Bajarilmagan",
  },
  {
    key: "disputes.reasons.communicationBreakdown",
    en: "Communication breakdown",
    ru: "Сбой коммуникации",
    uz: "Aloqa uzilishi",
  },
  {
    key: "disputes.reasons.scopeDispute",
    en: "Scope dispute",
    ru: "Спор по объёму",
    uz: "Hajm bo'yicha bahs",
  },
  {
    key: "disputes.reasons.paymentIssue",
    en: "Payment issue",
    ru: "Проблема с оплатой",
    uz: "To'lov muammosi",
  },
  {
    key: "disputes.reasons.contentViolation",
    en: "Content violation",
    ru: "Нарушение контента",
    uz: "Kontent buzilishi",
  },
  { key: "disputes.reasons.other", en: "Other", ru: "Другое", uz: "Boshqa" },

  // chat
  { key: "chat.disputeChat", en: "Dispute chat", ru: "Чат спора", uz: "Bahs chati" },
  { key: "chat.applicationChat", en: "Application chat", ru: "Чат заявки", uz: "Ariza chati" },
  { key: "chat.directChat", en: "Direct chat", ru: "Личный чат", uz: "To'g'ridan-to'g'ri chat" },
  { key: "chat.tabs.archive", en: "Archive", ru: "Архив", uz: "Arxiv" },

  // profile.tabs
  {
    key: "profile.tabs.connected",
    en: "Connected accounts",
    ru: "Подключённые аккаунты",
    uz: "Bog'langan akkauntlar",
  },

  // profile.connected
  {
    key: "profile.connected.title",
    en: "Connected accounts",
    ru: "Подключённые аккаунты",
    uz: "Bog'langan akkauntlar",
  },
  {
    key: "profile.connected.description",
    en: "Link your social profiles so brands can see follower stats and reach you.",
    ru: "Подключите свои соцпрофили, чтобы бренды видели статистику и могли связаться.",
    uz: "Brendlar obunachilar statistikasini ko'rishi va siz bilan bog'lanishi uchun ijtimoiy profillaringizni ulang.",
  },
  {
    key: "profile.connected.startFailed",
    en: "Could not start OAuth flow",
    ru: "Не удалось запустить OAuth",
    uz: "OAuth jarayonini boshlab bo'lmadi",
  },
  { key: "profile.connected.comingSoon", en: "Coming soon", ru: "Скоро", uz: "Tez orada" },
  {
    key: "profile.connected.notConnected",
    en: "Not connected",
    ru: "Не подключено",
    uz: "Ulanmagan",
  },
  { key: "profile.connected.disconnect", en: "Disconnect", ru: "Отключить", uz: "Uzish" },
  { key: "profile.connected.connect", en: "Connect", ru: "Подключить", uz: "Ulash" },
  {
    key: "profile.connected.success",
    en: "{{provider}} connected",
    ru: "{{provider}} подключён",
    uz: "{{provider}} ulandi",
  },
  {
    key: "profile.connected.failed",
    en: "{{provider}} connection failed",
    ru: "Не удалось подключить {{provider}}",
    uz: "{{provider}} ulanmadi",
  },
  {
    key: "profile.connected.disconnectFailed",
    en: "Failed to disconnect",
    ru: "Не удалось отключить",
    uz: "Uzib bo'lmadi",
  },

  // discover
  {
    key: "discover.campaignsTitle",
    en: "Discover campaigns",
    ru: "Найти кампании",
    uz: "Kampaniyalarni topish",
  },
  {
    key: "discover.campaignsSubtitle",
    en: "Browse public campaigns from brands looking for influencers.",
    ru: "Просматривайте публичные кампании брендов, ищущих инфлюенсеров.",
    uz: "Influencerlar izlayotgan brendlarning ochiq kampaniyalarini ko'ring.",
  },
  {
    key: "discover.noCampaigns",
    en: "No campaigns yet",
    ru: "Кампаний пока нет",
    uz: "Hali kampaniyalar yo'q",
  },

  // campaign
  {
    key: "campaign.untitledCampaign",
    en: "Untitled campaign",
    ru: "Без названия",
    uz: "Nomsiz kampaniya",
  },
];

function setIfMissing(obj, dottedKey, value) {
  const parts = dottedKey.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (cur[p] == null || typeof cur[p] !== "object") cur[p] = {};
    cur = cur[p];
  }
  const last = parts[parts.length - 1];
  if (!(last in cur)) {
    cur[last] = value;
    return true;
  }
  return false;
}

const lang = ["en", "ru", "uz"];
const stats = {};
for (const l of lang) {
  const file = path.join(LOCALES_DIR, `${l}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));
  let added = 0;
  for (const e of ENTRIES) {
    if (setIfMissing(data, e.key, e[l])) added++;
  }
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf-8");
  stats[l] = added;
}
console.log("Added keys:", stats);
