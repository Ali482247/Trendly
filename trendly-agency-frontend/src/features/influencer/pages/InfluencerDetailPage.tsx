import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, TrendingUp, Heart, MessageCircle, DollarSign, Users } from "lucide-react";
import { PageLayout } from "@/shared/components/PageLayout";
import { LoadingState, EmptyState } from "@/shared/components/EmptyState";
import { ApiError } from "@/shared/types/api";
import { StatCard } from "@/shared/components/StatCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { formatUzsCurrency } from "@/shared/utils/currency";
import { ROUTES } from "@/shared/constants";
import { InviteDialog } from "@/features/influencer/components/InviteDialog";
import {
  useInfluencerDetailQuery,
  useInfluencerDemographicsQuery,
} from "@/features/influencer/api/queries";

interface InfluencerDetailContentProps {
  slug: string;
  compact?: boolean;
}

export function InfluencerDetailContent({ slug, compact }: InfluencerDetailContentProps) {
  const { t } = useTranslation();
  const { data: profile, isLoading, isError, error } = useInfluencerDetailQuery(slug);
  const { data: demographics } = useInfluencerDemographicsQuery(slug);
  const [inviteOpen, setInviteOpen] = useState(false);

  if (isLoading) {
    return <LoadingState size={compact ? "section" : "page"} />;
  }

  const notFound = isError && error instanceof ApiError && error.isNotFound;

  if (isError && !notFound) {
    return (
      <EmptyState
        title={t("influencer.detail.loadFailedTitle", "Couldn't load influencer")}
        description={t(
          "influencer.detail.loadFailedDesc",
          "Something went wrong fetching this profile. Please try again."
        )}
        size={compact ? "section" : "page"}
      />
    );
  }

  if (notFound || !profile) {
    return (
      <EmptyState
        title={t("influencer.detail.noInstagramTitle", "No Instagram profile yet")}
        description={t(
          "influencer.detail.noInstagramDesc",
          "This influencer hasn't connected an Instagram account yet, so there's no profile data to show."
        )}
        size={compact ? "section" : "page"}
      />
    );
  }

  const displayName = profile.fullName ?? profile.username;
  const initials = (displayName || "?")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const averageLikes = profile.averageLikes ?? null;
  const averageComments = profile.averageComments ?? null;
  const pricePerPost = Number(profile.averagePrice) || 0;
  const engagementPercent = Number(profile.engagementRate) * 100;
  const engagementDisplay = Number.isFinite(engagementPercent)
    ? `${engagementPercent.toFixed(2)}%`
    : "-";

  const ageBuckets = demographics?.ageBuckets ?? [];
  const genderBuckets = demographics?.genderBuckets ?? [];
  const interests: { label: string; percent: number }[] = [];

  const recentPosts: {
    id: string;
    thumbUrl?: string;
    ageLabel: string;
    likes: number;
    comments: number;
    views: number;
  }[] = [];

  const collabs: { id: string; brand: string; note: string; date: string }[] = [];

  const audienceQuality = {
    realFollowers: 0,
    organicGrowth: 0,
    activeUsers: 0,
  };

  const contacts: string[] = [];

  const pricing = [
    { key: "reels", label: t("influencer.detail.pricing.reels"), price: pricePerPost },
    {
      key: "personalized",
      label: t("influencer.detail.pricing.personalized"),
      price: pricePerPost,
    },
    { key: "ads", label: t("influencer.detail.pricing.ads"), price: pricePerPost },
  ];

  const header = (
    <div className="flex flex-col gap-3">
      <Avatar className="size-14 shrink-0">
        <AvatarImage src={profile.avatarUrl} alt={displayName} />
        <AvatarFallback className="text-sm font-semibold">{initials}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1">
        <h1 className="text-foreground text-2xl font-bold">{displayName}</h1>
        <p className="text-muted-foreground text-sm">@{profile.username}</p>
      </div>
      {profile.biography && (
        <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
          {profile.biography}
        </p>
      )}
      <div className="flex items-center gap-2">
        <PlatformIcon platform="instagram" />
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm">
          {t("influencer.detail.addToFavorites", "Add to favorites")}
        </Button>
        <Button
          size="sm"
          className="bg-[#009CDE] hover:bg-[#0089c5] text-white"
          onClick={() => setInviteOpen(true)}
        >
          {t("influencer.detail.invite", "Invite")}
        </Button>
      </div>
    </div>
  );

  const body = (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title={t("influencer.detail.followers")}
          value={Number(profile.followers).toLocaleString()}
          icon={Users}
        />
        <StatCard
          title={t("influencer.detail.engagementRate")}
          value={engagementDisplay}
          icon={TrendingUp}
        />
        <StatCard
          title={t("influencer.detail.averageLikes")}
          value={averageLikes != null ? averageLikes.toLocaleString() : "-"}
          icon={Heart}
        />
        <StatCard
          title={t("influencer.detail.averageComments", "Average Comments")}
          value={averageComments != null ? averageComments.toLocaleString() : "-"}
          icon={MessageCircle}
        />
        <StatCard
          title={t("influencer.detail.pricePerPost")}
          value={pricePerPost > 0 ? formatUzsCurrency(pricePerPost) : "-"}
          icon={DollarSign}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
          <h3 className="text-foreground text-base font-semibold">
            {t("influencer.detail.audienceDemographics")}
          </h3>
          <PercentBlock
            title={t("influencer.detail.gender")}
            rows={genderBuckets.map((b) => ({ label: b.gender, percent: b.percent }))}
          />
          <PercentBlock
            title={t("influencer.detail.age")}
            rows={ageBuckets.map((b) => ({ label: b.range, percent: b.percent }))}
          />
        </section>
        <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
          <h3 className="text-foreground text-base font-semibold">
            {t("influencer.detail.interests")}
          </h3>
          <PercentBlock rows={interests} />
        </section>
      </div>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.audienceGeo")}
        </h3>
        <PercentBlock
          rows={(demographics?.regions ?? []).map((r) => ({
            label: r.region,
            percent: r.percent,
          }))}
        />
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.overview")}
        </h3>
        <EmptyState
          title={t("influencer.detail.chartComingSoon")}
          description={t("influencer.detail.chartComingSoonDesc")}
          size="inline"
        />
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.recentPosts")}
        </h3>
        {recentPosts.length === 0 ? (
          <EmptyState title={t("influencer.detail.noRecentPosts")} size="inline" />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {recentPosts.map((post) => (
              <div
                key={post.id}
                className="border-border flex flex-col gap-2 rounded-md border p-2"
              >
                <div className="bg-muted aspect-square rounded" />
                <p className="text-muted-foreground text-xs">{post.ageLabel}</p>
                <p className="text-foreground text-xs">
                  {post.likes} · {post.comments} · {post.views}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.collabs")}
        </h3>
        {collabs.length === 0 ? (
          <EmptyState title={t("influencer.detail.noCollabs")} size="inline" />
        ) : (
          <div className="flex flex-col gap-3">
            {collabs.map((c) => (
              <div key={c.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="size-8 shrink-0">
                    <AvatarFallback className="text-xs">{c.brand[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-foreground text-sm font-medium">{c.brand}</span>
                    <span className="text-muted-foreground text-xs">{c.note}</span>
                  </div>
                </div>
                <span className="text-muted-foreground text-xs">{c.date}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.audienceQuality")}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { key: "real", value: audienceQuality.realFollowers },
            { key: "organic", value: audienceQuality.organicGrowth },
            { key: "active", value: audienceQuality.activeUsers },
          ].map((q) => (
            <div key={q.key} className="flex flex-col gap-1 text-center">
              <span className="text-foreground text-3xl font-bold">{q.value}</span>
              <span className="text-muted-foreground text-xs">
                {t("influencer.detail.realFollowers")}
              </span>
              <span className="text-muted-foreground text-[11px]">
                {t("influencer.detail.highQuality")}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 text-xs">
          {[
            "influencer.detail.noFakeAccounts",
            "influencer.detail.organicGrowth",
            "influencer.detail.activeUsers",
          ].map((key) => (
            <div key={key} className="flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-600" />
              <span className="text-muted-foreground">{t(key)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-border flex flex-col gap-3 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.contactDetails")}
        </h3>
        {contacts.length === 0 ? (
          <EmptyState title={t("influencer.detail.noContacts")} size="inline" />
        ) : (
          contacts.map((c) => (
            <div key={c} className="flex items-center gap-2">
              <Check className="size-4 text-emerald-600" />
              <div className="flex flex-col">
                <span className="text-foreground text-sm">{c}</span>
                <span className="text-muted-foreground text-xs">
                  {t("influencer.detail.phoneNumber")}
                </span>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("influencer.detail.pricing.title")}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {pricing.map((p) => (
            <div key={p.key} className="border-border flex flex-col gap-1 rounded-lg border p-4">
              <span className="text-muted-foreground text-xs">{p.label}</span>
              <span className="text-foreground text-xl font-bold">
                {formatUzsCurrency(p.price)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const inviteDialog = (
    <InviteDialog
      open={inviteOpen}
      onOpenChange={setInviteOpen}
      profileLink={profile?.username ? `https://instagram.com/${profile.username}` : ""}
    />
  );

  if (compact) {
    return (
      <>
        <div className="flex flex-col gap-6">
          {header}
          {body}
        </div>
        {inviteDialog}
      </>
    );
  }

  return (
    <>
      <PageLayout
        title={t("influencer.detail.profile")}
        breadcrumbs={[
          { title: t("sidebar.influencers"), href: ROUTES.SearchInfluencers },
          { title: t("sidebar.searchInfluencers"), href: ROUTES.SearchInfluencers },
          { title: t("influencer.detail.profile") },
        ]}
      >
        <div className="flex flex-col gap-6">
          {header}
          {body}
        </div>
      </PageLayout>
      {inviteDialog}
    </>
  );
}

export function InfluencerDetailPage() {
  const { id } = useParams<{ id: string }>();
  if (!id) return null;
  return <InfluencerDetailContent slug={id} />;
}

function PercentBlock({
  title,
  rows,
}: {
  title?: string;
  rows: { label: string; percent: number }[];
}) {
  const { t } = useTranslation();
  if (rows.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        {title && <p className="text-muted-foreground text-xs font-medium">{title}</p>}
        <p className="text-muted-foreground text-xs italic">{t("influencer.detail.noDataYet")}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {title && <p className="text-muted-foreground text-xs font-medium">{title}</p>}
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-foreground font-medium">{r.label}</span>
            <span className="text-muted-foreground">{r.percent}%</span>
          </div>
          <div className="bg-muted h-1.5 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, r.percent))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
