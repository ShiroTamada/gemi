"use client";
import React, { useEffect, useState } from "react";

export default function Loader() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading or wait for resources
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500); // 1.5s splash screen

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div className="loader-overlay">
      <div className="loader-spinner"></div>
      <div className="loader-text"></div>
    </div>
  );
}
