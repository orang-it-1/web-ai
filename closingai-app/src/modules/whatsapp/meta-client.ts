const META_GRAPH_VERSION = "v22.0";

export async function sendWhatsAppTextMessage(params: {
  phoneNumberId: string;
  accessToken: string;
  recipientPhone: string;
  text: string;
}) {
  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${params.phoneNumberId}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: params.recipientPhone,
      type: "text",
      text: { body: params.text },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Meta WhatsApp API error (${res.status}): ${JSON.stringify(data)}`);
  }

  return data as { messages?: Array<{ id: string }> };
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
