import {useCallback, useEffect, useState} from 'react';
import {formatDate, formatTimeRange} from './utils/format.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải lịch của tôi');
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Không thể tải lịch của tôi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, {method: 'PATCH'});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể hủy lịch');
      setConfirmingId(null);
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Không thể hủy lịch');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="status-text">Đang tải lịch đã đặt...</p>}

      {!loading && bookings.length === 0 && (
        <div className="card">
          <p className="card-meta">Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="cards-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled' || Boolean(booking.cancelledAt);
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <article key={booking.id} className="card booking-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDate(booking.date)} · {formatTimeRange(booking.startTime, booking.endTime)}
                </p>

                <span className={isCancelled ? 'badge badge-cancelled' : 'badge badge-booked'}>
                  {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                </span>

                {!isCancelled && (
                  <div className="card-footer">
                    {isConfirming ? (
                      <div className="confirm-box">
                        <p className="confirm-text">Bạn chắc chắn muốn hủy lịch này?</p>
                        <div className="confirm-actions">
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            disabled={isCancelling}
                            onClick={() => handleCancel(booking.id)}
                          >
                            {isCancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                          </button>
                          <button
                            type="button"
                            className="btn-ghost btn-sm"
                            disabled={isCancelling}
                            onClick={() => setConfirmingId(null)}
                          >
                            Không
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setError('');
                          setConfirmingId(booking.id);
                        }}
                      >
                        Hủy lịch
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
