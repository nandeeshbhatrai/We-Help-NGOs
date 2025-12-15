import React, { useState, useEffect, useRef } from 'react';
import { uploadReports, getJobStatus } from '../api';
import './BulkUpload.css';

const BulkUpload = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if(intervalRef.current){
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if(jobId && jobStatus?.status !== 'completed' && jobStatus?.status !== 'failed'){
      intervalRef.current = setInterval(async () => {
        try {
          const status = await getJobStatus(jobId);
          setJobStatus(status);
          
          if(status.status === 'completed' || status.status === 'failed'){
            if(intervalRef.current){
              clearInterval(intervalRef.current);
            }
          }
        } catch (error){
          console.error('Error fetching job status:', error);
        }
      }, 2000);
    }else{
      if(intervalRef.current){
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if(intervalRef.current){
        clearInterval(intervalRef.current);
      }
    };
  }, [jobId, jobStatus?.status]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if(selectedFile){
      if(!selectedFile.name.endsWith('.csv')){
        setMessage({ type: 'error', text: 'Please select a CSV file' });
        return;
      }
      setFile(selectedFile);
      setMessage({ type: '', text: '' });
      setJobId(null);
      setJobStatus(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if(!file){
      setMessage({ type: 'error', text: 'Please select a file' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await uploadReports(file);
      setJobId(response.job_id);
      setJobStatus(response);
      setMessage({ 
        type: 'info', 
        text: `File uploaded successfully! Job ID: ${response.job_id}` 
      });
    } catch (error){
      const errorMessage = error.response?.data?.error || 
                          error.response?.data || 
                          'Failed to upload file. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = () => {
    if(!jobStatus || jobStatus.total_rows === 0) return 0;
    return Math.round((jobStatus.processed_rows / jobStatus.total_rows) * 100);
  };

  const formatCSVInstructions = () => {
    return `CSV Format:
ngo_id,month,people_helped,events_conducted,funds_utilized
NGO001,2024-01,150,5,50000.00
NGO002,2024-01,200,8,75000.00`;
  };

  return (
    <div className="card">
      <h2>Bulk Report Upload</h2>
      
      <div className="upload-instructions">
        <h3>Instructions:</h3>
        <p>Upload a CSV file with the following columns:</p>
        <pre>{formatCSVInstructions()}</pre>
        <ul>
          <li><strong>ngo_id:</strong> Unique identifier for the NGO</li>
          <li><strong>month:</strong> Month in YYYY-MM format (e.g., 2024-01)</li>
          <li><strong>people_helped:</strong> Number of people helped (integer)</li>
          <li><strong>events_conducted:</strong> Number of events conducted (integer)</li>
          <li><strong>funds_utilized:</strong> Funds utilized in rupees (decimal)</li>
        </ul>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="file">Select CSV File *</label>
          <div className="file-input-wrapper">
            <input
              type="file"
              id="file"
              name="file"
              accept=".csv"
              onChange={handleFileChange}
              required
            />
          </div>
          {file && (
            <p className="file-name">Selected: {file.name}</p>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading || !file}>
          {loading ? 'Uploading...' : 'Upload File'}
        </button>
      </form>

      {jobStatus && (
        <div className="progress-container">
          <h3>Processing Status</h3>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${getProgressPercentage()}%` }}
            >
              {getProgressPercentage()}%
            </div>
          </div>
          <div className="progress-text">
            <p><strong>Status:</strong> {jobStatus.status}</p>
            <p>Processed: {jobStatus.processed_rows} of {jobStatus.total_rows} rows</p>
            <p>Successful: {jobStatus.successful_rows} | Failed: {jobStatus.failed_rows}</p>
            {jobStatus.error_message && (
              <div className="alert alert-error" style={{ marginTop: '1rem' }}>
                <strong>Errors:</strong>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                  {jobStatus.error_message}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkUpload;

