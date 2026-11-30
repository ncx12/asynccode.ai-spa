export default function LiveChatFab() {
  return (
    <button
      type="button"
      className="livechat-fab"
      aria-label="Livechat — wkrótce dostępny"
      aria-disabled="true"
      title="Livechat wkrótce"
      data-tooltip="Livechat wkrótce"
      tabIndex={0}
    >
      <svg
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
