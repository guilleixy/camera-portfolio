export default function ContactLink({
  href,
  rel,
  children,
}: {
  href: string;
  /** Extra rel values, e.g. "me" for profiles that belong to Guillermo. */
  rel?: string;
  children: React.ReactNode;
}) {
  const isExternal = href.startsWith("http");
  const relValue =
    [rel, isExternal && "noopener noreferrer"].filter(Boolean).join(" ") ||
    undefined;
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={relValue}
    >
      {children}
    </a>
  );
}
