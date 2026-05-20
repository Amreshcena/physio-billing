export default function InstallBanner({ onInstall, onDismiss }) {
  return (
    <div className="install-banner">
      <p>📲 Install JM Physio Billing as an app on your phone or desktop for offline access.</p>
      <button className="btn btn-accent btn-sm" onClick={onInstall}>Install</button>
      <button className="install-dismiss" onClick={onDismiss} title="Dismiss">✕</button>
    </div>
  );
}
