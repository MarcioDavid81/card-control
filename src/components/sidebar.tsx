import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { 
  CreditCard, 
  ChartLine, 
  Receipt, 
  ShoppingCart, 
  PieChart,
  User,
  X
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigation = [
    { name: "Dashboard", href: "/", icon: ChartLine },
    { name: "Relatórios", href: "/reports", icon: PieChart },
    { name: "Faturas", href: "/bills", icon: Receipt },
    { name: "Cartões", href: "/cards", icon: CreditCard },
    { name: "Compras", href: "/purchases", icon: ShoppingCart },
  ];

  const SidebarContent = () => {
    const [location] = useLocation();
    
    return (
      <div className="h-full flex flex-col bg-card">
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <CreditCard className="text-primary-foreground text-sm" />
            </div>
            <h1 className="text-xl font-bold text-foreground">CardControl</h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href === "/" && location === "/dashboard");
              
              return (
                <li key={item.name}>
                  {item.href !== "#" ? (
                    <Link href={item.href} onClick={onClose} className="block w-full">
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        className={cn(
                          "w-full justify-start gap-3",
                          isActive 
                            ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                        data-testid={`nav-${item.name.toLowerCase()}`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="font-medium">{item.name}</span>
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-accent"
                      data-testid={`nav-${item.name.toLowerCase()}`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span className="font-medium">{item.name}</span>
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              <User className="text-secondary-foreground text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate" data-testid="text-user-name">
                Demo User
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                demo@cardcontrol.com
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Desktop sidebar
  const DesktopSidebar = () => (
    <aside className="hidden lg:block w-64 border-r border-border" data-testid="sidebar-desktop">
      <SidebarContent />
    </aside>
  );

  // Mobile sidebar
  const MobileSidebar = () => (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="p-0 w-64" data-testid="sidebar-mobile">
        <div className="flex items-center justify-between p-4 border-b border-border lg:hidden">
          <span className="font-semibold">Menu</span>
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-sidebar">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <SidebarContent />
      </SheetContent>
    </Sheet>
  );

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar />
    </>
  );
}