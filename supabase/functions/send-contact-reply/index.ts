const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers:corsHeaders});
  if (req.method !== 'POST') return json({error:'Method not allowed'},405);
  const url=Deno.env.get('SUPABASE_URL'), service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), resend=Deno.env.get('RESEND_API_KEY'), from=Deno.env.get('FROM_EMAIL');
  if(!url||!service||!resend||!from) return json({error:'Email service is not configured.'},500);
  const auth=req.headers.get('Authorization')||'';
  if(!auth.startsWith('Bearer ')) return json({error:'Please sign in as an administrator.'},401);
  try {
    const userRes=await fetch(`${url}/auth/v1/user`,{headers:{apikey:service,Authorization:auth}});
    if(!userRes.ok) return json({error:'Your session is invalid. Please sign in again.'},401);
    const user=await userRes.json();
    if(user.app_metadata?.role!=='admin') return json({error:'Only administrators can send replies.'},403);
    const payload=await req.json(); const messageId=String(payload.messageId||''); const reply=String(payload.reply||'').trim().slice(0,10000);
    if(!/^[0-9a-f-]{36}$/i.test(messageId)||!reply) return json({error:'A message and reply are required.'},400);
    const headers={apikey:service,Authorization:`Bearer ${service}`,'Content-Type':'application/json'};
    const msgRes=await fetch(`${url}/rest/v1/messages?id=eq.${messageId}&select=id,sender_name,sender_email,topic,message`,{headers});
    if(!msgRes.ok) return json({error:'Could not load the original enquiry.'},502);
    const rows=await msgRes.json();const msg=rows[0];if(!msg)return json({error:'This enquiry could not be found.'},404);
    const safeName=escapeHtml(msg.sender_name),safeReply=escapeHtml(reply).replace(/\r?\n/g,'<br>');
    const emailRes=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${resend}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[msg.sender_email],reply_to:from,subject:`Re: ${msg.topic||'Your Enix Design enquiry'}`,html:`<p>Hello ${safeName},</p><p>${safeReply}</p><hr><p style="color:#777;font-size:12px">In response to your message to Enix Design.</p>`,text:`Hello ${msg.sender_name},\n\n${reply}\n\nIn response to your message to Enix Design.`})});
    const emailResult=await emailRes.json().catch(()=>({}));if(!emailRes.ok){console.error('Resend error',emailResult);return json({error:'The email provider could not send this reply.'},502);}
    const saveRes=await fetch(`${url}/rest/v1/message_replies`,{method:'POST',headers:{...headers,Prefer:'return=minimal'},body:JSON.stringify({message_id:messageId,reply_text:reply,replied_by:user.id,replied_by_email:user.email||null})});
    if(!saveRes.ok){console.error('Reply history save failed',await saveRes.text());return json({success:true,warning:'Email sent, but conversation history could not be saved. Apply the reply-system SQL migration.'});}
    await fetch(`${url}/rest/v1/messages?id=eq.${messageId}`,{method:'PATCH',headers:{...headers,Prefer:'return=minimal'},body:JSON.stringify({status:'replied'})});
    return json({success:true});
  } catch(err){console.error('Reply function error',err);return json({error:'Could not send this reply.'},500);}
});
