import { addMonths, isAfter, isBefore, startOfDay } from "date-fns"

export interface Card {
  id: string
  name: string
  lastFourDigits: string
  flag: string
  limit: number
  closingDay: number
  dueDay: number
  color: string
}

export interface Bill {
  id: string
  openingDate: Date
  closingDate: Date
  dueDate: Date
  totalAmount: number
  isPaid: boolean
  paidAt?: Date
  cardId: string
}

export interface Purchase {
  id: string
  merchant: string
  category: string
  amount: number
  purchaseDate: Date
  installments: number
  currentInstallment: number
  isInstallment: boolean
  description?: string
  cardId: string
  billId?: string
  parentPurchaseId?: string
}

/**
 * Calcula a fatura correta para uma compra baseada na data da compra e no dia de fechamento do cartão
 */
export function calculateBillForPurchase(purchaseDate: Date, card: Card): { openingDate: Date; closingDate: Date; dueDate: Date } {
  const purchaseDay = purchaseDate.getDate()
  const purchaseMonth = purchaseDate.getMonth()
  const purchaseYear = purchaseDate.getFullYear()
  
  let billMonth = purchaseMonth
  let billYear = purchaseYear
  
  // Se a compra foi feita após o dia de fechamento, vai para a próxima fatura
  if (purchaseDay > card.closingDay) {
    billMonth += 1
    if (billMonth > 11) {
      billMonth = 0
      billYear += 1
    }
  }
  
  // Data de abertura da fatura (dia seguinte ao fechamento da fatura anterior)
  const openingDate = new Date(billYear, billMonth - 1, card.closingDay + 1)
  if (billMonth === 0) {
    openingDate.setFullYear(billYear - 1)
    openingDate.setMonth(11)
  }
  
  // Data de fechamento da fatura
  const closingDate = new Date(billYear, billMonth, card.closingDay)
  
  // Data de vencimento (baseada no dia de vencimento do cartão)
  // O vencimento é no mesmo mês da fatura, não no mês seguinte
  const dueDate = new Date(billYear, billMonth, card.dueDay)
  
  return {
    openingDate: startOfDay(openingDate),
    closingDate: startOfDay(closingDate),
    dueDate: startOfDay(dueDate)
  }
}

/**
 * Cria as parcelas de uma compra parcelada
 */
export function createInstallmentPurchases(
  originalPurchase: Omit<Purchase, 'id' | 'billId'>,
  card: Card
): Array<Omit<Purchase, 'id'>> {
  const installmentPurchases: Array<Omit<Purchase, 'id'>> = []
  const installmentAmount = originalPurchase.amount / originalPurchase.installments
  
  for (let i = 0; i < originalPurchase.installments; i++) {
    // Calcula a data da parcela (mês atual + i meses)
    const installmentDate = addMonths(originalPurchase.purchaseDate, i)
    
    // Calcula a fatura correta para esta parcela
    const billInfo = calculateBillForPurchase(installmentDate, card)
    
    const installmentPurchase: Omit<Purchase, 'id'> = {
      merchant: originalPurchase.merchant,
      category: originalPurchase.category,
      amount: installmentAmount,
      purchaseDate: installmentDate,
      installments: originalPurchase.installments,
      currentInstallment: i + 1,
      isInstallment: true,
      description: `${originalPurchase.description || ''} (${i + 1}/${originalPurchase.installments})`.trim(),
      cardId: originalPurchase.cardId,
      parentPurchaseId: undefined, // Será definido após criar a compra principal
    }
    
    installmentPurchases.push(installmentPurchase)
  }
  
  return installmentPurchases
}

/**
 * Verifica se uma compra está dentro do período de uma fatura
 */
export function isPurchaseInBill(purchaseDate: Date, bill: Bill): boolean {
  return (
    (isAfter(purchaseDate, bill.openingDate) || purchaseDate.getTime() === bill.openingDate.getTime()) &&
    (isBefore(purchaseDate, bill.closingDate) || purchaseDate.getTime() === bill.closingDate.getTime())
  )
}

/**
 * Formata valor monetário para exibição
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

/**
 * Calcula o total de uma fatura baseado nas compras
 */
export function calculateBillTotal(purchases: Purchase[]): number {
  return purchases.reduce((total, purchase) => total + purchase.amount, 0)
}

/**
 * Gera as faturas futuras para um cartão (próximos 12 meses)
 */
export function generateFutureBills(card: Card, startDate: Date = new Date()): Array<Omit<Bill, 'id'>> {
  const bills: Array<Omit<Bill, 'id'>> = []
  
  for (let i = 0; i < 12; i++) {
    const billDate = addMonths(startDate, i)
    const billInfo = calculateBillForPurchase(billDate, card)
    
    const bill: Omit<Bill, 'id'> = {
      openingDate: billInfo.openingDate,
      closingDate: billInfo.closingDate,
      dueDate: billInfo.dueDate,
      totalAmount: 0,
      isPaid: false,
      cardId: card.id
    }
    
    bills.push(bill)
  }
  
  return bills
}