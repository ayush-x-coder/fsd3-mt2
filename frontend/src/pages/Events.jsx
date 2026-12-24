import { useCallback, useEffect, useState } from 'react';
import EventForm from '../components/EventForm.jsx';
import EventList from '../components/EventList.jsx';
import {
  createEvent,
  deleteEvent,
  getEvents,
} from '../services/event.service.js';

const CATEGORY_FILTERS = ['All', 'Workshop', 'Seminar', 'Hackathon', 'Competition'];

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [feedback, setFeedback] = useState(null);

  const fetchEvents = useCallback(async (search = '', category = 'All') => {
    setLoading(true);
    try {
      const data = await getEvents({ search, category });
      setEvents(data);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to load events.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(searchQuery, categoryFilter);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, categoryFilter, fetchEvents]);

  const handleAddEvent = async (eventData) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await createEvent(eventData);
      setFeedback({
        type: 'success',
        message: result.message || 'Event added successfully.',
      });
      await fetchEvents(searchQuery, categoryFilter);
      return true;
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to add event.',
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEvent = async (eventId, title) => {
    setDeletingId(eventId);
    setFeedback(null);
    try {
      const result = await deleteEvent(eventId);
      const removedRegs = result.deletedRegistrationsCount || 0;
      const suffix =
        removedRegs > 0
          ? ` (${removedRegs} associated registration${removedRegs > 1 ? 's' : ''} removed)`
          : '';
      setFeedback({
        type: 'success',
        message: `Deleted "${title}" successfully.${suffix}`,
      });
      await fetchEvents(searchQuery, categoryFilter);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to delete event.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Events</h1>
          <p className="page-subtitle">
            Add new campus events, search by title, and remove outdated listings.
          </p>
        </div>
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

      <div className="split-layout">
        <EventForm onAddEvent={handleAddEvent} submitting={submitting} />

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Available Events</h2>
              <p className="card-description">
                {loading
                  ? 'Updating list...'
                  : `${events.length} event${events.length === 1 ? '' : 's'} shown`}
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
                placeholder="Search events by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search events by title"
              />
            </div>

            <select
              className="form-control filter-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter events by category"
            >
              {CATEGORY_FILTERS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            {(searchQuery || categoryFilter !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All');
                }}
              >
                Clear
              </button>
            )}
          </div>

          <EventList
            events={events}
            loading={loading}
            onDeleteEvent={handleDeleteEvent}
            deletingId={deletingId}
          />
        </section>
      </div>
    </div>
  );
}

export default Events;
