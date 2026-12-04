"use client";

import posthog from "posthog-js";

export default function ContactLink({
  channel,
  href,
  children,
}: {
  channel: string;
  href: string;
  children: React.ReactNode;
}) {
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={() =>
        posthog.capture("contact_channel_selected", {
          contact_channel: channel,
        })
      }
    >
      {children}
    </a>
  );
}
