/** Mensagens de validação do backend (em inglês) e sua tradução para exibição. */
const MESSAGES: Record<string, string> = {
  "refunds cannot exceed the transaction amount":
    "A soma dos estornos não pode ultrapassar o valor da despesa.",
  "only expense transactions can be refunded": "Só despesas podem ser estornadas.",
  "recurring transactions cannot be refunded":
    "Lançamentos recorrentes não podem ser estornados.",
  "refunds cannot be edited": "Estornos não podem ser editados.",
  "amount cannot be changed while the transaction has refunds": "O valor não pode ser alterado enquanto o lançamento tiver estornos. Remova os estornos antes.",
  "type cannot be changed on update": "O tipo não pode ser alterado.",
  "is_recurring cannot be changed on update": "A recorrência não pode ser alterada.",
  "cash payments cannot have installments": "Pagamento à vista não pode ter parcelas.",
  "recurring transactions cannot have installments":
    "Lançamentos recorrentes não podem ter parcelas.",
  "invoice_month is only allowed with credit_card payment_method":
    "Fatura só se aplica a pagamento com cartão.",
  "invoice_month is not allowed with recurring transactions":
    "Fatura não se aplica a lançamentos recorrentes.",
  "invoice_month must be in YYYY-MM format": "A fatura deve estar no formato AAAA-MM.",
  "month must be in format YYYY-MM": "O mês deve estar no formato AAAA-MM.",
  "amount_cents must be greater than zero": "O valor deve ser maior que zero.",
  "transaction_date is required": "Informe a data do lançamento.",
  "due_date is required": "Informe o vencimento.",
  "category_id is required": "Selecione uma categoria.",
  "category not found": "Categoria não encontrada.",
  "category type does not match transaction type":
    "A categoria não corresponde ao tipo do lançamento.",
  "credit_card_id is required for credit_card payments": "Selecione um cartão.",
  "credit_card_id is only allowed with credit_card payment_method":
    "Cartão só se aplica a pagamento com cartão.",
  "credit card not found": "Cartão não encontrado.",
  "payment_method is invalid": "Forma de pagamento inválida.",
  "recurrence_end must be on or after transaction_date":
    "O término da recorrência deve ser igual ou posterior à data do lançamento.",
  "recurrence_end is only allowed with is_recurring":
    "Término da recorrência só se aplica a lançamentos recorrentes.",
};

/** Traduz a mensagem; mensagem desconhecida volta como o backend enviou. */
export const translateTransactionError = (message: string): string =>
  MESSAGES[message] ?? message;
