// Get base URL from .env, fallback to localhost:5000/api
const API_BASE =
  import.meta.env.VITE_API_BASE?.replace(/\/$/, "") || "http://localhost:5000/api";

/**
 * Fetch single stock by symbol
 * @param {string} symbol - e.g., "AAPL"
 * @returns {Promise<object|null>}
 */
export async function getStock(symbol) {
  if (!symbol) return null;

  try {
    const res = await fetch(`${API_BASE}/stocks?symbols=${symbol}`, {
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch stock (${res.status})`);
    }

    const data = await res.json();

    // ✅ Handle normalized error from backend
    if (Array.isArray(data) && data[0]?.status === "error") {
      console.error(`❌ Stock API error: ${data[0].message}`);
      return null;
    }

    return Array.isArray(data) ? data[0] : data;
  } catch (error) {
    console.error("❌ getStock error:", error.message);
    return null;
  }
}

/**
 * Fetch multiple stocks
 * @param {string[]} symbols - e.g., ["IBM", "AAPL", "MSFT"]
 * @returns {Promise<object[]>}
 */
export async function getAllStocks(symbols = ["IBM", "AAPL", "MSFT"]) {
  if (!Array.isArray(symbols) || symbols.length === 0) return [];

  try {
    const query = symbols.map((s) => s.trim().toUpperCase()).join(",");
    const res = await fetch(`${API_BASE}/stocks?symbols=${query}`, {
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch stocks (${res.status})`);
    }

    const data = await res.json();

    // ✅ Filter out errors from backend
    return data.filter((item) => !item.status || item.status !== "error");
  } catch (error) {
    console.error("❌ getAllStocks error:", error.message);
    return [];
  }
}

/**
 * Add a new stock (optional - for saving user-preferred stocks in DB)
 * @param {object} stock
 * @returns {Promise<object|null>}
 */
export async function addStock(stock) {
  if (!stock || !stock.symbol) {
    console.error("❌ addStock error: Invalid stock object");
    return null;
  }

  try {
    const res = await fetch(`${API_BASE}/stocks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(stock),
    });

    if (!res.ok) {
      throw new Error(`Failed to add stock (${res.status})`);
    }

    return await res.json();
  } catch (error) {
    console.error("❌ addStock error:", error.message);
    return null;
  }
}
