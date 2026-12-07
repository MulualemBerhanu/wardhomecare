import { deliverOfficeNote } from './office-note';

type MailResponse = {
  status: (code: number) => { json: (body: unknown) => void };
  setHeader: (name: string, value: string) => void;
};

export default async function handler(req: { method?: string; body?: unknown }, res: MailResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const result = await deliverOfficeNote(req.body, {
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.RESEND_FROM,
      to: process.env.RESEND_TO,
    });
    res.status(result.status).json(result.body);
  } catch {
    res.status(502).json({ error: 'The message could not be sent.' });
  }
}
