namespace SmartPerformanceDoctor.Diagnostics.Idps;

public static class AssetMetadataProjection
{
    // Candidate bounds, not a measured production budget.
    public const int MaxAssets = 128;

    public static AssetProjection Project(IReadOnlyList<AssetInput?>? inputs,
        CancellationToken cancellation = default)
    {
        static AssetProjection Empty(ObservationState state, ObservationReason reason) =>
            new(new(state, reason), Array.Empty<AssetMetadata>());
        if (cancellation.IsCancellationRequested)
            return Empty(ObservationState.Cancelled, ObservationReason.Cancelled);
        if (inputs is null)
            return Empty(ObservationState.Unknown, ObservationReason.MissingEvidence);
        if (inputs.Count > MaxAssets)
            return Empty(ObservationState.Invalid, ObservationReason.InvalidInput);
        if (inputs.Count == 0)
            return Empty(ObservationState.Unknown, ObservationReason.MissingEvidence);
        var seen = new HashSet<Guid>();
        var output = new List<AssetMetadata>(inputs.Count);
        foreach (var item in inputs)
        {
            if (cancellation.IsCancellationRequested)
                return Empty(ObservationState.Cancelled, ObservationReason.Cancelled);
            if (item is null || item.SyntheticId == Guid.Empty || !Enum.IsDefined(item.Kind)
                || !seen.Add(item.SyntheticId))
                return Empty(ObservationState.Invalid, ObservationReason.InvalidInput);
            if (item.Kind == AssetKind.Unknown || item.MetadataAvailable != true)
                return Empty(ObservationState.Unknown, ObservationReason.MissingEvidence);
            output.Add(new(item.SyntheticId, item.Kind));
        }
        if (cancellation.IsCancellationRequested)
            return Empty(ObservationState.Cancelled, ObservationReason.Cancelled);
        return new(new(ObservationState.Observed, ObservationReason.ProjectedMetadata), output.AsReadOnly());
    }
}
