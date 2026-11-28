// Nas demos o WhatsApp abre SEM número de destino: a pessoa escolhe
// o contato. Assim nenhuma mensagem de teste vai parar no celular de
// alguém de verdade. No site de um cliente, entra o número da loja.

export const whatsappLink = (message: string, phone?: string) => {
  const text = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
};

/** Junta as linhas da mensagem. null/false/undefined somem; "" vira linha em branco de propósito */
export const lines = (...parts: (string | null | false | undefined)[]) =>
  parts.filter((part) => part !== null && part !== false && part !== undefined).join("\n");

/** Linha opcional: some quando o texto está vazio */
export const optional = (text: string | undefined, line: string) => (text && text.trim() ? line : null);
