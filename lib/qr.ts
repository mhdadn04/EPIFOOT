import { createHmac, timingSafeEqual } from 'node:crypto';
import { one, type SessionRow } from './db';

export const QR_WINDOW_MS = 25000;

export function qrWindow(now = Date.now()) {
  return Math.floor(now / QR_WINDOW_MS);
}

export function qrSecondsLeft(now = Date.now()) {
  return QR_WINDOW_MS / 1000 - Math.floor((now % QR_WINDOW_MS) / 1000);
}

export function qrToken(secret: string, window: number) {
  return createHmac('sha256', secret).update(String(window)).digest('hex').slice(0, 24);
}

export function qrCode(secret: string, window: number) {
  const digest = createHmac('sha256', secret).update(`code:${window}`).digest();
  return String((digest.readUInt32BE(0) % 1000000)).padStart(6, '0');
}

export function qrPayload(session: SessionRow, window: number) {
  return `${process.env.NEXT_PUBLIC_APP_URL || ''}/p/${session.id}?t=${qrToken(session.qr_secret, window)}`;
}

export function verifyQrToken(session: SessionRow, token: string, now = Date.now()) {
  const win = qrWindow(now);
  for (const candidate of [win, win - 1]) {
    const expected = Buffer.from(qrToken(session.qr_secret, candidate));
    const actual = Buffer.from(token);
    if (expected.length === actual.length && timingSafeEqual(expected, actual)) return true;
  }
  return false;
}

export function verifyQrCode(session: SessionRow, code: string, now = Date.now()) {
  const win = qrWindow(now);
  for (const candidate of [win, win - 1]) {
    if (qrCode(session.qr_secret, candidate) === code.replace(/\s+/g, '')) return true;
  }
  return false;
}

export function sessionQrState(session: SessionRow, now = Date.now()) {
  const win = qrWindow(now);
  return {
    code: qrCode(session.qr_secret, win),
    token: qrToken(session.qr_secret, win),
    payload: qrPayload(session, win),
    left: qrSecondsLeft(now),
  };
}

export function getLiveSession(): SessionRow | undefined {
  return one<SessionRow>("SELECT * FROM sessions WHERE status = 'live' ORDER BY starts_at DESC LIMIT 1");
}
