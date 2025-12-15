import React, { useState } from 'react';
import { submitReport } from '../api';

const ReportSubmission = () => {
  const [formData, setFormData] = useState({
    ngo_id: '',
    month: '',
    people_helped: '',
    events_conducted: '',
    funds_utilized: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const data = {
        ...formData,
        people_helped: parseInt(formData.people_helped),
        events_conducted: parseInt(formData.events_conducted),
        funds_utilized: parseFloat(formData.funds_utilized),
      };

      await submitReport(data);
      setMessage({ type: 'success', text: 'Report submitted successfully!' });
      setFormData({
        ngo_id: '',
        month: '',
        people_helped: '',
        events_conducted: '',
        funds_utilized: '',
      });
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                          error.response?.data || 
                          'Failed to submit report. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // Get current month in YYYY-MM format
  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  return (
    <div className="card">
      <h2>Submit Monthly Report</h2>
      
      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="ngo_id">NGO ID *</label>
          <input
            type="text"
            id="ngo_id"
            name="ngo_id"
            value={formData.ngo_id}
            onChange={handleChange}
            required
            placeholder="Enter NGO ID"
          />
        </div>

        <div className="form-group">
          <label htmlFor="month">Month *</label>
          <input
            type="month"
            id="month"
            name="month"
            value={formData.month}
            onChange={handleChange}
            required
            max={getCurrentMonth()}
          />
        </div>

        <div className="form-group">
          <label htmlFor="people_helped">People Helped *</label>
          <input
            type="number"
            id="people_helped"
            name="people_helped"
            value={formData.people_helped}
            onChange={handleChange}
            required
            min="0"
            placeholder="0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="events_conducted">Events Conducted *</label>
          <input
            type="number"
            id="events_conducted"
            name="events_conducted"
            value={formData.events_conducted}
            onChange={handleChange}
            required
            min="0"
            placeholder="0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="funds_utilized">Funds Utilized (₹) *</label>
          <input
            type="number"
            id="funds_utilized"
            name="funds_utilized"
            value={formData.funds_utilized}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="0.00"
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
};

export default ReportSubmission;

