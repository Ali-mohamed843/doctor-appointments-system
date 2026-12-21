const COLORS = {
  brand: '#0F766E',
  ink: '#0F172A',
  muted: '#475569',
  subtle: '#64748B',
  line: '#E2E8F0',
  canvas: '#E9EEF2',
  soft: '#F5F8FA',
}

const BADGES = {
  pending: { label: 'Pending approval', background: '#FEF3C7', color: '#92400E' },
  confirmed: { label: 'Confirmed', background: '#CCFBF1', color: '#115E59' },
  cancelled: { label: 'Declined', background: '#FFE4E6', color: '#9F1239' },
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function button(label, href) {
  return `<a href="${escapeHtml(href)}" style="display:block;text-align:center;padding:15px;border-radius:14px;background:${COLORS.brand};color:#fff;font-weight:700;text-decoration:none">${escapeHtml(label)}</a>`
}

function detailRows(rows) {
  const cells = rows
    .map(
      ([label, value], index) =>
        `<tr><td style="padding:14px 18px;color:${COLORS.subtle};${index < rows.length - 1 ? `border-bottom:1px solid #F1F5F9;` : ''}">${escapeHtml(label)}</td><td style="padding:14px 18px;text-align:right;font-weight:700;${index < rows.length - 1 ? `border-bottom:1px solid #F1F5F9;` : ''}">${value}</td></tr>`,
    )
    .join('')
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid ${COLORS.line};border-radius:18px;border-collapse:separate;font-size:15px">${cells}</table>`
}

function badge(status) {
  const style = BADGES[status] ?? BADGES.pending
  return `<span style="font-size:13px;font-weight:700;padding:5px 12px;border-radius:999px;background:${style.background};color:${style.color}">${style.label}</span>`
}

export function layout({ title, lead, body = '', footer }) {
  return `<!doctype html>
<html lang="en">
<body style="margin:0;background:${COLORS.canvas};font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;color:${COLORS.ink}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${COLORS.canvas};padding:32px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border-radius:24px;overflow:hidden">
<tr><td style="background:${COLORS.brand};padding:24px 32px;color:#fff;font-weight:800;font-size:19px">CareSlot</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 10px;font-size:26px;letter-spacing:-0.03em">${escapeHtml(title)}</h1>
<p style="margin:0 0 22px;color:${COLORS.muted};font-size:16px;line-height:1.6">${lead}</p>
${body}
</td></tr>
</table>
<p style="margin:16px 0 0;text-align:center;font-size:12px;color:${COLORS.subtle};line-height:1.6">${escapeHtml(footer ?? 'You received this email because you have a CareSlot account.')}<br>© ${new Date().getFullYear()} CareSlot</p>
</td></tr>
</table>
</body>
</html>`
}

export function linkEmail({ name, title, lead, action, href, note }) {
  return layout({
    title,
    lead: `Hi ${escapeHtml(name)}, ${escapeHtml(lead)}`,
    body: `${button(action, href)}<p style="margin:18px 0 0;font-size:13px;color:${COLORS.subtle};line-height:1.6">${escapeHtml(note)}</p>`,
  })
}

export function appointmentEmail({ title, lead, view, href, windowHours }) {
  const doctor = view.doctor
  const rows = [
    [
      'Doctor',
      escapeHtml(
        `Dr. ${doctor.firstName} ${doctor.lastName}${doctor.specialty ? ` · ${doctor.specialty.name}` : ''}`,
      ),
    ],
    ['Date', escapeHtml(view.longDate)],
    ['Time', escapeHtml(`${view.startTime} – ${view.endTime}`)],
    ['Location', escapeHtml(doctor.location || '—')],
    ['Status', badge(view.status)],
  ]
  const note = view.doctorNote
    ? `<p style="margin:18px 0 0;font-size:14px;color:${COLORS.ink};line-height:1.6;padding:14px 16px;background:${COLORS.soft};border-radius:14px"><strong>Doctor's note:</strong> ${escapeHtml(view.doctorNote)}</p>`
    : ''
  const change =
    view.status === 'cancelled'
      ? ''
      : `<p style="margin:18px 0 0;font-size:14px;color:${COLORS.muted};line-height:1.6;padding:14px 16px;background:${COLORS.soft};border-radius:14px">Need to change plans? You can reschedule or cancel from <strong style="color:${COLORS.ink}">My appointments</strong> up to ${windowHours} hours before your visit.</p>`
  return layout({
    title,
    lead,
    body: `${detailRows(rows)}${note}<div style="height:22px"></div>${button('View appointment', href)}${change}`,
    footer: 'You received this email because you booked on CareSlot.',
  })
}
