import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAppStore } from "@/store";
import { formatPrice } from "@/lib/utils";
import { useValidateCoupon } from "@workspace/api-client-react";
import { Trash2, ShoppingBag, ArrowRight, Ticket, Loader2, Minus, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const cart = useAppStore(state => state.cart);
  const removeFromCart = useAppStore(state => state.removeFromCart);
  const updateQuantity = useAppStore(state => state.updateCartQuantity);
  const getCartTotal = useAppStore(state => state.getCartTotal);
  
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const validateCouponMutation = useValidateCoupon({
    mutation: {
      onSuccess: (data: any) => {
        if (data.valid) {
          setDiscount(data.discount);
          toast({ title: "Coupon Applied!", description: `You saved ${formatPrice(data.discount)}` });
        }
      },
      onError: (err: any) => {
        toast({ title: "Invalid Coupon", description: err.message, variant: "destructive" });
        setDiscount(0);
      }
    }
  });

  const handleApplyCoupon = () => {
    if (!couponCode) return;
    validateCouponMutation.mutate({ data: { code: couponCode, order_amount: getCartTotal() } });
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-12 h-12 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-display font-bold mb-4">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/products" className="inline-flex items-center justify-center px-8 py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
          Start Shopping
        </Link>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 499 ? 0 : 49;
  const total = Math.max(0, subtotal + shipping - discount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-10">
        {/* Cart Items */}
        <div className="flex-grow space-y-6">
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm p-6 overflow-hidden">
            <div className="flow-root">
              <ul className="-my-6 divide-y divide-border/50">
                {cart.map((item) => (
                  <li key={item.id} className="py-6 flex gap-6">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
                      <img
                        src={item.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80"}
                        alt={item.name}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>

                    <div className="flex flex-1 flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-foreground">
                          <h3 className="font-bold text-lg"><Link href={`/product/${item.slug}`}>{item.name}</Link></h3>
                          <p className="ml-4 font-bold">{formatPrice(Number(item.price) * item.cartQuantity)}</p>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{formatPrice(item.price || 0)} each</p>
                      </div>
                      <div className="flex flex-1 items-end justify-between text-sm">
                        <div className="flex items-center border border-border rounded-lg bg-background">
                          <button onClick={() => updateQuantity(item.id!, Math.max(1, item.cartQuantity - 1))} className="p-1.5 hover:bg-secondary rounded-l-lg"><Minus className="w-4 h-4" /></button>
                          <span className="w-8 text-center font-semibold">{item.cartQuantity}</span>
                          <button onClick={() => updateQuantity(item.id!, item.cartQuantity + 1)} className="p-1.5 hover:bg-secondary rounded-r-lg"><Plus className="w-4 h-4" /></button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id!)}
                          className="font-medium text-red-500 hover:text-red-600 flex items-center gap-1"
                        >
                          <Trash2 className="w-4 h-4" /> Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-[400px] flex-shrink-0">
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm p-8 sticky top-32">
            <h2 className="text-xl font-bold mb-6 border-b border-border/50 pb-4">Order Summary</h2>
            
            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between text-muted-foreground">
                <p>Subtotal</p>
                <p className="font-medium text-foreground">{formatPrice(subtotal)}</p>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <p>Shipping</p>
                <p className="font-medium text-foreground">{shipping === 0 ? <span className="text-green-600 font-bold">Free</span> : formatPrice(shipping)}</p>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <p>Discount applied</p>
                  <p>-{formatPrice(discount)}</p>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center border-t border-border/50 pt-4 mb-8">
              <p className="text-lg font-bold">Total</p>
              <p className="text-2xl font-extrabold text-primary">{formatPrice(total)}</p>
            </div>

            <div className="mb-8">
              <label className="text-sm font-medium mb-2 block flex items-center gap-2"><Ticket className="w-4 h-4"/> Promo Code</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  className="flex-grow px-4 py-2 border-2 border-border rounded-xl focus:border-primary outline-none"
                  placeholder="Enter code"
                />
                <button 
                  onClick={handleApplyCoupon}
                  disabled={validateCouponMutation.isPending}
                  className="px-4 py-2 bg-secondary font-semibold rounded-xl hover:bg-border transition-colors disabled:opacity-50"
                >
                  {validateCouponMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Apply"}
                </button>
              </div>
            </div>

            <button 
              onClick={() => setLocation("/checkout")}
              className="w-full py-4 bg-foreground text-background font-bold rounded-xl shadow-lg hover:bg-primary hover:text-primary-foreground transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
