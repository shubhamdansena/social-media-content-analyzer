import { useRef, useState } from "react";

const ACCEPTED = ".pdf,.png,.jpg,.jpeg,.webp";

export default function UploadZone({ onFile }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  const onChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };

  return (
    <section className="hero">
      <div
        className={`dropzone ${isDragging ? "dropzone--active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={openPicker}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openPicker()}
        aria-label="Upload a PDF or image to analyze"
      >
        <div className="dropzone__glyph">✎</div>
        <p className="dropzone__title">Drop a draft post here</p>
        <p className="dropzone__subtitle">PDF, PNG, JPG, or WEBP — scanned or typed, up to 15MB</p>
        <span className="dropzone__button">Choose a file</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          onChange={onChange}
          hidden
        />
      </div>

      <ul className="hero__notes">
        <li>Text-based PDFs are parsed directly, formatting kept intact.</li>
        <li>Scanned images run through OCR to pull out readable text.</li>
        <li>Every upload gets marked up with engagement suggestions, like a copy edit.</li>
      </ul>
    </section>
  );
}
