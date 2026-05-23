import React, { useState, useEffect, useCallback } from 'react';
import CustomerPortal from './components/CustomerPortal';
import OwnerPortal from './components/OwnerPortal';
import { ShoppingBag, ShieldAlert, Award, Star, Compass, Settings, Sparkles } from 'lucide-react';
import { useFirebase } from './hooks/useFirebase';
import './App.css';

// Pre-populated catalog items to give the app a beautiful Nike-like loading experience from first boot
const DEFAULT_SHOES = [
  {
    id: 1,
    name: 'ORESTA Air-Vapor Pro',
    category: 'Sports',
    description: 'Designed for high speed and ultimate impact absorption. Features our responsive Air-Cushion sole with a highly breathable weave upper and neon-orange details.',
    price: 6999,
    discount: 15,
    sizes: [7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 2,
    name: 'ORESTA Stealth Trainer',
    category: 'High-Top',
    description: 'High-top ankle support built with reinforced fiber mesh and matte lock laces. Stealth black design with reflective gold accent lines.',
    price: 8499,
    discount: 10,
    sizes: [8, 9, 10, 11],
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 3,
    name: 'ORESTA Legacy Loafer',
    category: 'Luxury',
    description: 'Hand-burnished Italian calfskin leather with a cushioned memory foam base. Seamlessly combines formal elegance with the feeling of athletic comfort.',
    price: 9999,
    discount: 20,
    sizes: [7, 8, 9, 10],
    image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 4,
    name: 'ORESTA Retro Casual',
    category: 'Casual',
    description: 'Throwback design meeting future innovation. Built with extra-durable vulcanized rubber soles and retro canvas panels for daily city exploration.',
    price: 4499,
    discount: 5,
    sizes: [7, 8, 9, 10, 11],
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop'
  }
];

const DEFAULT_OWNER_DETAILS = {
  address: 'ORESTA Premium Lounge, Block C-3, CyberCity Square, Phase 5, DLF Phase 3, Sector 24, Gurugram, Haryana - 122002',
  upiId: 'oresta.luxury@paytm',
  bankName: 'ICICI Bank Ltd',
  accountNumber: '109205004456',
  ifscCode: 'ICIC0001092'
};

export default function App() {
  const [role, setRole] = useState('customer'); // 'customer' or 'owner'
  const [shoes, setShoes] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ownerDetails, setOwnerDetails] = useState(DEFAULT_OWNER_DETAILS);

  // Firebase hybrid sync hook
  const { syncStatus, syncError, firebaseConfig, activateCloudSync, deactivateCloudSync, syncWrite, syncSubscribe } = useFirebase();

  // Load persistent data — localStorage first, then subscribe to Firestore if live
  useEffect(() => {
    const savedShoes = localStorage.getItem('oresta_shoes');
    const savedOrders = localStorage.getItem('oresta_orders');
    const savedOwnerDetails = localStorage.getItem('oresta_owner_details');

    setShoes(savedShoes ? JSON.parse(savedShoes) : DEFAULT_SHOES);
    if (!savedShoes) localStorage.setItem('oresta_shoes', JSON.stringify(DEFAULT_SHOES));

    setOrders(savedOrders ? JSON.parse(savedOrders) : []);

    setOwnerDetails(savedOwnerDetails ? JSON.parse(savedOwnerDetails) : DEFAULT_OWNER_DETAILS);
    if (!savedOwnerDetails) localStorage.setItem('oresta_owner_details', JSON.stringify(DEFAULT_OWNER_DETAILS));
  }, []);

  // Subscribe to Firestore real-time updates when sync goes live
  useEffect(() => {
    if (syncStatus !== 'live') return;
    let unsubs = [];
    (async () => {
      const u1 = await syncSubscribe('shoes', 'catalog', 'oresta_shoes', setShoes);
      const u2 = await syncSubscribe('orders', 'all', 'oresta_orders', setOrders);
      const u3 = await syncSubscribe('ownerDetails', 'profile', 'oresta_owner_details', setOwnerDetails);
      unsubs = [u1, u2, u3];
    })();
    return () => unsubs.forEach(u => u && u());
  }, [syncStatus, syncSubscribe]);

  // Hybrid save — localStorage + Firestore (if live)
  const saveShoesToLocalStorage = useCallback((updatedShoes) => {
    setShoes(updatedShoes);
    syncWrite('shoes', 'catalog', updatedShoes);
  }, [syncWrite]);

  const saveOrdersToLocalStorage = useCallback((updatedOrders) => {
    setOrders(updatedOrders);
    syncWrite('orders', 'all', updatedOrders);
  }, [syncWrite]);

  // OWNER PORTAL ACTIONS
  const addShoe = (newShoe) => {
    const shoeWithId = {
      ...newShoe,
      id: Date.now()
    };
    const updatedShoes = [...shoes, shoeWithId];
    saveShoesToLocalStorage(updatedShoes);
  };

  const deleteShoe = (id) => {
    const updatedShoes = shoes.filter(s => s.id !== id);
    saveShoesToLocalStorage(updatedShoes);
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    saveOrdersToLocalStorage(updatedOrders);
  };

  const updateOwnerDetails = (newDetails) => {
    setOwnerDetails(newDetails);
    syncWrite('ownerDetails', 'profile', newDetails);
  };

  // CUSTOMER PORTAL ACTIONS
  const addToCart = (shoe, size) => {
    if (!size) {
      alert("Please select a size first!");
      return;
    }
    
    const existingIndex = cart.findIndex(item => item.id === shoe.id && item.selectedSize === size);
    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      const cartItem = {
        ...shoe,
        selectedSize: size,
        quantity: 1
      };
      setCart([...cart, cartItem]);
    }
  };

  const removeFromCart = (id, size) => {
    const updatedCart = cart.filter(item => !(item.id === id && item.selectedSize === size));
    setCart(updatedCart);
  };

  const updateCartQuantity = (id, size, quantity) => {
    if (quantity < 1) {
      removeFromCart(id, size);
      return;
    }
    const updatedCart = cart.map(item => 
      (item.id === id && item.selectedSize === size) ? { ...item, quantity } : item
    );
    setCart(updatedCart);
  };

  const clearCart = () => {
    setCart([]);
  };

  const placeOrder = (newOrderData) => {
    const orderWithMetadata = {
      ...newOrderData,
      id: 'ord_' + Math.random().toString(36).substring(2, 11),
      date: new Date().toISOString(),
      status: 'Pending'
    };
    const updatedOrders = [...orders, orderWithMetadata];
    saveOrdersToLocalStorage(updatedOrders);
    return orderWithMetadata;
  };

  // Get active orders specific to the customer (for demonstration, we match customer name/phone in state or show all logged on this browser session)
  const getCustomerOrders = () => {
    return orders; // Return all orders on this device
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* FLOATING PREMIUM GLASSMORPHIC HEADER */}
      <header className="glass-panel" style={{
        position: 'sticky', top: '15px', zIndex: 1000,
        margin: '15px 24px 25px', padding: '16px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        
        {/* Brand Logo with Orange dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={24} style={{ color: 'var(--accent-orange)' }} className="animate-float" />
          <h1 style={{ 
            fontSize: '1.7rem', fontWeight: 900, letterSpacing: '2px', 
            color: '#fff', display: 'flex', alignItems: 'center', margin: 0 
          }}>
            ORESTA<span style={{ color: 'var(--accent-orange)' }}>.</span>
          </h1>
          <span style={{ 
            fontSize: '0.65rem', background: 'rgba(255,255,255,0.06)', 
            padding: '2px 8px', borderRadius: '4px', color: 'var(--text-secondary)',
            fontWeight: 700, letterSpacing: '1px', marginLeft: '6px'
          }}>
            ELITE RUN
          </span>
        </div>

        {/* Brand Slogan on Desktop */}
        <div className="slogan-container" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 500 }}>
          <Sparkles size={14} style={{ color: 'var(--accent-gold)' }} />
          <span>Crafting the Future of Footwear</span>
        </div>

        {/* Portal Switching Panel */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ 
            display: 'flex', background: 'rgba(0,0,0,0.4)', 
            borderRadius: '30px', padding: '4px', border: '1px solid var(--border-light)' 
          }}>
            <button
              onClick={() => setRole('customer')}
              style={{
                background: role === 'customer' ? 'linear-gradient(135deg, var(--accent-orange) 0%, #ff1a00 100%)' : 'transparent',
                color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '25px',
                fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'var(--transition-smooth)',
                boxShadow: role === 'customer' ? '0 2px 10px rgba(255, 84, 0, 0.3)' : 'none'
              }}
            >
              <ShoppingBag size={14} /> Store Mode
            </button>
            <button
              onClick={() => setRole('owner')}
              style={{
                background: role === 'owner' ? 'linear-gradient(135deg, var(--accent-orange) 0%, #ff1a00 100%)' : 'transparent',
                color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '25px',
                fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'var(--transition-smooth)',
                boxShadow: role === 'owner' ? '0 2px 10px rgba(255, 84, 0, 0.3)' : 'none'
              }}
            >
              <Settings size={14} /> Owner Suite
            </button>
          </div>
        </div>

      </header>

      {/* PORTAL VIEWPORT WRAPPER */}
      <main style={{ flex: 1, padding: '0 24px 60px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
        
        {role === 'customer' ? (
          <CustomerPortal 
            shoes={shoes}
            cart={cart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            updateCartQuantity={updateCartQuantity}
            clearCart={clearCart}
            placeOrder={placeOrder}
            ownerDetails={ownerDetails}
            customerOrders={getCustomerOrders()}
          />
        ) : (
          <OwnerPortal 
            shoes={shoes}
            addShoe={addShoe}
            deleteShoe={deleteShoe}
            orders={orders}
            updateOrderStatus={updateOrderStatus}
            ownerDetails={ownerDetails}
            updateOwnerDetails={updateOwnerDetails}
            syncStatus={syncStatus}
            syncError={syncError}
            firebaseConfig={firebaseConfig}
            onActivateCloudSync={activateCloudSync}
            onDeactivateCloudSync={deactivateCloudSync}
          />
        )}

      </main>

      {/* FOOTER */}
      <footer className="glass-panel" style={{
        margin: 'auto 24px 24px', padding: '24px 32px',
        textAlign: 'center', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '15px'
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          &copy; {new Date().getFullYear()} ORESTA Inc. All Rights Reserved. Engineered for excellence.
        </p>
        <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <span style={{ cursor: 'pointer' }} onMouseOver={(e)=>e.currentTarget.style.color='var(--accent-orange)'} onMouseOut={(e)=>e.currentTarget.style.color='var(--text-secondary)'}>Terms of Trade</span>
          <span style={{ cursor: 'pointer' }} onMouseOver={(e)=>e.currentTarget.style.color='var(--accent-orange)'} onMouseOut={(e)=>e.currentTarget.style.color='var(--text-secondary)'}>Data Privacy</span>
          <span style={{ cursor: 'pointer' }} onMouseOver={(e)=>e.currentTarget.style.color='var(--accent-orange)'} onMouseOut={(e)=>e.currentTarget.style.color='var(--text-secondary)'}>Official Coordinates</span>
        </div>
      </footer>

    </div>
  );
}
