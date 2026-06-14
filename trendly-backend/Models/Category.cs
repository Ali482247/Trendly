namespace Trendly.Models;

public class Category
{
    public Guid Id { get; set; }
    public string NameUz { get; set; } = string.Empty;
    public string NameRu { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;

    public ICollection<InfluencerCategory> InfluencerLinks { get; set; } = new List<InfluencerCategory>();
    public ICollection<CampaignSearchNiche> CampaignLinks { get; set; } = new List<CampaignSearchNiche>();

    public string NameFor(Locale locale) => locale switch
    {
        Locale.Ru => NameRu,
        Locale.En => NameEn,
        _ => NameUz,
    };
}
