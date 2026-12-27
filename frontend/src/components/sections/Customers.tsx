import type { Dictionary } from "@/i18n/get-dictionary";
const technologies = [
  ["Whisper STT", "M3 10v4m4-9v14m5-17v20m5-15v10m4-7v4"],
  ["Neural TTS", "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14"],
  [
    "Agent Core",
    "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  ],
  ["VoiceGuard", "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6"],
  ["REST API", "m7 6-6 6 6 6m10-12 6 6-6 6M14 3 10 21"],
  ["On-Prem", "M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1m-1 11h1"],
];
export default function Customers({ dict }: { dict: Dictionary }) {
  return (
    <ul className="frame tools" aria-label={dict.customers.alt}>
      {technologies.map(([name, path]) => (
        <li key={name}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={path} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  );
}
