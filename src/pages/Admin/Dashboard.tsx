import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useStore } from '../../store/useStore.js';
import { LogOut, Settings as SettingsIcon, Package, Inbox, Plus, Edit, Trash2 } from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin, logout, settings, setSettings } = useStore();
  const navigate = useNavigate();

  // Product Form State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState<{
    name: string;
    price: string;
    description: string;
    isPublished: boolean;
    images: File[];
    existingImages: string[];
  }>({
    name: '', price: '', description: '', isPublished: true, images: [], existingImages: []
  });

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState({
    websiteTitle: settings?.websiteTitle || '',
    adminEmail: settings?.adminEmail || '',
    adminPhone: settings?.adminPhone || '',
    adminName: admin?.name || '',
    logo: null as File | null,
    heroSubtitle: settings?.heroSubtitle || '',
    heroTitle: settings?.heroTitle || '',
    heroButton: settings?.heroButton || '',
    featuredTitle: settings?.featuredTitle || '',
    featuredDescription: settings?.featuredDescription || '',
    collectionTitle: settings?.collectionTitle || '',
    collectionDescription: settings?.collectionDescription || '',
    aboutTitle: settings?.aboutTitle || '',
    aboutSubtitle: settings?.aboutSubtitle || '',
    aboutStory: settings?.aboutStory || '',
    aboutPhilosophyTitle: settings?.aboutPhilosophyTitle || '',
    aboutPhilosophyText: settings?.aboutPhilosophyText || '',
    aboutProcessTitle: settings?.aboutProcessTitle || '',
    aboutProcessText: settings?.aboutProcessText || '',
    atelierAddress: settings?.atelierAddress || '',
    instagramUsername: settings?.instagramUsername || '',
    websiteDescription: settings?.websiteDescription || '',
    formspreeKey: settings?.formspreeKey || ''
  });

  const [message, setMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    if (settings) {
      setSettingsForm(prev => ({
        ...prev,
        websiteTitle: settings.websiteTitle || '',
        adminEmail: settings.adminEmail || '',
        adminPhone: settings.adminPhone || '',
        adminName: admin?.name || prev.adminName,
        heroSubtitle: settings.heroSubtitle || 'Bespoke Metal Craft',
        heroTitle: settings.heroTitle || 'Where Metal Meets Mastery',
        heroButton: settings.heroButton || 'Explore Collection',
        featuredTitle: settings.featuredTitle || 'Featured Works',
        featuredDescription:
          settings.featuredDescription ||
          'Explore our latest agricultural innovations, engineered with precision and built to transform modern farming.',
        collectionTitle: settings.collectionTitle || 'The Collection',
        collectionDescription: settings.collectionDescription || 'Browse our complete range of precision-engineered agricultural machinery and smart farming solutions. Every product is built with rugged durability, advanced engineering, and uncompromising attention to performance.',
        aboutTitle: settings.aboutTitle || 'The Atelier',
        aboutSubtitle: settings.aboutSubtitle || 'Forging the Future of Agriculture',
        aboutStory:
          settings.aboutStory ||
          'VALLERY AgriWorks was founded on a singular vision: to redefine modern agriculture through precision-engineered machinery and innovative rural technologies. Our workshop combines rugged fabrication expertise with advanced engineering to create durable solutions built for the future of farming.\n\nEvery machine that leaves our facility reflects our commitment to performance, reliability, and craftsmanship. We don’t simply manufacture equipment; we engineer tools that empower farmers, increase productivity, and withstand real-world agricultural demands.\n\nFrom smart farming systems and custom agricultural machinery to heavy-duty field equipment and next-generation rural mobility solutions, our work is defined by uncompromising durability, functional innovation, and a bold engineering identity.',
        aboutPhilosophyTitle: settings.aboutPhilosophyTitle || 'Our Philosophy',
        aboutPhilosophyText:
          settings.aboutPhilosophyText ||
          'We believe that true luxury lies in the details. The weight of a handle, the patina of aged brass, the perfect weld—these are the elements that transform the ordinary into the extraordinary.',
        aboutProcessTitle: settings.aboutProcessTitle || 'Our Process',
        aboutProcessText:
          settings.aboutProcessText ||
          'Each project begins with a dialogue. We work closely with our clients to understand their vision, translating concepts into detailed designs before our master craftsmen bring them to life.',
        atelierAddress: settings.atelierAddress || 'Kanniyakumari\nTamil Nadu\nIndia',
        instagramUsername: settings.instagramUsername || '@vallery_studio.lab',
        websiteDescription: settings.websiteDescription || 'Crafting innovative agricultural machinery and smart farming solutions with uncompromising durability and precision engineering.',
        formspreeKey: settings.formspreeKey || ''
      }));
    }
  }, [settings, admin]);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
      return;
    }
    fetchData();
  }, [admin, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      if (activeTab === 'products') {
        const res = await axios.get('/api/products/admin', config);
        setProducts(res.data);
      } else if (activeTab === 'requests') {
        const res = await axios.get('/api/requests', config);
        setRequests(res.data);
      }
    } catch (error) {
      console.error('Failed to fetch data');
      if ((error as any).response?.status === 401) {
        logout();
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  // Product Handlers
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('name', productForm.name);
    formData.append('price', productForm.price);
    formData.append('description', productForm.description);
    formData.append('isPublished', productForm.isPublished.toString());
    
    // Append new images
    productForm.images.forEach((file) => {
      formData.append('images', file);
    });

    // Append existing images if editing
    if (editingProduct) {
      formData.append('existingImages', JSON.stringify(productForm.existingImages));
    }

    try {
      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct._id}`, formData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post('/api/products', formData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductForm({ name: '', price: '', description: '', isPublished: true, images: [], existingImages: [] });
      fetchData();
      showMessage('Product saved successfully');
    } catch (error) {
      showMessage('Failed to save product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
      showMessage('Product deleted successfully');
      setProductToDelete(null);
    } catch (error) {
      showMessage('Failed to delete product', 'error');
      setProductToDelete(null);
    }
  };

  // Settings Handler
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('websiteTitle', settingsForm.websiteTitle);
    formData.append('adminEmail', settingsForm.adminEmail);
    formData.append('adminPhone', settingsForm.adminPhone);
    formData.append('adminName', settingsForm.adminName);
    formData.append('heroSubtitle', settingsForm.heroSubtitle);
    formData.append('heroTitle', settingsForm.heroTitle);
    formData.append('heroButton', settingsForm.heroButton);
    formData.append('featuredTitle', settingsForm.featuredTitle);
    formData.append('featuredDescription', settingsForm.featuredDescription);
    formData.append('collectionTitle', settingsForm.collectionTitle);
    formData.append('collectionDescription', settingsForm.collectionDescription);
    formData.append('aboutTitle', settingsForm.aboutTitle);
    formData.append('aboutSubtitle', settingsForm.aboutSubtitle);
    formData.append('aboutStory', settingsForm.aboutStory);
    formData.append('aboutPhilosophyTitle', settingsForm.aboutPhilosophyTitle);
    formData.append('aboutPhilosophyText', settingsForm.aboutPhilosophyText);
    formData.append('aboutProcessTitle', settingsForm.aboutProcessTitle);
    formData.append('aboutProcessText', settingsForm.aboutProcessText);
    formData.append('atelierAddress', settingsForm.atelierAddress);
    formData.append('instagramUsername', settingsForm.instagramUsername);
    formData.append('websiteDescription', settingsForm.websiteDescription);
    formData.append('formspreeKey', settingsForm.formspreeKey);
    if (settingsForm.logo) {
      formData.append('logo', settingsForm.logo);
    }

    try {
      const res = await axios.put('/api/settings', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setSettings(res.data);
      if (res.data.warning === 'DATABASE_COLUMNS_MISSING') {
        const cols = res.data.missingColumns?.length ? ` (${res.data.missingColumns.join(', ')})` : '';
        showMessage(`Settings saved! Run SQL query in Supabase to sync missing columns${cols}.`, 'error');
      } else {
        showMessage('Settings updated successfully');
      }
    } catch (error) {
      showMessage('Failed to update settings', 'error');
    }
  };

  // Request Status Handler
  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/requests/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
      showMessage('Status updated successfully');
    } catch (error) {
      showMessage('Failed to update status', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col md:flex-row pt-20">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-[#1a1a1a] border-b md:border-b-0 md:border-r border-white/10 flex flex-col shrink-0">
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between md:block">
          <div>
            <h2 className="text-lg sm:text-xl font-serif text-white mb-0.5 md:mb-1">Admin Panel</h2>
            <p className="text-xs text-white/50 uppercase tracking-widest">Welcome, {admin?.name}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="md:hidden flex items-center px-3 py-2 text-xs text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <LogOut size={16} className="mr-1.5" /> Sign Out
          </button>
        </div>
        <nav className="flex md:flex-col flex-1 p-2 sm:p-4 gap-2 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex-1 md:flex-none md:w-full flex items-center justify-center md:justify-start px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-colors whitespace-nowrap ${activeTab === 'products' ? 'bg-[#c5a059] text-black font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
          >
            <Package size={18} className="mr-2 md:mr-3 shrink-0" /> Products
          </button>
          <button 
            onClick={() => setActiveTab('requests')}
            className={`flex-1 md:flex-none md:w-full flex items-center justify-center md:justify-start px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-colors whitespace-nowrap ${activeTab === 'requests' ? 'bg-[#c5a059] text-black font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
          >
            <Inbox size={18} className="mr-2 md:mr-3 shrink-0" /> Requests
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex-1 md:flex-none md:w-full flex items-center justify-center md:justify-start px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'bg-[#c5a059] text-black font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
          >
            <SettingsIcon size={18} className="mr-2 md:mr-3 shrink-0" /> Settings
          </button>
        </nav>
        <div className="hidden md:block p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <LogOut size={18} className="mr-3" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto relative">
        {message && (
          <div className={`fixed top-24 left-4 right-4 sm:left-auto sm:right-8 sm:max-w-md px-5 py-3 rounded-lg shadow-lg z-50 transition-all text-sm ${
            message.type === 'success' ? 'bg-green-950/90 text-green-200 border border-green-500/50' : 'bg-red-950/90 text-red-200 border border-red-500/50'
          }`}>
            {message.text}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#c5a059]"></div>
          </div>
        ) : (
          <>
            {/* Products Tab */}
            {activeTab === 'products' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 md:mb-8">
                  <h1 className="text-2xl sm:text-3xl font-serif text-white">Product Management</h1>
                  <button 
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({ name: '', price: '', description: '', isPublished: true, images: [], existingImages: [] });
                      setIsProductModalOpen(true);
                    }}
                    className="flex items-center justify-center bg-[#c5a059] text-black px-4 py-2.5 rounded-lg text-sm uppercase tracking-widest font-medium hover:bg-white transition-colors w-full sm:w-auto"
                  >
                    <Plus size={16} className="mr-2" /> Add Product
                  </button>
                </div>

                {/* Mobile Product Cards */}
                <div className="grid gap-4 md:hidden">
                  {products.map((product: any) => (
                    <div key={product._id} className="bg-[#1a1a1a] p-4 rounded-xl border border-white/10 flex items-center gap-4">
                      <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{product.name}</h3>
                        <p className="text-sm text-[#c5a059] mt-0.5">₹{product.price}</p>
                        <span className={`inline-block mt-1.5 px-2 py-0.5 rounded text-xs ${product.isPublished ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                          {product.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <button 
                          onClick={() => {
                            setEditingProduct(product);
                            setProductForm({
                              name: product.name,
                              price: product.price.toString(),
                              description: product.description,
                              isPublished: product.isPublished,
                              images: [],
                              existingImages: product.imageUrls || [product.imageUrl]
                            });
                            setIsProductModalOpen(true);
                          }}
                          aria-label="Edit product"
                          className="p-2 text-white/60 hover:text-[#c5a059] bg-black/30 rounded-lg transition-colors"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => setProductToDelete(product._id)}
                          aria-label="Delete product"
                          className="p-2 text-white/60 hover:text-red-400 bg-black/30 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Product Table */}
                <div className="hidden md:block bg-[#1a1a1a] rounded-2xl border border-white/10 overflow-x-auto">
                  <table className="w-full text-left text-sm text-white/70">
                    <thead className="text-xs uppercase tracking-widest bg-black/50 text-white/50 border-b border-white/10">
                      <tr>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product: any) => (
                        <tr key={product._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 flex items-center">
                            <img src={product.imageUrl} alt={product.name} className="w-12 h-12 object-cover rounded-md mr-4" />
                            <span className="font-medium text-white">{product.name}</span>
                          </td>
                          <td className="px-6 py-4">₹{product.price}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs ${product.isPublished ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                              {product.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => {
                                setEditingProduct(product);
                                setProductForm({
                                  name: product.name,
                                  price: product.price.toString(),
                                  description: product.description,
                                  isPublished: product.isPublished,
                                  images: [],
                                  existingImages: product.imageUrls || [product.imageUrl]
                                });
                                setIsProductModalOpen(true);
                              }}
                              className="text-white/50 hover:text-[#c5a059] mr-3 transition-colors"
                            >
                              <Edit size={18} />
                            </button>
                            <button 
                              onClick={() => setProductToDelete(product._id)}
                              className="text-white/50 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Requests Tab */}
            {activeTab === 'requests' && (
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif text-white mb-6 md:mb-8">Customer Requests</h1>
                <div className="grid gap-6">
                  {requests.map((req: any) => (
                    <div key={req._id} className="bg-[#1a1a1a] p-4 sm:p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row gap-6">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                          <div className="min-w-0">
                            <h3 className="text-xl font-serif text-white">{req.customerName}</h3>
                            <p className="text-sm text-white/50">
                              {req.createdAt || req.created_at ? new Date(req.createdAt || req.created_at).toLocaleString() : 'No date available'}
                            </p>
                          </div>
                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateStatus(req._id, e.target.value)}
                            className={`bg-black/50 border border-white/10 rounded px-3 py-1.5 text-xs uppercase tracking-widest focus:outline-none ${
                              req.status === 'pending' ? 'text-yellow-400' : req.status === 'contacted' ? 'text-blue-400' : 'text-green-400'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="completed">Resolved</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-white/70 mb-4">
                          <div className="break-all"><strong className="text-white/40 uppercase tracking-widest text-xs block mb-1">Email</strong> {req.email}</div>
                          <div><strong className="text-white/40 uppercase tracking-widest text-xs block mb-1">Phone</strong> {req.phoneNumber}</div>
                          <div className="sm:col-span-2"><strong className="text-white/40 uppercase tracking-widest text-xs block mb-1">Address</strong> {req.address}</div>
                        </div>
                        {req.message && (
                          <div className="bg-black/30 p-4 rounded-lg border border-white/5">
                            <strong className="text-white/40 uppercase tracking-widest text-xs block mb-2">Message</strong>
                            <p className="text-sm text-white/80">{req.message}</p>
                          </div>
                        )}
                      </div>
                      <div className="w-full md:w-48 bg-black/30 p-4 rounded-xl border border-white/5 flex flex-col items-center justify-center text-center">
                        <img src={req.product?.imageUrl} alt={req.product?.name} className="w-20 h-20 object-cover rounded-lg mb-3" />
                        <p className="text-sm font-medium text-white line-clamp-2">{req.product?.name}</p>
                        <p className="text-xs text-[#c5a059] mt-1">₹{req.product?.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="max-w-2xl">
                <h1 className="text-2xl sm:text-3xl font-serif text-white mb-6 md:mb-8">Website Settings</h1>
                <form onSubmit={handleSettingsSubmit} className="bg-[#1a1a1a] p-5 sm:p-8 rounded-2xl border border-white/10 space-y-6">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Website Title</label>
                    <input
                      type="text"
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                      value={settingsForm.websiteTitle}
                      onChange={(e) => setSettingsForm({ ...settingsForm, websiteTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Website Description / Footer Text</label>
                    <textarea
                      rows={3}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                      value={settingsForm.websiteDescription}
                      onChange={(e) => setSettingsForm({ ...settingsForm, websiteDescription: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Admin Name</label>
                    <input
                      type="text"
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                      value={settingsForm.adminName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, adminName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Admin Email</label>
                      <input
                        type="email"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.adminEmail}
                        onChange={(e) => setSettingsForm({ ...settingsForm, adminEmail: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Admin Phone (WhatsApp)</label>
                      <input
                        type="tel"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.adminPhone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, adminPhone: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="text-lg font-serif text-[#c5a059]">Contact & Social Settings</h3>
                    
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Atelier Address</label>
                      <textarea
                        rows={3}
                        placeholder="e.g. Kanniyakumari&#10;Tamil Nadu&#10;India"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                        value={settingsForm.atelierAddress}
                        onChange={(e) => setSettingsForm({ ...settingsForm, atelierAddress: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Instagram Username / Social Link</label>
                      <input
                        type="text"
                        placeholder="e.g. @vallery_studio.lab"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.instagramUsername}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagramUsername: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Formspree Form ID (for Contact Requests)</label>
                      <input
                        type="text"
                        placeholder="e.g. xoqgkyyv"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.formspreeKey}
                        onChange={(e) => setSettingsForm({ ...settingsForm, formspreeKey: e.target.value })}
                      />
                      <p className="text-xs text-white/40 mt-1">Create a form on Formspree and paste the form ID here to receive customer inquiry notification emails dynamically.</p>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="text-lg font-serif text-[#c5a059]">Homepage Hero Settings</h3>
                    
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Hero Gold Subtitle</label>
                      <input
                        type="text"
                        placeholder="e.g. Bespoke Metal Craft"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.heroSubtitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Hero Main Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Where Metal Meets Mastery"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.heroTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Hero Button Text</label>
                      <input
                        type="text"
                        placeholder="e.g. Explore Collection"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.heroButton}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroButton: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="text-lg font-serif text-[#c5a059]">Featured Works Section</h3>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Featured Section Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Featured Works"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.featuredTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, featuredTitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Featured Section Description</label>
                      <textarea
                        rows={3}
                        placeholder="Explore our latest agricultural innovations, engineered with precision and built to transform modern farming."
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                        value={settingsForm.featuredDescription}
                        onChange={(e) => setSettingsForm({ ...settingsForm, featuredDescription: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="text-lg font-serif text-[#c5a059]">Collection Page Settings</h3>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Collection Title</label>
                      <input
                        type="text"
                        placeholder="e.g. The Collection"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.collectionTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, collectionTitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Collection Description</label>
                      <textarea
                        rows={3}
                        placeholder="Browse our complete range of precision-engineered agricultural machinery and smart farming solutions..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                        value={settingsForm.collectionDescription}
                        onChange={(e) => setSettingsForm({ ...settingsForm, collectionDescription: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6 space-y-6">
                    <h3 className="text-lg font-serif text-[#c5a059]">About Page Settings</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">About Title</label>
                        <input
                          type="text"
                          placeholder="e.g. The Atelier"
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                          value={settingsForm.aboutTitle}
                          onChange={(e) => setSettingsForm({ ...settingsForm, aboutTitle: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">About Subtitle</label>
                        <input
                          type="text"
                          placeholder="e.g. Forging the Future of Agriculture"
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                          value={settingsForm.aboutSubtitle}
                          onChange={(e) => setSettingsForm({ ...settingsForm, aboutSubtitle: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">About Story Paragraphs (separate paragraphs with a blank line)</label>
                      <textarea
                        rows={7}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                        value={settingsForm.aboutStory}
                        onChange={(e) => setSettingsForm({ ...settingsForm, aboutStory: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Philosophy Card Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Our Philosophy"
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                            value={settingsForm.aboutPhilosophyTitle}
                            onChange={(e) => setSettingsForm({ ...settingsForm, aboutPhilosophyTitle: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Philosophy Card Text</label>
                          <textarea
                            rows={4}
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                            value={settingsForm.aboutPhilosophyText}
                            onChange={(e) => setSettingsForm({ ...settingsForm, aboutPhilosophyText: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Process Card Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Our Process"
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                            value={settingsForm.aboutProcessTitle}
                            onChange={(e) => setSettingsForm({ ...settingsForm, aboutProcessTitle: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Process Card Text</label>
                          <textarea
                            rows={4}
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                            value={settingsForm.aboutProcessText}
                            onChange={(e) => setSettingsForm({ ...settingsForm, aboutProcessText: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Website Logo</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                      onChange={(e) => setSettingsForm({ ...settingsForm, logo: e.target.files?.[0] || null })}
                    />
                    {settings?.logoUrl && !settingsForm.logo && (
                      <img src={settings.logoUrl} alt="Current Logo" className="mt-4 h-12 object-contain" />
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#c5a059] text-black font-medium py-4 rounded-lg uppercase tracking-widest hover:bg-white transition-colors"
                  >
                    Save Settings
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-md p-8 text-center">
            <h2 className="text-2xl font-serif text-white mb-4">Delete Product</h2>
            <p className="text-white/70 mb-8">Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-6 py-3 rounded-lg text-white/60 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteProduct(productToDelete)}
                className="px-6 py-3 bg-red-500/20 text-red-500 font-medium rounded-lg hover:bg-red-500 hover:text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-8">
            <h2 className="text-2xl font-serif text-white mb-6">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Product Name</label>
                  <input
                    required
                    type="text"
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Price (₹)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059]"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Description</label>
                <textarea
                  required
                  rows={4}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#c5a059] resize-none"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-white/60 mb-3">Product Images</label>
                
                {/* Image Previews Grid */}
                {(productForm.existingImages.length > 0 || productForm.images.length > 0) && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
                    {/* Existing Images */}
                    {productForm.existingImages.map((url, idx) => (
                      <div key={`existing-${idx}`} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group">
                        <img src={url} alt={`Existing ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            setProductForm({
                              ...productForm,
                              existingImages: productForm.existingImages.filter((_, i) => i !== idx)
                            });
                          }}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                        >
                          <span className="bg-red-500/80 text-white px-2 py-1 rounded text-xs font-semibold tracking-wider hover:bg-red-600 transition-colors">
                            REMOVE
                          </span>
                        </button>
                      </div>
                    ))}

                    {/* New Selected Images */}
                    {productForm.images.map((file, idx) => {
                      const url = URL.createObjectURL(file);
                      return (
                        <div key={`new-${idx}`} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group">
                          <img src={url} alt={`New Preview ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setProductForm({
                                ...productForm,
                                images: productForm.images.filter((_, i) => i !== idx)
                              });
                            }}
                            className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                          >
                            <span className="bg-red-500/80 text-white px-2 py-1 rounded text-xs font-semibold tracking-wider hover:bg-red-600 transition-colors">
                              REMOVE
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Upload Button Area */}
                <div className="relative border-2 border-dashed border-white/10 hover:border-[#c5a059] rounded-xl p-8 text-center cursor-pointer transition-all bg-black/20 group">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    required={!editingProduct && productForm.images.length === 0 && productForm.existingImages.length === 0}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const selectedFiles = Array.from(e.target.files || []);
                      setProductForm({
                        ...productForm,
                        images: [...productForm.images, ...selectedFiles]
                      });
                    }}
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Plus size={28} className="text-white/40 group-hover:text-[#c5a059] transition-colors" />
                    <p className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">
                      Upload Multiple Images
                    </p>
                    <p className="text-xs text-white/40">
                      Select one or more images for the product gallery
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center mt-4">
                <input
                  type="checkbox"
                  id="isPublished"
                  className="mr-2 accent-[#c5a059]"
                  checked={productForm.isPublished}
                  onChange={(e) => setProductForm({ ...productForm, isPublished: e.target.checked })}
                />
                <label htmlFor="isPublished" className="text-sm text-white/80">Publish immediately</label>
              </div>
              <div className="flex justify-end gap-4 mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setIsProductModalOpen(false);
                    setEditingProduct(null);
                    setProductForm({ name: '', price: '', description: '', isPublished: true, images: [], existingImages: [] });
                  }}
                  className="px-6 py-3 rounded-lg text-white/60 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#c5a059] text-black font-medium rounded-lg uppercase tracking-widest hover:bg-white transition-colors"
                >
                  {editingProduct ? 'Update' : 'Create'} Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
