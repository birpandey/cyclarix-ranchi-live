
import React, { useState, useEffect } from 'react';
import { StockItem, RentalItem } from '../types.ts';
import { STOCK_ITEMS as SEED_STOCK, RENTAL_ITEMS as SEED_RENTAL } from '../constants.tsx';

type AdminTab = 'stock' | 'rental';

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('stock');
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [rentalItems, setRentalItems] = useState<RentalItem[]>([]);
  const [editingStock, setEditingStock] = useState<Partial<StockItem> | null>(null);
  const [editingRental, setEditingRental] = useState<Partial<RentalItem> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load Stock
    try {
      const savedStock = localStorage.getItem('cyclarix_stock');
      if (savedStock) {
        setStockItems(JSON.parse(savedStock));
      } else {
        setStockItems(SEED_STOCK.map(i => ({ 
          ...i, 
          status: i.quantity > 0 ? 'In Stock' : 'Out of Stock',
          visibility: 'Show'
        })) as StockItem[]);
      }
    } catch (e) {
      setStockItems([]);
    }

    // Load Rental
    try {
      const savedRental = localStorage.getItem('cyclarix_rental');
      if (savedRental) {
        setRentalItems(JSON.parse(savedRental));
      } else {
        setRentalItems(SEED_RENTAL);
      }
    } catch (e) {
      setRentalItems([]);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'cyclarix-admin') {
      setIsLoggedIn(true);
      setError('');
    } else {
      setError('Invalid Access Password');
    }
  };

  const saveStock = (newItems: StockItem[]) => {
    setStockItems(newItems);
    localStorage.setItem('cyclarix_stock', JSON.stringify(newItems));
  };

  const saveRental = (newItems: RentalItem[]) => {
    setRentalItems(newItems);
    localStorage.setItem('cyclarix_rental', JSON.stringify(newItems));
  };

  const handleSaveStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStock) return;
    const timestamp = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    let updated: StockItem[];
    const final = {
      ...editingStock,
      brand: editingStock.brand || '',
      modelName: editingStock.modelName || '',
      lastUpdated: timestamp,
      status: (editingStock.quantity || 0) > 0 ? 'In Stock' : 'Out of Stock',
      specs: Array.isArray(editingStock.specs) ? editingStock.specs : [],
      visibility: editingStock.visibility || 'Show'
    } as StockItem;

    if (editingStock.id) {
      updated = stockItems.map(i => i.id === editingStock.id ? final : i);
    } else {
      final.id = 'S' + Date.now();
      updated = [final, ...stockItems];
    }
    saveStock(updated);
    setEditingStock(null);
  };

  const handleSaveRental = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRental) return;
    let updated: RentalItem[];
    const final = {
      ...editingRental,
      name: editingRental.name || 'New Appliance',
      monthlyRent: Number(editingRental.monthlyRent) || 0,
      deposit: Number(editingRental.deposit) || 0,
      minPeriod: editingRental.minPeriod || '3 Months',
      quantity: Number(editingRental.quantity) || 0,
      category: editingRental.category || 'General'
    } as RentalItem;

    if (editingRental.id) {
      updated = rentalItems.map(i => i.id === editingRental.id ? final : i);
    } else {
      final.id = 'R' + Date.now();
      updated = [final, ...rentalItems];
    }
    saveRental(updated);
    setEditingRental(null);
  };

  const handleFileUpload = (type: 'stock' | 'rental', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'stock') setEditingStock(prev => ({ ...prev, image: reader.result as string }));
        else setEditingRental(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-[2000] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl relative">
          <div className="text-center mb-8">
            <span className="text-2xl font-black text-blue-900 uppercase tracking-tighter">CYCLAR<span className="text-emerald-500">IX</span> Admin</span>
            <p className="text-slate-500 text-sm mt-2 font-medium">Management Portal</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Access Password</label>
              <input autoFocus type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold" placeholder="Enter password" />
            </div>
            {error && <p className="text-red-600 text-[10px] font-black uppercase tracking-tight text-center">{error}</p>}
            <button type="submit" className="w-full bg-blue-900 text-white py-4 rounded-xl font-black hover:bg-blue-800 transition-all uppercase tracking-widest text-xs shadow-xl cursor-pointer">Enter Portal</button>
            <button onClick={onClose} type="button" className="w-full text-slate-400 text-xs font-black py-2 hover:text-slate-600 transition-colors uppercase tracking-widest cursor-pointer">Back to Website</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-50 overflow-y-auto pb-20">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Admin Control</h1>
            <div className="flex gap-4 mt-4">
              <button 
                onClick={() => setActiveTab('stock')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'stock' ? 'bg-blue-900 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
              >
                Stock Management
              </button>
              <button 
                onClick={() => setActiveTab('rental')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'rental' ? 'bg-blue-900 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}
              >
                Rental Management
              </button>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => {
                if (activeTab === 'stock') setEditingStock({ brand: '', modelName: '', category: 'Laptops', grade: 'A', visibility: 'Show', quantity: 1, location: 'Lohardaga', specs: [] });
                else setEditingRental({ name: '', monthlyRent: 0, deposit: 0, minPeriod: '3 Months', quantity: 1, category: 'Appliances' });
              }}
              className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-black flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg uppercase tracking-widest text-[10px] cursor-pointer"
            >
              <i className="fa-solid fa-plus"></i> Add New
            </button>
            <button onClick={onClose} className="bg-white text-slate-600 border-2 border-slate-200 px-6 py-3 rounded-xl font-black hover:bg-slate-100 transition-all uppercase tracking-widest text-[10px] cursor-pointer">
              Exit Admin
            </button>
          </div>
        </div>

        {activeTab === 'stock' ? (
          <div className="grid gap-4">
            {stockItems.map(item => (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-6 shadow-sm hover:border-blue-900/30 transition-all group">
                <img src={item.image} className="w-16 h-16 rounded-lg object-cover bg-slate-100 border border-slate-100" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{item.brand}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${item.visibility === 'Show' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>{item.visibility}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{item.modelName}</h4>
                  <div className="flex gap-4 text-[10px] text-slate-500 font-medium mt-1">
                    <span className="font-black text-slate-900">₹{item.price?.toLocaleString()}</span>
                    <span>Qty: {item.quantity}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditingStock(item)} className="w-10 h-10 bg-slate-50 text-slate-600 rounded-lg flex items-center justify-center hover:bg-blue-50 cursor-pointer"><i className="fa-solid fa-pen"></i></button>
                  <button onClick={() => saveStock(stockItems.filter(i => i.id !== item.id))} className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-100 cursor-pointer"><i className="fa-solid fa-trash"></i></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            {rentalItems.map(item => (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-6 shadow-sm hover:border-blue-900/30 transition-all group">
                <img src={item.image} className="w-16 h-16 rounded-lg object-cover bg-slate-100 border border-slate-100" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{item.category}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{item.name}</h4>
                  <div className="flex gap-4 text-[10px] text-slate-500 font-medium mt-1">
                    <span className="font-black text-slate-900">₹{item.monthlyRent?.toLocaleString()}/mo</span>
                    <span>Deposit: ₹{item.deposit?.toLocaleString()}</span>
                    <span>Qty: {item.quantity}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditingRental(item)} className="w-10 h-10 bg-slate-50 text-slate-600 rounded-lg flex items-center justify-center hover:bg-blue-50 cursor-pointer"><i className="fa-solid fa-pen"></i></button>
                  <button onClick={() => saveRental(rentalItems.filter(i => i.id !== item.id))} className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-100 cursor-pointer"><i className="fa-solid fa-trash"></i></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Editing Stock Modal */}
        {editingStock && (
          <div className="fixed inset-0 z-[2100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl p-8 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tighter">Edit Stock Item</h2>
              <form onSubmit={handleSaveStock} className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Brand</label>
                  <input required value={editingStock.brand || ''} onChange={e => setEditingStock({...editingStock, brand: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Model Name</label>
                  <input required value={editingStock.modelName || ''} onChange={e => setEditingStock({...editingStock, modelName: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Price (₹)</label>
                  <input type="number" required value={editingStock.price || ''} onChange={e => setEditingStock({...editingStock, price: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Quantity</label>
                  <input type="number" required value={editingStock.quantity || ''} onChange={e => setEditingStock({...editingStock, quantity: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Image</label>
                  <input type="file" onChange={e => handleFileUpload('stock', e)} className="text-[10px] cursor-pointer" />
                </div>
                <div className="sm:col-span-2 flex gap-3 pt-6">
                  <button type="submit" className="flex-1 bg-blue-900 text-white py-5 rounded-2xl font-black uppercase text-xs cursor-pointer">Save Stock</button>
                  <button type="button" onClick={() => setEditingStock(null)} className="flex-1 bg-slate-100 text-slate-600 py-5 rounded-2xl font-black uppercase text-xs cursor-pointer">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Editing Rental Modal */}
        {editingRental && (
          <div className="fixed inset-0 z-[2100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl p-8 rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tighter">Edit Rental Item</h2>
              <form onSubmit={handleSaveRental} className="grid sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Appliance Name</label>
                  <input required value={editingRental.name || ''} onChange={e => setEditingRental({...editingRental, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Monthly Rent (₹)</label>
                  <input type="number" required value={editingRental.monthlyRent || ''} onChange={e => setEditingRental({...editingRental, monthlyRent: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Deposit (₹)</label>
                  <input type="number" required value={editingRental.deposit || ''} onChange={e => setEditingRental({...editingRental, deposit: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Min Period</label>
                  <input required value={editingRental.minPeriod || ''} onChange={e => setEditingRental({...editingRental, minPeriod: e.target.value})} placeholder="e.g. 3 Months" className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Quantity</label>
                  <input type="number" required value={editingRental.quantity || ''} onChange={e => setEditingRental({...editingRental, quantity: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-900 font-bold" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase block mb-2">Image</label>
                  <input type="file" onChange={e => handleFileUpload('rental', e)} className="text-[10px] cursor-pointer" />
                </div>
                <div className="sm:col-span-2 flex gap-3 pt-6">
                  <button type="submit" className="flex-1 bg-blue-900 text-white py-5 rounded-2xl font-black uppercase text-xs cursor-pointer">Save Rental</button>
                  <button type="button" onClick={() => setEditingRental(null)} className="flex-1 bg-slate-100 text-slate-600 py-5 rounded-2xl font-black uppercase text-xs cursor-pointer">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
