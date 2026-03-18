import { useState } from "react";
import { useAppStore } from "@/store";
import { formatPrice, slugify } from "@/lib/utils";
import { format } from "date-fns";
import { 
  useGetUserOrders, useGetProducts, useGetVendors, useGetCategories,
  useCreateProduct, useApproveVendor, useCreateCategory, useGetSupportTickets, useCreateSupportTicket
} from "@workspace/api-client-react";
import { Package, ShoppingBag, Users, Layers, ShieldAlert, Plus, Check, Loader2, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user } = useAppStore();
  const roles = user?.roles || [];
  
  const isAdmin = roles.includes("admin");
  const isVendor = roles.includes("vendor");

  const [activeTab, setActiveTab] = useState(isAdmin ? "admin-vendors" : isVendor ? "vendor-products" : "orders");

  if (!user) return <div className="p-20 text-center text-xl">Please sign in to view dashboard.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-2">
          <div className="bg-card p-6 rounded-2xl shadow-sm border border-border/50 mb-6">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4 text-xl font-bold">
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <h3 className="font-bold text-lg truncate">{user.email}</h3>
            <p className="text-sm text-muted-foreground capitalize">{roles.join(', ')}</p>
          </div>

          <div className="bg-card rounded-2xl p-2 shadow-sm border border-border/50 flex flex-col gap-1">
            <div className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Buyer Hub</div>
            <TabBtn active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} icon={ShoppingBag}>My Orders</TabBtn>
            <TabBtn active={activeTab === 'support'} onClick={() => setActiveTab('support')} icon={MessageSquare}>Support Tickets</TabBtn>
            
            {isVendor && (
              <>
                <div className="px-4 py-2 mt-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Vendor Hub</div>
                <TabBtn active={activeTab === 'vendor-products'} onClick={() => setActiveTab('vendor-products')} icon={Package}>My Products</TabBtn>
              </>
            )}

            {isAdmin && (
              <>
                <div className="px-4 py-2 mt-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Admin Hub</div>
                <TabBtn active={activeTab === 'admin-vendors'} onClick={() => setActiveTab('admin-vendors')} icon={Users}>Vendors</TabBtn>
                <TabBtn active={activeTab === 'admin-categories'} onClick={() => setActiveTab('admin-categories')} icon={Layers}>Categories</TabBtn>
              </>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-grow bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border/50 min-h-[600px]">
          {activeTab === 'orders' && <OrdersView />}
          {activeTab === 'support' && <SupportView />}
          {activeTab === 'vendor-products' && <VendorProductsView />}
          {activeTab === 'admin-vendors' && <AdminVendorsView />}
          {activeTab === 'admin-categories' && <AdminCategoriesView />}
        </div>
      </div>
    </div>
  );
}

function TabBtn({ children, active, onClick, icon: Icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left ${active ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary text-muted-foreground hover:text-foreground'}`}
    >
      <Icon className="w-5 h-5" /> {children}
    </button>
  );
}

// --- VIEWS ---

function OrdersView() {
  const { data: orders, isLoading } = useGetUserOrders();

  if (isLoading) return <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mt-20" />;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Order History</h2>
      {(!orders || orders.length === 0) ? (
        <div className="text-center py-12 text-muted-foreground bg-secondary rounded-2xl">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {orders.map(o => (
            <div key={o.id} className="border border-border/50 rounded-2xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:shadow-md transition-shadow bg-background">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Order #{o.id?.slice(0,8)}</p>
                <p className="font-bold text-lg mb-2">{formatPrice(o.total || 0)}</p>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-secondary text-xs font-bold rounded-full uppercase tracking-wider">{o.status}</span>
                  <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-wider">{o.paymentStatus}</span>
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                Placed on {format(new Date(o.createdAt!), 'MMM dd, yyyy')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SupportView() {
  const { data: tickets, refetch } = useGetSupportTickets();
  const createMutation = useCreateSupportTicket({ onSuccess: () => refetch() });
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { subject, description: desc, priority: "medium" } });
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Support Tickets</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold flex items-center gap-2 text-sm hover:-translate-y-0.5 transition-transform"><Plus className="w-4 h-4" /> New Ticket</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-secondary p-6 rounded-2xl mb-8 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Subject</label>
            <input required value={subject} onChange={e=>setSubject(e.target.value)} className="w-full px-4 py-2 rounded-xl outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea required value={desc} onChange={e=>setDesc(e.target.value)} className="w-full px-4 py-2 rounded-xl outline-none h-24" />
          </div>
          <button type="submit" className="px-6 py-2 bg-foreground text-background rounded-lg font-bold">Submit</button>
        </form>
      )}

      <div className="space-y-3">
        {tickets?.map(t => (
          <div key={t.id} className="p-4 border rounded-xl flex justify-between items-center bg-background">
            <div>
              <p className="font-bold">{t.subject}</p>
              <p className="text-sm text-muted-foreground">{t.description}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${t.status === 'open' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{t.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function VendorProductsView() {
  const { data: productsData, refetch } = useGetProducts({ limit: 100 });
  const { data: categories } = useGetCategories();
  const createMutation = useCreateProduct({ onSuccess: () => { refetch(); setShowForm(false); } });
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", price: "", stock: 10, category_id: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { 
      name: formData.name, 
      slug: slugify(formData.name), 
      price: formData.price, 
      stock: formData.stock, 
      category_id: formData.category_id 
    }});
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Product Management</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold flex items-center gap-2"><Plus className="w-4 h-4" /> Add Product</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-secondary p-6 rounded-2xl mb-8 grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="block text-sm font-bold mb-1">Product Name</label><input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full p-2 rounded-xl" /></div>
          <div><label className="block text-sm font-bold mb-1">Price (₹)</label><input required type="number" value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} className="w-full p-2 rounded-xl" /></div>
          <div><label className="block text-sm font-bold mb-1">Stock</label><input required type="number" value={formData.stock} onChange={e=>setFormData({...formData, stock: Number(e.target.value)})} className="w-full p-2 rounded-xl" /></div>
          <div className="col-span-2">
            <label className="block text-sm font-bold mb-1">Category</label>
            <select required value={formData.category_id} onChange={e=>setFormData({...formData, category_id: e.target.value})} className="w-full p-2 rounded-xl bg-card">
              <option value="">Select Category</option>
              {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button disabled={createMutation.isPending} type="submit" className="col-span-2 mt-2 py-3 bg-foreground text-background font-bold rounded-xl">{createMutation.isPending ? "Saving..." : "Save Product"}</button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-border/50">
        <table className="w-full text-sm text-left">
          <thead className="bg-secondary text-muted-foreground uppercase">
            <tr><th className="px-6 py-4">Product</th><th className="px-6 py-4">Price</th><th className="px-6 py-4">Stock</th></tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {productsData?.products?.map(p => (
              <tr key={p.id} className="bg-background">
                <td className="px-6 py-4 font-medium">{p.name}</td>
                <td className="px-6 py-4">{formatPrice(p.price||0)}</td>
                <td className="px-6 py-4">{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminVendorsView() {
  const { data: vendors, refetch } = useGetVendors();
  const approveMutation = useApproveVendor({ onSuccess: () => refetch() });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Vendors Approval</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vendors?.map(v => (
          <div key={v.id} className="p-5 border rounded-2xl flex justify-between items-center bg-background">
            <div>
              <p className="font-bold text-lg">{v.storeName}</p>
              <p className="text-sm text-muted-foreground">{v.storeSlug}</p>
            </div>
            {!v.isApproved ? (
              <button onClick={() => approveMutation.mutate({ id: v.id! })} className="px-4 py-2 bg-green-500 text-white rounded-lg font-bold text-sm hover:bg-green-600 transition-colors flex items-center gap-1">
                <Check className="w-4 h-4" /> Approve
              </button>
            ) : (
              <span className="px-3 py-1 bg-secondary text-muted-foreground rounded-full text-xs font-bold">Approved</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminCategoriesView() {
  const { data: categories, refetch } = useGetCategories();
  const createMutation = useCreateCategory({ onSuccess: () => refetch() });
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: { name, slug: slugify(name) } });
    setName("");
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Manage Categories</h2>
      <form onSubmit={handleSubmit} className="flex gap-4 mb-8">
        <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Category Name" className="flex-grow px-4 py-3 bg-secondary rounded-xl outline-none" />
        <button disabled={createMutation.isPending} type="submit" className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 transition-transform whitespace-nowrap">Add Category</button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories?.map(c => (
          <div key={c.id} className="bg-secondary p-4 rounded-xl text-center font-semibold text-foreground border border-border/50">
            {c.name}
          </div>
        ))}
      </div>
    </div>
  );
}
