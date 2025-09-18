/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PurchaseModal } from "@/components/purchase-modal";
import { createPurchase, markBillAsPaid } from "@/lib/actions";
import { formatCurrency } from "@/lib/bill-utils";
import { CreditCard, Receipt, TrendingUp, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface DashboardContentProps {
  bills: Array<{
    id: string;
    openingDate: Date;
    closingDate: Date;
    dueDate: Date;
    totalAmount: number;
    isPaid: boolean;
    paidAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    cardId: string | null;
    card: {
      id: string;
      name: string;
      lastFourDigits: string;
      flag: string;
      limit: number;
      closingDay: number;
      dueDay: number;
      color: string;
      createdAt: Date;
      updatedAt: Date;
    } | null;
    purchases: Array<{
      id: string;
      merchant: string;
      category: string;
      amount: number;
      purchaseDate: Date;
      installments: number;
      currentInstallment: number;
      isInstallment: boolean;
      description?: string | null;
      createdAt: Date;
      updatedAt: Date;
      cardId: string;
      billId?: string | null;
      parentPurchaseId?: string | null;
    }>;
  }>;
  cards: Array<{
    id: string;
    name: string;
    lastFourDigits: string;
    flag: string;
    limit: number;
    closingDay: number;
    dueDay: number;
    color: string;
  }>;
  purchases: Array<{
    id: string;
    merchant: string;
    category: string;
    amount: number;
    purchaseDate: Date;
    installments: number;
    currentInstallment: number;
    isInstallment: boolean;
    card: {
      id: string;
      name: string;
      lastFourDigits: string;
      flag: string;
    };
  }>;
}

export function DashboardContent({
  bills,
  cards,
  purchases,
}: DashboardContentProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Cálculos para os cards de estatísticas
  const totalPendingBills = bills
    .filter((bill) => !bill.isPaid)
    .reduce((sum, bill) => sum + bill.totalAmount, 0);
  const totalPaidBills = bills
    .filter((bill) => bill.isPaid)
    .reduce((sum, bill) => sum + bill.totalAmount, 0);
  const pendingBillsCount = bills.filter((bill) => !bill.isPaid).length;
  const totalCards = cards.length;

  // Últimas compras (5 mais recentes)
  const recentPurchases = purchases.slice(0, 5);

  // Faturas próximas do vencimento (próximos 7 dias)
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcomingBills = bills.filter(
    (bill) => !bill.isPaid && bill.dueDate >= now && bill.dueDate <= nextWeek
  );

  const handleCreatePurchase = async (data: any) => {
    setIsLoading(true);
    try {
      await createPurchase(data);
      toast.success("Compra criada com sucesso!");
    } catch (error) {
      console.error("Erro ao criar compra:", error);
      toast.error("Erro ao criar compra. Por favor, tente novamente.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkBillAsPaid = async (billId: string) => {
    try {
      await markBillAsPaid(billId);
      toast.success("Fatura marcada como paga com sucesso!");
    } catch (error) {
      console.error("Erro ao marcar fatura como paga:", error);
      toast.error("Erro ao marcar fatura como paga. Por favor, tente novamente.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Faturas Pendentes
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalPendingBills)}
            </div>
            <p className="text-xs text-muted-foreground">
              {pendingBillsCount} fatura(s) em aberto
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturas Pagas</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalPaidBills)}
            </div>
            <p className="text-xs text-muted-foreground">Este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Cartões Ativos
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCards}</div>
            <p className="text-xs text-muted-foreground">Cartões cadastrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Compras Recentes
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentPurchases.length}</div>
            <p className="text-xs text-muted-foreground">Últimas compras</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Faturas Próximas do Vencimento */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Faturas Próximas do Vencimento</CardTitle>
            <CardDescription>
              Faturas que vencem nos próximos 7 dias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingBills.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma fatura próxima do vencimento
                </p>
              ) : (
                upcomingBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: bill.card?.color }}
                      />
                      <div>
                        <p className="font-medium">
                          {bill.card?.name} - {bill.card?.flag} ****
                          {bill.card?.lastFourDigits}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Vence em{" "}
                          {format(bill.dueDate, "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">
                        {formatCurrency(bill.totalAmount)}
                      </p>
                      <Button
                        size="sm"
                        onClick={() => handleMarkBillAsPaid(bill.id)}
                        className="mt-1"
                      >
                        Marcar como Paga
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Últimas Compras */}
        <Card className="col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Últimas Compras</CardTitle>
              <CardDescription>
                Compras mais recentes realizadas
              </CardDescription>
            </div>
            <PurchaseModal
              cards={cards}
              onSubmit={handleCreatePurchase}
              trigger={
                <Button size="sm" disabled={isLoading}>
                  Nova Compra
                </Button>
              }
            />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPurchases.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma compra registrada
                </p>
              ) : (
                recentPurchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex flex-col">
                        <p className="text-sm font-medium">
                          {purchase.merchant}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {purchase.card.name} -{" "}
                          {format(purchase.purchaseDate, "dd/MM", {
                            locale: ptBR,
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatCurrency(purchase.amount)}
                      </p>
                      {purchase.isInstallment && (
                        <Badge variant="secondary" className="text-xs">
                          {purchase.currentInstallment}/{purchase.installments}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resumo dos Cartões */}
      <Card>
        <CardHeader>
          <CardTitle>Seus Cartões</CardTitle>
          <CardDescription>Resumo dos cartões cadastrados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const cardBills = bills.filter(
                (bill) => bill.card?.id === card.id
              );
              const pendingAmount = cardBills
                .filter((bill) => !bill.isPaid)
                .reduce((sum, bill) => sum + bill.totalAmount, 0);

              return (
                <div key={card.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: card.color }}
                      />
                      <span className="font-medium">{card.name}</span>
                    </div>
                    <Badge variant="outline">{card.flag}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    ****{card.lastFourDigits}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Limite:</span>
                      <span>{formatCurrency(card.limit)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Pendente:</span>
                      <span className="font-medium">
                        {formatCurrency(pendingAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Disponível:</span>
                      <span className="text-green-600">
                        {formatCurrency(card.limit - pendingAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
