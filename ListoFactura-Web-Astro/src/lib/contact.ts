export const contactEndpoint = import.meta.env.PUBLIC_CONTACT_ENDPOINT?.trim();

interface ContactPayload {
  name: string;
  email: string;
  reason: string;
  message: string;
  privacyAccepted: boolean;
  website: string;
}

export async function sendContact(payload: ContactPayload) {
  if (!contactEndpoint) throw new Error('El envío aún no está disponible.');

  const response = await fetch(contactEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok || (await response.json())?.ok !== true) {
    throw new Error('El servidor no ha confirmado el envío.');
  }
}
