import React, { useState } from 'react';
import { Plus, Trash2, Package, TrendingUp, IndianRupee, ShoppingCart, User, MapPin, CreditCard, Check, Settings, Upload, Eye, Cloud, Wifi } from 'lucide-react';
import CloudSyncSettings from './CloudSyncSettings';

export default function OwnerPortal({ shoes, addShoe, deleteShoe, orders, updateOrderStatus, ownerDetails, updateOwnerDetails, syncStatus, syncError, firebaseConfig, onActivateCloudSync, onDeactivateCloudSync }) {
  const [activeSubTab, setActiveSubTab] = useState('dashboard'); // 'dashboard', 'add-shoe', 'inventory', 'orders', 'settings', 'cloud-sync'
  
  // Add Shoe Form State
  const [shoeName, setShoeName] = useState('');
  const [shoeCategory, setShoeCategory] = useState('Sports');
  const [shoeDescription, setShoeDescription] = useState('');
  const [shoePrice, setShoePrice] = useState('');
  const [shoeDiscount, setShoeDiscount] = useState('0');
  const [selectedSizes, setSelectedSizes] = useState([7, 8, 9]);
  const [shoeImage, setShoeImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  // Settings State
  const [settingsAddress, setSettingsAddress] = useState(ownerDetails.address);
  const [settingsUpiId, setSettingsUpiId] = useState(ownerDetails.upiId);
  const [settingsBankName, setSettingsBankName] = useState(ownerDetails.bankName);
  const [settingsAccountNumber, setSettingsAccountNumber] = useState(ownerDetails.accountNumber);
  const [settingsIfscCode, setSettingsIfscCode] = useState(ownerDetails.ifscCode);
  const [settingsSavedMessage, setSettingsSavedMessage] = useState(false);

  // Preset Premium Sneakers to Choose From
  const presetImages = [
    { name: 'Red Venom Sport', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop' },
    { name: 'Volt Active Neon', url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=600&auto=format&fit=crop' },
    { name: 'Tan Comfort Moccasin', url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=600&auto=format&fit=crop' },
    { name: 'Retro Candy Sneaker', url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop' },
    { name: 'Midnight Run Slipon', url: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?q=80&w=600&auto=format&fit=crop' },
    { name: 'Classic Urban HighTop', url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop' }
  ];

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image is too large. Please select an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setShoeImage(reader.result);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePresetSelect = (url) => {
    setShoeImage(url);
    setImagePreview(url);
  };

  const handleSizeToggle = (sz) => {
    if (selectedSizes.includes(sz)) {
      setSelectedSizes(selectedSizes.filter(s => s !== sz));
    } else {
      setSelectedSizes([...selectedSizes, sz].sort((a,b)=>a-b));
    }
  };

  const handleAddShoeSubmit = (e) => {
    e.preventDefault();
    if (!shoeName || !shoeDescription || !shoePrice || !shoeImage) {
      alert("Please fill in all fields and provide/select a shoe photo.");
      return;
    }
    if (selectedSizes.length === 0) {
      alert("Please select at least one shoe size.");
      return;
    }

    const newShoe = {
      name: shoeName,
      category: shoeCategory,
      description: shoeDescription,
      price: Number(shoePrice),
      discount: Number(shoeDiscount),
      sizes: selectedSizes.map(Number),
      image: shoeImage
    };

    addShoe(newShoe);
    
    // Clear fields
    setShoeName('');
    setShoeDescription('');
    setShoePrice('');
    setShoeDiscount('0');
    setShoeImage('');
    setImagePreview('');
    setSelectedSizes([7, 8, 9]);

    alert("Successfully added shoe to active store catalog!");
    setActiveSubTab('inventory');
  };

  const handleSettingsSubmit = (e) => {
    e.preventDefault();
    const updatedProfile = {
      address: settingsAddress,
      upiId: settingsUpiId,
      bankName: settingsBankName,
      accountNumber: settingsAccountNumber,
      ifscCode: settingsIfscCode
    };
    updateOwnerDetails(updatedProfile);
    setSettingsSavedMessage(true);
    setTimeout(() => setSettingsSavedMessage(false), 3000);
  };

  // Dashboard Stats Calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = orders.length;
  const activeProductsCount = shoes.length;
  const averageBasketValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '30px', padding: '20px 0' }}>
      
      {/* Admin Sidebar Navigation */}
      <div className="glass-panel" style={{ padding: '20px', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-light)', marginBottom: '12px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-orange)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px' }}>
            ORESTA OWNER PANEL
          </span>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '4px' }}>Management Suite</h3>
        </div>

        <button 
          onClick={() => setActiveSubTab('dashboard')}
          style={{
            background: activeSubTab === 'dashboard' ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
            color: activeSubTab === 'dashboard' ? 'var(--accent-orange)' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)'
          }}
        >
          📈 Stats Dashboard
        </button>

        <button 
          onClick={() => setActiveSubTab('add-shoe')}
          style={{
            background: activeSubTab === 'add-shoe' ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
            color: activeSubTab === 'add-shoe' ? 'var(--accent-orange)' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)'
          }}
        >
          ➕ Add New Shoe
        </button>

        <button 
          onClick={() => setActiveSubTab('inventory')}
          style={{
            background: activeSubTab === 'inventory' ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
            color: activeSubTab === 'inventory' ? 'var(--accent-orange)' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)'
          }}
        >
          👟 Manage Inventory
        </button>

        <button 
          onClick={() => setActiveSubTab('orders')}
          style={{
            background: activeSubTab === 'orders' ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
            color: activeSubTab === 'orders' ? 'var(--accent-orange)' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)',
            position: 'relative'
          }}
        >
          📦 Customer Orders
          {orders.filter(o => o.status === 'Pending').length > 0 && (
            <span style={{
              position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
              background: 'var(--accent-orange)', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 700
            }}>
              {orders.filter(o => o.status === 'Pending').length} new
            </span>
          )}
        </button>

        <button 
          onClick={() => setActiveSubTab('settings')}
          style={{
            background: activeSubTab === 'settings' ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
            color: activeSubTab === 'settings' ? 'var(--accent-orange)' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)'
          }}
        >
          ⚙️ Shop Credentials
        </button>

        <button 
          onClick={() => setActiveSubTab('cloud-sync')}
          style={{
            background: activeSubTab === 'cloud-sync' ? 'rgba(0, 200, 150, 0.1)' : 'transparent',
            color: activeSubTab === 'cloud-sync' ? '#00c896' : 'var(--text-secondary)',
            border: 'none', textAlign: 'left', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, transition: 'var(--transition-smooth)',
            position: 'relative'
          }}
        >
          🌐 Cloud Sync Settings
          {syncStatus === 'live' && (
            <span style={{
              position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
              width: '8px', height: '8px', borderRadius: '50%', background: '#00c896',
              boxShadow: '0 0 6px #00c896'
            }} />
          )}
        </button>
      </div>

      {/* Main Display Area */}
      <div style={{ minWidth: 0 }}>
        
        {/* STATS DASHBOARD */}
        {activeSubTab === 'dashboard' && (
          <div className="animate-slide-up">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>Business Metrics Analytics</h2>
            
            {/* Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Gross Revenue</span>
                  <IndianRupee size={20} style={{ color: 'var(--accent-orange)' }} />
                </div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>₹{Math.round(totalRevenue).toLocaleString()}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Total booked e-sales payments</p>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Orders Count</span>
                  <ShoppingCart size={20} style={{ color: 'var(--accent-gold)' }} />
                </div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>{totalOrders}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Total client order tickets</p>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Active Catalog</span>
                  <Package size={20} style={{ color: '#00b4d8' }} />
                </div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>{activeProductsCount}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Distinct shoe items listed</p>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Average Cart</span>
                  <TrendingUp size={20} style={{ color: '#2ec4b6' }} />
                </div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>₹{Math.round(averageBasketValue).toLocaleString()}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '6px' }}>Mean gross ticket sizing</p>
              </div>
            </div>

            {/* Quick overview of details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
              {/* Order Status Table */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Recent Order Submissions</h4>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No client orders logged yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {orders.slice(-4).reverse().map((order) => (
                      <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                        <div>
                          <strong style={{ fontSize: '0.9rem', color: '#fff' }}>{order.customerName}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>₹{Math.round(order.totalAmount).toLocaleString()} | {order.items.length} items</span>
                        </div>
                        <span className={`badge-status ${order.status.toLowerCase()}`}>{order.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Owner Credentials Overview */}
              <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Payment Registry Details</h4>
                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Store Physical Address:</span>
                    <strong style={{ color: '#fff' }}>{ownerDetails.address}</strong>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>UPI ID Gateway:</span>
                    <strong style={{ color: 'var(--accent-orange)' }}>{ownerDetails.upiId}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>Bank Destination:</span>
                    <strong style={{ color: '#fff' }}>{ownerDetails.bankName} (Acc: {ownerDetails.accountNumber})</strong>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ADD NEW SHOE FORM */}
        {activeSubTab === 'add-shoe' && (
          <div className="glass-panel animate-slide-up" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={24} style={{ color: 'var(--accent-orange)' }} /> Register New Shoe Design
            </h2>

            <form onSubmit={handleAddShoeSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '24px' }}>
                
                {/* Form fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Shoe Name</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. ORESTA VaporFly Apex" 
                      value={shoeName}
                      onChange={(e) => setShoeName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select 
                      className="form-select" 
                      value={shoeCategory}
                      onChange={(e) => setShoeCategory(e.target.value)}
                    >
                      <option value="Sports">Sports / Athletic</option>
                      <option value="High-Top">High-Top Trainers</option>
                      <option value="Luxury">Luxury Premium Leather</option>
                      <option value="Casual">Casual Streetwear</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Base Price (INR)</label>
                      <input 
                        type="number" 
                        required 
                        min="500" 
                        className="form-input" 
                        placeholder="Price in ₹" 
                        value={shoePrice}
                        onChange={(e) => setShoePrice(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Discount (%)</label>
                      <input 
                        type="number" 
                        min="0" 
                        max="90" 
                        className="form-input" 
                        placeholder="Discount in %" 
                        value={shoeDiscount}
                        onChange={(e) => setShoeDiscount(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Shoe Description</label>
                    <textarea 
                      required 
                      className="form-textarea" 
                      placeholder="Write brief description about design material, sole technology and performance factors..." 
                      value={shoeDescription}
                      onChange={(e) => setShoeDescription(e.target.value)}
                    />
                  </div>

                  {/* Size Checklist */}
                  <div className="form-group">
                    <label className="form-label">Available Sizes (UK)</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {[7, 8, 9, 10, 11].map(sz => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleSizeToggle(sz)}
                          style={{
                            width: '40px', height: '40px', borderRadius: '6px',
                            background: selectedSizes.includes(sz) ? 'var(--accent-orange)' : 'rgba(255,255,255,0.03)',
                            color: '#fff', border: '1px solid',
                            borderColor: selectedSizes.includes(sz) ? 'var(--accent-orange)' : 'var(--border-light)',
                            fontWeight: 700, cursor: 'pointer', transition: 'var(--transition-smooth)'
                          }}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Image Section */}
                <div>
                  <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Product Shoe Image</label>
                  
                  {/* File Selector */}
                  <div style={{
                    border: '1px dashed var(--border-medium)', borderRadius: '8px', padding: '20px',
                    textAlign: 'center', background: 'rgba(0,0,0,0.2)', marginBottom: '20px'
                  }}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id="shoe-img-upload" 
                      style={{ display: 'none' }} 
                      onChange={handleImageFileChange}
                    />
                    <label htmlFor="shoe-img-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Upload size={32} style={{ color: 'var(--accent-orange)' }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Upload Image File from Device</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports JPEG, PNG under 2MB</span>
                    </label>
                  </div>

                  {/* Preset Shoe options */}
                  <div style={{ marginBottom: '20px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                      OR CHOOSE FROM PREMIUM PRESET MODELS
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                      {presetImages.map((pr, index) => (
                        <div 
                          key={index}
                          onClick={() => handlePresetSelect(pr.url)}
                          style={{
                            height: '50px', borderRadius: '4px', overflow: 'hidden', cursor: 'pointer',
                            border: shoeImage === pr.url ? '2px solid var(--accent-orange)' : '1px solid var(--border-light)',
                            transition: 'var(--transition-smooth)'
                          }}
                        >
                          <img src={pr.url} alt={pr.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Image Preview Box */}
                  <div style={{
                    height: '200px', background: '#121216', borderRadius: '8px', border: '1px solid var(--border-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative'
                  }}>
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="Shoe Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'white' }}>
                          Preview Screen
                        </span>
                      </>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No image loaded yet</span>
                    )}
                  </div>
                </div>

              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-primary">
                  Publish Shoe to Store <Plus size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MANAGE INVENTORY / STOCK LIST */}
        {activeSubTab === 'inventory' && (
          <div className="glass-panel animate-slide-up" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '24px' }}>Active Shoe Catalog</h2>
            
            {shoes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Package size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>No shoes listed. Create one in the Add New tab!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {shoes.map((shoe) => {
                  const discountedPrice = shoe.price * (1 - shoe.discount / 100);
                  return (
                    <div 
                      key={shoe.id} 
                      style={{
                        display: 'flex', gap: '20px', alignItems: 'center', padding: '16px',
                        background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '10px',
                        transition: 'var(--transition-smooth)'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'rgba(255,84,0,0.2)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-light)'}
                    >
                      <img src={shoe.image} alt={shoe.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                      
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{shoe.name}</h4>
                          <span className="badge-tag">{shoe.category}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                          {shoe.description}
                        </p>
                        <div style={{ display: 'flex', gap: '15px', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <span>Sizes: <strong>{shoe.sizes.join(', ')}</strong></span>
                          <span>•</span>
                          <span>Original Price: <strong>₹{shoe.price.toLocaleString()}</strong></span>
                          {shoe.discount > 0 && (
                            <>
                              <span>•</span>
                              <span style={{ color: 'var(--accent-gold)' }}>Discount: <strong>{shoe.discount}%</strong></span>
                            </>
                          )}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                        <div>
                          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-orange)' }}>₹{Math.round(discountedPrice).toLocaleString()}</span>
                        </div>
                        <button 
                          className="btn-text" 
                          onClick={() => {
                            if (confirm(`Are you sure you want to remove '${shoe.name}'?`)) {
                              deleteShoe(shoe.id);
                            }
                          }}
                          style={{ padding: '8px', borderRadius: '4px', background: 'rgba(217, 4, 41, 0.08)', color: '#d90429' }}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* CUSTOMER ORDERS LIST */}
        {activeSubTab === 'orders' && (
          <div className="glass-panel animate-slide-up" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '24px' }}>Client Orders Registry</h2>
            
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <ShoppingCart size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>No customer orders have been logged yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {[...orders].reverse().map((order) => (
                  <div 
                    key={order.id} 
                    style={{
                      border: '1px solid var(--border-light)', borderRadius: '12px', padding: '20px',
                      background: 'rgba(255,255,255,0.01)'
                    }}
                  >
                    {/* Order header row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '15px', marginBottom: '15px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TICKET ID</span>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--accent-orange)', fontWeight: 700 }}>#{order.id.toUpperCase()}</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Logged: {new Date(order.date).toLocaleString()}</p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Bill Subtotal</span>
                          <strong style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>₹{Math.round(order.totalAmount).toLocaleString()}</strong>
                        </div>
                        
                        {/* Status update selector */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TRACK STATUS</span>
                          <select 
                            className="form-select"
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#0a0a0c' }}
                          >
                            <option value="Pending">🟡 Pending Verification</option>
                            <option value="Shipped">🔵 Shipped Cargo</option>
                            <option value="Delivered">🟢 Delivered Securely</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Order content detail columns */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                      
                      {/* Products Ordered */}
                      <div>
                        <h5 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>Purchased Stock</h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {order.items.map((item, index) => (
                            <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                              <div style={{ flex: 1 }}>
                                <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>{item.name}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Size (UK): {item.selectedSize} | Qty: {item.quantity}</span>
                              </div>
                              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-orange)' }}>
                                ₹{Math.round(item.price * (1 - item.discount / 100) * item.quantity).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Customer Address Details */}
                      <div style={{ background: 'rgba(0,0,0,0.15)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                        <h5 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <User size={12} style={{ color: 'var(--accent-orange)' }} /> Buyer Account Info
                        </h5>
                        <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '2px' }}>{order.customerName}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Phone contact: <strong>{order.customerPhone}</strong></p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Shipping Destination:</span> <br />
                          {order.customerAddress}
                        </p>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SETTINGS FOR OWN PHYSICAL ADDRESS & BANK/UPI */}
        {activeSubTab === 'settings' && (
          <div className="glass-panel animate-slide-up" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={24} style={{ color: 'var(--accent-orange)' }} /> Shop Credentials Profile
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
              Define the financial destination and origin address that customers see when checkout is performed.
            </p>

            <form onSubmit={handleSettingsSubmit}>
              
              {/* Address Setting */}
              <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={16} style={{ color: 'var(--accent-orange)' }} /> Store Origin Address
                </h3>
                <div className="form-group">
                  <label className="form-label">Physical Address</label>
                  <textarea 
                    required 
                    className="form-textarea" 
                    placeholder="Enter your store / warehouse physical address"
                    value={settingsAddress}
                    onChange={(e) => setSettingsAddress(e.target.value)}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    *This is displayed during checkout and on buyer bills as shipping source address.
                  </span>
                </div>
              </div>

              {/* Bank & UPI Setting */}
              <div style={{ marginBottom: '30px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CreditCard size={16} style={{ color: 'var(--accent-orange)' }} /> Bank & UPI Destination
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group">
                    <label className="form-label">UPI ID Gateway</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. oresta@upi" 
                      value={settingsUpiId}
                      onChange={(e) => setSettingsUpiId(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Destination Bank Name</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. HDFC Bank" 
                      value={settingsBankName}
                      onChange={(e) => setSettingsBankName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Account Number</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. 501002345678" 
                      value={settingsAccountNumber}
                      onChange={(e) => setSettingsAccountNumber(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Bank IFSC Code</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. HDFC0000240" 
                      value={settingsIfscCode}
                      onChange={(e) => setSettingsIfscCode(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '15px' }}>
                {settingsSavedMessage && (
                  <span style={{ color: '#2ec4b6', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Check size={16} /> Profile parameters updated!
                  </span>
                )}
                <button type="submit" className="btn-primary">
                  Save Credentials <Check size={16} />
                </button>
              </div>

            </form>
          </div>
        )}

        {/* CLOUD SYNC SETTINGS */}
        {activeSubTab === 'cloud-sync' && (
          <CloudSyncSettings
            syncStatus={syncStatus}
            syncError={syncError}
            firebaseConfig={firebaseConfig}
            onActivate={onActivateCloudSync}
            onDeactivate={onDeactivateCloudSync}
          />
        )}

      </div>

    </div>
  );
}
