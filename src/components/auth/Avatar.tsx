interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "invite";
}

export function Avatar({ initials, size = "md", variant = "default" }: AvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-body-small",
    md: "w-10 h-10 text-body",
    lg: "w-14 h-14 text-body-strong",
  };

  const variantClasses = {
    default: "bg-panel text-ink",
    invite: "bg-ember-tint text-ember-text",
  };

  return (
    <div
      className={`
        rounded-full flex items-center justify-center font-semibold
        ${sizeClasses[size]}
        ${variantClasses[variant]}
      `}
    >
      {initials}
    </div>
  );
}
