import { avatarColor, initials } from "../utils";

export default function Avatar({ name, size = "h-10 w-10 text-sm" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${avatarColor(name)} ${size}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
