import { useState } from 'react';
import { Link } from 'react-router-dom';

const formatDate = (dateValue) => {
  if (!dateValue) return 'TBA';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'TBA';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getCategoryBadgeClass = (category) => {
  const map = {
    Workshop: 'badge-workshop',
    Seminar: 'badge-seminar',
    Hackathon: 'badge-hackathon',
    Competition: 'badge-competition',
  };
  return map[category] || 'badge-open';
};

function EventList({ events, loading, onDeleteEvent, deletingId }) {
  const [confirmId, setConfirmId] = useState(null);

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p className="state-title">Loading events...</p>
        <p className="state-text">Fetching the latest events from the server.</p>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="state-box">
        <p className="state-title">No events found</p>
        <p className="state-text">
          Try adjusting your search filter or add a new campus event.
        </p>
      </div>
    );
  }

  return (
    <div className="event-grid">
      {events.map((event) => {
        const regCount = event.registrationCount ?? 0;
        const max = event.maxParticipants || 1;
        const percent = Math.min(Math.round((regCount / max) * 100), 100);
        const isFull = regCount >= max;
        const isDeleting = deletingId === event._id;
        const isConfirming = confirmId === event._id;

        return (
          <article key={event._id} className="event-card">
            <div className="event-card-top">
              <span className={`badge ${getCategoryBadgeClass(event.category)}`}>
                {event.category}
              </span>
              <span className={`badge ${isFull ? 'badge-full' : 'badge-open'}`}>
                {isFull ? 'Full' : `${max - regCount} seats left`}
              </span>
            </div>

            <div>
              <h3 className="event-title">{event.title}</h3>
              <p className="event-description">{event.description}</p>
            </div>

            <div className="event-meta">
              <div className="event-meta-item">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{event.venue}</span>
              </div>

              <div className="event-meta-item">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{formatDate(event.eventDate)}</span>
              </div>

              <div className="event-meta-item">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>
                  {regCount} / {max} registered
                </span>
              </div>

              <div className="capacity-bar" aria-label={`Capacity ${percent}%`}>
                <div
                  className={`capacity-fill${isFull ? ' full' : ''}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            <div className="event-card-actions">
              <Link
                to={`/register?eventId=${event._id}`}
                className="btn btn-secondary btn-sm"
              >
                Register
              </Link>

              {isConfirming ? (
                <div className="confirm-inline">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={isDeleting}
                    onClick={async () => {
                      await onDeleteEvent(event._id, event.title);
                      setConfirmId(null);
                    }}
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={isDeleting}
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={isDeleting}
                  onClick={() => setConfirmId(event._id)}
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default EventList;
