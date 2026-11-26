const META_GRAPH_VERSION = "v22.0";

async function callMetaGraph(path: string, accessToken: string, body: Record<string, unknown>) {
  const res = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Meta WhatsApp API error (${res.status}): ${JSON.stringify(data)}`);
  }
  return data;
}

export async function sendWhatsAppTextMessage(params: {
  phoneNumberId: string;
  accessToken: string;
  recipientPhone: string;
  text: string;
}) {
  return (await callMetaGraph(`${params.phoneNumberId}/messages`, params.accessToken, {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: params.recipientPhone,
    type: "text",
    text: { body: params.text },
  })) as { messages?: Array<{ id: string }> };
}

export async function requestWhatsAppOtp(params: {
  phoneNumberId: string;
  accessToken: string;
  codeMethod: "SMS" | "VOICE";
  language?: string;
}) {
  return callMetaGraph(`${params.phoneNumberId}/request_code`, params.accessToken, {
    code_method: params.codeMethod,
    language: params.language ?? "id",
  });
}

export async function verifyWhatsAppOtp(params: {
  phoneNumberId: string;
  accessToken: string;
  code: string;
}) {
  return callMetaGraph(`${params.phoneNumberId}/verify_code`, params.accessToken, {
    code: params.code,
  });
}

export async function registerWhatsAppPhoneWithPin(params: {
  phoneNumberId: string;
  accessToken: string;
  pin: string;
}) {
  return callMetaGraph(`${params.phoneNumberId}/register`, params.accessToken, {
    messaging_product: "whatsapp",
    pin: params.pin,
  });
}

export async function downloadWhatsAppMedia(mediaId: string, accessToken: string) {
  const metaRes = await fetch(`https://graph.facebook.com/${META_GRAPH_VERSION}/${mediaId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch WhatsApp media metadata: ${metaRes.status}`);
  }
  const meta = (await metaRes.json()) as { url: string; mime_type: string };

  const binaryRes = await fetch(meta.url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!binaryRes.ok) {
    throw new Error(`Failed to download WhatsApp media binary: ${binaryRes.status}`);
  }

  const arrayBuffer = await binaryRes.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType: meta.mime_type,
  };
}
