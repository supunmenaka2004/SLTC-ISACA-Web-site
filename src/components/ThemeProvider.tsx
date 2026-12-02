"use client";

import { useEffect, useState } from "react";
import { ThemeConfiguration } from "@/server/db/schema";
import { defaultTheme } from "@/server/db/defaults";
import { observePublicSiteData } from "@/lib/siteDataClient";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfiguration>(defaultTheme);

  useEffect(() => {
    return observePublicSiteData((data) => {
      if (data.theme) {
        setTheme(data.theme);
        const faviconUrl = data.theme.logo?.favicon;
        if (faviconUrl && typeof document !== "undefined") {
          let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
          if (!link) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
          }
          link.href = faviconUrl;
        }
      }
      if (data.siteSettings?.siteTitle && typeof document !== "undefined") {
        document.title = data.siteSettings.siteTitle;
      }
    });
  }, []);

  const { colors, typography, components } = theme;

  // Generate dynamic CSS variables
  const cssVariables = `
    :root {
      --bg-main: ${colors.bgMain};
      --bg-section: ${colors.bgSection};
      --bg-card: ${colors.bgCard};

      --text-white: ${colors.textWhite};
      --text-slate: ${colors.textSlate};
      --text-muted: ${colors.textMuted};

      --cyan-accent: ${colors.cyanAccent};
      --sky-accent: ${colors.skyAccent};
      --emerald-accent: ${colors.emeraldAccent};

      --border-card: ${colors.borderCard};
      --border-hover: ${colors.borderHover};

      --btn-bg: ${colors.buttonBg};
      --btn-text: ${colors.buttonText};
      --btn-border: ${colors.buttonBorder};

      --font-heading: ${typography.headingFont};
      --font-body: ${typography.bodyFont};
      --base-font-size: ${typography.baseFontSize || "16px"};
      --heading-weight: ${typography.headingWeight || "700"};
      --line-height: ${typography.lineHeight || "1.6"};
      --letter-spacing: ${typography.letterSpacing || "-0.02em"};

      --btn-radius: ${components.buttonRadius === "none" ? "0px" : components.buttonRadius === "sm" ? "4px" : components.buttonRadius === "md" ? "8px" : "9999px"};
      --card-radius: ${components.cardRadius || "0.875rem"};
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cssVariables }} />
      {children}
    </>
  );
}
