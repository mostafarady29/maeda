const GRADIENTS: Record<string, string> = {
  mezze: "from-olive-100 via-sand-50 to-sand-100",
  grill: "from-brand-100 via-sand-100 to-sand-200",
  mains: "from-sand-100 via-sand-50 to-brand-50",
  sides: "from-sand-50 via-olive-50 to-sand-100",
  desserts: "from-brand-50 via-sand-100 to-brand-100",
  drinks: "from-olive-50 via-white to-sand-100",
};

export function DishVisual({
  name,
  emoji,
  imageUrl,
  slug = "",
  className = "",
  emojiClassName = "text-6xl",
}: {
  name: string;
  emoji: string;
  imageUrl?: string | null;
  slug?: string;
  className?: string;
  emojiClassName?: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  const gradient = GRADIENTS[slug] ?? "from-sand-100 to-brand-100";
  return (
    <div className={`dots-warm relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      <span className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/40 blur-md" />
      <span className="absolute -bottom-5 -left-3 h-24 w-24 rounded-full bg-brand-200/40 blur-lg" />
      <span className={`relative drop-shadow-[0_6px_10px_rgba(36,22,17,0.22)] ${emojiClassName}`} aria-hidden="true">
        {emoji}
      </span>
    </div>
  );
}
