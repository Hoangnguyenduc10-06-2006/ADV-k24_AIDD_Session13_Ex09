import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startServer} from './server-helper.js';

let server;
before(async () => { server = await startServer(); });
after(async () => { await server.stop(); });

test('GET /api/bookings không truyền owner trả đủ lịch của mọi người theo thứ tự ngày giờ', async () => {
  await server.api('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      roomId: 1,
      owner: 'Nam',
      title: 'Lịch Nam',
      date: '2099-12-02',
      startTime: '10:00',
      endTime: '11:00',
    }),
  });
  await server.api('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      roomId: 2,
      owner: 'Hà',
      title: 'Lịch Hà',
      date: '2099-12-01',
      startTime: '09:00',
      endTime: '10:00',
    }),
  });

  const res = await server.api('/api/bookings');
  assert.equal(res.status, 200);
  const decBookings = res.body.filter((b) => b.date.startsWith('2099-12-'));
  assert.deepEqual(decBookings.map((b) => b.title), ['Lịch Hà', 'Lịch Nam']);
});

test('POST /api/bookings đặt lặp trùng tất cả các tuần trả 409', async () => {
  for (const d of ['2099-12-07', '2099-12-14']) {
    const r = await server.api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Chặn',
        date: d,
        startTime: '14:00',
        endTime: '15:00',
      }),
    });
    assert.equal(r.status, 201);
  }

  const res = await server.api('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      roomId: 1,
      owner: 'Hà',
      title: 'Chuỗi kẹt hết',
      date: '2099-12-07',
      startTime: '14:00',
      endTime: '15:00',
      repeatWeekly: true,
      weeks: 2,
    }),
  });
  assert.equal(res.status, 409);
  assert.equal(res.body.error, 'Tất cả các tuần được chọn đều đã có lịch đặt');
});

test('POST /api/bookings/:id/cancel với body rỗng vẫn hủy được một buổi', async () => {
  await server.api('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      roomId: 2,
      owner: 'Nam',
      title: 'Hủy bằng POST rỗng',
      date: '2099-12-20',
      startTime: '08:00',
      endTime: '09:00',
    }),
  });
  const target = (await server.api('/api/bookings?owner=Nam')).body.find((b) => b.title === 'Hủy bằng POST rỗng');

  const cancelRes = await server.api(`/api/bookings/${target.id}/cancel`, {
    method: 'POST',
    body: '',
  });
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [target.id]);
});

test('PATCH /api/bookings/:id/cancel với JSON hỏng trả 400', async () => {
  const res = await server.api('/api/bookings/1/cancel', {
    method: 'PATCH',
    body: '{broken',
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Dữ liệu không hợp lệ');
});
