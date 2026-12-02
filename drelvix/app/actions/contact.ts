'use server';

import { Resend } from 'resend';
import { SITE_CONFIG } from '@/lib/site-config';

export async function submitContactDispatch(formData: FormData) {
  const email = String(formData.get('email') || '').trim();
  const website = String(formData.get('website') || '').trim();
  const plan = String(formData.get('plan') || '$499 Bug Fix Sprint').trim();

  if (!email || !website) {
    return { success: false, error: 'Please enter both your email and website URL.' };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'Email service key (RESEND_API_KEY) is missing.' };
  }

  try {
    const resend = new Resend(apiKey);
    const toEmail = process.env.LEAD_NOTIFY_EMAIL || SITE_CONFIG.supportEmail;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Drelvix Dispatch <onboarding@resend.dev>';

    await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `🚀 New Drelvix Client (${plan}) — ${website}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #060B18; color: #F8FAFC; border-radius: 12px;">
          <h2 style="color: #38BDF8; margin-top: 0;">New Engineering Dispatch Request</h2>
          <p><strong>Selected Plan:</strong> ${plan}</p>
          <p><strong>Client Email:</strong> ${email}</p>
          <p><strong>Target Website:</strong> ${website}</p>
          <p><strong>Legal Status:</strong> ✅ Mutual NDA, Liability Cap &amp; Terms Accepted</p>
          <hr style="border-color: #1E293B; margin: 16px 0;" />
          <p style="font-size: 12px; color: #94A3B8;">Reply directly to this email to send your Paddle payment link and start onboarding.</p>
        </div>
      `,
    });

    return { success: true };
  } catch (err) {
    console.error('Contact email error:', err);
    return { success: false, error: 'Could not send request. Please email or WhatsApp us directly.' };
  }
}
