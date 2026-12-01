import "./Notification.css";
import type { NotificationData } from "../../types";

interface NotificationProps {
  notification: NotificationData | null;
  onClose: () => void;
}

export default function Notification({
  notification,
  onClose,
}: NotificationProps) {
  if (!notification) return null;

  return (
    <div className="notification-overlay" onClick={onClose}>
      <div
        className="notification-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <div className="notification-icon">✓</div>

        <h2>{notification.title}</h2>
        <p>{notification.message}</p>

        <button onClick={onClose}>Fechar</button>
      </div>
    </div>
  );
}
