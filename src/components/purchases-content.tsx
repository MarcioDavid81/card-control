"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, CreditCard, Calendar, DollarSign, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { createPurchase, deletePurchase } from "@/lib/actions"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

interface PurchasesContentProps {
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
    }
    bill: {
      id: string
      openingDate: Date
      closingDate: Date
      dueDate: Date
      totalAmount: number
      isPaid: boolean
      paidAt?: Date | null
      cardId: string | null
      createdAt: Date
      updatedAt: Date
    } | null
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

const purchaseSchema = z.object({
  merchant: z.string().min(1, "Estabelecimento é obrigatório"),
  category: z.string().min(1, "Categoria é obrigatória"),
  amount: z.number().min(0.01, "Valor deve ser maior que zero"),
  purchaseDate: z.string().min(1, "Data é obrigatória"),
  cardId: z.string().min(1, "Cartão é obrigatório"),
  paymentType: z.enum(["cash", "installment"]),
  installments: z.number().optional(),
  description: z.string().optional()
})

type PurchaseFormData = z.infer<typeof purchaseSchema>

export function PurchasesContent({ purchases, cards }: PurchasesContentProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCard, setSelectedCard] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors }
  } = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      paymentType: "cash",
      installments: 1
    }
  })

  const paymentType = watch("paymentType")

  // Filtrar compras
  const filteredPurchases = purchases.filter(purchase => {
    const cardMatch = selectedCard === "all" || purchase.card.id === selectedCard
    const categoryMatch = selectedCategory === "all" || purchase.category === selectedCategory
    return cardMatch && categoryMatch
  })

  // Estatísticas
  const totalSpent = filteredPurchases.reduce((sum, purchase) => sum + purchase.amount, 0)
  const totalPurchases = filteredPurchases.length
  const categories = [...new Set(purchases.map(p => p.category))]
  const avgPurchase = totalPurchases > 0 ? totalSpent / totalPurchases : 0

  const onSubmit = async (data: PurchaseFormData) => {
    setIsSubmitting(true)
    try {
      await createPurchase({
        ...data,
        purchaseDate: new Date(data.purchaseDate),
        amount: Number(data.amount)
      })
      
      toast.success("Compra criada com sucesso!")
      setIsDialogOpen(false)
      reset()
    } catch (error) {
      console.error("Erro ao criar compra:", error)
      toast.error("Erro ao criar compra")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeletePurchase = async (purchaseId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta compra?")) return
    
    try {
      await deletePurchase(purchaseId)
      toast.success("Compra excluída com sucesso!")
    } catch (error) {
      console.error("Erro ao excluir compra:", error)
      toast.error("Erro ao excluir compra")
    }
  }

  return (
    <div className="space-y-6">
      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gasto</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalSpent.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Compras</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPurchases}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgPurchase.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros e Ações */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Compras</CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Compra
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Nova Compra</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="merchant">Estabelecimento</Label>
                      <Input
                        id="merchant"
                        {...register("merchant")}
                        placeholder="Ex: Supermercado"
                      />
                      {errors.merchant && (
                        <p className="text-sm text-red-500">{errors.merchant.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="category">Categoria</Label>
                      <Input
                        id="category"
                        {...register("category")}
                        placeholder="Ex: Alimentação"
                      />
                      {errors.category && (
                        <p className="text-sm text-red-500">{errors.category.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="amount">Valor</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        {...register("amount", { valueAsNumber: true })}
                        placeholder="0,00"
                      />
                      {errors.amount && (
                        <p className="text-sm text-red-500">{errors.amount.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="purchaseDate">Data da Compra</Label>
                      <Input
                        id="purchaseDate"
                        type="date"
                        {...register("purchaseDate")}
                      />
                      {errors.purchaseDate && (
                        <p className="text-sm text-red-500">{errors.purchaseDate.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="cardId">Cartão</Label>
                    <Select onValueChange={(value) => setValue("cardId", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um cartão" />
                      </SelectTrigger>
                      <SelectContent>
                        {cards.map((card) => (
                          <SelectItem key={card.id} value={card.id}>
                            {card.name} •••• {card.lastFourDigits}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.cardId && (
                      <p className="text-sm text-red-500">{errors.cardId.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="paymentType">Tipo de Pagamento</Label>
                    <Select onValueChange={(value: "cash" | "installment") => setValue("paymentType", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">À Vista</SelectItem>
                        <SelectItem value="installment">Parcelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {paymentType === "installment" && (
                    <div>
                      <Label htmlFor="installments">Número de Parcelas</Label>
                      <Input
                        id="installments"
                        type="number"
                        min="2"
                        max="24"
                        {...register("installments", { valueAsNumber: true })}
                        placeholder="2"
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="description">Descrição (Opcional)</Label>
                    <Input
                      id="description"
                      {...register("description")}
                      placeholder="Descrição da compra"
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Criando..." : "Criar Compra"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div>
              <Label htmlFor="cardFilter">Filtrar por Cartão</Label>
              <Select value={selectedCard} onValueChange={setSelectedCard}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os cartões</SelectItem>
                  {cards.map((card) => (
                    <SelectItem key={card.id} value={card.id}>
                      {card.name} •••• {card.lastFourDigits}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="categoryFilter">Filtrar por Categoria</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {filteredPurchases.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold text-muted-foreground">
                Nenhuma compra encontrada
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedCard !== "all" || selectedCategory !== "all" 
                  ? "Tente ajustar os filtros ou adicione uma nova compra."
                  : "Comece adicionando sua primeira compra."
                }
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estabelecimento</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Cartão</TableHead>
                  <TableHead>Parcelas</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPurchases.map((purchase) => (
                  <TableRow key={purchase.id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>{purchase.merchant}</div>
                        {purchase.description && (
                          <div className="text-sm text-muted-foreground">
                            {purchase.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{purchase.category}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {purchase.amount.toLocaleString('pt-BR', { 
                        style: 'currency', 
                        currency: 'BRL' 
                      })}
                    </TableCell>
                    <TableCell>
                      {format(new Date(purchase.purchaseDate), "dd/MM/yyyy", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: purchase.card.color }}
                        />
                        <span>{purchase.card.name}</span>
                        <span className="text-muted-foreground">
                          •••• {purchase.card.lastFourDigits}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {purchase.isInstallment ? (
                        <Badge variant="outline">
                          {purchase.currentInstallment}/{purchase.installments}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">À vista</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {purchase?.bill ? format(new Date(purchase.bill.dueDate), "dd/MM/yyyy", { locale: ptBR }) : "N/A"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeletePurchase(purchase.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}