/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { markBillAsPaid } from "@/lib/actions"
import { formatCurrency } from "@/lib/bill-utils"
import { 
  Calendar, 
  CreditCard, 
  DollarSign, 
  CheckCircle, 
  Clock,
  AlertCircle
} from "lucide-react"
import { toast } from "sonner"

interface BillsContentProps {
  bills: Array<{
    id: string
    cardId: string | null
    totalAmount: number
    isPaid: boolean
    dueDate: Date
    closingDate: Date
    openingDate: Date
    paidAt?: Date | null
    createdAt: Date
    updatedAt: Date
    card: {
      id: string
      name: string
      lastFourDigits: string
      flag: string
      color: string
      limit: number
      closingDay: number
      dueDay: number
      createdAt: Date
      updatedAt: Date
    } | null
    purchases: Array<{
      id: string
      merchant: string
      category: string
      amount: number
      purchaseDate: Date
      installments: number
      currentInstallment: number
      isInstallment: boolean
      description?: string | null
      cardId: string | null
      billId: string | null
      parentPurchaseId?: string | null
      createdAt: Date
      updatedAt: Date
    }>
  }>
  cards: Array<{
    id: string
    name: string
    lastFourDigits: string
    flag: string
    color: string
    limit: number
    closingDay: number
    dueDay: number
    createdAt: Date
    updatedAt: Date
  }>
}

export function BillsContent({ bills, cards }: BillsContentProps) {
  const [selectedCard, setSelectedCard] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [isLoading, setIsLoading] = useState<string | null>(null)

  const filteredBills = bills.filter((bill) => {
    const cardFilter = selectedCard === "all" || bill.cardId === selectedCard
    const statusFilter = selectedStatus === "all" || 
      (selectedStatus === "paid" && bill.isPaid) ||
      (selectedStatus === "pending" && !bill.isPaid)
    
    return cardFilter && statusFilter
  })

  const handleMarkAsPaid = async (billId: string) => {
    setIsLoading(billId)
    try {
      await markBillAsPaid(billId)
      toast.success("Fatura marcada como paga com sucesso!")
    } catch (error) {
      console.error("Erro ao marcar fatura como paga:", error)
    } finally {
      setIsLoading(null)
    }
  }

  const getBillStatus = (bill: any) => {
    if (bill.isPaid) {
      return { label: "Paga", variant: "default" as const, icon: CheckCircle }
    }
    
    const today = new Date()
    const dueDate = new Date(bill.dueDate)
    
    if (dueDate < today) {
      return { label: "Vencida", variant: "destructive" as const, icon: AlertCircle }
    }
    
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysUntilDue <= 3) {
      return { label: "Vence em breve", variant: "secondary" as const, icon: Clock }
    }
    
    return { label: "Pendente", variant: "outline" as const, icon: Clock }
  }

  const totalPending = filteredBills
    .filter(bill => !bill.isPaid)
    .reduce((sum, bill) => sum + bill.totalAmount, 0)

  const totalPaid = filteredBills
    .filter(bill => bill.isPaid)
    .reduce((sum, bill) => sum + bill.totalAmount, 0)

  const overdueCount = filteredBills
    .filter(bill => !bill.isPaid && new Date(bill.dueDate) < new Date())
    .length

  return (
    <div className="space-y-4 min-w-0">
      {/* Estatísticas */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 min-w-0">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pendente</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalPending)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredBills.filter(b => !b.isPaid).length} faturas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pago</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalPaid)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredBills.filter(b => b.isPaid).length} faturas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturas Vencidas</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {overdueCount}
            </div>
            <p className="text-xs text-muted-foreground">
              Requer atenção
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Geral</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalPending + totalPaid)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredBills.length} faturas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-4">
        <Select value={selectedCard} onValueChange={setSelectedCard}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por cartão" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os cartões</SelectItem>
            {cards.map((card) => (
              <SelectItem key={card.id} value={card.id}>
                {card.name} (****{card.lastFourDigits})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="pending">Pendentes</SelectItem>
            <SelectItem value="paid">Pagas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de Faturas */}
      <Card>
        <CardHeader>
          <CardTitle>Faturas</CardTitle>
          <CardDescription>
            Gerencie suas faturas de cartão de crédito
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-hidden">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cartão</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Compras</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBills.map((bill) => {
                const status = getBillStatus(bill)
                const StatusIcon = status.icon
                
                return (
                  <TableRow key={bill.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: bill.card?.color }}
                        />
                        <div>
                          <div className="font-medium">{bill.card?.name}</div>
                          <div className="text-sm text-muted-foreground">
                            ****{bill.card?.lastFourDigits}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {format(new Date(bill.dueDate), "MMM/yyyy", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      {format(new Date(bill.dueDate), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(bill.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className="flex items-center gap-1 w-fit">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {bill.purchases.length} compras
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {!bill.isPaid && (
                        <Button
                          size="sm"
                          onClick={() => handleMarkAsPaid(bill.id)}
                          disabled={isLoading === bill.id}
                        >
                          {isLoading === bill.id ? "Processando..." : "Marcar como Paga"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {filteredBills.length === 0 && (
            <div className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhuma fatura encontrada</h3>
              <p className="text-muted-foreground">
                Não há faturas que correspondam aos filtros selecionados.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}