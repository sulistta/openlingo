const messages: Record<string, [pt: string, en: string]> = {
  google_key_missing: [
    "Adicione sua chave do Google em Configurações.",
    "Add your Google key in Settings.",
  ],
  google_key_rejected: [
    "O Google recusou a chave. Confira a chave em Configurações.",
    "Google rejected the key. Check it in Settings.",
  ],
  google_quota: [
    "O limite de uso do Gemini foi atingido. Tente de novo em um minuto ou amanhã.",
    "The Gemini usage limit was reached. Try again in a minute or tomorrow.",
  ],
  google_connection: [
    "Não foi possível conectar ao Google. Verifique sua internet.",
    "Could not reach Google. Check your internet connection.",
  ],
  google_service: [
    "O Gemini está indisponível no momento. Tente de novo em instantes.",
    "Gemini is unavailable right now. Try again shortly.",
  ],
  invalid_lesson: [
    "O Gemini criou uma lição com erros. Tente gerar novamente.",
    "Gemini created a lesson with errors. Try generating it again.",
  ],
  credential_store: [
    "Não foi possível acessar o cofre do sistema. Desbloqueie-o e tente novamente.",
    "Unlock your system credential store and try again.",
  ],
  invalid_key: [
    "Verifique se a chave contém espaços ou caracteres inválidos.",
    "Check the key for spaces or invalid characters.",
  ],
};

export function googleErrorMessage(error: unknown, isPt: boolean): string {
  const reason = String(error);
  return messages[reason]?.[isPt ? 0 : 1] ?? reason;
}

/** True when Gemini cannot score speech, so the written alternative applies. */
export function isGoogleUnavailable(error: unknown): boolean {
  return String(error) in messages;
}
