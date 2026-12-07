type OfficeMail = {
  kind?: 'note' | 'application';
  subject: string;
  name: string;
  email: string;
  message: string;
  application?: unknown;
};

/** Sends a note through the site’s mail route. Nothing is stored on this website. */
export async function sendOfficeEmail(note: OfficeMail) {
  let response: Response;
  try {
    response = await fetch('/api/office-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(note),
    });
  } catch {
    throw new Error('The message could not be sent.');
  }

  if (!response.ok) throw new Error('The message could not be sent.');
  const body = (await response.json().catch(() => ({}))) as { copySent?: boolean };
  return { copySent: body.copySent === true };
}
