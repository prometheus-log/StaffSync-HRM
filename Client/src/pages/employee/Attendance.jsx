import { useCallback, useEffect, useState } from 'react';
import { Check, Clock3, RefreshCw } from 'lucide-react';

import {
  checkIn,
  getMyAttendanceHistory,
} from '../../services/authService.js';
import '../Attendance.css';

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    'Unable to load attendance.'
  );
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

function formatTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function EmployeeAttendance() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const result = await getMyAttendanceHistory();
      setRecords(result.attendances || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Data state is updated after the API promise settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadHistory();
  }, [loadHistory]);

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    setError('');
    setMessage('');

    try {
      const result = await checkIn();
      setMessage(result.message || 'Attendance marked successfully.');
      await loadHistory();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleRefresh = () => {
    setError('');
    setIsLoading(true);
    loadHistory();
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayRecord = records.find(
    (record) => new Date(record.date).getTime() === today.getTime(),
  );

  return (
    <section className="attendance-page">
      <div className="attendance-page-heading">
        <div>
          <p className="attendance-eyebrow">MY WORKSPACE</p>
          <h2>My attendance</h2>
          <p>Check in for today and review your attendance history.</p>
        </div>
        <button
          type="button"
          className="attendance-secondary-button"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw size={16} className={isLoading ? 'attendance-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <p className="attendance-alert" role="alert">{error}</p>}
      {message && <p className="attendance-success" role="status">{message}</p>}

      <section className="attendance-panel attendance-checkin-panel">
        <div className="attendance-checkin-icon"><Clock3 size={22} /></div>
        <div className="attendance-checkin-copy">
          <h3>Today&apos;s check-in</h3>
          <p>
            {todayRecord?.checkIn
              ? `You checked in at ${formatTime(todayRecord.checkIn)}.`
              : 'Mark your attendance for today.'}
          </p>
        </div>
        <button
          type="button"
          className="attendance-primary-button"
          onClick={handleCheckIn}
          disabled={isCheckingIn || isLoading || Boolean(todayRecord?.checkIn)}
        >
          <Check size={16} />
          {isCheckingIn
            ? 'Checking in…'
            : todayRecord?.checkIn
              ? 'Checked in'
              : 'Check in'}
        </button>
      </section>

      <section className="attendance-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Attendance history</h3>
            <p>Your recorded attendance, newest first.</p>
          </div>
          <span className="attendance-count">{records.length} records</span>
        </div>
        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {!isLoading && records.length === 0 && (
                <tr>
                  <td colSpan="3" className="attendance-empty">
                    No attendance history yet.
                  </td>
                </tr>
              )}
              {records.map((record) => (
                <tr key={record._id}>
                  <td>{formatDate(record.date)}</td>
                  <td>{formatTime(record.checkIn)}</td>
                  <td>
                    <span className={`attendance-status status-${record.status?.toLowerCase().replaceAll(' ', '-')}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
              {isLoading && (
                <tr>
                  <td colSpan="3" className="attendance-empty">Loading attendance…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default EmployeeAttendance;
