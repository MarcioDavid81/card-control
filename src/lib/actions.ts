"use server"

import { db } from "../../lib/prisma"
import { 
  calculateBillForPurchase, 
  createInstallmentPurchases, 
  generateFutureBills
} from "@/lib/bill-utils"
import { revalidatePath } from "next/cache"

export async function createPurchase(data: {
  merchant: string
  category: string
  amount: number
  purchaseDate: Date
  cardId: string
  paymentType: "cash" | "installment"
  installments?: number
  description?: string
}) {
  try {
    // Busca o cartão
    const card = await db.card.findUnique({
      where: { id: data.cardId }
    })

    if (!card) {
      throw new Error("Cartão não encontrado")
    }

    // Calcula a fatura correta para a compra
    const billInfo = calculateBillForPurchase(data.purchaseDate, card)

    // Busca ou cria a fatura
    let bill = await db.bill.findFirst({
      where: {
        cardId: data.cardId,
        openingDate: billInfo.openingDate,
        closingDate: billInfo.closingDate
      }
    })

    if (!bill) {
      bill = await db.bill.create({
        data: {
          openingDate: billInfo.openingDate,
          closingDate: billInfo.closingDate,
          dueDate: billInfo.dueDate,
          totalAmount: 0,
          cardId: data.cardId
        }
      })
    }

    if (data.paymentType === "cash" || !data.installments || data.installments === 1) {
      // Compra à vista
      const purchase = await db.purchase.create({
        data: {
          merchant: data.merchant,
          category: data.category,
          amount: data.amount,
          purchaseDate: data.purchaseDate,
          installments: 1,
          currentInstallment: 1,
          isInstallment: false,
          description: data.description,
          cardId: data.cardId,
          billId: bill.id
        }
      })

      // Atualiza o total da fatura
      await updateBillTotal(bill.id)

      return purchase
    } else {
      // Compra parcelada
      const installmentAmount = data.amount / data.installments

      // Cria a compra principal (primeira parcela)
      const mainPurchase = await db.purchase.create({
        data: {
          merchant: data.merchant,
          category: data.category,
          amount: installmentAmount,
          purchaseDate: data.purchaseDate,
          installments: data.installments,
          currentInstallment: 1,
          isInstallment: true,
          description: data.description ? `${data.description} (1/${data.installments})` : `1/${data.installments}`,
          cardId: data.cardId,
          billId: bill.id
        }
      })

      // Cria as parcelas subsequentes
      const installmentPurchases = createInstallmentPurchases({
        merchant: data.merchant,
        category: data.category,
        amount: data.amount,
        purchaseDate: data.purchaseDate,
        installments: data.installments,
        currentInstallment: 1,
        isInstallment: true,
        description: data.description,
        cardId: data.cardId
      }, card)

      // Remove a primeira parcela (já criada) e cria as demais
      for (let i = 1; i < installmentPurchases.length; i++) {
        const installment = installmentPurchases[i]
        
        // Calcula a fatura para esta parcela
        const installmentBillInfo = calculateBillForPurchase(installment.purchaseDate, card)
        
        // Busca ou cria a fatura para esta parcela
        let installmentBill = await db.bill.findFirst({
          where: {
            cardId: data.cardId,
            openingDate: installmentBillInfo.openingDate,
            closingDate: installmentBillInfo.closingDate
          }
        })

        if (!installmentBill) {
          installmentBill = await db.bill.create({
            data: {
              openingDate: installmentBillInfo.openingDate,
              closingDate: installmentBillInfo.closingDate,
              dueDate: installmentBillInfo.dueDate,
              totalAmount: 0,
              cardId: data.cardId
            }
          })
        }

        await db.purchase.create({
          data: {
            ...installment,
            parentPurchaseId: mainPurchase.id,
            billId: installmentBill.id
          }
        })

        // Atualiza o total da fatura da parcela
        await updateBillTotal(installmentBill.id)
      }

      // Atualiza o total da fatura principal
      await updateBillTotal(bill.id)

      return mainPurchase
    }
  } catch (error) {
    console.error("Erro ao criar compra:", error)
    throw error
  } finally {
    revalidatePath("/")
    revalidatePath("/bills")
    revalidatePath("/purchases")
  }
}

export async function updateBillTotal(billId: string) {
  const purchases = await db.purchase.findMany({
    where: { billId }
  })

  const total = purchases.reduce((sum, purchase) => sum + purchase.amount, 0)

  await db.bill.update({
    where: { id: billId },
    data: { totalAmount: total }
  })
}

export async function getCards() {
  return await db.card.findMany({
    orderBy: { name: "asc" }
  })
}

export async function createCard(data: {
  name: string
  lastFourDigits: string
  flag: string
  limit: number
  closingDay: number
  dueDay: number
  color: string
}) {
  try {
    const card = await db.card.create({
      data
    })

    // Gera faturas futuras para o cartão
    const futureBills = generateFutureBills(card)
    
    for (const billData of futureBills) {
      await db.bill.create({
        data: billData
      })
    }

    return card
  } catch (error) {
    console.error("Erro ao criar cartão:", error)
    throw error
  } finally {
    revalidatePath("/cards")
    revalidatePath("/")
  }
}

export async function getBills(cardId?: string) {
  return await db.bill.findMany({
    where: cardId ? { cardId } : undefined,
    include: {
      card: true,
      purchases: true
    },
    orderBy: { dueDate: "asc" }
  })
}

export async function getCurrentBills() {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  return await db.bill.findMany({
    where: {
      dueDate: {
        gte: new Date(currentYear, currentMonth, 1),
        lt: new Date(currentYear, currentMonth + 1, 1)
      }
    },
    include: {
      card: true,
      purchases: true
    },
    orderBy: { dueDate: "asc" }
  })
}

export async function getPurchases(billId?: string) {
  return await db.purchase.findMany({
    where: billId ? { billId } : undefined,
    include: {
      card: true,
      bill: true
    },
    orderBy: { purchaseDate: "asc" }
  })
}

export async function markBillAsPaid(billId: string) {
  try {
    await db.bill.update({
      where: { id: billId },
      data: {
        isPaid: true,
        paidAt: new Date()
      }
    })
  } catch (error) {
    console.error("Erro ao marcar fatura como paga:", error)
    throw error
  } finally {
    revalidatePath("/bills")
    revalidatePath("/")
  }
}

export async function deletePurchase(purchaseId: string) {
  try {
    const purchase = await db.purchase.findUnique({
      where: { id: purchaseId },
      include: { installmentPurchases: true }
    })

    if (!purchase) {
      throw new Error("Compra não encontrada")
    }

    // Se for uma compra parcelada principal, deleta todas as parcelas
    if (purchase.installmentPurchases.length > 0) {
      await db.purchase.deleteMany({
        where: { parentPurchaseId: purchaseId }
      })
    }

    // Deleta a compra principal
    await db.purchase.delete({
      where: { id: purchaseId }
    })

    // Atualiza o total da fatura
    if (purchase.billId) {
      await updateBillTotal(purchase.billId)
    }
  } catch (error) {
    console.error("Erro ao deletar compra:", error)
    throw error
  } finally {
    revalidatePath("/")
    revalidatePath("/bills")
    revalidatePath("/purchases")
  }
}