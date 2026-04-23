import React, { useState, useMemo } from 'react';
import { Search, ShoppingCart, MessageCircle, Phone, MapPin, Plus, Minus, X, CheckCircle2, Sparkles, Info, Loader2, Pill, Activity, Droplets, Thermometer, HeartPulse, ShieldCheck, ShoppingBag, Lock, Star, CreditCard, Accessibility, Smartphone, Waves } from 'lucide-react';

// --- Gemini API Configuration ---
const apiKey = ""; 

async function callGemini(prompt, systemInstruction = "") {
  let retries = 0;
  const maxRetries = 5;
  const delays = [1000, 2000, 4000, 8000, 16000];

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  while (retries < maxRetries) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      return result.candidates?.[0]?.content?.parts?.[0]?.text;
    } catch (error) {
      retries++;
      if (retries === maxRetries) throw error;
      await new Promise(resolve => setTimeout(resolve, delays[retries - 1]));
    }
  }
}

const PRODUCTS = [
  { id: 1, name: 'بندول اكسترا', price: 5000, category: 'أدوية', description: 'مسكن للآلام وخافض للحرارة - مفعول سريع وآمن.', icon: <Pill className="w-16 h-16 text-blue-600" />, color: 'bg-blue-50' },
  { id: 2, name: 'فيتامين سي 1000', price: 12000, category: 'مكملات', description: 'فوار لدعم جهاز المناعة والنشاط اليومي المستمر.', icon: <Droplets className="w-16 h-16 text-orange-500" />, color: 'bg-orange-50' },
  { id: 3, name: 'واقي شمس طبي', price: 25000, category: 'عناية بالبشرة', description: 'حماية قصوى من أشعة الشمس للبشرة الحساسة.', icon: <ShieldCheck className="w-16 h-16 text-yellow-500" />, color: 'bg-yellow-50' },
  { id: 4, name: 'أوميغا 3 المطور', price: 18000, category: 'مكملات', description: 'نقي جداً لصحة القلب والذاكرة والنشاط الذهني.', icon: <HeartPulse className="w-16 h-16 text-red-500" />, color: 'bg-red-50' },
  { id: 5, name: 'مرطب الشفاه الطبي', price: 3500, category: 'عناية بالبشرة', description: 'ترطيب عميق وحماية من التشقق والجفاف.', icon: <ShoppingBag className="w-16 h-16 text-pink-400" />, color: 'bg-pink-50' },
  { id: 6, name: 'شراب الكحة للأطفال', price: 7000, category: 'أدوية', description: 'مستخلصات طبيعية مهدئة للسعال والتهاب الحلق.', icon: <Thermometer className="w-16 h-16 text-teal-500" />, color: 'bg-teal-50' },
  { id: 7, name: 'جهاز قياس الضغط', price: 45000, category: 'أجهزة طبية', description: 'جهاز إلكتروني دقيق جداً للاستخدام المنزلي.', icon: <Activity className="w-16 h-16 text-indigo-600" />, color: 'bg-indigo-50' },
  { id: 8, name: 'مطهر ومعقم طبي', price: 4000, category: 'أدوية', description: 'حماية فعالة ضد الجراثيم والبكتيريا الضارة.', icon: <ShieldCheck className="w-16 h-16 text-green-500" />, color: 'bg-green-50' },
];

const REVIEWS = [
  { user: 'muhammed “Aboo hadi” hadi', text: 'صيدلية راقية جداً، تعامل راقي وتوفير لجميع الأدوية العالمية.', rating: 5 },
  { user: 'Abdo Alhaje', text: 'صيدلية ممتازة - أسعار مناسبة.', rating: 5 },
  { user: 'مستخدم 1', text: 'خدمة سريعة جداً وتوصيل ممتاز.', rating: 4 },
  { user: 'مستخدم 2', text: 'الطاقم الصيدلاني متعاون جداً.', rating: 5 }
];

const CATEGORIES = ['الكل', 'أدوية', 'مكملات', 'عناية بالبشرة', 'أجهزة طبية'];

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");

  const phoneNumber = "07800110910";

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'الكل' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.qty + delta);
        return newQty === 0 ? null : { ...item, qty: newQty };
      }
      return item;
    }).filter(Boolean));
  };

  // وظيفة الانتقال السلس للأقسام
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-right selection:bg-green-100 overflow-x-hidden" dir="rtl">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-green-600 rounded-xl md:rounded-2xl shadow-lg flex items-center justify-center text-white shrink-0">
               <HeartPulse className="w-6 h-6 md:w-7 md:h-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg md:text-xl font-black text-slate-900 truncate">صيدلية الحياة</h1>
              <p className="text-[8px] md:text-[10px] text-green-600 font-bold uppercase tracking-tighter">النموذجية الذكية</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <button onClick={() => setIsCartOpen(true)} className="relative p-2 md:p-3 text-slate-600 hover:bg-slate-100 rounded-xl md:rounded-2xl transition border border-slate-100">
              <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-600 text-white text-[9px] w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center font-bold border-2 border-white">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="bg-white pt-10 md:pt-16 pb-16 md:pb-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative flex flex-col md:flex-row items-center gap-10 md:gap-12">
          <div className="flex-1 text-center md:text-right">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-[10px] md:text-xs font-black mb-6 md:border border-green-100">
              <CheckCircle2 size={14} className="md:w-4 md:h-4" />
              صيدلية معتمدة في بغداد
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-black text-slate-900 leading-tight md:leading-[1.1] mb-6 md:mb-8">
              رعايتنا لـ <span className="text-green-600 italic">صحتكم</span><br className="hidden md:block" />
              دائماً في المقدمة
            </h2>
            <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed mb-8 md:mb-10 max-w-2xl mx-auto md:mx-0">
              مرحباً بكم في صيدلية الحياة النموذجية. نقدم أجود أنواع الأدوية والمستلزمات الطبية بأحدث التقنيات لخدمتكم.
            </p>
            <div className="flex justify-center md:justify-start gap-4">
              <button 
                onClick={() => scrollToSection('products-section')}
                className="bg-green-600 text-white px-8 md:px-10 py-4 md:py-5 rounded-2xl md:rounded-[2rem] font-black shadow-xl shadow-green-200 hover:bg-green-700 transition transform hover:-translate-y-1 w-full sm:w-auto active:scale-95"
              >
                استعرض المنتجات
              </button>
            </div>
          </div>
          
          <div className="w-full sm:w-80 bg-slate-50 p-6 md:p-8 rounded-3xl md:rounded-[3rem] border border-slate-200 shadow-inner">
             <div className="text-center mb-6">
                <div className="text-3xl md:text-4xl font-black text-slate-900 mb-1">4.8</div>
                <div className="flex justify-center gap-1 text-yellow-400 mb-1">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} className="md:w-4 md:h-4" fill="currentColor" />)}
                </div>
                <div className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">تقييم العملاء (14 تعليق)</div>
             </div>
             <div className="space-y-3">
                {[5, 4, 3, 2, 1].map(num => (
                    <div key={num} className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-500 w-2">{num}</span>
                        <div className="flex-1 h-1 md:h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div className="bg-green-500 h-full" style={{ width: num === 5 ? '85%' : num === 4 ? '10%' : '5%' }}></div>
                        </div>
                    </div>
                ))}
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 -mt-8 md:-mt-12 relative z-10 pb-20 md:pb-24 space-y-16 md:space-y-24">
        
        {/* Products Grid */}
        <section id="products-section" className="scroll-mt-24">
            <div className="bg-white p-4 md:p-8 rounded-3xl md:rounded-[3rem] shadow-lg md:shadow-xl shadow-slate-200/50 border border-slate-100 mb-10 flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="flex gap-2 overflow-x-auto w-full pb-2 scrollbar-hide lg:pb-0">
                    {CATEGORIES.map(cat => (
                        <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-5 py-2.5 md:px-6 md:py-3 rounded-xl md:rounded-2xl text-xs md:text-sm font-black whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-green-600 text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>{cat}</button>
                    ))}
                </div>
                <div className="relative w-full lg:w-80">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input type="text" placeholder="ابحث عن دواء..." className="w-full pr-11 pl-4 py-3.5 md:py-4 bg-slate-50 rounded-xl md:rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-green-500/20 text-xs md:text-sm font-bold" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                {filteredProducts.map(product => (
                    <div key={product.id} className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2.5rem] border border-slate-100 hover:shadow-xl transition-all group flex flex-col">
                        <div className={`aspect-square rounded-xl md:rounded-[2rem] ${product.color} flex items-center justify-center mb-4 md:mb-6`}>
                          <div className="scale-75 md:scale-100">{product.icon}</div>
                        </div>
                        <h3 className="text-sm md:text-lg font-black text-slate-800 mb-1 md:mb-2 truncate">{product.name}</h3>
                        <p className="text-[10px] md:text-xs text-slate-400 font-medium mb-4 line-clamp-2 leading-relaxed flex-1">{product.description}</p>
                        <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-slate-50">
                            <span className="text-sm md:text-xl font-black text-slate-900">{product.price.toLocaleString()} <span className="text-[10px] md:text-xs">د.ع</span></span>
                            <button onClick={() => addToCart(product)} className="w-8 h-8 md:w-12 md:h-12 bg-slate-900 text-white rounded-lg md:rounded-2xl flex items-center justify-center active:scale-90 transition-transform"><Plus size={16} className="md:w-5 md:h-5" /></button>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* Accessibility & Payments Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div className="bg-white p-8 md:p-10 rounded-3xl md:rounded-[3rem] shadow-lg border border-slate-100">
                <div className="flex items-center gap-4 mb-6 md:mb-8">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 text-blue-600 rounded-xl md:rounded-2xl flex items-center justify-center"><Accessibility className="w-5 h-5 md:w-6 md:h-6"/></div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900">إمكانية الوصول</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                    {[
                        { icon: <Accessibility size={14}/>, label: 'أماكن جلوس للكراسي المتحركة' },
                        { icon: <Waves size={14}/>, label: 'حلقة سمع للمستهلك' },
                        { icon: <MapPin size={14}/>, label: 'مدخل صالح للكراسي المتحركة' },
                        { icon: <CheckCircle2 size={14}/>, label: 'موقف سيارات صالح للكراسي' },
                        { icon: <Smartphone size={14}/>, label: 'ميزة Auracast للبث الصوتي' }
                    ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl text-[10px] md:text-xs font-bold text-slate-600 border border-slate-100">
                            <span className="text-blue-500 shrink-0">{item.icon}</span>
                            {item.label}
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-900 p-8 md:p-10 rounded-3xl md:rounded-[3rem] shadow-xl text-white">
                <div className="flex items-center gap-4 mb-6 md:mb-8">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 text-green-400 rounded-xl md:rounded-2xl flex items-center justify-center"><CreditCard className="w-5 h-5 md:w-6 md:h-6"/></div>
                    <h3 className="text-xl md:text-2xl font-black">طرق الدفع المتاحة</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                        'NFC الجوال', 'الشيكات', 'بطاقات ائتمان', 'VISA', 'MasterCard', 'Discover'
                    ].map((method, idx) => (
                        <span key={idx} className="px-3 py-1.5 md:px-4 md:py-2 bg-white/5 border border-white/10 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-tight">
                            {method}
                        </span>
                    ))}
                </div>
                <div className="mt-8 pt-8 border-t border-white/5 flex items-center gap-3 text-white/40 text-[10px] font-bold">
                    <span className="text-blue-400 shrink-0"><Info size={14}/></span> نوفر جميع بوابات الدفع العالمية لضمان راحتكم.
                </div>
            </div>
        </section>

        {/* Reviews Section */}
        <section className="bg-white p-8 md:p-12 rounded-3xl md:rounded-[3.5rem] shadow-lg border border-slate-100 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-24 h-24 md:w-32 md:h-32 bg-green-500/5 rounded-full -translate-x-12 -translate-y-12"></div>
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
                <div className="text-center md:text-right">
                    <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-1 md:mb-2">تعليقات الناس</h3>
                    <p className="text-xs md:text-sm text-slate-400 font-bold">ماذا يقول عملاؤنا عنا في بغداد</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-5 py-2.5 rounded-xl border border-slate-100">
                    <Star className="text-yellow-400" fill="currentColor" size={18}/>
                    <span className="font-black text-base md:text-lg">4.8</span>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                {REVIEWS.map((review, idx) => (
                    <div key={idx} className="p-6 md:p-8 bg-slate-50 rounded-2xl md:rounded-[2.5rem] border border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 md:w-10 md:h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-black text-[10px] uppercase">
                                    {review.user.substring(0, 2)}
                                </div>
                                <span className="text-xs md:text-sm font-black text-slate-800">{review.user}</span>
                            </div>
                            <div className="flex gap-0.5 text-yellow-400">
                                {[...Array(review.rating)].map((_, i) => <Star key={i} size={10} fill="currentColor" />)}
                            </div>
                        </div>
                        <p className="text-xs md:text-sm text-slate-600 font-medium leading-relaxed italic line-clamp-3">" {review.text} "</p>
                    </div>
                ))}
            </div>
        </section>

      </main>

      {/* Footer Section */}
      <footer className="bg-slate-900 pt-16 md:pt-20 pb-16 md:pb-20 text-center px-4">
          <div className="max-w-7xl mx-auto space-y-12 md:space-y-16">
              
              {/* Location Box */}
              <div className="inline-block bg-white/5 border border-white/10 rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 w-full max-w-4xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <h3 className="text-white text-2xl md:text-3xl font-black mb-10 md:mb-12 relative underline decoration-green-500 decoration-4 underline-offset-8">موقعنا</h3>
                  
                  <div className="flex flex-col gap-6 md:gap-8 relative">
                      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-white/10 rounded-xl md:rounded-2xl flex items-center justify-center text-green-400 border border-white/5 shrink-0">
                              <MapPin size={22} className="md:w-6 md:h-6" />
                          </div>
                          <span className="text-white text-lg md:text-xl font-black">العراق - بغداد - المنصور</span>
                      </div>
                      
                      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-white/10 rounded-xl md:rounded-2xl flex items-center justify-center text-blue-400 border border-white/5 shrink-0">
                              <Phone size={22} className="md:w-6 md:h-6" />
                          </div>
                          <span className="text-white text-xl md:text-2xl font-black tracking-wider" dir="ltr">{phoneNumber}</span>
                      </div>
                  </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <div className="inline-flex flex-col items-center gap-2 p-4 md:p-6 border border-white/10 rounded-2xl bg-white/5">
                  <p className="text-slate-400 text-[10px] md:text-xs font-bold">جميع الحقوق محفوظة © 2026 صيدلية الحياة الذكية</p>
                </div>
              </div>
          </div>
      </footer>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="absolute inset-y-0 left-0 w-full max-w-sm sm:max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
            <div className="p-6 md:p-8 border-b flex items-center justify-between">
              <h3 className="text-xl md:text-2xl font-black text-slate-900">طلباتك</h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 md:p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition text-slate-400"><X size={20}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4 md:space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
                   <ShoppingBag size={48} strokeWidth={1} className="md:w-16 md:h-16" />
                   <p className="font-black text-sm md:text-base">لم تضف أي منتج بعد</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl ${item.color} flex items-center justify-center shrink-0`}>
                      <div className="scale-75 md:scale-100">{item.icon}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-xs md:text-sm text-slate-800 truncate">{item.name}</h4>
                      <p className="text-[10px] md:text-xs text-green-600 font-bold">{item.price.toLocaleString()} د.ع</p>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2 bg-white rounded-xl p-1 border border-slate-100 shrink-0">
                       <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:text-red-500 transition"><Minus size={12}/></button>
                       <span className="w-5 md:w-6 text-center font-black text-[10px] md:text-xs">{item.qty}</span>
                       <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:text-green-600 transition"><Plus size={12}/></button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-6 md:p-8 border-t bg-slate-50/50 space-y-4">
                <div className="flex justify-between items-center px-2">
                  <span className="font-bold text-slate-500 uppercase text-[10px] md:text-xs">إجمالي الطلب</span>
                  <span className="text-xl md:text-2xl font-black text-slate-900">{cart.reduce((s, i) => s + (i.price * i.qty), 0).toLocaleString()} <span className="text-xs">د.ع</span></span>
                </div>
                <button onClick={() => window.open(`https://wa.me/${phoneNumber.replace(/^0/, '964')}`, '_blank')} className="w-full bg-green-600 text-white py-4 md:py-5 rounded-2xl md:rounded-[2rem] font-black shadow-lg hover:bg-green-700 transition flex items-center justify-center gap-2 md:gap-3 text-sm md:text-base">تأكيد الطلب عبر واتساب <MessageCircle size={18} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating WhatsApp Action */}
      <a href={`https://wa.me/${phoneNumber.replace(/^0/, '964')}`} target="_blank" className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 md:w-16 md:h-16 bg-green-500 text-white rounded-full flex items-center justify-center shadow-xl shadow-green-400/50 hover:scale-110 active:scale-95 transition-all z-40">
        <MessageCircle size={28} className="md:w-8 md:h-8" />
      </a>
    </div>
  );
};

export default App;