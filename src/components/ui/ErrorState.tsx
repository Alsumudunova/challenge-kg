export default function ErrorState({
  message = "Бир нерсе туура болбой калды.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-block">
      <div className="state-icon">⚠️</div>
      <h3>Ката кетти</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-outline btn-sm" onClick={onRetry}>
          Кайра аракет кылуу
        </button>
      )}
    </div>
  );
}
