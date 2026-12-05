import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ExternalLink, Library, Microscope, FileText, Send, ArrowRight, BookOpen, Cpu } from 'lucide-react';
import { libraryData, categories, CategoryType } from './data';
import { TanyaKiAI } from './components/TanyaKiAI';
import { DevDashboard } from './components/DevDashboard';

const iconMap: Record<string, React.ElementType> = {
  Microscope,
  Library,
  FileText,
  Send,
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<'library' | 'gateway'>('library');
  const [activeCategory, setActiveCategory] = useState<CategoryType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    return libraryData.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.titleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-[#0a0a0a] font-sans selection:bg-[#0a0a0a] selection:text-[#f5f5f4]">
      {/* Hero Section */}
      <header className="relative pt-24 pb-16 px-6 lg:px-8 border-b border-[#0a0a0a]/10 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #0a0a0a 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#0a0a0a]/20 bg-white/50 backdrop-blur-sm text-sm font-medium tracking-wide"
          >
            <BookOpen size={16} />
            <span>PERPUSTAKAAN MAHASISWA CUNGKRING</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-semibold tracking-tight leading-[0.9]"
          >
            Portal terkurasi untuk <br className="hidden md:block"/>
            <span className="italic text-[#0a0a0a]/70">pengetahuan global</span>.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg text-[#0a0a0a]/60 leading-relaxed"
          >
            Jelajahi koleksi luas program ilmiah, perpustakaan Arab dan internasional, arsip PDF, dan saluran Telegram terkurasi untuk mendukung penelitian dan bacaan Anda.
          </motion.p>

          {/* Navigation Switcher */}
          <div className="pt-4 flex justify-center">
            <div className="bg-white/70 backdrop-blur p-1 rounded-2xl border border-[#0a0a0a]/10 flex gap-1 shadow-sm">
              <button
                onClick={() => setCurrentTab('library')}
                className={`px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2 ${currentTab === 'library' ? 'bg-[#0a0a0a] text-white shadow' : 'text-[#0a0a0a]/60 hover:bg-[#0a0a0a]/5'}`}
              >
                <BookOpen size={14} />
                E-Perpustakaan
              </button>
              <button
                onClick={() => setCurrentTab('gateway')}
                className={`px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2 ${currentTab === 'gateway' ? 'bg-[#0a0a0a] text-white shadow' : 'text-[#0a0a0a]/60 hover:bg-[#0a0a0a]/5'}`}
              >
                <Cpu size={14} />
                PMC Gateway (REST & MCP)
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        {currentTab === 'library' ? (
          <div className="space-y-12 animate-fade-in">
            {/* Controls: Search & Tabs */}
            <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sticky top-4 z-20 bg-[#f5f5f4]/80 backdrop-blur-lg p-4 rounded-3xl border border-[#0a0a0a]/10 shadow-sm">
              
              {/* Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto hide-scrollbar">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${activeCategory === 'all' ? 'bg-[#0a0a0a] text-[#f5f5f4]' : 'bg-transparent text-[#0a0a0a]/60 hover:bg-[#0a0a0a]/5'}`}
                >
                  Semua Kategori
                </button>
                {categories.map((cat) => {
                  const Icon = iconMap[cat.icon];
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`flex items-center gap-2 whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${isActive ? 'bg-[#0a0a0a] text-[#f5f5f4]' : 'bg-transparent text-[#0a0a0a]/60 hover:bg-[#0a0a0a]/5'}`}
                    >
                      <Icon size={16} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Search */}
              <div className="relative w-full md:max-w-xs shrink-0">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a0a0a]/40" size={18} />
                <input
                  type="text"
                  placeholder="Cari perpustakaan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-[#0a0a0a]/10 rounded-full pl-11 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0a0a0a]/20 transition-shadow"
                />
              </div>
            </section>

            {/* Grid */}
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredData.map((item, index) => {
                  const catConfig = categories.find(c => c.id === item.category);
                  const Icon = catConfig ? iconMap[catConfig.icon] : FileText;

                  return (
                    <motion.a
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25, delay: index * 0.05 }}
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block p-6 bg-white rounded-[24px] border border-[#0a0a0a]/5 hover:border-[#0a0a0a]/20 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden"
                    >
                      {/* Subtle category color indicator */}
                      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform translate-x-2 -translate-y-2 group-hover:scale-110 duration-500">
                        <Icon size={120} />
                      </div>
                      
                      <div className="relative space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0a0a0a]/5 text-[#0a0a0a] group-hover:bg-[#0a0a0a] group-hover:text-white transition-colors duration-300">
                            <Icon size={18} />
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]/50">
                            {catConfig?.label}
                          </span>
                        </div>

                        <div className="space-y-2 pr-6 pb-4">
                          <div>
                            <h3 className="text-lg font-medium leading-snug group-hover:text-blue-600 transition-colors" dir="rtl">
                              {item.title}
                            </h3>
                            <p className="text-sm font-medium text-[#0a0a0a]/70 mt-1">
                              {item.titleId}
                            </p>
                          </div>
                          {item.description && (
                            <p className="text-xs text-[#0a0a0a]/50 italic">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="absolute bottom-6 right-6 flex items-center justify-center w-8 h-8 rounded-full border border-[#0a0a0a]/10 group-hover:bg-[#0a0a0a] group-hover:border-[#0a0a0a] transition-all duration-300">
                        <ExternalLink size={14} className="text-[#0a0a0a]/50 group-hover:text-white transition-colors" />
                      </div>
                    </motion.a>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {filteredData.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 space-y-4"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white border border-[#0a0a0a]/10 mb-2">
                  <Search size={24} className="text-[#0a0a0a]/40" />
                </div>
                <h3 className="text-xl font-medium">Sumber tidak ditemukan</h3>
                <p className="text-[#0a0a0a]/50">Kami tidak dapat menemukan apa pun yang cocok dengan "{searchQuery}"</p>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="animate-fade-in">
            <DevDashboard />
          </div>
        )}
      </main>

      <footer className="border-t border-[#0a0a0a]/10 py-8 text-center text-sm font-medium text-[#0a0a0a]/40 mt-12 uppercase tracking-widest">
        Perpustakaan Mahasiswa Cungkring &copy; {new Date().getFullYear()}
      </footer>

      <TanyaKiAI />
    </div>
  );
}
