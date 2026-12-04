import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import ProductCard from '../components/ProductCard.js';
import RequestModal from '../components/RequestModal.js';
import { useStore } from '../store/useStore.js';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { settings } = useStore();
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Offset from center (-1 to 1)
    const xOffset = (e.clientX - width / 2) / (width / 2);
    const yOffset = (e.clientY - height / 2) / (height / 2);
    
    // Calculate displacement (max 20px)
    setCoords({ x: xOffset * 20, y: yOffset * 20 });
  };

  const handleHeroMouseLeave = () => {
    setCoords({ x: 0, y: 0 });
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/products');
        setFeaturedProducts(res.data.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch products');
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Hero Section */}
      <section 
        className="relative min-h-[100svh] md:h-screen flex flex-col justify-center md:flex-row md:items-center overflow-hidden cursor-default bg-black md:bg-[#0a0a0a] pt-24 pb-14 md:pt-0 md:pb-0"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
      >
        <div className="relative md:absolute md:inset-0 z-0 w-full md:h-full mb-8 md:mb-0">
          <img 
            src="/hero-bg.png" 
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1565193566173-7a0cb3d16233?q=80&w=2070&auto=format&fit=crop';
            }}
            alt="Metal Workshop" 
            className="w-full h-auto md:h-full object-contain md:object-cover object-center opacity-90 md:opacity-55"
            style={{
              transform: coords.x !== 0 || coords.y !== 0
                ? `translate3d(${coords.x * 0.25}px, ${coords.y * 0.25}px, 0) scale(1.08)`
                : undefined,
              transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
            }}
          />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-b from-black/20 via-black/45 to-[#0a0a0a]" />
          <div className="md:hidden absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black to-transparent" />
        </div>
        
        <div 
          className="relative z-10 text-center px-5 max-w-4xl mx-auto md:mt-20"
          style={{
            transform: coords.x !== 0 || coords.y !== 0
              ? `translate3d(${-coords.x}px, ${-coords.y}px, 0)`
              : undefined,
            transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)'
          }}
        >
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-[#c5a059] text-xs sm:text-sm uppercase tracking-[0.25em] sm:tracking-[0.3em] mb-4 md:mb-6"
          >
            {settings?.heroSubtitle || 'Bespoke Metal Craft'}
          </motion.p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-serif text-white mb-7 md:mb-8 leading-tight break-words"
          >
            {settings?.heroTitle || (
              <>
                Where Metal Meets <span className="italic text-white/80">Mastery</span>
              </>
            )}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Link 
              to="/products" 
              className="inline-block border border-[#c5a059] text-[#c5a059] hover:bg-[#c5a059] hover:text-black transition-all duration-300 px-6 py-3.5 md:px-8 md:py-4 rounded-full uppercase tracking-widest text-xs sm:text-sm"
            >
              {settings?.heroButton || 'Explore Collection'}
            </Link>
          </motion.div>
        </div>
        <div className="md:hidden absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-transparent to-[#0a0a0a] pointer-events-none" />
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 md:mb-16 gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-serif text-white mb-3 md:mb-4">
              {settings?.featuredTitle || 'Featured Works'}
            </h2>
            <p className="text-sm sm:text-base text-white/50 max-w-xl">
              {settings?.featuredDescription ||
                'Explore our latest agricultural innovations, engineered with precision and built to transform modern farming.'}
            </p>
          </div>
          <Link to="/products" className="hidden md:inline-block text-sm uppercase tracking-widest text-[#c5a059] hover:text-white transition-colors border-b border-[#c5a059] pb-1">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {featuredProducts.map((product: any) => (
            <ProductCard 
              key={product._id} 
              product={product} 
              onRequest={(p) => setSelectedProduct(p)} 
            />
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">
          <Link to="/products" className="inline-block text-xs uppercase tracking-widest text-[#c5a059] hover:text-white transition-colors border-b border-[#c5a059] pb-1">
            View All Products
          </Link>
        </div>
      </section>

      <RequestModal 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        product={selectedProduct} 
      />
    </div>
  );
}
