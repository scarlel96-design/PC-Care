using SmartPerformanceDoctor.App.Models.SystemCare;

namespace SmartPerformanceDoctor.App.Services.SystemCare;

public sealed class CareHealthReport
{
    public int Score { get; init; }
    public bool HasMeasuredScore { get; init; }
    public string Grade { get; init; } = "";
    public string Summary { get; init; } = "";
    public int SafeCount { get; init; }
    public int ReviewCount { get; init; }
    public int CautionCount { get; init; }
    public int BlockedCount { get; init; }
}

public static class CareHealthScorer
{
    public static CareHealthReport Score(IReadOnlyList<CareFinding> findings)
    {
        if (!findings.Any(f => f.Confidence > 0 && f.RiskCode is ("safe" or "review" or "caution" or "highrisk" or "blocked")))
        {
            return new CareHealthReport
            {
                Score = 100,
                Grade = "판정 불가",
                Summary = "점수를 계산할 수 있는 관찰값이 없습니다.",
                SafeCount = 0
            };
        }

        var safe = findings.Count(f => f.RiskCode == "safe");
        var review = findings.Count(f => f.RiskCode == "review");
        var caution = findings.Count(f => f.RiskCode == "caution");
        var highrisk = findings.Count(f => f.RiskCode == "highrisk");
        var blocked = findings.Count(f => f.RiskCode == "blocked");

        // Probe failures are reported separately and never lower the PC health score.
        // Low-confidence signals contribute proportionally instead of being counted as facts.
        var penalty = findings.Sum(f => f.RiskCode switch
        {
            "review" => 2 * Math.Clamp(f.Confidence, 0, 1),
            "caution" => 5 * Math.Clamp(f.Confidence, 0, 1),
            "highrisk" => 10 * Math.Clamp(f.Confidence, 0, 1),
            "blocked" => 8 * Math.Clamp(f.Confidence, 0, 1),
            _ => 0
        });
        var score = Math.Clamp(100 - (int)Math.Round(penalty), 0, 100);
        var grade = score switch
        {
            >= 90 => "우수",
            >= 75 => "양호",
            >= 55 => "보통",
            >= 35 => "주의",
            _ => "위험"
        };

        return new CareHealthReport
        {
            Score = score,
            HasMeasuredScore = true,
            Grade = grade,
            Summary = $"건강 점수 {score}점 ({grade}) · 안전 {safe} · 확인 {review} · 주의 {caution}",
            SafeCount = safe,
            ReviewCount = review,
            CautionCount = caution,
            BlockedCount = blocked
        };
    }
}