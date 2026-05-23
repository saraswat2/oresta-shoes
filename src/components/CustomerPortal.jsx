import React, { useState } from 'react';
import { Search, SlidersHorizontal, ShoppingBag, X, Check, ArrowRight, MapPin, CreditCard, ClipboardList, Info, Star } from 'lucide-react';

export default function CustomerPortal({ shoes, cart, addToCart, removeFromCart, updateCartQuantity, clearCart, placeOrder, ownerDetails, customerOrders }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState('All');
  const [maxPriceFilter, setMaxPriceFilter] = useState(15000);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('store'); // 'store' or 'orders'
  
  // Checkout Form State
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(null);

  const categories = ['All', 'Sports', 'High-Top', 'Luxury', 'Casual'];
  const sizes = [7, 8, 9, 10, 11];

  // Filter shoes
  const filteredShoes = shoes.filter(shoe => {
    const matchesSearch = shoe.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          shoe.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || shoe.category === selectedCategory;
    const matchesSize = selectedSizeFilter === 'All' || shoe.sizes.map(Number).includes(Number(selectedSizeFilter));
    
    // Calculate final price after discount
    const finalPrice = shoe.price * (1 - shoe.discount / 100);
    const matchesPrice = finalPrice <= maxPriceFilter;

    return matchesSearch && matchesCategory && matchesSize && matchesPrice;
  });

  const cartTotal = cart.reduce((sum, item) => {
    const finalPrice = item.price * (1 - item.discount / 100);
    return sum + finalPrice * item.quantity;
  }, 0);

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!checkoutName || !checkoutPhone || !checkoutAddress) {
      alert("Please fill in all details.");
      return;
    }
    
    const newOrder = {
      customerName: checkoutName,
      customerPhone: checkoutPhone,
      customerAddress: checkoutAddress,
      items: [...cart],
      totalAmount: cartTotal,
    };
    
    const placedOrder = placeOrder(newOrder);
    setOrderPlacedSuccess(placedOrder);
    clearCart();
    
    // Reset Form
    setCheckoutName('');
    setCheckoutPhone('');
    setCheckoutAddress('');
  };

  const closeCheckoutAndSuccess = () => {
    setIsCheckoutOpen(false);
    setOrderPlacedSuccess(null);
    setIsCartOpen(false);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '20px 0' }}>
      {/* Store Navigation Subheader */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.5px' }}>
            {activeTab === 'store' ? 'DISCOVER EXCELLENCE' : 'YOUR BOOKED ORDERS'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {activeTab === 'store' ? 'Premium handcrafting & performance shoes by ORESTA' : 'Track the live delivery status of your ORESTA orders'}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            className={`btn-secondary ${activeTab === 'store' ? 'active-tab' : ''}`}
            onClick={() => setActiveTab('store')}
            style={{ 
              borderColor: activeTab === 'store' ? 'var(--accent-orange)' : 'var(--border-light)',
              background: activeTab === 'store' ? 'rgba(255, 84, 0, 0.1)' : 'transparent',
              color: activeTab === 'store' ? 'var(--accent-orange)' : 'var(--text-primary)'
            }}
          >
            <ShoppingBag size={18} /> Shop Store
          </button>
          
          <button 
            className={`btn-secondary`}
            onClick={() => setActiveTab('orders')}
            style={{ 
              borderColor: activeTab === 'orders' ? 'var(--accent-orange)' : 'var(--border-light)',
              background: activeTab === 'orders' ? 'rgba(255, 84, 0, 0.1)' : 'transparent',
              color: activeTab === 'orders' ? 'var(--accent-orange)' : 'var(--text-primary)',
              position: 'relative'
            }}
          >
            <ClipboardList size={18} /> My Orders
            {customerOrders.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                background: 'var(--accent-orange)',
                color: 'white',
                fontSize: '0.7rem',
                padding: '2px 6px',
                borderRadius: '10px',
                fontWeight: 700
              }}>
                {customerOrders.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'store' ? (
        <>
          {/* Stunning Nike-Style Hero Slide */}
          <div className="hero-slider glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="hero-slide">
              <div style={{ maxWidth: '500px', zIndex: 2 }}>
                <span className="badge-tag" style={{ marginBottom: '15px', display: 'inline-block' }}>New Release Season</span>
                <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '15px', color: '#fff' }}>
                  ORESTA <span style={{ color: 'var(--accent-orange)' }}>VAPOR</span> FORCE
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', lineHeight: 1.6 }}>
                  Built for athletes. Redefined for comfort. Feel the high-octane energy of our responsive foam cushioning technology. Available in limited batches.
                </p>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <button 
                    className="btn-primary" 
                    onClick={() => {
                      const topProduct = shoes.find(s => s.category === 'Sports') || shoes[0];
                      if (topProduct) {
                        setSelectedProduct(topProduct);
                        setSelectedSize(topProduct.sizes[0]);
                      }
                    }}
                  >
                    Examine Now <ArrowRight size={18} />
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-gold)' }}>
                    <Star size={16} fill="var(--accent-gold)" />
                    <span style={{ fontWeight: 600, color: '#fff' }}>4.9</span>
                    <span style={{ color: 'var(--text-muted)' }}>(142 reviews)</span>
                  </div>
                </div>
              </div>
              <img 
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop" 
                alt="Orange Sneaker Showcase" 
                className="hero-bg-image animate-float"
              />
            </div>
          </div>

          {/* Main Shopping Layout */}
          <div className="products-layout">
            
            {/* Filter Sidebar */}
            <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid var(--border-light)' }}>
                <SlidersHorizontal size={18} style={{ color: 'var(--accent-orange)' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Filter Catalog</h3>
              </div>

              {/* Live Search */}
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label">Search</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Search Oresta shoes..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%', paddingLeft: '40px' }}
                  />
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
              </div>

              {/* Categories */}
              <div style={{ marginBottom: '25px' }}>
                <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>Category</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        background: selectedCategory === cat ? 'rgba(255, 84, 0, 0.12)' : 'transparent',
                        color: selectedCategory === cat ? 'var(--accent-orange)' : 'var(--text-secondary)',
                        border: 'none',
                        textAlign: 'left',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontWeight: selectedCategory === cat ? 600 : 400,
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sizes Filter */}
              <div style={{ marginBottom: '25px' }}>
                <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>Shoe Size (UK)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                  <button
                    onClick={() => setSelectedSizeFilter('All')}
                    style={{
                      gridColumn: 'span 5',
                      background: selectedSizeFilter === 'All' ? 'rgba(255, 84, 0, 0.12)' : 'rgba(255,255,255,0.03)',
                      color: selectedSizeFilter === 'All' ? 'var(--accent-orange)' : 'var(--text-primary)',
                      border: '1px solid',
                      borderColor: selectedSizeFilter === 'All' ? 'var(--accent-orange)' : 'var(--border-light)',
                      borderRadius: '6px',
                      padding: '6px 0',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}
                  >
                    All Sizes
                  </button>
                  {sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSizeFilter(sz)}
                      style={{
                        background: Number(selectedSizeFilter) === sz ? 'rgba(255, 84, 0, 0.12)' : 'rgba(255,255,255,0.03)',
                        color: Number(selectedSizeFilter) === sz ? 'var(--accent-orange)' : 'var(--text-primary)',
                        border: '1px solid',
                        borderColor: Number(selectedSizeFilter) === sz ? 'var(--accent-orange)' : 'var(--border-light)',
                        borderRadius: '6px',
                        padding: '8px 0',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label className="form-label">Max Price</label>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-orange)' }}>₹{maxPriceFilter.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="2000" 
                  max="15000" 
                  step="500"
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent-orange)', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>₹2,000</span>
                  <span>₹15,000</span>
                </div>
              </div>

            </div>

            {/* Catalog Grid */}
            <div>
              {filteredShoes.length === 0 ? (
                <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
                  <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 600, marginBottom: '8px' }}>No Shoes Found</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters or search keywords.</p>
                </div>
              ) : (
                <div className="products-grid">
                  {filteredShoes.map((shoe) => {
                    const finalPrice = shoe.price * (1 - shoe.discount / 100);
                    return (
                      <div 
                        key={shoe.id} 
                        className="glass-card animate-slide-up" 
                        onClick={() => {
                          setSelectedProduct(shoe);
                          setSelectedSize(shoe.sizes[0]);
                        }}
                        style={{ cursor: 'pointer', overflow: 'hidden', padding: 0 }}
                      >
                        <div style={{ position: 'relative', background: '#121216', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <img 
                            src={shoe.image} 
                            alt={shoe.name} 
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: 'cover',
                              transition: 'transform 0.5s ease'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                          />
                          {shoe.discount > 0 && (
                            <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 2 }}>
                              <span className="badge-discount">-{shoe.discount}% OFF</span>
                            </div>
                          )}
                          <div style={{ position: 'absolute', bottom: '10px', left: '10px' }}>
                            <span className="badge-tag">{shoe.category}</span>
                          </div>
                        </div>

                        <div style={{ padding: '16px' }}>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {shoe.name}
                          </h4>
                          <p style={{ 
                            color: 'var(--text-secondary)', 
                            fontSize: '0.8rem', 
                            lineHeight: 1.4, 
                            height: '36px', 
                            overflow: 'hidden', 
                            marginBottom: '12px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical'
                          }}>
                            {shoe.description}
                          </p>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-orange)' }}>₹{Math.round(finalPrice).toLocaleString()}</span>
                                {shoe.discount > 0 && (
                                  <span style={{ fontSize: '0.85rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>₹{shoe.price.toLocaleString()}</span>
                                )}
                              </div>
                            </div>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                              Sizes: {shoe.sizes.join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </>
      ) : (
        /* Orders Tab for Customer */
        <div className="animate-slide-up">
          {customerOrders.length === 0 ? (
            <div className="glass-panel" style={{ padding: '80px', textAlign: 'center' }}>
              <ClipboardList size={60} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '10px' }}>No Booked Orders Yet</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 25px' }}>
                Your order queue is currently empty. Explore the ORESTA collection and secure your premium pair today.
              </p>
              <button className="btn-primary" onClick={() => setActiveTab('store')}>Browse Collection</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {customerOrders.map((order) => (
                <div key={order.id} className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', marginBottom: '16px' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Order ID</span>
                      <h4 style={{ fontFamily: 'monospace', fontSize: '1.05rem', color: 'var(--accent-orange)', fontWeight: 700 }}>#{order.id.substring(0, 8).toUpperCase()}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Date: {new Date(order.date).toLocaleDateString()} at {new Date(order.date).toLocaleTimeString()}</p>
                    </div>

                    <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Total Paid</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>₹{Math.round(order.totalAmount).toLocaleString()}</span>
                      </div>
                      <span className={`badge-status ${order.status.toLowerCase()}`}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }}></span>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                    {/* Items List */}
                    <div>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Items</h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {order.items.map((item, idx) => {
                          const finalPrice = item.price * (1 - item.discount / 100);
                          return (
                            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                              <img src={item.image} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }} />
                              <div style={{ flex: 1 }}>
                                <h6 style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.name}</h6>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Size (UK): {item.selectedSize} | Qty: {item.quantity}</p>
                              </div>
                              <span style={{ fontWeight: 700, color: 'var(--accent-orange)', fontSize: '0.95rem' }}>₹{Math.round(finalPrice * item.quantity).toLocaleString()}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Delivery & Shipping Owner Address Info */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={14} style={{ color: 'var(--accent-orange)' }} /> Delivery Details
                      </h5>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>Recipient: {order.customerName}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>Phone: {order.customerPhone}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}><span style={{ color: 'var(--text-muted)' }}>Shipping To:</span> {order.customerAddress}</p>
                      
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                        <Info size={16} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                        <span>
                          Shipped from: <strong>{ownerDetails.address}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', zIndex: 2000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }} onClick={() => setSelectedProduct(null)}>
          <div
            className="animate-slide-up"
            style={{
              width: '100%', maxWidth: '860px', borderRadius: '20px', overflow: 'hidden',
              background: 'linear-gradient(145deg, #16161c, #1e1e26)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,84,0,0.08)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* TOP BAR with close button — always visible */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 20px',
              background: 'rgba(0,0,0,0.4)',
              borderBottom: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="badge-tag">{selectedProduct.category}</span>
                {selectedProduct.discount > 0 && (
                  <span className="badge-discount" style={{ fontSize: '0.75rem', padding: '3px 10px' }}>
                    -{selectedProduct.discount}% OFF
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff', width: '36px', height: '36px',
                  borderRadius: '50%', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'var(--transition-smooth)', flexShrink: 0
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,84,0,0.25)'; e.currentTarget.style.borderColor = 'var(--accent-orange)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* BODY */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr' }}>
              {/* Product Image */}
              <div style={{ background: '#0e0e12', position: 'relative', height: '420px', overflow: 'hidden' }}>
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s ease' }}
                  onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                />
                {/* Gradient overlay bottom */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px',
                  background: 'linear-gradient(to top, rgba(14,14,18,0.9), transparent)'
                }} />
              </div>

              {/* Product Details */}
              <div style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: '10px' }}>
                    {selectedProduct.name}
                  </h3>

                  {/* Stars */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="var(--accent-gold)" style={{ color: 'var(--accent-gold)' }} />
                    ))}
                    <span style={{ color: '#fff', fontSize: '0.82rem', fontWeight: 700, marginLeft: '6px' }}>5.0</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(verified)</span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '22px' }}>
                    {selectedProduct.description}
                  </p>

                  {/* Size Picker */}
                  <div style={{ marginBottom: '22px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '10px' }}>
                      Select Size (UK)
                    </label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {selectedProduct.sizes.map(sz => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSize(Number(sz))}
                          style={{
                            width: '44px', height: '44px', borderRadius: '10px',
                            background: selectedSize === Number(sz)
                              ? 'linear-gradient(135deg, var(--accent-orange), #ff1a00)'
                              : 'rgba(255,255,255,0.04)',
                            color: '#fff',
                            border: `1px solid ${selectedSize === Number(sz) ? 'var(--accent-orange)' : 'rgba(255,255,255,0.1)'}`,
                            fontWeight: 700, fontSize: '0.9rem',
                            cursor: 'pointer', transition: 'var(--transition-smooth)',
                            boxShadow: selectedSize === Number(sz) ? '0 4px 14px rgba(255,84,0,0.35)' : 'none',
                            transform: selectedSize === Number(sz) ? 'translateY(-2px)' : 'none'
                          }}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price + CTA */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '18px' }}>
                    <span style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--accent-orange)', letterSpacing: '-1px' }}>
                      ₹{Math.round(selectedProduct.price * (1 - selectedProduct.discount / 100)).toLocaleString()}
                    </span>
                    {selectedProduct.discount > 0 && (
                      <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                        ₹{selectedProduct.price.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <button
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem', borderRadius: '12px' }}
                    onClick={() => {
                      addToCart(selectedProduct, selectedSize);
                      setSelectedProduct(null);
                      setIsCartOpen(true);
                    }}
                  >
                    <ShoppingBag size={18} /> Add to Cart Bag
                  </button>

                  <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                    Free delivery · Easy returns · Secure checkout
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING CART FLOATER */}
      {cart.length > 0 && !isCartOpen && (
        <button 
          onClick={() => setIsCartOpen(true)}
          style={{
            position: 'fixed', bottom: '30px', right: '30px', zIndex: 500,
            background: 'var(--accent-orange)', border: 'none', color: '#fff',
            width: '60px', height: '60px', borderRadius: '50%', cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(255, 84, 0, 0.5)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', transition: 'var(--transition-bounce)',
            animation: 'pulseGlow 2s infinite'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <ShoppingBag size={24} />
          <span style={{
            position: 'absolute', top: '0', right: '0', background: '#d90429',
            color: '#fff', fontSize: '0.8rem', width: '22px', height: '22px',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, border: '2px solid var(--bg-dark)'
          }}>
            {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        </button>
      )}

      {/* INTERACTIVE CART SLIDE-OUT DRAWER */}
      {isCartOpen && (
        <div style={{
          position: 'fixed', top: 0, right: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1100,
          display: 'flex', justifyContent: 'flex-end'
        }} onClick={() => setIsCartOpen(false)}>
          <div 
            className="glass-panel"
            style={{
              width: '100%', maxWidth: '420px', height: '100%', borderRadius: 0,
              borderLeft: '1px solid var(--border-medium)', padding: '30px',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              background: 'var(--bg-panel-solid)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShoppingBag size={22} style={{ color: 'var(--accent-orange)' }} />
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Your Bag Cart</h3>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)} 
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
                  <p style={{ color: 'var(--text-secondary)' }}>Your shopping bag is empty.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: 'calc(100vh - 280px)', overflowY: 'auto', paddingRight: '8px' }}>
                  {cart.map((item, index) => {
                    const itemPrice = item.price * (1 - item.discount / 100);
                    return (
                      <div 
                        key={index} 
                        style={{
                          display: 'flex', gap: '12px', paddingBottom: '16px',
                          borderBottom: '1px solid rgba(255,255,255,0.06)'
                        }}
                      >
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px' }} 
                        />
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '2px' }}>{item.name}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Size (UK): {item.selectedSize}</p>
                          
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                              <button 
                                onClick={() => updateCartQuantity(item.id, item.selectedSize, item.quantity - 1)}
                                style={{ background: 'transparent', border: 'none', color: '#fff', width: '24px', height: '24px', cursor: 'pointer', fontWeight: 700 }}
                              >
                                -
                              </button>
                              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.quantity}</span>
                              <button 
                                onClick={() => updateCartQuantity(item.id, item.selectedSize, item.quantity + 1)}
                                style={{ background: 'transparent', border: 'none', color: '#fff', width: '24px', height: '24px', cursor: 'pointer', fontWeight: 700 }}
                              >
                                +
                              </button>
                            </div>
                            <span style={{ fontWeight: 700, color: 'var(--accent-orange)', fontSize: '0.95rem' }}>
                              ₹{Math.round(itemPrice * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id, item.selectedSize)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', alignSelf: 'flex-start' }}
                          onMouseOver={(e) => e.currentTarget.style.color = '#d90429'}
                          onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>₹{Math.round(cartTotal).toLocaleString()}</span>
                </div>
                <button 
                  className="btn-primary" 
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => setIsCheckoutOpen(true)}
                >
                  Checkout Purchase <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT & BANK INFO MODAL */}
      {isCheckoutOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(8px)', zIndex: 1200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }} onClick={closeCheckoutAndSuccess}>
          <div 
            className="glass-panel animate-slide-up"
            style={{ width: '100%', maxWidth: '750px', padding: '30px', overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={22} style={{ color: 'var(--accent-orange)' }} />
                <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>ORESTA Checkout Registry</h3>
              </div>
              <button onClick={closeCheckoutAndSuccess} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            {orderPlacedSuccess ? (
              /* Success Order State */
              <div style={{ textAlign: 'center', padding: '30px 0' }}>
                <div style={{ 
                  width: '70px', height: '70px', background: 'rgba(46, 196, 182, 0.1)', 
                  border: '1px solid #2ec4b6', color: '#2ec4b6', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px', animation: 'float 3s infinite'
                }}>
                  <Check size={36} />
                </div>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: '#fff' }}>ORDER BOOKED SUCCESSFULLY!</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '15px' }}>
                  Your ORESTA premium order is now registered under ID <span style={{ color: 'var(--accent-orange)', fontWeight: 700, fontFamily: 'monospace' }}>#{orderPlacedSuccess.id.toUpperCase()}</span>
                </p>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)', maxWidth: '480px', margin: '0 auto 25px', textAlign: 'left', fontSize: '0.85rem' }}>
                  <p style={{ fontWeight: 600, color: 'var(--accent-orange)', marginBottom: '8px', textTransform: 'uppercase' }}>Payment Notification</p>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    Please make payment of <strong>₹{Math.round(orderPlacedSuccess.totalAmount).toLocaleString()}</strong> to the Owner's Bank or UPI ID shown on the screen, using your Order ID as payment notes. The owner will verify the payment and ship the parcel to your address.
                  </p>
                </div>
                <button 
                  className="btn-primary" 
                  onClick={() => {
                    closeCheckoutAndSuccess();
                    setActiveTab('orders');
                  }}
                >
                  Track My Order
                </button>
              </div>
            ) : (
              /* Actual checkout Form and Bank/UPI display */
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '30px' }}>
                {/* Form column */}
                <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '15px', textTransform: 'uppercase' }}>1. Shipping Details</h4>
                    
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input 
                        type="text" 
                        required 
                        className="form-input" 
                        placeholder="John Doe" 
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Contact Phone</label>
                      <input 
                        type="tel" 
                        required 
                        className="form-input" 
                        placeholder="9876543210" 
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Shipping Address</label>
                      <textarea 
                        required 
                        className="form-textarea" 
                        placeholder="Provide detailed shipping address with PIN Code"
                        value={checkoutAddress}
                        onChange={(e) => setCheckoutAddress(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.95rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Items in Cart:</span>
                      <strong style={{ color: '#fff' }}>{cart.reduce((sum, item) => sum + item.quantity, 0)} pairs</strong>
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                      Secure Book Order (₹{Math.round(cartTotal).toLocaleString()})
                    </button>
                  </div>
                </form>

                {/* Owner Payment Address credentials info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Owner Address Box */}
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-orange)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} /> Shipping Origin (Owner Address)
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.4, fontWeight: 500 }}>
                      {ownerDetails.address}
                    </p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                      *Your order will be dispatched from this ORESTA retail point.
                    </span>
                  </div>

                  {/* Payment Details Box */}
                  <div style={{ background: 'rgba(255, 84, 0, 0.03)', padding: '20px', borderRadius: '8px', border: '1px dashed var(--accent-orange)' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-orange)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CreditCard size={14} /> 2. Owner Payment Gate (Direct)
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>UPI ID:</span>{' '}
                        <strong style={{ color: '#fff', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                          {ownerDetails.upiId}
                        </strong>
                      </div>
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Bank Name:</span>{' '}
                        <strong style={{ color: '#fff' }}>{ownerDetails.bankName}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Account No:</span>{' '}
                        <strong style={{ color: '#fff', fontFamily: 'monospace' }}>{ownerDetails.accountNumber}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>IFSC Code:</span>{' '}
                        <strong style={{ color: '#fff', fontFamily: 'monospace' }}>{ownerDetails.ifscCode}</strong>
                      </div>
                    </div>

                    {/* QR Code Simulation */}
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: '#121216', padding: '10px', borderRadius: '6px' }}>
                      {/* Fake QR block */}
                      <div style={{
                        width: '70px', height: '70px', background: '#fff', padding: '4px',
                        display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', borderRadius: '4px'
                      }}>
                        {/* Generate pixel QR pattern */}
                        {Array.from({ length: 49 }).map((_, i) => (
                          <div 
                            key={i} 
                            style={{ 
                              background: (i % 2 === 0 && i % 3 === 0) || i < 7 || i % 7 === 0 || i > 42 || i % 7 === 6 ? '#000' : 'transparent' 
                            }} 
                          />
                        ))}
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff' }}>UPI QR Scan Gate</p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Scan with GPay/PhonePe to make instant transfer.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
