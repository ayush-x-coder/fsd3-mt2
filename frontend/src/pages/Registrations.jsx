import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm.jsx';
import { getEvents } from '../services/event.service.js';
import {
  getRegistrations,
  registerStudent,
} from '../services/registration.service.js';

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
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

function Registrations({ initialTab = 'list' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedEventId = searchParams.get('eventId') || '';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selectedEventFilter, setSelectedEventFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingRegistrations, setLoadingRegistrations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadData = useCallback(async () => {
    setLoadingEvents(true);
    setLoadingRegistrations(true);
    try {
      const [eventsData, registrationsData] = await Promise.all([
        getEvents(),
        getRegistrations(),
      ]);
      setEvents(eventsData);
      setRegistrations(registrationsData);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to load data from server.',
      });
    } finally {
      setLoadingEvents(false);
      setLoadingRegistrations(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    navigate(tab === 'register' ? '/register' : '/registrations');
  };

  const handleRegister = async (registrationData) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await registerStudent(registrationData);
      setFeedback({
        type: 'success',
        message: result.message || 'Student registered successfully.',
      });
      await loadData();
      return true;
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Registration failed.',
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const matchesEvent =
      !selectedEventFilter || reg.eventId?._id === selectedEventFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      reg.studentName?.toLowerCase().includes(query) ||
      reg.rollNumber?.toLowerCase().includes(query) ||
      reg.email?.toLowerCase().includes(query) ||
      reg.department?.toLowerCase().includes(query) ||
      reg.eventId?.title?.toLowerCase().includes(query);
    return matchesEvent && matchesSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {activeTab === 'register'
              ? 'Student Registration'
              : 'Registered Students'}
          </h1>
          <p className="page-subtitle">
            {activeTab === 'register'
              ? 'Register a student for an available campus event.'
              : 'View all registered students along with their selected event details.'}
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Registration Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'register'}
          className={`tab-btn${activeTab === 'register' ? ' active' : ''}`}
          onClick={() => handleTabSwitch('register')}
        >
          Register Student
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'list'}
          className={`tab-btn${activeTab === 'list' ? ' active' : ''}`}
          onClick={() => handleTabSwitch('list')}
        >
          View Registrations ({registrations.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role="alert"
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      {activeTab === 'register' ? (
        <RegistrationForm
          events={events}
          loadingEvents={loadingEvents}
          defaultEventId={preselectedEventId}
          onRegister={handleRegister}
          submitting={submitting}
        />
      ) : (
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">All Registrations</h2>
              <p className="card-description">
                {loadingRegistrations
                  ? 'Loading records...'
                  : `${filteredRegistrations.length} registration${
                      filteredRegistrations.length === 1 ? '' : 's'
                    } displayed`}
              </p>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="search"
                className="form-control"
                placeholder="Search by student, roll no., email, or event..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search registrations"
              />
            </div>

            <select
              className="form-control filter-select"
              value={selectedEventFilter}
              onChange={(e) => setSelectedEventFilter(e.target.value)}
              aria-label="Filter registrations by event"
            >
              <option value="">All Events</option>
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>

            {(searchQuery || selectedEventFilter) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedEventFilter('');
                }}
              >
                Clear
              </button>
            )}
          </div>

          {loadingRegistrations ? (
            <div className="state-box">
              <div className="spinner" />
              <p className="state-title">Loading registrations...</p>
              <p className="state-text">Fetching records from MongoDB.</p>
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="state-box">
              <p className="state-title">No registrations found</p>
              <p className="state-text">
                {registrations.length === 0
                  ? 'Use the Register Student tab to add the first registration.'
                  : 'Try clearing your search or event filter.'}
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Event Selected</th>
                    <th>Venue &amp; Date</th>
                    <th>Registered On</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg) => (
                    <tr key={reg._id}>
                      <td>
                        <strong>{reg.studentName}</strong>
                      </td>
                      <td>
                        <span className="roll-chip">{reg.rollNumber}</span>
                      </td>
                      <td>{reg.email}</td>
                      <td>{reg.department}</td>
                      <td>
                        <div>{reg.eventId?.title || 'Deleted Event'}</div>
                        {reg.eventId?.category && (
                          <span
                            className={`badge ${getBadgeClass(
                              reg.eventId.category
                            )}`}
                            style={{ marginTop: '0.25rem' }}
                          >
                            {reg.eventId.category}
                          </span>
                        )}
                      </td>
                      <td>
                        <div>{reg.eventId?.venue || '—'}</div>
                        <div className="form-hint">
                          {formatDate(reg.eventId?.eventDate)}
                        </div>
                      </td>
                      <td>{formatDate(reg.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Registrations;
