export const SITE_WHATSAPP_NUMBER = "918178469927";

export function buildWhatsAppUrl(message: string) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${SITE_WHATSAPP_NUMBER}?text=${text}`;
}

export function fillTemplate(
  template: string,
  vars: Record<string, string | undefined>
) {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, value || ""),
    template
  );
}
