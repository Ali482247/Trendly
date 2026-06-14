export const SPECIAL_CATEGORIES = [
  { value: "ALCOHOL", labelKey: "campaign.specialCategory.alcohol", fallbackLabel: "Alcohol" },
  { value: "GAMBLING", labelKey: "campaign.specialCategory.gambling", fallbackLabel: "Gambling" },
  { value: "DATING", labelKey: "campaign.specialCategory.dating", fallbackLabel: "Dating" },
  {
    value: "PHARMACEUTICALS",
    labelKey: "campaign.specialCategory.pharmaceuticals",
    fallbackLabel: "Pharmaceuticals",
  },
];

export const GOALS = [
  {
    value: "brand_awareness",
    labelKey: "campaign.goal.brandAwareness",
    fallbackLabel: "Brand Awareness",
  },
  {
    value: "lead_generation",
    labelKey: "campaign.goal.leadGeneration",
    fallbackLabel: "Lead Generation",
  },
  { value: "sales", labelKey: "campaign.goal.sales", fallbackLabel: "Sales" },
  { value: "app_installs", labelKey: "campaign.goal.appInstalls", fallbackLabel: "App Installs" },
  { value: "engagement", labelKey: "campaign.goal.engagement", fallbackLabel: "Engagement" },
];

export const CONTENT_TYPES = [
  { value: "reels", labelKey: "campaign.contentType.reels", fallbackLabel: "Reels" },
  { value: "story", labelKey: "campaign.contentType.story", fallbackLabel: "Story" },
  { value: "post", labelKey: "campaign.contentType.post", fallbackLabel: "Post" },
  { value: "video", labelKey: "campaign.contentType.video", fallbackLabel: "Video" },
  { value: "live", labelKey: "campaign.contentType.live", fallbackLabel: "Live" },
  { value: "short", labelKey: "campaign.contentType.short", fallbackLabel: "Short" },
];

export const CONTENT_TYPES_BY_PLATFORM: Record<string, string[]> = {
  instagram: ["reels", "story", "post", "live"],
  tiktok: ["video", "live"],
  youtube: ["video", "short", "live"],
  telegram: ["post"],
  twitter_x: ["post"],
  facebook: ["post", "reels", "story", "live"],
};

export const PLATFORMS = [
  { value: "instagram", labelKey: "campaign.platform.instagram", fallbackLabel: "Instagram" },
  { value: "tiktok", labelKey: "campaign.platform.tiktok", fallbackLabel: "TikTok" },
  { value: "youtube", labelKey: "campaign.platform.youtube", fallbackLabel: "YouTube" },
  { value: "twitter_x", labelKey: "campaign.platform.twitterX", fallbackLabel: "Twitter/X" },
  { value: "telegram", labelKey: "campaign.platform.telegram", fallbackLabel: "Telegram" },
  { value: "facebook", labelKey: "campaign.platform.facebook", fallbackLabel: "Facebook" },
];

export const COUNTRIES = [
  { value: "uzbekistan", labelKey: "campaign.country.uzbekistan", fallbackLabel: "Uzbekistan" },
  { value: "russia", labelKey: "campaign.country.russia", fallbackLabel: "Russia" },
  { value: "kazakhstan", labelKey: "campaign.country.kazakhstan", fallbackLabel: "Kazakhstan" },
  { value: "usa", labelKey: "campaign.country.usa", fallbackLabel: "USA" },
  { value: "germany", labelKey: "campaign.country.germany", fallbackLabel: "Germany" },
  { value: "turkey", labelKey: "campaign.country.turkey", fallbackLabel: "Turkey" },
];

export const LANGUAGES = [
  { value: "uz", labelKey: "campaign.language.uz", fallbackLabel: "Uzbek" },
  { value: "ru", labelKey: "campaign.language.ru", fallbackLabel: "Russian" },
  { value: "en", labelKey: "campaign.language.en", fallbackLabel: "English" },
  { value: "tr", labelKey: "campaign.language.tr", fallbackLabel: "Turkish" },
  { value: "ar", labelKey: "campaign.language.ar", fallbackLabel: "Arabic" },
];

export const MATCHING_MODES = [
  { value: "AUTO", labelKey: "campaign.matchingMode.auto", fallbackLabel: "Auto" },
  { value: "MANUAL", labelKey: "campaign.matchingMode.manual", fallbackLabel: "Manual" },
  {
    value: "AI_ASSISTED",
    labelKey: "campaign.matchingMode.aiAssisted",
    fallbackLabel: "AI-assisted",
  },
];

// Wire values track the AudienceGender enum on the BE. "ANY" is FE-only and
// gets mapped to "All" by mapGenderToBackend before the request leaves.
export const GENDERS = [
  { value: "ANY", labelKey: "campaign.gender.any", fallbackLabel: "Any" },
  { value: "Male", labelKey: "campaign.gender.male", fallbackLabel: "Male" },
  { value: "Female", labelKey: "campaign.gender.female", fallbackLabel: "Female" },
];

export const PROFESSIONS = [
  { value: "student", labelKey: "campaign.profession.student", fallbackLabel: "Student" },
  {
    value: "professional",
    labelKey: "campaign.profession.professional",
    fallbackLabel: "Professional",
  },
  {
    value: "entrepreneur",
    labelKey: "campaign.profession.entrepreneur",
    fallbackLabel: "Entrepreneur",
  },
  { value: "manager", labelKey: "campaign.profession.manager", fallbackLabel: "Manager" },
  { value: "creative", labelKey: "campaign.profession.creative", fallbackLabel: "Creative" },
];

export const SEARCH_MODES = [
  {
    value: "Influencers",
    labelKey: "campaign.searchModes.INFLUENCER",
    fallbackLabel: "Influencers",
  },
  { value: "Audience", labelKey: "campaign.searchModes.AUDIENCE", fallbackLabel: "Audience" },
  { value: "Both", labelKey: "campaign.searchModes.BOTH", fallbackLabel: "Both" },
];

export const BLACKLIST_OPTIONS = [
  { value: "none", labelKey: "campaign.blacklistNone", fallbackLabel: "None" },
  {
    value: "competitors",
    labelKey: "campaign.blacklistCompetitors",
    fallbackLabel: "Competitors",
  },
  { value: "custom", labelKey: "campaign.blacklistCustom", fallbackLabel: "Custom list" },
];

export const REGIONS: Record<string, { value: string; labelKey: string; fallbackLabel: string }[]> =
  {
    uzbekistan: [
      {
        value: "tashkent_city",
        labelKey: "campaign.region.tashkentCity",
        fallbackLabel: "Tashkent City",
      },
      {
        value: "tashkent_region",
        labelKey: "campaign.region.tashkentRegion",
        fallbackLabel: "Tashkent Region",
      },
      { value: "samarkand", labelKey: "campaign.region.samarkand", fallbackLabel: "Samarkand" },
      { value: "bukhara", labelKey: "campaign.region.bukhara", fallbackLabel: "Bukhara" },
      { value: "fergana", labelKey: "campaign.region.fergana", fallbackLabel: "Fergana" },
      { value: "andijan", labelKey: "campaign.region.andijan", fallbackLabel: "Andijan" },
      { value: "namangan", labelKey: "campaign.region.namangan", fallbackLabel: "Namangan" },
      {
        value: "kashkadarya",
        labelKey: "campaign.region.kashkadarya",
        fallbackLabel: "Kashkadarya",
      },
      {
        value: "surkhandarya",
        labelKey: "campaign.region.surkhandarya",
        fallbackLabel: "Surkhandarya",
      },
      { value: "navoi", labelKey: "campaign.region.navoi", fallbackLabel: "Navoi" },
      { value: "khorezm", labelKey: "campaign.region.khorezm", fallbackLabel: "Khorezm" },
      { value: "jizzakh", labelKey: "campaign.region.jizzakh", fallbackLabel: "Jizzakh" },
      { value: "syrdarya", labelKey: "campaign.region.syrdarya", fallbackLabel: "Syrdarya" },
      {
        value: "karakalpakstan",
        labelKey: "campaign.region.karakalpakstan",
        fallbackLabel: "Karakalpakstan",
      },
    ],
  };
