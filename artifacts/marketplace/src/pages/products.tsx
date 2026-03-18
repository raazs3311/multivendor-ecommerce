import { useState } from "react";
import { useSearch } from "wouter";
import { useGetProducts, useGetCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Filter, Search as SearchIcon, Loader2, X } from "lucide-react";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const { data: categories } = useGetCategories();
  
  // Create actual query params
  const queryParams: any = {};
  if (search) queryParams.search = search;
  if (category) queryParams.category = category;
  if (priceRange.min > 0) queryParams.minPrice = priceRange.min;
  if (priceRange.max < 10000) queryParams.maxPrice = priceRange.max;

  const { data, isLoading } = useGetProducts(queryParams);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setPriceRange({ min: 0, max: 10000 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold">Explore Products</h1>
          <p className="text-muted-foreground mt-2">Discover thousands of unique items</p>
        </div>
        <button 
          onClick={() => setShowMobileFilters(true)}
          className="md:hidden flex items-center justify-center gap-2 px-4 py-2 bg-secondary rounded-lg font-medium"
        >
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className={`
          fixed inset-0 z-50 bg-background md:static md:w-64 md:block flex-shrink-0
          ${showMobileFilters ? 'block p-6 overflow-y-auto' : 'hidden'}
        `}>
          <div className="flex items-center justify-between md:hidden mb-6">
            <h2 className="text-xl font-bold">Filters</h2>
            <button onClick={() => setShowMobileFilters(false)}><X className="w-6 h-6" /></button>
          </div>

          <div className="space-y-8">
            <div>
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">Search</label>
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Keywords..."
                  className="w-full pl-9 pr-3 py-2 bg-card border-2 border-border rounded-xl focus:border-primary outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">Categories</label>
              <div className="space-y-2">
                <button 
                  onClick={() => setCategory("")}
                  className={`block w-full text-left text-sm py-1.5 px-2 rounded-lg transition-colors ${category === "" ? "bg-primary/10 text-primary font-semibold" : "hover:bg-secondary text-foreground"}`}
                >
                  All Categories
                </button>
                {categories?.map(c => (
                  <button 
                    key={c.id}
                    onClick={() => setCategory(c.slug!)}
                    className={`block w-full text-left text-sm py-1.5 px-2 rounded-lg transition-colors ${category === c.slug ? "bg-primary/10 text-primary font-semibold" : "hover:bg-secondary text-foreground"}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 block">Price Range</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={priceRange.min}
                  onChange={e => setPriceRange({...priceRange, min: Number(e.target.value)})}
                  className="w-full px-3 py-2 bg-card border-2 border-border rounded-xl focus:border-primary outline-none text-sm"
                />
                <span className="text-muted-foreground">-</span>
                <input 
                  type="number" 
                  value={priceRange.max}
                  onChange={e => setPriceRange({...priceRange, max: Number(e.target.value)})}
                  className="w-full px-3 py-2 bg-card border-2 border-border rounded-xl focus:border-primary outline-none text-sm"
                />
              </div>
            </div>

            <button 
              onClick={clearFilters}
              className="w-full py-2 bg-secondary text-foreground font-medium rounded-xl hover:bg-border transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-grow">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : data?.products?.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-2xl border border-border border-dashed">
              <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground">Try adjusting your filters to find what you're looking for.</p>
              <button onClick={clearFilters} className="mt-6 text-primary font-medium hover:underline">Clear all filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {data?.products?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
