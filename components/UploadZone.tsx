"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import SampleContractDropdown from "./SampleContractDropdown";

export default function UploadZone() {
  const [status, setStatus] = useState<"idle" | "uploading" | "analyzing" | "error">("idle");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState("");
  const router = useRouter();

  const processFile = async (file: File) => {
    setFileName(file.name);
    setStatus("uploading");
    setError("");
    setProgress("Reading contract...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        setError(uploadData.error || "Upload failed.");
        setStatus("error");
        return;
      }

      setStatus("analyzing");
      setProgress("AI is analyzing clauses, Indian Contract Act compliance, and risks...");

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractId: uploadData.contractId }),
      });

      const analyzeData = await analyzeRes.json();
      if (!analyzeRes.ok) {
        setError(analyzeData.error || "Analysis failed.");
        setStatus("error");
        return;
      }

      router.push(`/analyze/${uploadData.contractId}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) processFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: status === "uploading" || status === "analyzing",
  });

  const isLoading = status === "uploading" || status === "analyzing";

  return (
    <div className="stack">
      <div
        {...getRootProps({ "aria-label": "Upload a contract PDF" })}
        className={`card text-center !border-dashed ${isDragActive ? "!border-[var(--accent)] bg-[var(--accent-soft)]" : ""} ${isLoading ? "cursor-wait" : "cursor-pointer"}`}
      >
        <input {...getInputProps()} />
        {isLoading ? (
          <div role="status" className="py-6">
            <p className="font-semibold">{progress}</p>
            {fileName && <p className="small muted mt-1 break-all">{fileName}</p>}
          </div>
        ) : (
          <div className="py-4">
            <p className="serif font-semibold text-lg">{isDragActive ? "Drop to analyze" : "Drop your contract here"}</p>
            <p className="small muted mt-1">PDF only, up to 10 MB</p>
            <span className="btn btn-primary mt-4">Choose file</span>
          </div>
        )}
      </div>

      {status === "error" && error && <p role="alert" className="note note-error">{error}</p>}

      <SampleContractDropdown />
    </div>
  );
}
