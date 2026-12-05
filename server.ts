import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { libraryData, categories } from "./src/data";

// Type definitions
interface ApiKey {
  id: string;
  key: string;
  name: string;
  createdAt: string;
  callsCount: number;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// API Keys Storage Path
const KEYS_FILE = path.join(process.cwd(), "api-keys.json");

// Helper to load API keys
function loadApiKeys(): ApiKey[] {
  try {
    if (fs.existsSync(KEYS_FILE)) {
      const data = fs.readFileSync(KEYS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error loading API keys:", error);
  }
  return [];
}

// Helper to save API keys
function saveApiKeys(keys: ApiKey[]) {
  try {
    fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving API keys:", error);
  }
}

// Ensure at least one default API key exists for demonstration/testing
let apiKeys = loadApiKeys();
if (apiKeys.length === 0) {
  apiKeys = [
    {
      id: "default-key",
      key: "pmc_key_demo123",
      name: "Default Demo Key",
      createdAt: new Date().toISOString(),
      callsCount: 0,
    }
  ];
  saveApiKeys(apiKeys);
}

// API Key Validation Middleware for standard REST routes
function validateApiKey(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Allow requests without API key for certain UI/auth routes
  if (req.path.startsWith("/api/v1/keys") || req.path.startsWith("/api/mcp")) {
    return next();
  }

  let key = req.headers.authorization?.split(" ")[1];
  if (!key) {
    key = req.query.api_key as string;
  }

  if (!key) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "API Key is missing. Please provide it in Authorization header as 'Bearer <key>' or as a query parameter '?api_key=<key>'."
    });
  }

  const keys = loadApiKeys();
  const apiKeyObj = keys.find((k) => k.key === key);

  if (!apiKeyObj) {
    return res.status(403).json({
      error: "Forbidden",
      message: "Invalid API Key. Please generate a valid key from the Developer Console."
    });
  }

  // Increment usage count asynchronously
  apiKeyObj.callsCount += 1;
  saveApiKeys(keys);

  next();
}

// --- REST ENDPOINTS ---

// 1. Get API Keys (internal dashboard helper, doesn't require key)
app.get("/api/v1/keys", (req, res) => {
  res.json(loadApiKeys());
});

// 2. Generate a new API Key
app.post("/api/v1/keys", (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "Bad Request", message: "Name parameter is required and must be a string." });
  }

  const keys = loadApiKeys();
  const randomStr = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const newKey: ApiKey = {
    id: "k-" + Math.random().toString(36).substring(2, 9),
    key: `pmc_key_${randomStr}`,
    name,
    createdAt: new Date().toISOString(),
    callsCount: 0,
  };

  keys.push(newKey);
  saveApiKeys(keys);

  res.status(201).json({
    message: "API Key created successfully",
    apiKey: newKey
  });
});

// 3. Delete/Revoke an API Key
app.delete("/api/v1/keys/:id", (req, res) => {
  const { id } = req.params;
  const keys = loadApiKeys();
  const index = keys.findIndex((k) => k.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Not Found", message: "API Key not found." });
  }

  keys.splice(index, 1);
  saveApiKeys(keys);

  res.json({ message: "API Key revoked successfully" });
});

// 4. Search Library Database (Requires API Key)
app.get("/api/v1/search", validateApiKey, (req, res) => {
  const { q, category, limit, offset } = req.query;

  let queryStr = typeof q === "string" ? q.toLowerCase() : "";
  let catStr = typeof category === "string" ? category : "all";

  let results = libraryData;

  // Filter by category
  if (catStr !== "all") {
    results = results.filter((item) => item.category === catStr);
  }

  // Filter by query
  if (queryStr) {
    results = results.filter((item) => {
      const titleMatch = item.title?.toLowerCase().includes(queryStr);
      const titleIdMatch = item.titleId?.toLowerCase().includes(queryStr);
      const urlMatch = item.url?.toLowerCase().includes(queryStr);
      const descMatch = item.description?.toLowerCase().includes(queryStr);
      return titleMatch || titleIdMatch || urlMatch || descMatch;
    });
  }

  const total = results.length;

  // Pagination
  const limitNum = limit ? parseInt(limit as string, 10) : 50;
  const offsetNum = offset ? parseInt(offset as string, 10) : 0;

  results = results.slice(offsetNum, offsetNum + limitNum);

  res.json({
    query: q || "",
    category: catStr,
    totalResults: total,
    limit: limitNum,
    offset: offsetNum,
    results
  });
});

// 5. Get Categories
app.get("/api/v1/categories", (req, res) => {
  res.json(categories);
});

// 6. Get Stats
app.get("/api/v1/stats", (req, res) => {
  const total = libraryData.length;
  const categoryCounts = categories.reduce((acc, cat) => {
    acc[cat.id] = libraryData.filter((item) => item.category === cat.id).length;
    return acc;
  }, {} as Record<string, number>);

  res.json({
    totalEntries: total,
    categoryCounts,
    lastUpdated: new Date().toISOString(), // simulated
  });
});


// --- MODEL CONTEXT PROTOCOL (MCP) IMPLEMENTATION ---

// Store active MCP SSE clients
const mcpSessions = new Map<string, express.Response>();

// Handle an incoming JSON-RPC payload for MCP
function handleMcpRequest(payload: any) {
  const { jsonrpc, method, params, id } = payload;

  if (jsonrpc !== "2.0") {
    return {
      jsonrpc: "2.0",
      id: id || null,
      error: { code: -32600, message: "Invalid JSON-RPC request format." }
    };
  }

  switch (method) {
    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            {
              name: "search_library",
              description: "Cari kitab, jurnal ilmiah Scopus, manuskrip, arsip, dan e-book dari database lengkap Perpustakaan Mahasiswa Cungkring.",
              inputSchema: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "Kata kunci pencarian spesifik (contoh: 'Tafsir', 'Hadits', 'Sejarah Islam', 'Filasafat Agama')."
                  },
                  category: {
                    type: "string",
                    description: "Kategori filter pencarian (scientific, libraries, pdf_sites, telegram, atau all).",
                    enum: ["all", "scientific", "libraries", "pdf_sites", "telegram"]
                  },
                  limit: {
                    type: "number",
                    description: "Jumlah maksimum hasil yang dikembalikan (default: 10, maksimal: 50)."
                  }
                },
                required: ["query"]
              }
            },
            {
              name: "get_library_stats",
              description: "Dapatkan statistik saat ini tentang database perpustakaanPMC (jumlah total, pembagian kategori, dll).",
              inputSchema: {
                type: "object",
                properties: {}
              }
            }
          ]
        }
      };

    case "tools/call":
      const toolName = params?.name;
      const args = params?.arguments || {};

      if (toolName === "search_library") {
        const q = (args.query || "").toLowerCase();
        const category = args.category || "all";
        const limit = Math.min(args.limit || 10, 50);

        let filtered = libraryData;
        if (category !== "all") {
          filtered = filtered.filter((item) => item.category === category);
        }

        if (q) {
          filtered = filtered.filter((item) => {
            const titleMatch = item.title?.toLowerCase().includes(q);
            const titleIdMatch = item.titleId?.toLowerCase().includes(q);
            const urlMatch = item.url?.toLowerCase().includes(q);
            const descMatch = item.description?.toLowerCase().includes(q);
            return titleMatch || titleIdMatch || urlMatch || descMatch;
          });
        }

        const resultsCount = filtered.length;
        const sliced = filtered.slice(0, limit);

        const resultsText = sliced.map((item, idx) => {
          return `${idx + 1}. [${item.titleId || item.title}](${item.url}) - Kategori: ${item.category}${item.description ? ` (${item.description})` : ""}`;
        }).join("\n");

        const contentText = `Menemukan total ${resultsCount} hasil untuk pencarian '${q}' (menampilkan ${sliced.length} hasil teratas):\n\n${resultsText || "Tidak ada hasil yang cocok dengan kueri tersebut."}`;

        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: contentText
              }
            ]
          }
        };
      } else if (toolName === "get_library_stats") {
        const total = libraryData.length;
        const counts = categories.map(cat => {
          const count = libraryData.filter(i => i.category === cat.id).length;
          return `- ${cat.label} (${cat.id}): ${count} item`;
        }).join("\n");

        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: `Statistik Database Perpustakaan Mahasiswa Cungkring:\nTotal Pustaka Terdaftar: ${total} item\n\nKategori:\n${counts}`
              }
            ]
          }
        };
      } else {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Tool '${toolName}' tidak ditemukan.` }
        };
      }

    default:
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Metode '${method}' tidak didukung oleh MCP PMC Server ini.` }
      };
  }
}

// MCP Direct Post endpoint (simplifies usage, some MCP proxies support direct post)
app.post("/api/mcp", (req, res) => {
  const response = handleMcpRequest(req.body);
  res.json(response);
});

// MCP SSE Registration Endpoint
app.get("/api/mcp/sse", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sessionId = "sess-" + Math.random().toString(36).substring(2, 15);
  mcpSessions.set(sessionId, res);

  console.log(`MCP SSE Client connected. SessionId: ${sessionId}`);

  // Send the connection endpoint config (this is the standard MCP SSE bootstrap payload)
  const endpointUrl = `/api/mcp/message?sessionId=${sessionId}`;
  res.write(`event: endpoint\ndata: ${endpointUrl}\n\n`);

  req.on("close", () => {
    console.log(`MCP SSE Client disconnected. SessionId: ${sessionId}`);
    mcpSessions.delete(sessionId);
  });
});

// MCP SSE Messages Handler (Receives JSON-RPC from client and pipes response to SSE)
app.post("/api/mcp/message", (req, res) => {
  const { sessionId } = req.query;

  if (!sessionId || typeof sessionId !== "string") {
    return res.status(400).json({ error: "Missing sessionId parameter" });
  }

  const clientRes = mcpSessions.get(sessionId);
  if (!clientRes) {
    return res.status(404).json({ error: "Active SSE session not found" });
  }

  const rpcResponse = handleMcpRequest(req.body);

  // Write the response as a SSE event message
  clientRes.write(`event: message\ndata: ${JSON.stringify(rpcResponse)}\n\n`);

  res.status(202).send("Accepted");
});


// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=================================================`);
    console.log(`  PMC Server is running on port: ${PORT}`);
    console.log(`  REST API Gateway Base URL: http://localhost:${PORT}/api/v1`);
    console.log(`  MCP SSE Connection Endpoint: http://localhost:${PORT}/api/mcp/sse`);
    console.log(`=================================================`);
  });
}

startServer();
