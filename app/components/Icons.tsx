const paths = {
  arrow: "M4 12h16m-6-6 6 6-6 6",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18m-13 5 2.5 2.5 5-5",
  check: "m5 12 4 4L19 6",
  shield: "M12 2 3.5 5v6c0 5.5 4 9 8.5 11 4.5-2 8.5-5.5 8.5-11V5L12 2ZM8 12l3 3 5-6",
  leaf: "M20 3C15 6 8 2 4 10c-3 7 3 12 10 9 6-3 6-9 6-16ZM3 22l12-12",
  helmet: "M3 16a9 9 0 0 1 6-10m6 0a9 9 0 0 1 6 10M9 11V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6M2 16h20v4H2Z",
  health: "M2 12h5l3-8 4 16 3-8h5",
  food: "M4 3v6c0 4 6 4 6 0V3M7 3v18M19 3c-3 2-4 6-4 11h4m0-11v18",
  layers: "m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M3 5h18M3 12h18M3 19h18",
  plus: "M5 12h14M12 5v14"
};

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={paths[name]} />
    </svg>
  );
}
