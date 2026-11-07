export function Icon({ name }: { name: "bag" | "cake" | "arrow" | "search" | "heart" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      {name === "bag" ? <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M8 9V6a4 4 0 0 1 8 0v3" /></>
        : name === "cake" ? <><path d="M4 11h16v9H4zM2 20h20M5 11V7h14v4M8 7V4m4 3V3m4 4V4" /><path d="M4 14c2 3 4-3 6 0s4-3 6 0 3 0 4 0" /></>
          : name === "arrow" ? <path d="M4 12h16m-6-6 6 6-6 6" />
            : name === "search" ? <><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></>
              : <path d="M12 20 3 11C-2 3 8 0 12 7c4-7 14-4 9 4z" />}
    </svg>
  );
}
