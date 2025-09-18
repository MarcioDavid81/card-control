"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Checkbox } from "@/components/ui/checkbox"
import { PlusCircle } from "lucide-react"
import { toast } from "sonner"

const purchaseFormSchema = z.object({
  merchant: z.string().min(1, "Estabelecimento é obrigatório"),
  category: z.string().min(1, "Categoria é obrigatória"),
  amount: z.number().min(1, "Valor é obrigatório"),
  purchaseDate: z.date(),
  cardId: z.string().min(1, "Cartão é obrigatório"),
  isInstallment: z.boolean(),
  installments: z.number().min(1).max(24).optional(),
  description: z.string().optional(),
})

const purchaseSchema = z.object({
  merchant: z.string().min(1, "Estabelecimento é obrigatório"),
  category: z.string().min(1, "Categoria é obrigatória"),
  amount: z.number().min(0.01, "Valor deve ser maior que zero"),
  purchaseDate: z.date(),
  cardId: z.string().min(1, "Cartão é obrigatório"),
  isInstallment: z.boolean(),
  installments: z.number().min(1).max(24).optional(),
  description: z.string().optional(),
})

type PurchaseFormValues = z.infer<typeof purchaseFormSchema>
type PurchaseData = z.infer<typeof purchaseSchema>

interface PurchaseModalProps {
  cards: Array<{
    id: string
    name: string
    lastFourDigits: string
    flag: string
  }>
  onSubmit: (data: PurchaseData) => Promise<void>
  trigger?: React.ReactNode
}

const categories = [
  "Alimentação",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Vestuário",
  "Casa",
  "Tecnologia",
  "Viagem",
  "Outros"
]

export function PurchaseModal({ cards, onSubmit, trigger }: PurchaseModalProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseFormSchema),
    defaultValues: {
      merchant: "",
      category: "",
      amount: 0,
      purchaseDate: new Date(),
      cardId: "",
      isInstallment: false,
      installments: 1,
      description: "",
    },
  })

  const isInstallment = form.watch("isInstallment")

  const handleSubmit = async (data: PurchaseFormValues) => {
    setIsLoading(true)
    try {
      // Validate and transform the data
      const validatedData = purchaseSchema.parse(data)
      await onSubmit(validatedData)
      toast.success("Compra salva com sucesso!")
      form.reset()
      setOpen(false)
    } catch (error) {
      console.error("Erro ao salvar compra:", error)
      toast.error("Erro ao salvar compra. Por favor, tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Compra
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Lançar Nova Compra</DialogTitle>
          <DialogDescription>
            Preencha os dados da compra realizada no cartão de crédito.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="merchant"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estabelecimento</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Supermercado ABC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor (R$)</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="0,00" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchaseDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data da Compra</FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
                        placeholder="Selecione a data"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="cardId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cartão</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cartão utilizado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cards.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.name} - {card.flag} ****{card.lastFourDigits}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isInstallment"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Compra parcelada
                    </FormLabel>
                    <FormDescription>
                      Marque se a compra foi feita em parcelas
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            {isInstallment && (
              <FormField
                control={form.control}
                name="installments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Parcelas</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="2" 
                        max="24" 
                        placeholder="2" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Número de parcelas (2 a 24)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Descrição adicional da compra" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Salvando..." : "Salvar Compra"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}