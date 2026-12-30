import Icon from "./Icon.jsx";

/** Round button with only an icon. The label is read aloud and shown on hover. */
export default function IconButton({ icon, label, type = "button", onClick, className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex size-10 flex-none items-center justify-center rounded-full hover:bg-hover pointer-coarse:size-11 ${className}`}
    >
      <Icon name={icon} size={20} />
    </button>
  );
}
