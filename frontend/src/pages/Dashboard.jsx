import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/event.service.js';
import { getRegistrations } from '../services/registration.service.js';

const CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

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

const getBadgeClass = (category) => {
  const map = {
    Workshop: 'badge-workshop',
    Seminar: 'badge-seminar',
    Hackathon: 'badge-hackathon',
    Competition: 'badge-competition',
  };
  return map[category] || 'badge-open';
};

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsData, registrationsData] = await Promise.all([
        getEvents(),
        getRegistrations(),
      ]);
      setEvents(eventsData);
      setRegistrations(registrationsData);
    } catch (err) {
      setError(
        err.message || 'Unable to load dashboard data. Please check backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const totalEvents = events.length;
  const totalRegistrations = registrations.length;
  const totalCapacity = events.reduce(
    (sum, event) => sum + (Number(event.maxParticipants) || 0),
    0
  );
  const availableSeats = Math.max(totalCapacity - totalRegistrations, 0);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const upcomingEventsCount = events.filter(
    (event) => new Date(event.eventDate) >= now
  ).length;

  const categoryStats = CATEGORIES.map((category) => {
    const count = events.filter((event) => event.category === category).length;
    const percentage =
      totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0;
    return { category, count, percentage };
  });

  const upcomingEvents = events.slice(0, 4);
  const recentRegistrations = registrations.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Live overview of campus events and student registrations.
          </p>
        </div>

        <div className="header-actions">
          <Link to="/events" className="btn btn-secondary">
            Manage Events
          </Link>
          <Link to="/register" className="btn btn-primary">
            Register Student
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadDashboardData}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-box">
          <div className="spinner" />
          <p className="state-title">Loading dashboard...</p>
          <p className="state-text">Fetching events and registration metrics.</p>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Key Statistics">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Events</div>
                <div className="stat-value">{totalEvents}</div>
                <div className="stat-hint">Across 4 categories</div>
              </div>
              <div className="stat-icon blue" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Registrations</div>
                <div className="stat-value">{totalRegistrations}</div>
                <div className="stat-hint">Confirmed student entries</div>
              </div>
              <div className="stat-icon emerald" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Upcoming Events</div>
                <div className="stat-value">{upcomingEventsCount}</div>
                <div className="stat-hint">Scheduled from today onward</div>
              </div>
              <div className="stat-icon violet" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Seats Available</div>
                <div className="stat-value">{availableSeats}</div>
                <div className="stat-hint">Out of {totalCapacity} total seats</div>
              </div>
              <div className="stat-icon amber" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Scheduled Events</h2>
                  <p className="card-description">
                    Upcoming and active campus events
                  </p>
                </div>
                <Link to="/events" className="btn btn-secondary btn-sm">
                  View All
                </Link>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="state-box">
                  <p className="state-title">No events yet</p>
                  <p className="state-text">
                    Go to Manage Events to create your first campus event.
                  </p>
                </div>
              ) : (
                <div className="compact-list">
                  {upcomingEvents.map((event) => (
                    <div key={event._id} className="compact-item">
                      <div>
                        <div className="compact-item-title">{event.title}</div>
                        <div className="compact-item-sub">
                          {event.venue} &bull; {formatDate(event.eventDate)}
                        </div>
                      </div>
                      <span className={`badge ${getBadgeClass(event.category)}`}>
                        {event.category}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Events by Category</h2>
                  <p className="card-description">Distribution of active events</p>
                </div>
              </div>

              <div className="breakdown-list">
                {categoryStats.map(({ category, count, percentage }) => (
                  <div key={category} className="breakdown-row">
                    <div className="breakdown-head">
                      <span>{category}</span>
                      <span>
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="breakdown-track">
                      <div
                        className={`breakdown-fill ${category.toLowerCase()}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Registrations</h2>
                <p className="card-description">
                  Latest students registered across campus events
                </p>
              </div>
              <Link to="/registrations" className="btn btn-secondary btn-sm">
                View All Registrations
              </Link>
            </div>

            {recentRegistrations.length === 0 ? (
              <div className="state-box">
                <p className="state-title">No registrations yet</p>
                <p className="state-text">
                  Register a student to see live entries appear here.
                </p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll Number</th>
                      <th>Department</th>
                      <th>Selected Event</th>
                      <th>Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.map((reg) => (
                      <tr key={reg._id}>
                        <td>{reg.studentName}</td>
                        <td>
                          <span className="roll-chip">{reg.rollNumber}</span>
                        </td>
                        <td>{reg.department}</td>
                        <td>{reg.eventId?.title || 'Deleted Event'}</td>
                        <td>
                          {reg.eventId?.category ? (
                            <span
                              className={`badge ${getBadgeClass(
                                reg.eventId.category
                              )}`}
                            >
                              {reg.eventId.category}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
