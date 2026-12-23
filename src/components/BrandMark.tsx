type Props = {
  className?: string;
  /** Accessible name. Omit when the mark sits next to the "FlickPick" wordmark. */
  title?: string;
};

/** The FlickPick ticket mark — same artwork as src/app/icon.svg (the favicon). */
export function BrandMark({ className, title }: Props) {
  return (
    <svg
      className={className}
      viewBox="2 2 60 60"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <path
        d="M8 12h48a4 4 0 0 1 4 4v9a7 7 0 0 0 0 14v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-9a7 7 0 0 0 0-14v-9a4 4 0 0 1 4-4z"
        fill="#c81e3a"
      />
      <path
        d="M32 19l4.1 8.3 9.1 1.3-6.6 6.4 1.6 9.1L32 39.8l-8.2 4.3 1.6-9.1-6.6-6.4 9.1-1.3z"
        fill="#fff"
      />
    </svg>
  );
}
