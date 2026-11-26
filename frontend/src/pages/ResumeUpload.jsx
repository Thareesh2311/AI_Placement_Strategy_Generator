import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { apiRequest } from "../api";

export default function ResumeUpload() {
  const { flow, setFlow } = useOutletContext();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef(null);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  function handleFileChange(event) {
    const selected = event.target.files?.[0];
    setFile(null);
    setError("");

    if (!selected) return;

    if (!/\.(pdf|docx)$/i.test(selected.name)) {
      setError("Select a PDF or DOCX resume.");
      event.target.value = "";
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("Maximum file size is 5 MB.");
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!file || loading) return;

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const data = await apiRequest("/api/resumes/upload", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      setFlow((previous) => ({
        ...previous,
        resume: data,
        role: null,
        analysis: null,
        strategy: null,
      }));

      setFile(null);
      event.target.reset();
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <>
      <header className="page-header">
        <span className="eyebrow">STEP 1</span>
        <h1>Upload your resume</h1>
        <p>Use a text-based PDF or DOCX, up to 5 MB.</p>
        <p>
        Your resume is processed to identify skills.
        Extracted text is stored in your browser session.
        Skill analysis and generated strategies are saved
        in our database. Relevant skill information is
        sent to our AI provider. Avoid uploading documents
        containing sensitive personal information.
      </p>
      </header>

      <section className="panel">
        <form onSubmit={handleUpload}>
          <label htmlFor="resume">Choose a resume</label>
          <input
            id="resume"
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            disabled={loading}
            required
          />

          {file && <p>Selected: {file.name}</p>}

          <button disabled={!file || loading}>
            {loading ? "Extracting text..." : "Upload & Extract"}
          </button>
        </form>

        {error && <p className="error" role="alert">{error}</p>}

        {flow.resume && (
          <div className="section-spacing">
            <div className="success">
              <strong>Current resume: {flow.resume.fileName}</strong>
              <p>{flow.resume.wordCount} words extracted</p>
            </div>

            <details>
              <summary>Review extracted text</summary>
              <pre className="text-preview">{flow.resume.text}</pre>
            </details>

            <Link className="button" to="/role">
              Continue to role selection
            </Link>
          </div>
        )}
      </section>
    </>
  );
}