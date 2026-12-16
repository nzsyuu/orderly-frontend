import axios from "axios";
import { ZodError } from "zod";

/** Valor do campo `error` do `ErrorResponse` para violações da política de lotes. */
export const LOT_ALLOCATION_POLICY_ERROR = "Lot allocation policy violation";
/** Valor do campo `error` do `ErrorResponse` para Bean Validation (`@Valid`). */
export const BEAN_VALIDATION_ERROR = "Validation Error";

function formatIsoDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-");
  return year && month && day ? `${day}/${month}/${year}` : isoDate;
}

/**
 * 422 de negócio (não de formulário): nenhum lote único elegível comporta a
 * quantidade. Extrai a data mínima de validade e a quantidade da mensagem,
 * quando presentes, para explicar a regra ao usuário.
 */
function translateLotPolicyMessage(message: string) {
  const expiry = message.match(/expiry after (\d{4}-\d{2}-\d{2})/i)?.[1];
  const quantity = message.match(/quantity:\s*([\d.,]+)/i)?.[1];
  const amount = quantity ? ` ${quantity} unidade(s)` : " essa quantidade";
  const validity = expiry
    ? ` com validade posterior a ${formatIsoDate(expiry)} (margem mínima > 30 dias)`
    : " dentro da margem mínima de validade (> 30 dias)";
  return `Violação da política de lotes: nenhum lote único${validity} comporta${amount}. Não é permitido dividir o consumo entre lotes nem dispensar lotes vencidos ou próximos do vencimento.`;
}

function translateBeanValidationMessage(message: string) {
  const trimmed = message.trim();
  if (!trimmed) {
    return "Verifique os campos informados e tente novamente.";
  }
  const translated = translateApiMessage(trimmed);
  return translated !== trimmed
    ? translated
    : `Erro de validação nos campos enviados: ${trimmed}`;
}

function translateApiMessage(message: string) {
  const lower = message.toLowerCase();

  if (lower.includes("no single eligible stock lot")) {
    return translateLotPolicyMessage(message);
  }
  if (lower.includes("store is not available for orders")) {
    return "A loja não está aceitando pedidos no momento. Tente novamente mais tarde.";
  }

  if (lower.includes("already in use")) {
    return "Este e-mail já está em uso.";
  }
  if (lower.includes("already exists") && lower.includes("cpf")) {
    return "Este CPF já está cadastrado.";
  }
  if (lower.includes("not verified")) {
    return "Conta ainda não verificada. Use o token do e-mail na tela de verificação.";
  }
  if (lower.includes("invalid e-mail or password")) {
    return "E-mail ou senha inválidos.";
  }
  if (lower.includes("not valid") && lower.includes("token")) {
    return "Token de verificação inválido ou expirado.";
  }
  if (lower.includes("cpf must be a valid")) {
    return "Informe um CPF válido.";
  }
  if (lower.includes("is locked")) {
    return "Conta temporariamente bloqueada. Tente de novo em alguns minutos.";
  }
  if (lower.includes("unfortunately, we do not deliver to the city")) {
    const city = message.match(/city:\s*(.+)$/i)?.[1]?.trim();
    return city
      ? `Infelizmente não realizamos entregas para a cidade de ${city}.`
      : "Infelizmente ainda não fazemos entregas para esta cidade.";
  }
  if (lower.includes("expiry date is required")) {
    return "Informe a data de validade para registrar uma entrada.";
  }
  if (lower.includes("insufficient stock lots")) {
    return "Não há lotes suficientes para baixar essa quantidade.";
  }
  if (lower.includes("insufficient stock")) {
    return "Estoque insuficiente para concluir a operação.";
  }
  if (
    lower.includes("cannot be cancel") ||
    (lower.includes("cancel") && lower.includes("pendente"))
  ) {
    return "Este pedido não pode mais ser cancelado no status atual.";
  }
  if (lower.includes("store not found")) {
    return "Loja não encontrada.";
  }
  if (lower.includes("store name is required")) {
    return "Informe o nome da loja.";
  }
  if (lower.includes("store name must have at most")) {
    return "O nome deve ter no máximo 120 caracteres.";
  }
  if (lower.includes("opening and closing times are required")) {
    return "Informe os horários de abertura e fechamento.";
  }
  if (lower.includes("opening time is required")) {
    return "Informe o horário de abertura.";
  }
  if (lower.includes("closing time is required")) {
    return "Informe o horário de fechamento.";
  }
  if (lower.includes("maximum orders in progress must be greater than zero")) {
    return "O limite de pedidos deve ser maior que zero.";
  }
  if (lower.includes("store street is required")) {
    return "Informe o logradouro.";
  }
  if (lower.includes("store number is required")) {
    return "Informe o número.";
  }
  if (lower.includes("address number must be digits")) {
    return "O número do endereço deve conter apenas dígitos.";
  }
  if (lower.includes("store neighborhood is required")) {
    return "Informe o bairro.";
  }
  if (lower.includes("store city is required")) {
    return "Informe a cidade.";
  }
  if (lower.includes("store zip code is required")) {
    return "Informe o CEP.";
  }
  if (lower.includes("cannot be after")) {
    return "A data inicial não pode ser posterior à data final.";
  }

  return message;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Não foi possível concluir a operação.",
) {
  if (error instanceof ZodError) {
    return fallback;
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      { message?: unknown; detail?: unknown; error?: unknown } | undefined;
    const message =
      typeof data?.message === "string" && data.message.trim()
        ? data.message
        : typeof data?.detail === "string" && data.detail.trim()
          ? data.detail
          : null;

    // 422 é compartilhado entre política de lotes e Bean Validation (`@Valid`):
    // diferenciamos explicitamente pelo campo `error` do ErrorResponse.
    if (data?.error === LOT_ALLOCATION_POLICY_ERROR) {
      return translateLotPolicyMessage(message ?? "");
    }
    if (data?.error === BEAN_VALIDATION_ERROR) {
      return translateBeanValidationMessage(message ?? "");
    }
    if (data?.error === "Out of delivery area" && !message) {
      return "Endereço fora da área de entrega.";
    }
    if (data?.error === "Missing lot expiry" && !message) {
      return "Informe a data de validade para registrar uma entrada.";
    }
    if (data?.error === "Store unavailable") {
      return "A loja não está aceitando pedidos no momento. Tente novamente mais tarde.";
    }
    if (data?.error === "Invalid sale state") {
      if (message && message.toLowerCase().includes("insufficient stock")) {
        return "Estoque insuficiente para concluir o pedido.";
      }
      if (message) {
        const translated = translateApiMessage(message);
        if (translated !== message) return translated;
      }
      return "Operação não permitida no status atual do pedido.";
    }

    if (message) {
      return translateApiMessage(message);
    }

    if (error.response?.status === 422) {
      return "A operação não pôde ser processada pelas regras de negócio.";
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return translateApiMessage(error.message);
  }

  return fallback;
}
