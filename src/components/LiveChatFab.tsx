import './LiveChatFab.css';

const LiveChatFab = () => (
  <button
    className="livechat-fab"
    aria-disabled="true"
    title="Livechat wkrótce"
    tabIndex={-1}
    type="button"
  >
    <span className="livechat-fab-icon" aria-label="Livechat soon">
      <img src="/assets/brand/asyncode-mark-white.svg" width={28} height={28} alt="Livechat ikona (asyncode)" draggable="false" />
    </span>
  </button>
);

export default LiveChatFab;
