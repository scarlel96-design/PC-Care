using System.Text.Json;
using SmartPerformanceDoctor.App.Models.SystemCare;

namespace SmartPerformanceDoctor.App.Services.SystemCare;

public static class CareStorageObservation
{
    private static CareFinding Result(string id, string title, string code, string detail, string evidence) => new()
    {
        Id = id, Title = title, RiskCode = code,
        RiskLabel = code switch { "safe" => "정상 범위", "caution" => "주의", "review" => "확인 필요", _ => "판정 불가" },
        Detail = detail, Evidence = evidence, DetectionSource = "windows-storage",
        Confidence = code == "unavailable" ? 0 : 0.9, CanAutoApply = false
    };

    public static CareFinding Space(string volume, long total, long free)
    {
        var id = $"disk.free.{volume}";
        if (total <= 0 || free < 0 || free > total)
            return Result(id, $"{volume} 여유 공간", "unavailable", "용량을 다시 측정하세요.", "용량 값이 없거나 서로 일치하지 않습니다.");
        var pct = 100.0 * free / total;
        return Result(id, $"{volume} 여유 {pct:F1}%", pct < 10 ? "caution" : "safe",
            pct < 10 ? "여유 공간이 10% 미만입니다. 저장 공간 사용 내역을 확인하세요." : "여유 공간이 10% 이상입니다.",
            $"사용 가능 {free:N0} / 전체 {total:N0} 바이트");
    }

    public static CareFinding DiskHealth(string json, bool fallback)
    {
        var field = fallback ? "Status" : "HealthStatus";
        var healthy = 0;
        var warning = 0;
        var missing = 0;
        try
        {
            using var doc = JsonDocument.Parse(json);
            void Count(JsonElement row)
            {
                if (row.ValueKind != JsonValueKind.Object || !row.TryGetProperty(field, out var status) || status.ValueKind != JsonValueKind.String)
                {
                    missing++;
                    return;
                }
                switch (status.GetString()?.Trim().ToUpperInvariant())
                {
                    case "OK" when fallback:
                    case "HEALTHY" when !fallback: healthy++; break;
                    case "ERROR" or "DEGRADED" or "PRED FAIL" when fallback:
                    case "WARNING" or "UNHEALTHY" when !fallback: warning++; break;
                    default: missing++; break;
                }
            }
            if (doc.RootElement.ValueKind == JsonValueKind.Array)
                foreach (var row in doc.RootElement.EnumerateArray()) Count(row);
            else Count(doc.RootElement);
        }
        catch (JsonException) { missing++; }
        var code = warning > 0 ? "caution" : healthy == 0 || missing > 0 ? "unavailable" : "safe";
        return Result("disk.health", "저장장치 상태", code, code switch
        {
            "caution" => "장치가 경고를 보고했습니다. 백업 상태를 확인하세요.",
            "safe" => "조회된 장치가 정상 상태를 보고했습니다.",
            _ => "장치 상태를 확인할 자료가 부족합니다. 다시 검사하세요."
        }, $"{field}: 정상 {healthy} · 경고 {warning} · 판독 불가 {missing}");
    }
}
