namespace Trendly.Services.Social;

/// <summary>
/// Pure helpers that derive Instagram engagement metrics from the raw
/// Business Discovery response. Kept as a separate static class so both the
/// real-time discovery path (<see cref="Trendly.Services.InfluencerService"/>)
/// and the background hydration worker (<see cref="InfluencerSyncWorker"/>)
/// share the exact same formula.
/// </summary>
public static class InstagramEngagement
{
    /// <summary>
    /// Engagement rate from a small post sample: <c>(avg_likes + avg_comments) / followers</c>,
    /// rounded to 6 decimal places.
    ///
    /// Returns <c>null</c> when the inputs cannot produce a meaningful rate
    /// (any of likes/comments is missing, or follower count is non-positive).
    /// Callers should fall back to the previously stored value in that case.
    /// </summary>
    public static decimal? RateFromAverages(long? averageLikes, long? averageComments, long followerCount)
    {
        if (averageLikes is not long likes) return null;
        if (averageComments is not long comments) return null;
        if (followerCount <= 0) return null;

        return Math.Round((decimal)(likes + comments) / followerCount, 6);
    }
}
