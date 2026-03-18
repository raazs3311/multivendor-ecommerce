import { useState } from "react";
import { useParams } from "wouter";
import { useGetProductBySlug } from "@workspace/api-client-react";
import { useAppStore } from "@/store";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { Star, ShoppingCart, Truck, ShieldCheck, ChevronRight, Minus, Plus } from "lucide-react";
import { Link } from "wouter";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading } = useGetProductBySlug(slug, { query: { enabled: !!slug } });
  
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAppStore(state => state.addToCart);
  const { toast } = useToast();

  if (isLoading) return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast({ title: "Added to cart", description: `${quantity} x ${product.name} added.` });
  };

  const hasDiscount = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);
  
  {/* product detail placeholder */}
  const defaultImage = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&q=80";
  const mainImage = product.images?.[0] || defaultImage;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-4 h-4 mx-1" />
        <Link href="/products" className="hover:text-primary">Products</Link>
        <ChevronRight className="w-4 h-4 mx-1" />
        <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="bg-card rounded-3xl p-6 md:p-10 shadow-sm border border-border/50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="aspect-square bg-secondary rounded-2xl overflow-hidden relative">
              <img src={mainImage} alt={product.name} className="w-full h-full object-cover" />
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-red-500 text-white font-bold px-4 py-1.5 rounded-full shadow-lg">
                  SALE
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4 mt-4">
                {product.images.map((img, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-secondary overflow-hidden cursor-pointer border-2 border-transparent hover:border-primary transition-colors">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="mb-2">
              <span className="inline-block px-3 py-1 bg-secondary text-secondary-foreground text-xs font-bold uppercase tracking-wider rounded-full">
                {product.categoryId ? "Category" : "Featured"}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-extrabold text-foreground leading-tight mb-4">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border/50">
              <div className="flex items-center text-amber-500">
                {[1,2,3,4,5].map(i => <Star key={i} className={`w-5 h-5 ${i <= Number(product.rating || 4) ? 'fill-current' : 'text-muted'}`} />)}
              </div>
              <span className="text-muted-foreground">{product.reviewCount || 0} reviews</span>
              <span className="text-muted-foreground">•</span>
              <Link href={`/vendor/${product.vendorId}`} className="text-primary font-medium hover:underline">
                View Store
              </Link>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-extrabold text-foreground">{formatPrice(product.price || 0)}</span>
                {hasDiscount && (
                  <span className="text-xl text-muted-foreground line-through font-medium">
                    {formatPrice(product.compareAtPrice || 0)}
                  </span>
                )}
              </div>
              <p className="text-green-600 font-medium mt-2 text-sm">Inclusive of all taxes</p>
            </div>

            <p className="text-muted-foreground leading-relaxed mb-8">
              {product.description || "No description provided for this product. High quality guaranteed by MarketHub vendors."}
            </p>

            <div className="mt-auto">
              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center border-2 border-border rounded-xl bg-card">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 hover:bg-secondary rounded-l-xl transition-colors">
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="p-3 hover:bg-secondary rounded-r-xl transition-colors">
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <div className="text-sm">
                  <span className="font-bold text-foreground">Stock: </span>
                  <span className={product.stock && product.stock > 0 ? "text-green-600" : "text-red-500"}>
                    {product.stock && product.stock > 0 ? `${product.stock} available` : "Out of stock"}
                  </span>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleAddToCart}
                  disabled={!product.stock || product.stock < 1}
                  className="flex-grow py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" /> Add to Cart
                </button>
              </div>
            </div>

            {/* Perks */}
            <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-border/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg"><Truck className="w-5 h-5 text-foreground" /></div>
                <span className="text-sm font-medium">Free Delivery<br/><span className="text-muted-foreground font-normal">Orders over ₹499</span></span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg"><ShieldCheck className="w-5 h-5 text-foreground" /></div>
                <span className="text-sm font-medium">100% Secure<br/><span className="text-muted-foreground font-normal">Encrypted checkout</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
