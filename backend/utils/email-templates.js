import { dateTile, formatLongDate } from './dates.js'

const COLORS = {
  ink: '#17120E',
  ember: '#FF6A3D',
  emberDeep: '#C23E17',
  bone: '#F4EFE6',
  paper: '#FBF8F3',
  stone: '#4A423B',
  muted: '#6E655C',
  line: '#E3DACD',
  honey: '#FBE7B5',
  dust: '#ECE5DA',
}

const BODY_FONT = "Inter,'Helvetica Neue',Helvetica,Arial,sans-serif"
const DISPLAY_FONT = "'Bricolage Grotesque','Helvetica Neue',Helvetica,Arial,sans-serif"
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&amp;family=Inter:wght@400;700&amp;display=swap'

const REASONS = {
  account: 'You received this email because you have a CareSlot account.',
  visit: 'You received this email because you booked on CareSlot.',
}

const HEROES = {
  pending: { background: COLORS.honey, badge: 'Waiting for the doctor' },
  confirmed: { background: COLORS.ember, badge: 'Confirmed' },
  cancelled: { background: COLORS.dust, badge: 'Declined', inactive: true },
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function table(content, { style = '', width = '100%' } = {}) {
  const widthAttribute = width ? ` width="${width}"` : ''
  return `<table role="presentation"${widthAttribute} cellspacing="0" cellpadding="0" border="0" style="border-collapse:separate;${style}">${content}</table>`
}

function button(label, href) {
  return table(
    `<tr><td bgcolor="${COLORS.ink}" style="background:${COLORS.ink};border-radius:16px;text-align:center"><a href="${escapeHtml(href)}" style="display:block;padding:17px;color:${COLORS.bone};font-size:16px;font-weight:700;text-decoration:none">${escapeHtml(label)} &rarr;</a></td></tr>`,
    { style: 'margin-top:24px' },
  )
}

function smallPrint(html) {
  return `<p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:${COLORS.muted}">${html}</p>`
}

function layout({ hero, heroBackground, lead, body, reason }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<link rel="stylesheet" href="${FONT_URL}">
<style>
:root{color-scheme:light only}
@media (max-width:480px){.pad{padding:26px 22px !important}.title{font-size:31px !important}}
</style>
<!--[if mso]><style>*{font-family:Arial,sans-serif !important}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:${COLORS.bone};font-family:${BODY_FONT};color:${COLORS.ink}">
${table(
  `<tr><td align="center" style="padding:32px 12px;font-family:${BODY_FONT}">${table(
    `<tr><td style="padding:0 4px 18px;font-family:${DISPLAY_FONT};font-size:27px;font-weight:800;letter-spacing:-0.05em;color:${COLORS.ink}">careslot<span style="color:${COLORS.ember}">.</span></td></tr>
<tr><td class="pad" bgcolor="${heroBackground}" style="padding:32px 36px;background:${heroBackground};border-radius:28px 28px 0 0">${hero}</td></tr>
<tr><td class="pad" bgcolor="${COLORS.paper}" style="padding:32px 36px;background:${COLORS.paper};border-radius:0 0 28px 28px"><p style="margin:0;font-size:17px;line-height:1.6;color:${COLORS.stone}">${escapeHtml(lead)}</p>${body}</td></tr>
<tr><td style="padding:24px 4px 0;font-size:13px;line-height:1.6;color:${COLORS.muted}">${escapeHtml(reason)}<br>&copy; ${new Date().getFullYear()} CareSlot</td></tr>`,
    { style: 'max-width:560px;text-align:left' },
  )}</td></tr>`,
  { style: `background:${COLORS.bone}` },
)}
</body>
</html>`
}

function plainText(sections) {
  return `${sections.filter(Boolean).join('\n\n')}\n`
}

function heading(html, { color, margin }) {
  return `<h1 class="title" style="margin:${margin};font-family:${DISPLAY_FONT};font-size:40px;font-weight:800;line-height:1.05;letter-spacing:-0.035em;color:${color}">${html}</h1>`
}

export function accountEmail({ title, accent, lead, action, href, note }) {
  const html = layout({
    heroBackground: COLORS.ink,
    hero: heading(`${escapeHtml(title)} <span style="color:${COLORS.ember}">${escapeHtml(accent)}</span>`, {
      color: COLORS.bone,
      margin: '14px 0 10px',
    }),
    lead,
    body: `${button(action, href)}${note ? smallPrint(escapeHtml(note)) : ''}`,
    reason: REASONS.account,
  })
  const text = plainText([`${title} ${accent}`, lead, `${action}: ${href}`, note, REASONS.account])
  return { html, text }
}

function visitHero({ title, view, doctorName }) {
  const { badge, inactive } = HEROES[view.status] ?? HEROES.pending
  const { weekday, day, month } = dateTile(view.date)
  const tile = inactive
    ? { background: COLORS.bone, color: COLORS.muted, accent: COLORS.muted }
    : { background: COLORS.ink, color: COLORS.bone, accent: COLORS.ember }
  const strike = inactive ? 'text-decoration:line-through;' : ''
  return `<span style="display:inline-block;padding:7px 14px;border-radius:99px;background:${tile.background};color:${tile.color};font-size:13px;font-weight:700">${badge}</span>
${heading(escapeHtml(title), { color: COLORS.ink, margin: '18px 0 26px' })}
${table(
  `<tr><td width="84" bgcolor="${tile.background}" style="width:84px;padding:13px 0;border-radius:20px;background:${tile.background};color:${tile.color};text-align:center;font-size:12px"><span style="font-weight:700;color:${tile.accent}">${weekday}</span><br><span style="font-family:${DISPLAY_FONT};font-size:34px;font-weight:800;line-height:1.1;${strike}">${day}</span><br>${month}</td><td style="padding-left:18px;color:${COLORS.ink};font-size:15px;line-height:1.5"><span style="font-family:${DISPLAY_FONT};font-size:23px;font-weight:800;letter-spacing:-0.02em;${strike}">${escapeHtml(view.startTime)} &ndash; ${escapeHtml(view.endTime)}</span><br>${escapeHtml(doctorName)}</td></tr>`,
  { width: '' },
)}`
}

function visitDetails(rows) {
  const cells = rows
    .map(([label, value], index) => {
      const border = index < rows.length - 1 ? `border-bottom:1px solid ${COLORS.line};` : ''
      return `<tr><td style="padding:15px 12px 15px 0;${border}color:${COLORS.muted};font-size:14px">${escapeHtml(label)}</td><td style="padding:15px 0;${border}color:${COLORS.ink};text-align:right;font-size:15px;font-weight:700">${escapeHtml(value)}</td></tr>`
    })
    .join('')
  return table(cells, { style: 'margin-top:14px' })
}

function doctorNote(note) {
  if (!note) return ''
  return table(
    `<tr><td bgcolor="${COLORS.bone}" style="padding:16px 18px;border-radius:18px;background:${COLORS.bone};color:${COLORS.ink};font-size:15px;line-height:1.55"><strong style="font-size:13px;color:${COLORS.emberDeep}">Note from your doctor</strong><br>${escapeHtml(note)}</td></tr>`,
    { style: 'margin-top:10px' },
  )
}

export function appointmentEmail({ title, lead, action, href, view, doctorName, windowHours }) {
  const { background, inactive } = HEROES[view.status] ?? HEROES.pending
  const rows = [
    ['Doctor', doctorName],
    ['Specialty', view.doctor.specialty?.name],
    ['Date', formatLongDate(view.date)],
    ['Location', view.doctor.location],
  ].filter(([, value]) => value)
  const changeNote = inactive
    ? ''
    : smallPrint(
        `Need to change plans? You can reschedule or cancel from <strong style="color:${COLORS.ink}">My visits</strong> up to ${Number(windowHours)} hours before your visit.`,
      )
  const html = layout({
    heroBackground: background,
    hero: visitHero({ title, view, doctorName }),
    lead,
    body: `${visitDetails(rows)}${doctorNote(view.doctorNote)}${button(action, href)}${changeNote}`,
    reason: REASONS.visit,
  })
  const text = plainText([
    title,
    lead,
    [...rows, ['Time', `${view.startTime} - ${view.endTime}`]]
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n'),
    view.doctorNote && `Note from your doctor: ${view.doctorNote}`,
    `${action}: ${href}`,
    !inactive &&
      `Need to change plans? You can reschedule or cancel from My visits up to ${Number(windowHours)} hours before your visit.`,
    REASONS.visit,
  ])
  return { html, text }
}
