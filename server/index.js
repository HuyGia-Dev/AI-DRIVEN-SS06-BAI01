import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) {
      return send(response, 200, rooms);
    }
    const dayBookings = db
      .prepare(
        "SELECT id, room_id, owner, title, date, start_time, end_time FROM bookings WHERE date = ? AND status != 'cancelled' AND cancelled_at IS NULL ORDER BY start_time ASC, id ASC",
      )
      .all(date);
    const roomsWithBookings = rooms.map((room) => ({
      ...room,
      bookings: dayBookings
        .filter((booking) => booking.room_id === room.id)
        .map((booking) => ({
          id: booking.id,
          title: booking.title,
          owner: booking.owner,
          date: booking.date,
          startTime: booking.start_time,
          endTime: booking.end_time,
        })),
    }));
    return send(response, 200, roomsWithBookings);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const bookings = db
      .prepare(
        `SELECT
          b.id,
          b.room_id AS roomId,
          r.name AS roomName,
          b.owner,
          b.title,
          b.date,
          b.start_time AS startTime,
          b.end_time AS endTime,
          CASE WHEN b.status = 'cancelled' OR b.cancelled_at IS NOT NULL THEN 'cancelled' ELSE 'booked' END AS status,
          b.cancelled_at AS cancelledAt
        FROM bookings b
        JOIN rooms r ON r.id = b.room_id
        WHERE (? IS NULL OR b.owner = ?)
          AND (? IS NULL OR b.date = ?)
        ORDER BY
          CASE WHEN b.status = 'cancelled' OR b.cancelled_at IS NOT NULL THEN 1 ELSE 0 END ASC,
          b.date ASC,
          b.start_time ASC,
          b.id DESC`,
      )
      .all(owner, owner, date, date);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = payload ?? {};
    const numericRoomId = Number(roomId);
    const trimmedOwner = typeof owner === 'string' ? owner.trim() : '';
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';

    if (
      !Number.isInteger(numericRoomId) ||
      numericRoomId <= 0 ||
      !trimmedOwner ||
      !trimmedTitle ||
      !date ||
      !startTime ||
      !endTime ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND cancelled_at IS NULL AND start_time < ? AND end_time > ?",
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(numericRoomId, trimmedOwner, trimmedTitle, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status, cancelled_at FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (existing.status === 'cancelled' || existing.cancelled_at) {
      return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
    }
    const cancelledAt = new Date().toISOString();
    db.prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?").run(cancelledAt, bookingId);
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled', cancelledAt});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
