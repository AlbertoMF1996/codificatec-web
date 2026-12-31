interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  reason: string;
  message: string;
  privacyAccepted: boolean;
  website: string;
}

export async function sendContact(payload: ContactPayload) {
  let response: Response;
  try {
    response = await fetch('/api/v1/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.');
  }

  if (response.status === 400 || response.status === 422) {
    throw new Error('Revisa los datos del formulario e inténtalo de nuevo.');
  }

  if (response.status === 429) {
    throw new Error('Se han realizado demasiados intentos. Espera unos minutos antes de volver a enviar la consulta.');
  }

  if (response.status !== 200 || (await response.json().catch(() => null))?.ok !== true) {
    throw new Error('El servidor no ha confirmado el envío. Inténtalo de nuevo más tarde.');
  }
}
