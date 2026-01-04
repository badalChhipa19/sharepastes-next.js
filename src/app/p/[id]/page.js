"use client";
import { useEffect, useState, use } from "react";
import styles from "./page.module.css";

export default function ViewPaste({ params }) {
  const { id } = use(params);
  const [paste, setPaste] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchPaste = async () => {
      try {
        const res = await fetch(`/api/pastes/${id}`);
        const data = await res.json();

        if (res.ok) {
          setPaste(data);
        } else {
          setError(data.message || "Paste not found or expired");
        }
      } catch (err) {
        console.error("Error fetching paste:", err);
        setError("Server error, please try again later");
      }
    };

    fetchPaste();
  }, [id]);

  return (
    <div className={styles.pasteView}>
      <h1>View Paste</h1>
      {error && <p className={styles.error}>{error}</p>}
      {paste && (
        <div className={styles.pasteBox}>
          <pre>{paste.content}</pre>
          <p>
            Remaining views:{" "}
            {paste.remaining_views !== null
              ? paste.remaining_views
              : "Unlimited"}
          </p>
          <p>
            Expires at:{" "}
            {paste.expires_at
              ? new Date(paste.expires_at).toLocaleString()
              : "Never"}
          </p>
        </div>
      )}
    </div>
  );
}
