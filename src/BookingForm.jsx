import {useEffect, useState} from 'react';
import {formatDate} from './utils/format.js';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({preselection}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(preselection?.roomId ? {roomId: String(preselection.roomId)} : {}),
    ...(preselection?.date ? {date: preselection.date} : {}),
  }));
  const [status, setStatus] = useState({type: '', text: ''});

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => setStatus({type: 'error', text: 'Không thể tải danh sách phòng'}));
  }, []);

  useEffect(() => {
    if (!preselection) return;
    setForm((current) => ({
      ...current,
      ...(preselection.roomId ? {roomId: String(preselection.roomId)} : {}),
      ...(preselection.date ? {date: preselection.date} : {}),
    }));
    setStatus({type: '', text: ''});
  }, [preselection]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((current) => ({...current, title: ''}));
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối máy chủ'});
    }
  };

  return (
    <section>
      <h1 className="page-title">Đặt phòng</h1>

      <div className="card form-card">
        <form onSubmit={submit} className="booking-form">
          <label className="form-field">
            <span>Phòng</span>
            <select {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Nội dung</span>
            <input placeholder="Ví dụ: Họp nhóm tuần" {...field('title')} />
          </label>

          <label className="form-field">
            <span>Ngày ({formatDate(form.date)})</span>
            <input type="date" {...field('date')} />
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Từ</span>
              <input type="time" {...field('startTime')} />
            </label>

            <label className="form-field">
              <span>Đến</span>
              <input type="time" {...field('endTime')} />
            </label>
          </div>

          <button type="submit" className="btn-primary">
            Đặt phòng
          </button>

          {status.text && (
            <p className={`feedback ${status.type === 'success' ? 'feedback-success' : 'feedback-error'}`}>
              {status.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
