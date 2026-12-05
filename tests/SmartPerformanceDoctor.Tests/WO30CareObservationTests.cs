using SmartPerformanceDoctor.App.Services.SystemCare;
using Xunit;

namespace SmartPerformanceDoctor.Tests;

public sealed class WO30CareObservationTests
{
    [Theory]
    [InlineData("[]", "safe")]
    [InlineData("[{\"Name\":\"Fixture\",\"State\":\"Stopped\"}]", "review")]
    [InlineData("[{\"Name\":\"Fixture\",\"State\":\"Start Pending\"}]", "review")]
    [InlineData("[{\"Name\":\"Fixture\"}]", "unavailable")]
    [InlineData("null", "unavailable")]
    [InlineData("invalid", "unavailable")]
    public void ServiceStateIsNotAStartFailure(string json, string expected)
    {
        var finding = CareSystemProbes.EvaluateStoppedServices(json);
        Assert.Equal(expected, finding.RiskCode);
        Assert.False(finding.CanAutoApply);
    }

    [Fact]
    public void NoObservationsDoNotProduceAnExcellentGrade()
    {
        var empty = CareHealthScorer.Score([]);
        var unreadable = CareHealthScorer.Score([CareStorageObservation.Space("fixture", 0, 0)]);
        var measured = CareHealthScorer.Score([CareStorageObservation.Space("fixture", 100, 40)]);
        Assert.False(empty.HasMeasuredScore);
        Assert.False(unreadable.HasMeasuredScore);
        Assert.Equal("판정 불가", unreadable.Grade);
        Assert.True(measured.HasMeasuredScore);
        Assert.Equal(100, measured.Score);
    }

    [Theory]
    [InlineData("", false, "unavailable")]
    [InlineData("[]", false, "unavailable")]
    [InlineData("null", false, "unavailable")]
    [InlineData("{", false, "unavailable")]
    [InlineData("{}", false, "unavailable")]
    [InlineData("{\"HealthStatus\": \"Healthy\"}", false, "safe")]
    [InlineData("{\"HealthStatus\": \"Warning\"}", false, "caution")]
    [InlineData("{\"HealthStatus\": \"Unhealthy\"}", false, "caution")]
    [InlineData("{\"HealthStatus\": \"Unknown\"}", false, "unavailable")]
    [InlineData("{\"HealthStatus\": 0}", false, "unavailable")]
    [InlineData("{\"HealthStatus\": null}", false, "unavailable")]
    [InlineData("{\"HealthStatus\": \"OK\"}", false, "unavailable")]
    [InlineData("{\"Status\": \"OK\"}", true, "safe")]
    [InlineData("{\"Status\": \"Degraded\"}", true, "caution")]
    [InlineData("{\"Status\": \"Pred Fail\"}", true, "caution")]
    [InlineData("{\"Status\": \"Error\"}", true, "caution")]
    [InlineData("{\"Status\": \"Unknown\"}", true, "unavailable")]
    [InlineData("{\"Status\": \"Healthy\"}", true, "unavailable")]
    [InlineData("{\"Status\": null}", true, "unavailable")]
    [InlineData("[{\"HealthStatus\": \"Healthy\", \"FriendlyName\": \"Warning Disk\"}]", false, "safe")]
    [InlineData("[{\"HealthStatus\": \"Healthy\"}, {}]", false, "unavailable")]
    [InlineData("[{}, {\"HealthStatus\": \"Warning\"}]", false, "caution")]
    [InlineData("[{\"Status\": \"OK\"}]", false, "unavailable")]
    public void DeviceStatus(string json, bool cim, string expected)
    {
        var finding = CareStorageObservation.DiskHealth(json, cim);
        Assert.Equal(expected, finding.RiskCode);
        Assert.False(finding.CanAutoApply);
        Assert.NotEmpty(finding.Evidence);
    }

    [Theory]
    [InlineData(0L, 0L, "unavailable")]
    [InlineData(-1L, 0L, "unavailable")]
    [InlineData(100L, -1L, "unavailable")]
    [InlineData(100L, 101L, "unavailable")]
    [InlineData(100L, 0L, "caution")]
    [InlineData(100L, 9L, "caution")]
    [InlineData(100L, 10L, "safe")]
    [InlineData(100L, 11L, "safe")]
    [InlineData(100L, 100L, "safe")]
    [InlineData(10000L, 999L, "caution")]
    [InlineData(60000000000L, 6000000000L, "safe")]
    public void AvailableSpace(long total, long free, string expected)
    {
        var finding = CareStorageObservation.Space("fixture", total, free);
        Assert.Equal(expected, finding.RiskCode);
        Assert.False(finding.CanAutoApply);
        Assert.NotEmpty(finding.Evidence);
    }
}
