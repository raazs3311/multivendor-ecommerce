import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { ShoppingCart, Star } from "lucide-react";
import { useAppStore } from "@/store";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useAppStore(state => state.addToCart);
  const { toast } = useToast();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to product detail
    addToCart(product, 1);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  {/* product placeholder */}
  const defaultImage = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80";
  const image = (product.images && product.images.length > 0) ? product.images[0] : defaultImage;

  const hasDiscount = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <motion.div 
        whileHover={{ y: -4 }}
        className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 flex flex-col h-full"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img 
            src={image} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          {hasDiscount && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
              SALE
            </div>
          )}
        </div>
        
        <div className="p-5 flex flex-col flex-grow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground tracking-wider uppercase">
              {product.categoryId ? 'Category' : 'Featured'}
            </span>
            <div className="flex items-center text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-xs font-bold ml-1 text-foreground">{product.rating || '4.5'}</span>
            </div>
          </div>
          
          <h3 className="font-display font-semibold text-lg leading-tight mb-1 line-clamp-2 text-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <div className="mt-auto pt-4 flex items-center justify-between">
            <div>
              <span className="font-bold text-xl text-foreground">{formatPrice(product.price || 0)}</span>
              {hasDiscount && (
                <span className="ml-2 text-sm text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice || 0)}
                </span>
              )}
            </div>
            
            <button 
              onClick={handleAddToCart}
              className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm"
              aria-label="Add to cart"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
