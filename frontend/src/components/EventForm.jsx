import { useState } from 'react';

const CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Workshop',
  venue: '',
  eventDate: '',
  maxParticipants: '',
};

function EventForm({ onAddEvent, submitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { title, description, category, venue, eventDate, maxParticipants } =
      formData;

    if (
      !title.trim() ||
      !description.trim() ||
      !category ||
      !venue.trim() ||
      !eventDate ||
      !maxParticipants
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    const parsedMax = Number(maxParticipants);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      setError('Maximum participants must be a positive whole number.');
      return;
    }

    const success = await onAddEvent({
      title: title.trim(),
      description: description.trim(),
      category,
      venue: venue.trim(),
      eventDate,
      maxParticipants: parsedMax,
    });

    if (success) {
      setFormData(INITIAL_FORM);
    }
  };

  return (
    <section className="card sticky-panel">
      <div className="card-header">
        <div>
          <h2 className="card-title">Add New Event</h2>
          <p className="card-description">
            Create an event for students to discover and register.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid" noValidate>
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Event Title <span className="required">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            className="form-control"
            placeholder="e.g., Full Stack React Bootcamp"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            className="form-control"
            placeholder="Briefly describe the agenda, eligibility, and key highlights."
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category" className="form-label">
              Category <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="maxParticipants" className="form-label">
              Max Participants <span className="required">*</span>
            </label>
            <input
              id="maxParticipants"
              name="maxParticipants"
              type="number"
              min="1"
              step="1"
              className="form-control"
              placeholder="e.g., 100"
              value={formData.maxParticipants}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="venue" className="form-label">
            Venue <span className="required">*</span>
          </label>
          <input
            id="venue"
            name="venue"
            type="text"
            className="form-control"
            placeholder="e.g., Main Auditorium, Block A"
            value={formData.venue}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="eventDate" className="form-label">
            Event Date <span className="required">*</span>
          </label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            className="form-control"
            value={formData.eventDate}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {submitting ? 'Creating Event...' : 'Create Event'}
        </button>
      </form>
    </section>
  );
}

export default EventForm;
