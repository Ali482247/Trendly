namespace Trendly.Models;

public enum UserStatus { Active, PendingVerification, Inactive }
public enum Locale { Uz, Ru, En }
public enum AuthTokenType { Access, Refresh }
public enum VerificationChannel { Email, Sms }
public enum VerificationPurpose { Signup, PasswordReset, EmailChange, PhoneChange, SensitiveAction }
public enum Gender { Male, Female, Other, Undisclosed }
public enum InfluencerSource { Discovered, Claimed }
public enum BrandAccountType { LegalEntity, Individual }
public enum BrandMemberRole { Owner, Member }
public enum InvitationStatus { Pending, Accepted, Declined, Expired, Revoked }
public enum SpecialCategory { None, Alcohol, Tobacco, Gambling, Adult, Political, Pharmaceutical, Financial }
public enum SocialProvider { Facebook = 0, Google = 1, Telegram = 2, Instagram = 3, YouTube = 4, TikTok = 5 }
public enum SsoProvider { OneId, Eri, Google, Telegram, Apple }
public enum Country { Uzbekistan }
public enum Region { TashkentCity, TashkentRegion, Samarkand, Bukhara, Fergana, Andijan, Namangan, Kashkadarya, Surkhandarya }
public enum CampaignStatus { Draft, Active, Paused, Completed, Cancelled }
public enum CampaignVisibility { Public, Private }
public enum CampaignGoal { BrandAwareness, LeadGeneration, Sales, AppInstalls, Engagement, Traffic, ContentCreation }
public enum Platform { Instagram, YouTube, TikTok, Facebook, Telegram }
public enum ContentType { Post, Reel, Story, Video, Carousel, Live }
public enum SearchMode { Influencers, Audience, Both }
public enum SearchGender { Male, Female, All }
public enum CampaignModel { Fixed, Performance, Barter, Hybrid }
public enum ActionType { Click, Purchase, Signup, View, Install, Follow }
public enum KpiType { Views, Likes, Conversions, Clicks, Followers, Purchases, Impressions, Reach }
public enum ApplicationDirection { InfluencerApplied, BrandInvited }
public enum ApplicationStatus { Pending, Accepted, Rejected, Withdrawn, Completed }
public enum IterationStatus { Draft, Submitted, RevisionRequested, Approved, Rejected }
public enum DisputeReason { LateDelivery, QualityIssue, NonDelivery, CommunicationBreakdown, ScopeDispute, PaymentIssue, ContentViolation, Other }
public enum DisputeStatus { Open, UnderReview, ResolvedForInitiator, ResolvedForRespondent, Cancelled }
public enum ChatType { Direct, Application, Dispute }
public enum ChatMemberRole { Participant, Moderator }
public enum ChatMessageType { User, System }
public enum FileType { Image, Video, Document, Audio }
public enum ServiceProvider { FacebookDiscovery }
public enum ServicePurpose { Email, Sms, Discovery, Analytics, Auth }
public enum WalletTransactionType { TopUp, Refund, CampaignPayment, Payout }
public enum WalletTransactionStatus { Pending, Success, Failed, Cancelled }
public enum AgencyMemberRole { Owner, Admin, Manager, Viewer }
public enum AgencyPlan { Free, Starter, Professional, Enterprise }
