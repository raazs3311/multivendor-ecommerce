import { Link } from "wouter";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, ShieldCheck, Truck, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: productsData, isLoading: productsLoading } = useGetProducts({ limit: 8 });
  const { data: categories } = useGetCategories();

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-secondary h-[500px] flex items-center shadow-lg border border-border/50">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero abstract background" 
            className="absolute inset-0 w-full h-full object-cover opacity-90" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent"></div>
          
          <div className="relative z-10 p-8 md:p-16 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-7xl font-extrabold text-foreground leading-[1.1] tracking-tight">
                Shop the <span className="text-gradient">Extraordinary.</span>
              </h1>
              <p className="mt-6 text-xl text-foreground/80 font-medium max-w-lg">
                Discover curated collections from independent vendors. Unique finds, just a click away.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/products" className="px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-2xl shadow-xl shadow-primary/25 transition-all hover:-translate-y-1 flex items-center gap-2">
                  Explore Products <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Truck, title: "Fast Delivery", desc: "Free shipping on orders over ₹499" },
            { icon: ShieldCheck, title: "Secure Payments", desc: "100% secure checkout via Razorpay" },
            { icon: Zap, title: "Curated Vendors", desc: "Hand-picked quality products" },
          ].map((feature, i) => (
            <div key={i} className="bg-card p-6 rounded-2xl border border-border flex items-center gap-5 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-bold">Top Categories</h2>
            <p className="text-muted-foreground mt-2">Find exactly what you need</p>
          </div>
          <Link href="/products" className="text-primary font-semibold hover:underline hidden sm:flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {(categories || Array(4).fill({ name: "Loading...", slug: "" })).slice(0, 4).map((cat, i) => (
            <Link key={i} href={`/products?category=${cat.slug}`} className="group relative aspect-square overflow-hidden rounded-2xl bg-secondary">
              {/* category tech abstract */}
              <img 
                src={cat.imageUrl || "https://images.unsplash.com/photo-1491897554428-130a60dd4757?w=600&q=80"} 
                alt={cat.name} 
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="text-white font-bold text-xl">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-600 to-orange-500 flex items-center shadow-xl">
          <div className="relative z-10 p-10 md:p-16 max-w-xl text-white">
            <h2 className="text-4xl font-extrabold leading-tight mb-4">Summer Mega Sale is Live!</h2>
            <p className="text-white/90 text-lg mb-8">Get up to 40% off on selected categories. Use code SUMMER40 at checkout.</p>
            <Link href="/products" className="px-8 py-3 bg-white text-orange-600 font-bold rounded-xl shadow-lg hover:scale-105 transition-transform inline-block">
              Claim Offer
            </Link>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/2 hidden md:block">
             <img src={`${import.meta.env.BASE_URL}images/promo-banner.png`} alt="Promo" className="w-full h-full object-cover object-left" />
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 mb-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-bold">Trending Now</h2>
            <p className="text-muted-foreground mt-2">Our most loved products this week</p>
          </div>
        </div>
        
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-80 bg-secondary animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {productsData?.products?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
