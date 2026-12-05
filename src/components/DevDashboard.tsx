import { useState, useEffect } from "react";
import { Key, Plus, Trash2, Copy, Check, Terminal, Cpu, Database, Play, Code, AlertTriangle, Info, BookOpen } from "lucide-react";

interface ApiKey {
  id: string;
  key: string;
  name: string;
  createdAt: string;
  callsCount: number;
}

export function DevDashboard() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testQuery, setTestQuery] = useState("tafsir");
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [testResult, setTestResult] = useState<any>(null);
  const [isLoadingTest, setIsLoadingTest] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"api" | "mcp">("mcp");

  // Fetch active API keys from the gateway server
  const fetchKeys = async () => {
    try {
      const res = await fetch("/api/v1/keys");
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
        if (data.length > 0 && !selectedKey) {
          setSelectedKey(data[0].key);
        }
      }
    } catch (error) {
      console.error("Failed to fetch API keys:", error);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  // Generate new API Key
  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      const res = await fetch("/api/v1/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName }),
      });

      if (res.ok) {
        setNewKeyName("");
        fetchKeys();
      }
    } catch (error) {
      console.error("Failed to generate API Key:", error);
    }
  };

  // Revoke API Key
  const handleRevokeKey = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin mencabut (revoke) API Key ini? Aplikasi yang menggunakan key ini akan kehilangan akses.")) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/keys/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchKeys();
      }
    } catch (error) {
      console.error("Failed to revoke API Key:", error);
    }
  };

  // Copy text to clipboard helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Test API request sandbox
  const handleTestRequest = async () => {
    if (!selectedKey) return;
    setIsLoadingTest(true);
    try {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(testQuery)}&api_key=${selectedKey}`);
      const data = await res.json();
      setTestResult(data);
    } catch (error) {
      setTestResult({ error: "Request Failed", message: "Gagal menghubungi API Gateway" });
    } finally {
      setIsLoadingTest(false);
    }
  };

  const appBaseUrl = window.location.origin;

  // Configuration JSONs for Claude and Cursor
  const claudeConfig = JSON.stringify({
    "mcpServers": {
      "perpustakaan-cungkring": {
        "command": "npx",
        "args": [
          "-y",
          "@modelcontextprotocol/client-sse",
          `${appBaseUrl}/api/mcp/sse`
        ]
      }
    }
  }, null, 2);

  const cursorConfig = {
    name: "Perpustakaan Mahasiswa Cungkring",
    type: "SSE",
    url: `${appBaseUrl}/api/mcp/sse`
  };

  return (
    <div className="space-y-12">
      {/* Overview Banner */}
      <div className="bg-[#0a0a0a] text-white p-8 rounded-3xl border border-[#0a0a0a]/10 relative overflow-hidden shadow-xl">
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #ffffff 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-xs font-semibold tracking-wider uppercase text-blue-300">
            <Cpu size={12} />
            <span>Open Integration Gateway</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">PMC API & MCP Gateway</h2>
          <p className="text-white/70 text-base leading-relaxed">
            Berikan kecerdasan pustaka PMC kepada AI Assistant Anda (Claude, Cursor, GPT) atau integrasikan data perpustakaan kami yang komprehensif ke aplikasi pihak ketiga Anda menggunakan API Key standar dan Model Context Protocol (MCP).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Keys and Sandbox */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* API Keys Management */}
          <div className="bg-white p-8 rounded-3xl border border-[#0a0a0a]/5 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
                  <Key size={18} className="text-[#0a0a0a]/70" />
                  Manajemen API Keys
                </h3>
                <p className="text-xs text-[#0a0a0a]/50 mt-1">Buat kredensial unik untuk mengautentikasi permintaan API eksternal.</p>
              </div>
            </div>

            {/* Create Key Form */}
            <form onSubmit={handleGenerateKey} className="flex gap-3">
              <input
                type="text"
                placeholder="Nama API Key (misal: Cursor AI, Bot Telegram)"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1 bg-stone-50 border border-[#0a0a0a]/10 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#0a0a0a]/10 transition-shadow"
              />
              <button
                type="submit"
                className="bg-[#0a0a0a] text-white hover:bg-[#0a0a0a]/85 transition-colors px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 shrink-0"
              >
                <Plus size={16} />
                Generate Key
              </button>
            </form>

            {/* Keys Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-100 text-xs text-[#0a0a0a]/40 font-semibold uppercase tracking-wider">
                    <th className="pb-3 font-medium">Nama / Label</th>
                    <th className="pb-3 font-medium">API Key Token</th>
                    <th className="pb-3 font-medium text-center">Calls</th>
                    <th className="pb-3 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-stone-50">
                  {keys.map((k) => (
                    <tr key={k.id} className="group hover:bg-stone-50/50 transition-colors">
                      <td className="py-4 pr-3 font-medium text-[#0a0a0a]">
                        {k.name}
                        <div className="text-[10px] text-stone-400 font-normal mt-0.5">Dibuat: {new Date(k.createdAt).toLocaleDateString('id-ID')}</div>
                      </td>
                      <td className="py-4 pr-3 font-mono text-xs">
                        <div className="flex items-center gap-1.5 bg-stone-100 px-2.5 py-1.5 rounded-lg border border-stone-200/50 max-w-[200px] justify-between">
                          <span className="truncate">{k.key}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(k.key, k.id)}
                            className="text-stone-400 hover:text-stone-950 transition-colors p-0.5 rounded"
                          >
                            {copiedId === k.id ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono text-center text-xs font-semibold text-stone-600">
                        {k.callsCount}
                      </td>
                      <td className="py-4 pl-3 text-right">
                        <button
                          onClick={() => handleRevokeKey(k.id)}
                          className="text-stone-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all"
                          title="Revoke Key"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {keys.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-stone-400 text-xs">
                        Belum ada API Key yang dibuat. Masukkan nama di atas untuk membuat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Sandbox */}
          <div className="bg-white p-8 rounded-3xl border border-[#0a0a0a]/5 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2">
                <Terminal size={18} className="text-[#0a0a0a]/70" />
                API Sandbox & Playground
              </h3>
              <p className="text-xs text-[#0a0a0a]/50 mt-1">Uji panggilan REST API langsung ke sistem gateway Perpustakaan PMC.</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Gunakan API Key</label>
                  <select
                    value={selectedKey}
                    onChange={(e) => setSelectedKey(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#0a0a0a]/10"
                  >
                    <option value="">-- Pilih API Key --</option>
                    {keys.map((k) => (
                      <option key={k.id} value={k.key}>{k.name} ({k.key.substring(0, 15)}...)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Kueri Pencarian (q)</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={testQuery}
                      onChange={(e) => setTestQuery(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 pr-10 text-xs outline-none focus:ring-2 focus:ring-[#0a0a0a]/10"
                    />
                    <button
                      onClick={handleTestRequest}
                      disabled={isLoadingTest || !selectedKey}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg bg-[#0a0a0a] text-white hover:bg-[#0a0a0a]/80 disabled:bg-stone-200 disabled:text-stone-400 transition-colors"
                    >
                      <Play size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Endpoint display */}
              <div className="bg-stone-50 border border-stone-200 p-3 rounded-xl flex items-center justify-between text-[11px] font-mono text-stone-600">
                <span className="truncate">
                  <span className="text-green-700 font-semibold uppercase mr-1">GET</span>
                  {appBaseUrl}/api/v1/search?q={encodeURIComponent(testQuery)}&api_key={selectedKey || "<PILIH_KEY>"}
                </span>
                <button
                  onClick={() => handleCopy(`${appBaseUrl}/api/v1/search?q=${encodeURIComponent(testQuery)}&api_key=${selectedKey}`, "url")}
                  className="text-stone-400 hover:text-stone-900 transition-colors ml-2 shrink-0"
                >
                  <Copy size={12} />
                </button>
              </div>

              {/* JSON result console */}
              {testResult && (
                <div className="space-y-2">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-stone-500">API Response Body</span>
                  <pre className="bg-stone-900 text-stone-100 p-4 rounded-xl text-xs font-mono max-h-60 overflow-y-auto overflow-x-auto leading-relaxed border border-stone-800">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Docs and MCP instructions */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Documentation Tabs Selector */}
          <div className="bg-white p-6 rounded-3xl border border-[#0a0a0a]/5 shadow-sm space-y-6">
            <div className="flex border-b border-stone-100">
              <button
                onClick={() => setActiveSubTab("mcp")}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 text-center transition-colors flex items-center justify-center gap-2 ${activeSubTab === "mcp" ? "border-[#0a0a0a] text-[#0a0a0a]" : "border-transparent text-stone-400 hover:text-stone-600"}`}
              >
                <Cpu size={16} />
                MCP Configuration
              </button>
              <button
                onClick={() => setActiveSubTab("api")}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 text-center transition-colors flex items-center justify-center gap-2 ${activeSubTab === "api" ? "border-[#0a0a0a] text-[#0a0a0a]" : "border-transparent text-stone-400 hover:text-stone-600"}`}
              >
                <Code size={16} />
                REST API Docs
              </button>
            </div>

            {/* MCP Docs Panel */}
            {activeSubTab === "mcp" && (
              <div className="space-y-6 text-sm text-[#0a0a0a]/70 leading-relaxed">
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex gap-3 text-xs text-blue-900">
                  <Info size={16} className="shrink-0 text-blue-600 mt-0.5" />
                  <div>
                    <strong className="font-semibold block mb-0.5">Model Context Protocol (MCP)</strong>
                    Protokol open-source dari Anthropic yang memungkinkan LLM (seperti Claude Desktop atau Cursor) membaca database eksternal dan memicu fungsi secara lokal/cloud.
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-stone-950 flex items-center gap-1.5">
                    <Database size={14} />
                    MCP Tools yang Disediakan:
                  </h4>
                  <ul className="list-disc pl-5 space-y-2 text-xs">
                    <li>
                      <strong className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded">search_library</strong>
                      <span className="block mt-0.5 text-stone-500">Mencari referensi kitab, jurnal, link Drive, dan dokumen PMC.</span>
                    </li>
                    <li>
                      <strong className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded">get_library_stats</strong>
                      <span className="block mt-0.5 text-stone-500">Mengambil ringkasan statistik database.</span>
                    </li>
                  </ul>
                </div>

                {/* Claude Desktop Configuration */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-stone-950">Cara pakai di Claude Desktop</h4>
                  <p className="text-xs text-stone-500">
                    Buka konfigurasi Claude Desktop di komputer Anda di <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-[10px]">~/Library/Application Support/Claude/claude_desktop_config.json</code> (Mac) atau <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-[10px]">%APPDATA%\Claude\claude_desktop_config.json</code> (Windows) lalu masukkan konfigurasi berikut:
                  </p>
                  
                  <div className="relative">
                    <pre className="bg-stone-900 text-stone-100 p-4 rounded-xl text-[10px] font-mono leading-normal overflow-x-auto">
                      {claudeConfig}
                    </pre>
                    <button
                      onClick={() => handleCopy(claudeConfig, "claude-json")}
                      className="absolute right-3 top-3 p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      {copiedId === "claude-json" ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>

                {/* Cursor Configuration */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-stone-950">Cara pakai di Cursor AI Editor</h4>
                  <ol className="list-decimal pl-5 text-xs space-y-1.5 text-stone-500">
                    <li>Buka <strong className="text-stone-700">Cursor Settings &gt; Features &gt; MCP</strong>.</li>
                    <li>Klik tombol <strong className="text-stone-700">+ Add New MCP Server</strong>.</li>
                    <li>Masukkan konfigurasi berikut:</li>
                  </ol>
                  
                  <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-2.5 text-xs">
                    <div>
                      <span className="text-stone-400 block font-semibold text-[10px] uppercase">Name</span>
                      <span className="font-mono text-stone-800">{cursorConfig.name}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block font-semibold text-[10px] uppercase">Type</span>
                      <span className="font-mono text-stone-800">{cursorConfig.type}</span>
                    </div>
                    <div className="relative">
                      <span className="text-stone-400 block font-semibold text-[10px] uppercase">URL</span>
                      <span className="font-mono text-stone-800 block break-all pr-8">{cursorConfig.url}</span>
                      <button
                        onClick={() => handleCopy(cursorConfig.url, "cursor-url")}
                        className="absolute right-0 bottom-0 p-1 text-stone-400 hover:text-stone-950 transition-colors"
                      >
                        {copiedId === "cursor-url" ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* REST API Docs Panel */}
            {activeSubTab === "api" && (
              <div className="space-y-6 text-sm text-[#0a0a0a]/70 leading-relaxed">
                <div className="space-y-3">
                  <h4 className="font-semibold text-stone-950">1. Authenticated Search Request</h4>
                  <p className="text-xs text-stone-500">
                    Gunakan endpoint ini untuk mencari semua database secara programatik. Kunci otorisasi dapat dikirim lewat header HTTP maupun parameter kueri.
                  </p>
                  
                  <div className="bg-stone-50 border border-stone-200 p-3 rounded-xl text-xs font-mono space-y-1">
                    <div><span className="text-green-700 font-semibold mr-1">GET</span> /api/v1/search</div>
                    <div className="text-[10px] text-stone-400 mt-2">HEADERS:</div>
                    <div className="text-[10px] text-stone-600 font-semibold">Authorization: Bearer &lt;API_KEY&gt;</div>
                  </div>

                  <h5 className="font-semibold text-xs text-stone-800 mt-4">Parameter Kueri:</h5>
                  <table className="w-full text-xs text-left text-stone-500">
                    <thead>
                      <tr className="border-b border-stone-100 font-semibold text-stone-700">
                        <th className="py-1">Param</th>
                        <th className="py-1">Tipe</th>
                        <th className="py-1">Deskripsi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-stone-50">
                        <td className="py-1.5 font-mono text-stone-800">q</td>
                        <td className="py-1.5">string</td>
                        <td className="py-1.5 text-[11px]">Kata kunci pencarian (opsional)</td>
                      </tr>
                      <tr className="border-b border-stone-50">
                        <td className="py-1.5 font-mono text-stone-800">category</td>
                        <td className="py-1.5">string</td>
                        <td className="py-1.5 text-[11px]">Filter kategori: scientific, libraries, pdf_sites, telegram</td>
                      </tr>
                      <tr className="border-b border-stone-50">
                        <td className="py-1.5 font-mono text-stone-800">limit</td>
                        <td className="py-1.5">number</td>
                        <td className="py-1.5 text-[11px]">Batas hasil (default: 50)</td>
                      </tr>
                      <tr className="border-b border-stone-50">
                        <td className="py-1.5 font-mono text-stone-800">offset</td>
                        <td className="py-1.5">number</td>
                        <td className="py-1.5 text-[11px]">Halaman hasil (default: 0)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-stone-950">2. Get Database Stats</h4>
                  <p className="text-xs text-stone-500">
                    Mendapatkan statistik ringkas kategori dan jumlah data yang aktif di PMC.
                  </p>
                  
                  <div className="bg-stone-50 border border-stone-200 p-3 rounded-xl text-xs font-mono space-y-1">
                    <div><span className="text-green-700 font-semibold mr-1">GET</span> /api/v1/stats</div>
                  </div>
                </div>

                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs flex gap-3 text-stone-600">
                  <AlertTriangle size={18} className="shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong className="font-semibold block text-stone-800 mb-0.5">Aturan Rate Limit</strong>
                    Gateway mengizinkan hingga 100 request/menit untuk satu API Key guna menjamin ketersediaan sistem.
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
