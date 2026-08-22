import { useState, useCallback } from "react";
import UploadZone from "./components/UploadZone.jsx";
import LoadingState from "./components/LoadingState.jsx";
import Workspace from "./components/Workspace.jsx";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE || "";

export default function App() {
  const [status, setStatus] = useState("idle"); // idle | loading | error | done
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);

  const handleFile = useCallback(async (file) => {
    setStatus("loading");
    setError(null);
    setFileName(file.name);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong while analyzing your file.");
      }

      setResult(data);
      setStatus("done");
    } catch (err) {
      setError(err.message || "Couldn't reach the analyzer. Is the backend running?");
      setStatus("error");
    }
  }, []);

  const reset = () => {
    setStatus("idle");
    setResult(null);
    setError(null);
    setFileName(null);
  };

  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead__mark">§</div>
        <div>
          <h1 className="masthead__title">Marginalia</h1>
          <p className="masthead__tagline">
            Upload a draft post. Get it marked up like an editor's desk copy.
          </p>
        </div>
        {status === "done" && (
          <button className="masthead__reset" onClick={reset}>
            ↺ New upload
          </button>
        )}
      </header>

      <main className="app__main">
        {status === "idle" && <UploadZone onFile={handleFile} />}
        {status === "loading" && <LoadingState fileName={fileName} />}
        {status === "error" && (
          <div className="error-panel" role="alert">
            <p className="error-panel__title">Couldn't read that file.</p>
            <p className="error-panel__message">{error}</p>
            <button className="error-panel__retry" onClick={reset}>
              Try another file
            </button>
          </div>
        )}
        {status === "done" && result && <Workspace result={result} />}
      </main>
    </div>
  );
}
