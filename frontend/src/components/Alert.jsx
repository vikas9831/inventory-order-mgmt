export default function Alert({ type = 'error', message, onDismiss }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="alert-dismiss" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}
