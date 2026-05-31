"use client";

import { useState, useEffect } from "react";

function format(date: Date): string {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return mins === 1 ? "1 min ago" : `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(days / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

export default function RelativeTime({ date }: { date: string }) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    const d = new Date(date);
    setLabel(format(d));
    const id = setInterval(() => setLabel(format(d)), 60_000);
    return () => clearInterval(id);
  }, [date]);

  return <span className="text-[15px] text-neutral-500">{label}</span>;
}
