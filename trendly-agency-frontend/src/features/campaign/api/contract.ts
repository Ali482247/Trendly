import { CampaignModelType, SearchMode, AudienceGender } from "@/features/campaign/types";

// Mirrors trendly-backend/Contracts/Categories/CategoryDto.cs. Earlier this
// declared an `iconUrl` field the backend doesn't return - anything reading
// it got `undefined`. Use the BE shape verbatim.
export interface CategoryDto {
  id: string;
  name: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
}

export type StepErrors = Partial<Record<string, string>>;

export function isUuid(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim();
  // Accept any structurally valid UUID (8-4-4-4-12 hex) regardless of version/variant bits,
  // because backends (e.g. SQL Server newsequentialid()) may produce non-RFC-4122 GUIDs.
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

export function parseNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function parseDateOnly(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const s = value.trim();
  if (!s) return undefined;
  const d = new Date(`${s}T00:00:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export function mapGenderToBackend(uiGender: string): AudienceGender {
  if (uiGender === AudienceGender.Male) return AudienceGender.Male;
  if (uiGender === AudienceGender.Female) return AudienceGender.Female;
  return AudienceGender.All;
}

export function isValidSearchMode(value: string): value is SearchMode {
  return (
    value === SearchMode.Influencers || value === SearchMode.Audience || value === SearchMode.Both
  );
}

export function hasErrors(errors: StepErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function validateStep1(companyInfo: {
  companyName: string;
  description: string;
  category: string;
}): StepErrors {
  const errors: StepErrors = {};

  if (!companyInfo.companyName.trim()) {
    errors.companyName = "Company name is required";
  }
  if (!companyInfo.description.trim()) {
    errors.description = "Description is required";
  }
  const cat = companyInfo.category.trim();
  if (!cat || !isUuid(cat) || cat.toLowerCase() === "00000000-0000-0000-0000-000000000000") {
    errors.category = "Please select a valid category";
  }

  return errors;
}

export function validateStep2(campaignInfo: {
  campaignName: string;
  description: string;
  goal: string;
  platforms: string;
  contentType: string;
}): StepErrors {
  const errors: StepErrors = {};

  if (!campaignInfo.campaignName.trim()) {
    errors.campaignName = "Campaign name is required";
  }
  if (!campaignInfo.description.trim()) {
    errors.description = "Description is required";
  }
  if (!campaignInfo.goal.trim()) {
    errors.goal = "Goal is required";
  }
  if (!campaignInfo.platforms.trim()) {
    errors.platforms = "Platform is required";
  }
  if (!campaignInfo.contentType.trim()) {
    errors.contentType = "Content type is required";
  }

  return errors;
}

export function validateStep3(targetAudience: {
  searchMode: string;
  country: string;
  language: string[];
  region: string[];
  niche: string;
  gender: string;
  ageMin: number;
  ageMax: number;
}): StepErrors {
  const errors: StepErrors = {};

  if (!targetAudience.searchMode) {
    errors.searchMode = "Search mode is required";
  } else if (!isValidSearchMode(targetAudience.searchMode)) {
    errors.searchMode = "Invalid search mode";
  }
  if (!targetAudience.country.trim()) {
    errors.country = "Country is required";
  }
  if (!Array.isArray(targetAudience.language) || targetAudience.language.length === 0) {
    errors.language = "Select at least one language";
  }
  if (!Array.isArray(targetAudience.region) || targetAudience.region.length === 0) {
    errors.region = "Select at least one region";
  }
  const nicheValue = targetAudience.niche.trim();
  if (!nicheValue) {
    errors.niche = "Niche is required";
  } else if (!isUuid(nicheValue)) {
    errors.niche = "Please select a valid niche";
  }
  if (!targetAudience.gender.trim()) {
    errors.gender = "Gender is required";
  }
  if (targetAudience.ageMin >= targetAudience.ageMax) {
    errors.age = "Minimum age must be less than maximum age";
  }

  return errors;
}

export function validateStep4(briefDeliverables: {
  keyTalkingPoints: string[];
  draftDueDate: string;
  postingDate: string;
}): StepErrors {
  const errors: StepErrors = {};

  const count = briefDeliverables.keyTalkingPoints.length;
  if (count === 0) {
    errors.keyTalkingPoints = "Key talking points are required (enter 3–5 points)";
  } else if (count < 3) {
    errors.keyTalkingPoints = `Add at least 3 talking points (currently ${count})`;
  } else if (count > 5) {
    errors.keyTalkingPoints = `Maximum 5 talking points allowed (currently ${count})`;
  }

  if (!briefDeliverables.draftDueDate) {
    errors.draftDueDate = "Draft due date is required";
  }
  if (!briefDeliverables.postingDate) {
    errors.postingDate = "Posting date is required";
  }

  if (briefDeliverables.draftDueDate && briefDeliverables.postingDate && !errors.postingDate) {
    const draft = parseDateOnly(briefDeliverables.draftDueDate);
    const posting = parseDateOnly(briefDeliverables.postingDate);
    if (draft && posting && posting.getTime() < draft.getTime()) {
      errors.postingDate = "Posting date must be on or after the draft due date";
    }
  }

  return errors;
}

/**
 * Required fields depend on the selected campaign model:
 *   FIXED       → budget (> 0)
 *   PERFORMANCE → bidBet (> 0), typeOfAction
 *   BARTER      → barterProduct, barterRetailPrice (> 0)
 *   HYBRID      → budget (> 0), bidBet (> 0), typeOfAction
 */
export function validateStep6(compensationTerms: {
  campaignModel: string | null;
  budget: string;
  bidBet: string;
  typeOfAction: string | null;
  barterProduct: string;
  barterRetailPrice: string;
}): StepErrors {
  const errors: StepErrors = {};
  const model = compensationTerms.campaignModel;

  if (!model) {
    errors.campaignModel = "Please select a campaign model";
    return errors;
  }

  const needsBudget = model === CampaignModelType.Fixed || model === CampaignModelType.Hybrid;
  const needsPerformance =
    model === CampaignModelType.Performance || model === CampaignModelType.Hybrid;
  const needsBarter = model === CampaignModelType.Barter;

  if (needsBudget) {
    const budget = parseNumber(compensationTerms.budget);
    if (budget === undefined || budget <= 0) {
      errors.budget = "Budget must be greater than 0";
    }
  }

  if (needsPerformance) {
    const bid = parseNumber(compensationTerms.bidBet);
    if (bid === undefined || bid <= 0) {
      errors.bidBet = "Bid / bet must be greater than 0";
    }
    if (!compensationTerms.typeOfAction) {
      errors.typeOfAction = "Please select an action type";
    }
  }

  if (needsBarter) {
    if (!compensationTerms.barterProduct.trim()) {
      errors.barterProduct = "Barter product description is required";
    }
    const price = parseNumber(compensationTerms.barterRetailPrice);
    if (price === undefined || price <= 0) {
      errors.barterRetailPrice = "Barter retail price must be greater than 0";
    }
  }

  return errors;
}

export function validateStep8(confirmed: boolean): StepErrors {
  const errors: StepErrors = {};
  if (!confirmed) {
    errors.confirmed = "You must confirm the campaign terms before submitting";
  }
  return errors;
}
