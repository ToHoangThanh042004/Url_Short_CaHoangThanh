const { useMemo, useState } = React;

function extractCodeFromShortUrl(shortUrl) {
  try {
    const parsed = new URL(shortUrl);
    return parsed.pathname.replace("/", "");
  } catch (error) {
    return "";
  }
}

function App() {
  const [urlInput, setUrlInput] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [statsData, setStatsData] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState("");

  const derivedCode = useMemo(() => {
    if (codeInput.trim()) return codeInput.trim();
    if (shortUrl) return extractCodeFromShortUrl(shortUrl);
    return "";
  }, [codeInput, shortUrl]);

  async function handleCreateShortUrl(event) {
    event.preventDefault();
    setError("");
    setStatsData(null);

    if (!urlInput.trim()) {
      setError("Please enter a URL before creating a short link.");
      return;
    }

    setCreateLoading(true);

    try {
      const response = await fetch("/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: urlInput.trim() }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not create short URL.");
      }

      setShortUrl(data.shortUrl || "");
      setCodeInput("");
    } catch (requestError) {
      setError(requestError.message || "Something went wrong while shortening.");
    } finally {
      setCreateLoading(false);
    }
  }

  async function handleGetStats(event) {
    event.preventDefault();
    setError("");

    if (!derivedCode) {
      setError("Enter a code or create a short link first.");
      return;
    }

    setStatsLoading(true);

    try {
      const response = await fetch(`/stats/${encodeURIComponent(derivedCode)}`);

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Cannot fetch stats for this code.");
      }

      const data = await response.json();
      setStatsData(data);
    } catch (requestError) {
      setStatsData(null);
      setError(requestError.message || "Something went wrong while loading stats.");
    } finally {
      setStatsLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="orb orb-left" aria-hidden="true"></div>
      <div className="orb orb-right" aria-hidden="true"></div>

      <section className="card">
        <p className="badge">React UI + Existing Backend</p>
        <h1>URL Shortener Dashboard</h1>
        <p className="subtitle">
          Create short links and inspect click stats using your current Express logic.
        </p>

        <form className="panel" onSubmit={handleCreateShortUrl}>
          <label htmlFor="url-input">Original URL</label>
          <div className="inline-field">
            <input
              id="url-input"
              type="url"
              placeholder="https://example.com/very/long/path"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
            />
            <button type="submit" disabled={createLoading}>
              {createLoading ? "Creating..." : "Shorten"}
            </button>
          </div>
        </form>

        {shortUrl ? (
          <div className="result" role="status">
            <span>Short URL</span>
            <a href={shortUrl} target="_blank" rel="noreferrer">
              {shortUrl}
            </a>
          </div>
        ) : null}

        <form className="panel" onSubmit={handleGetStats}>
          <label htmlFor="code-input">Short Code</label>
          <div className="inline-field">
            <input
              id="code-input"
              type="text"
              placeholder="auto-filled after creating"
              value={codeInput}
              onChange={(event) => setCodeInput(event.target.value)}
            />
            <button type="submit" disabled={statsLoading}>
              {statsLoading ? "Loading..." : "Get Stats"}
            </button>
          </div>
        </form>

        {statsData ? (
          <section className="stats" aria-live="polite">
            <h2>Statistics</h2>
            <div className="stats-grid">
              <article>
                <span>Original URL</span>
                <p title={statsData.url}>{statsData.url}</p>
              </article>
              <article>
                <span>Clicks</span>
                <p>{statsData.clicks}</p>
              </article>
            </div>
          </section>
        ) : null}

        {error ? <p className="error">{error}</p> : null}
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
