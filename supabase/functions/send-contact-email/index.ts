const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char] || char));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const resendKey = Deno.env.get('RESEND_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const fromEmail = Deno.env.get('FROM_EMAIL');
  if (!resendKey || !fromEmail || !supabaseUrl || !serviceRoleKey) {
    console.error('Missing RESEND_API_KEY, FROM_EMAIL, SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY function secret.');
    return json({ error: 'Email service is not configured.' }, 500);
  }

  try {
    const payload = await req.json();
    const name = String(payload.name || '').trim().slice(0, 120);
    const email = String(payload.email || '').trim().slice(0, 254);
    const topic = String(payload.topic || 'General enquiry').trim().slice(0, 160);
    const message = String(payload.message || '').trim().slice(0, 10000);
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
      return json({ error: 'Please provide a name, valid email address and message.' }, 400);
    }

    // Resolve recipients from trusted Supabase Auth app_metadata on every submission.
    // This means newly promoted admins are included automatically, without editing a fixed email list.
    const adminEmails = new Set<string>();
    for (let page = 1; page <= 20; page++) {
      const usersResponse = await fetch(
        `${supabaseUrl.replace(/\/$/, '')}/auth/v1/admin/users?page=${page}&per_page=1000`,
        { headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` } },
      );
      if (!usersResponse.ok) {
        const details = await usersResponse.text().catch(() => '');
        console.error('Could not retrieve administrator list:', usersResponse.status, details);
        return json({ error: 'Could not determine the administrator email recipients.' }, 502);
      }
      const usersPayload = await usersResponse.json();
      const users = Array.isArray(usersPayload.users) ? usersPayload.users : [];
      for (const user of users) {
        const role = user.app_metadata?.role;
        const userEmail = typeof user.email === 'string' ? user.email.trim() : '';
        if (role === 'admin' && /^\S+@\S+\.\S+$/.test(userEmail)) {
          adminEmails.add(userEmail);
        }
      }
      if (users.length < 1000) break;
    }

    const recipients = [...adminEmails];
    if (!recipients.length) {
      console.error('No users with app_metadata.role=admin and a valid email were found.');
      return json({ error: 'No administrator email addresses are configured.' }, 500);
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeTopic = escapeHtml(topic);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        reply_to: email,
        subject: `New Enix Design enquiry: ${topic || 'General enquiry'}`,
        html: `<h2>New message from your Enix Design website</h2><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Enquiry:</strong> ${safeTopic}</p><hr><p>${safeMessage}</p>`,
        text: `New Enix Design website enquiry\nName: ${name}\nEmail: ${email}\nEnquiry: ${topic}\n\n${message}`,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Resend API error:', result);
      return json({ error: 'The email provider could not send the notification.' }, 502);
    }
    return json({ success: true, recipientCount: recipients.length });
  } catch (error) {
    console.error('Contact email function error:', error);
    return json({ error: 'Could not process this message.' }, 500);
  }
});
