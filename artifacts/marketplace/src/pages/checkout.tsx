import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAppStore } from "@/store";
import { useCreateOrder } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { CheckCircle2, CreditCard, Banknote, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Checkout() {
  const [location, setLocation] = useLocation();
  const { cart, getCartTotal, user, clearCart } = useAppStore();
  const { toast } = useToast();

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: ""
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");

  useEffect(() => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please sign in to checkout." });
      setLocation("/auth");
    } else if (cart.length === 0) {
      setLocation("/cart");
    }
  }, [user, cart, setLocation, toast]);

  const createOrderMutation = useCreateOrder({
    mutation: {
      onSuccess: () => {
        clearCart();
        toast({ title: "Order Placed!", description: "Your order has been successfully placed." });
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        toast({ title: "Order failed", description: err.message, variant: "destructive" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrderMutation.mutate({
      data: {
        shipping_address: address,
        payment_method: paymentMethod,
        items: cart.map(item => ({
          product_id: item.id!,
          quantity: item.cartQuantity
        }))
      }
    });
  };

  const subtotal = getCartTotal();
  const shipping = subtotal > 499 ? 0 : 49;
  const total = subtotal + shipping; // Ignoring discount for simplicity in this view

  if (!user || cart.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Secure Checkout</h1>
      
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-grow">
          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8">
            {/* Shipping Info */}
            <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">1</div>
                Shipping Address
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Street Address</label>
                  <input required type="text" value={address.street} onChange={e=>setAddress({...address, street: e.target.value})} className="w-full px-4 py-3 bg-secondary border-transparent rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">City</label>
                  <input required type="text" value={address.city} onChange={e=>setAddress({...address, city: e.target.value})} className="w-full px-4 py-3 bg-secondary border-transparent rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">State</label>
                  <input required type="text" value={address.state} onChange={e=>setAddress({...address, state: e.target.value})} className="w-full px-4 py-3 bg-secondary border-transparent rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">ZIP / Postal Code</label>
                  <input required type="text" value={address.zip} onChange={e=>setAddress({...address, zip: e.target.value})} className="w-full px-4 py-3 bg-secondary border-transparent rounded-xl focus:bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-card rounded-3xl p-8 border border-border/50 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">2</div>
                Payment Method
              </h2>
              
              <div className="space-y-3">
                <label className={`block border-2 rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 accent-primary" />
                    <Banknote className="w-6 h-6 text-foreground" />
                    <span className="font-semibold text-lg">Cash on Delivery</span>
                  </div>
                </label>

                <label className={`block border-2 rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === 'razorpay' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" name="payment" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="w-5 h-5 accent-primary" />
                    <CreditCard className="w-6 h-6 text-foreground" />
                    <span className="font-semibold text-lg">Online Payment (Razorpay)</span>
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>

        {/* Summary */}
        <div className="w-full lg:w-[400px] flex-shrink-0">
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm p-8 sticky top-32">
            <h2 className="text-xl font-bold mb-6">In your cart</h2>
            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
              {cart.map(item => (
                <div key={item.id} className="flex gap-4 text-sm">
                  <div className="w-12 h-12 bg-secondary rounded-lg overflow-hidden flex-shrink-0">
                    <img src={item.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&q=80"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold truncate max-w-[200px]">{item.name}</p>
                    <p className="text-muted-foreground">Qty: {item.cartQuantity} × {formatPrice(item.price || 0)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border/50 pt-4 space-y-3 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-border/50 pt-4 mb-8">
              <span className="text-lg font-bold">Total</span>
              <span className="text-2xl font-extrabold text-primary">{formatPrice(total)}</span>
            </div>

            <button 
              type="submit"
              form="checkout-form"
              disabled={createOrderMutation.isPending}
              className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:bg-primary/90 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:transform-none"
            >
              {createOrderMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Place Order</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
