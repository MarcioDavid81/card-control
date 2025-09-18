"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Badge } from "@/components/ui/badge"
import { createCard } from "@/lib/actions"
import { formatCurrency } from "@/lib/bill-utils"
import { Plus, CreditCard } from "lucide-react"
import { toast } from "sonner"

const cardFormSchema = z.object({
  name: z.string().min(1, "Nome do cartão é obrigatório"),
  lastFourDigits: z.string().length(4, "Últimos 4 dígitos devem ter exatamente 4 números"),
  flag: z.string().min(1, "Bandeira é obrigatória"),
  limit: z.string().min(1, "Limite é obrigatório"),
  closingDay: z.string().min(1, "Dia de fechamento é obrigatório"),
  dueDay: z.string().min(1, "Dia de vencimento é obrigatório"),
  color: z.string().min(1, "Cor é obrigatória"),
})

const cardSchema = z.object({
  name: z.string().min(1, "Nome do cartão é obrigatório"),
  lastFourDigits: z.string().length(4, "Últimos 4 dígitos devem ter exatamente 4 números"),
  flag: z.string().min(1, "Bandeira é obrigatória"),
  limit: z.number().min(0.01, "Limite deve ser maior que zero"),
  closingDay: z.number().min(1).max(31, "Dia deve estar entre 1 e 31"),
  dueDay: z.number().min(1).max(31, "Dia deve estar entre 1 e 31"),
  color: z.string().min(1, "Cor é obrigatória"),
})

type CardFormValues = z.infer<typeof cardFormSchema>

interface CardsContentProps {
  cards: Array<{
    id: string
    name: string
    lastFourDigits: string
    flag: string
    limit: number
    closingDay: number
    dueDay: number
    color: string
    createdAt: Date
    updatedAt: Date
  }>
}

const cardFlags = [
  "Visa",
  "Mastercard",
  "American Express",
  "Elo",
  "Hipercard",
  "Diners Club"
]

const cardColors = [
  { name: "Azul", value: "#3B82F6" },
  { name: "Verde", value: "#10B981" },
  { name: "Vermelho", value: "#EF4444" },
  { name: "Roxo", value: "#8B5CF6" },
  { name: "Rosa", value: "#EC4899" },
  { name: "Amarelo", value: "#F59E0B" },
  { name: "Cinza", value: "#6B7280" },
  { name: "Preto", value: "#1F2937" },
]

export function CardsContent({ cards }: CardsContentProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<CardFormValues>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: {
      name: "",
      lastFourDigits: "",
      flag: "",
      limit: "",
      closingDay: "",
      dueDay: "",
      color: "",
    },
  })

  const handleSubmit = async (data: CardFormValues) => {
    setIsLoading(true)
    try {
      const validatedData = cardSchema.parse({
        ...data,
        limit: parseFloat(data.limit),
        closingDay: parseInt(data.closingDay),
        dueDay: parseInt(data.dueDay),
      })
      await createCard(validatedData)
      toast.success("Cartão criado com sucesso!")
      form.reset()
      setOpen(false)
    } catch (error) {
      console.error("Erro ao criar cartão:", error)
      toast.error("Erro ao criar cartão. Por favor, tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          Gerencie seus cartões de crédito
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Cartão
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Adicionar Novo Cartão</DialogTitle>
              <DialogDescription>
                Preencha as informações do seu cartão de crédito.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Cartão</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Cartão Principal" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="lastFourDigits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Últimos 4 Dígitos</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="1234" 
                            maxLength={4}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="flag"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bandeira</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {cardFlags.map((flag) => (
                              <SelectItem key={flag} value={flag}>
                                {flag}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="limit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Limite (R$)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          placeholder="5000.00" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="closingDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dia de Fechamento</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1" 
                            max="31" 
                            placeholder="15" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dueDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dia de Vencimento</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1" 
                            max="31" 
                            placeholder="10" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cor</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma cor" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cardColors.map((color) => (
                            <SelectItem key={color.value} value={color.value}>
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-4 h-4 rounded-full" 
                                  style={{ backgroundColor: color.value }}
                                />
                                <span>{color.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Salvando..." : "Salvar Cartão"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.id} className="relative overflow-hidden">
            <div 
              className="absolute top-0 left-0 w-full h-2" 
              style={{ backgroundColor: card.color }}
            />
            <CardHeader className="pt-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{card.name}</CardTitle>
                <Badge variant="outline">{card.flag}</Badge>
              </div>
              <CardDescription>
                ****{card.lastFourDigits}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Limite:</span>
                  <span className="font-medium">{formatCurrency(card.limit)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Fechamento:</span>
                  <span>Dia {card.closingDay}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Vencimento:</span>
                  <span>Dia {card.dueDay}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {cards.length === 0 && (
        <Card className="p-8 text-center">
          <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhum cartão cadastrado</h3>
          <p className="text-muted-foreground mb-4">
            Adicione seu primeiro cartão de crédito para começar a controlar seus gastos.
          </p>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Cartão
          </Button>
        </Card>
      )}
    </div>
  )
}