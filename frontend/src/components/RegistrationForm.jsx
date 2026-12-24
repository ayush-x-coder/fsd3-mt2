import { useEffect, useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence & Data Science',
  'Management Studies',
  'Other',
];

function RegistrationForm({
  events,
  loadingEvents,
  defaultEventId = '',
  onRegister,
  submitting,
}) {
  const [formData, setFormData] = useState({
    studentName: '',
    rollNumber: '',
    email: '',
    department: '',
    eventId: defaultEventId,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultEventId) {
      setFormData((prev) => ({ ...prev, eventId: defaultEventId }));
    }
  }, [defaultEventId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { studentName, rollNumber, email, department, eventId } = formData;

    if (
      !studentName.trim() ||
      !rollNumber.trim() ||
      !email.trim() ||
      !department.trim() ||
      !eventId
    ) {
      setError('All registration fields are mandatory.');
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    const success = await onRegister({
      studentName: studentName.trim(),
      rollNumber: rollNumber.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
      department: department.trim(),
      eventId,
    });

    if (success) {
      setFormData({
        studentName: '',
        rollNumber: '',
        email: '',
        department: '',
        eventId: '',
      });
    }
  };

  const selectedEvent = events.find((ev) => ev._id === formData.eventId);

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Student Registration Form</h2>
          <p className="card-description">
            Each student can register once per event. All fields are mandatory.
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
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="studentName" className="form-label">
              Student Name <span className="required">*</span>
            </label>
            <input
              id="studentName"
              name="studentName"
              type="text"
              className="form-control"
              placeholder="e.g., Ayush Gangwar"
              value={formData.studentName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rollNumber" className="form-label">
              Roll Number <span className="required">*</span>
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              className="form-control"
              placeholder="e.g., 2500320100367"
              value={formData.rollNumber}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="required">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              placeholder="student@college.edu"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="department" className="form-label">
              Department <span className="required">*</span>
            </label>
            <select
              id="department"
              name="department"
              className="form-control"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="eventId" className="form-label">
            Select Event <span className="required">*</span>
          </label>
          <select
            id="eventId"
            name="eventId"
            className="form-control"
            value={formData.eventId}
            onChange={handleChange}
            disabled={loadingEvents || events.length === 0}
            required
          >
            <option value="">
              {loadingEvents
                ? 'Loading events...'
                : events.length === 0
                ? 'No events available'
                : 'Choose an event'}
            </option>
            {events.map((event) => {
              const regCount = event.registrationCount ?? 0;
              const isFull = regCount >= event.maxParticipants;
              return (
                <option key={event._id} value={event._id} disabled={isFull}>
                  {event.title} ({event.category}) —{' '}
                  {isFull
                    ? 'Full'
                    : `${event.maxParticipants - regCount} seats left`}
                </option>
              );
            })}
          </select>

          {selectedEvent && (
            <span className="form-hint">
              Venue: {selectedEvent.venue} &bull; Date:{' '}
              {new Date(selectedEvent.eventDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}{' '}
              &bull; Registered: {selectedEvent.registrationCount ?? 0}/
              {selectedEvent.maxParticipants}
            </span>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || loadingEvents || events.length === 0}
        >
          {submitting ? 'Submitting Registration...' : 'Register Student'}
        </button>
      </form>
    </section>
  );
}

export default RegistrationForm;
