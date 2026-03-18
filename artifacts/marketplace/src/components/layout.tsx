import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, User, Menu, X, Bell, LayoutDashboard, LogOut } from "lucide-react";
import { useAppStore } from "@/store";
import { useGetNotifications } from "@workspace/api-client-react";

export function Layout({ children }: { children: ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  
  const cartItems = useAppStore(state => state.cart);
  const user = useAppStore(state => state.user);
  const logout = useAppStore(state => state.logout);
  const cartCount = cartItems.reduce((acc, item) => acc + item.cartQuantity, 0);

  const { data: notifications } = useGetNotifications({
    query: { enabled: !!user, refetchInterval: 30000 }
  });
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header 
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isScrolled ? "glass py-3" : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-4 flex-shrink-0">
            <button className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="w-6 h-6 text-foreground" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center shadow-lg shadow-primary/30">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <span className="font-display font-bold text-2xl hidden sm:block tracking-tight text-foreground">
                MarketHub
              </span>
            </Link>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex flex-grow max-w-xl relative">
            <input
              type="text"
              placeholder="Search for anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-full bg-secondary border-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground placeholder:text-muted-foreground transition-all shadow-inner"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          </form>

          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            <Link href="/products" className="hidden md:block font-medium text-foreground hover:text-primary transition-colors">
              Explore
            </Link>
            
            {user && (
              <Link href="/dashboard" className="relative p-2 text-foreground hover:text-primary transition-colors">
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                )}
              </Link>
            )}

            <Link href="/cart" className="relative p-2 text-foreground hover:text-primary transition-colors flex items-center group">
              <div className="relative">
                <ShoppingCartIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>

            {user ? (
              <div className="relative group ml-2">
                <Link href="/dashboard" className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center border-2 border-transparent group-hover:border-primary transition-all overflow-hidden">
                    <User className="w-5 h-5 text-foreground" />
                  </div>
                </Link>
                <div className="absolute right-0 mt-2 w-48 bg-card rounded-2xl shadow-xl border border-border/50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right scale-95 group-hover:scale-100 flex flex-col py-2">
                  <div className="px-4 py-2 border-b border-border/50 mb-1">
                    <p className="text-sm font-semibold truncate">{user.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user.roles?.[0]}</p>
                  </div>
                  <Link href="/dashboard" className="px-4 py-2 text-sm hover:bg-secondary flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left flex items-center gap-2 w-full">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/auth" className="ml-2 px-5 py-2.5 bg-foreground text-background font-semibold rounded-full hover:bg-primary hover:text-primary-foreground transition-all shadow-md">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm md:hidden flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-border/50">
            <span className="font-display font-bold text-xl">Menu</span>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-4 flex-grow flex flex-col gap-4">
            <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-secondary border-none focus:ring-2 focus:ring-primary/50 text-foreground"
              />
            </form>
            <Link href="/products" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium p-2">Explore Products</Link>
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium p-2">Dashboard</Link>
                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="text-lg font-medium p-2 text-red-600 text-left">Logout</button>
              </>
            ) : (
              <Link href="/auth" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium p-2 text-primary">Login / Register</Link>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow pt-24 pb-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-2xl">MarketHub</span>
            </div>
            <p className="text-muted/60 max-w-sm leading-relaxed">
              Your premier destination for high-quality products from trusted vendors worldwide. Experience seamless shopping.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4 text-muted/60">
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Vendor Registration</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">My Account</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Support</h4>
            <ul className="space-y-4 text-muted/60">
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Help Center</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><span className="cursor-pointer hover:text-primary transition-colors">Contact Us</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/10 text-center text-muted/40 text-sm">
          © {new Date().getFullYear()} MarketHub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

// Simple wrapper for icons
function ShoppingCartIcon(props: any) {
  return <ShoppingBag {...props} />;
}
