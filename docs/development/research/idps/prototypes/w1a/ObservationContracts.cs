namespace SmartPerformanceDoctor.Diagnostics.Idps;

// Pure candidate. Observation is not execution authorization.
public enum ObservationState { Unknown, Observed, Degraded, Blocked, Invalid, Stale, Cancelled }
public enum ProviderAccess { Unknown, Available, Denied, Unsupported }
public enum IntervalCoverage { Unknown, Incomplete, Complete }
public enum CleanupState { Unknown, VerifiedAbsent, Failed }
public enum ObservationReason
{
    MissingEvidence, CompleteObservation, LossOrIncomplete, PermissionDenied,
    Unsupported, InvalidInput, Expired, Cancelled, ProjectedMetadata
}
public sealed record ObservationWindow(DateTimeOffset Start, DateTimeOffset End, DateTimeOffset Expires);
public sealed record ObservationInput(
    ObservationWindow Window, ProviderAccess Access, IntervalCoverage TerminalCoverage,
    CleanupState Cleanup, long? NativeLost, long? QueueDropped, long? Malformed,
    long? Accepted, long? Processed, long? Pending, long? Unattributed, bool? RangeReduced);
public sealed record ObservationResult(ObservationState State, ObservationReason Reason);
public enum AssetKind { Unknown, Browser, AiClient, Application, ProtectedFile }
public sealed record AssetInput(Guid SyntheticId, AssetKind Kind, bool? MetadataAvailable);
public sealed record AssetMetadata(Guid SyntheticId, AssetKind Kind);
public sealed record AssetProjection(ObservationResult Result, IReadOnlyList<AssetMetadata> Assets);
