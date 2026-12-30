import { useCallback, useEffect, useState } from 'react';
import { Check, RefreshCw, Users } from 'lucide-react';

import {
  approveEmployeeRequest,
  getPendingEmployeeRequests,
  getTodayAttendance,
} from '../../services/authService.js';
import '../Attendance.css';

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    'Unable to load attendance data.'
  );
}

function formatTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function HRAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [approvingId, setApprovingId] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [todayResult, requestsResult] = await Promise.all([
        getTodayAttendance(),
        getPendingEmployeeRequests(),
      ]);
      setAttendance(todayResult.attendances || []);
      setPendingRequests(requestsResult.requests || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Data state is updated after the API promises settle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleApprove = async (requestId) => {
    setApprovingId(requestId);
    setError('');

    try {
      await approveEmployeeRequest(requestId);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setApprovingId('');
    }
  };

  const handleRefresh = () => {
    setError('');
    setIsLoading(true);
    loadData();
  };

  const countByStatus = (status) =>
    attendance.filter((record) => record.status === status).length;

  return (
    <section className="attendance-page">
      <div className="attendance-page-heading">
        <div>
          <p className="attendance-eyebrow">WORKSPACE</p>
          <h2>Today&apos;s attendance</h2>
          <p>Review check-ins and employee registration requests.</p>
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

      <div className="attendance-stats">
        <article className="attendance-stat-card">
          <span>Total employees</span>
          <strong>{attendance.length}</strong>
        </article>
        <article className="attendance-stat-card">
          <span>Present</span>
          <strong>{countByStatus('Present')}</strong>
        </article>
        <article className="attendance-stat-card">
          <span>Late</span>
          <strong>{countByStatus('Late')}</strong>
        </article>
        <article className="attendance-stat-card">
          <span>Absent</span>
          <strong>{countByStatus('Absent')}</strong>
        </article>
      </div>

      <section className="attendance-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Employee attendance</h3>
            <p>Attendance is refreshed from the server for today.</p>
          </div>
          <span className="attendance-count">{attendance.length} records</span>
        </div>
        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Check-in</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {!isLoading && attendance.length === 0 && (
                <tr>
                  <td colSpan="4" className="attendance-empty">
                    No employee attendance records for today.
                  </td>
                </tr>
              )}
              {attendance.map((record) => (
                <tr key={record._id}>
                  <td>{record.employee?.name || 'Employee'}</td>
                  <td>{record.employee?.email || '—'}</td>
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
                  <td colSpan="4" className="attendance-empty">Loading attendance…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="attendance-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Employee registration requests</h3>
            <p>Approve requests to let employees sign in and check in.</p>
          </div>
          <span className="attendance-count">{pendingRequests.length} pending</span>
        </div>
        {pendingRequests.length === 0 ? (
          <div className="attendance-empty-block">
            <Users size={20} />
            <span>No pending employee requests.</span>
          </div>
        ) : (
          <div className="attendance-request-list">
            {pendingRequests.map((request) => (
              <div className="attendance-request-row" key={request._id}>
                <div>
                  <strong>{request.name}</strong>
                  <span>{request.email}</span>
                </div>
                <button
                  type="button"
                  className="attendance-primary-button"
                  onClick={() => handleApprove(request._id)}
                  disabled={Boolean(approvingId)}
                >
                  <Check size={16} />
                  {approvingId === request._id ? 'Approving…' : 'Approve'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default HRAttendance;
