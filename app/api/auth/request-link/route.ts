import { NextResponse } from 'next/server';
import { createMagicToken, isEpitechEmail } from '@/lib/auth';
import { one } from '@/lib/db';

export async function POST(request: Request) {
  const { email } = await request.json().catch(() => ({}));
  if (typeof email !== 'string' || !isEpitechEmail(email)) {
    return NextResponse.json({ error: 'Seules les adresses @epitech.eu sont acceptées.' }, { status: 400 });
  }
  const normalized = email.trim().toLowerCase();
  const { token } = createMagicToken(normalized);
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const link = `${base}/auth/verify?token=${token}`;
  const known = one<{ user_id: string }>('SELECT user_id FROM profiles WHERE email = ?', normalized);

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EPIFOOT_MAIL_FROM || 'EpiFoot FC <onboarding@resend.dev>',
        to: [normalized],
        subject: 'Ton lien de connexion EpiFoot FC',
        html: `<p>Connecte-toi à EpiFoot FC : <a href="${link}">${link}</a></p><p>Ce lien expire dans 30 minutes.</p>`,
      }),
    });
    if (!res.ok) return NextResponse.json({ error: "Envoi d'email indisponible." }, { status: 502 });
    return NextResponse.json({ sent: true, known: Boolean(known) });
  }

  return NextResponse.json({ sent: true, known: Boolean(known), devLink: link });
}
