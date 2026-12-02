"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Save,
  CheckCircle,
  Eye,
  Sliders,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Sparkles,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import DirectImageUpload from "@/components/admin/DirectImageUpload";
import PhotoFramingControls from "@/components/admin/PhotoFramingControls";
import FontSizeSlider from "@/components/admin/FontSizeSlider";
import WordColorEditor from "@/components/admin/WordColorEditor";
import IconPicker from "@/components/admin/IconPicker";
import WordColoredHeading from "@/components/WordColoredHeading";
import { getPhotoImageStyle, LANDSCAPE_PHOTO_FRAMING } from "@/lib/photoFraming";
import { eventsData } from "@/data/eventsData";
import { newsData } from "@/data/newsData";
import {
  HomepageConfig,
  HomepageNewsItem,
  HomepageShowcaseItem,
} from "@/server/db/schema";

function updateListItem<T>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

function moveListItem<T>(list: T[], index: number, direction: "up" | "down"): T[] {
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function HomePageManagement() {
  const [config, setConfig] = useState<HomepageConfig | null>(null);
  const [availableProjectSlides, setAvailableProjectSlides] = useState<HomepageShowcaseItem[]>([]);
  const [expandedSlideId, setExpandedSlideId] = useState<string | null>(null);
  const [expandedNewsId, setExpandedNewsId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/content/home");
        if (res.ok) {
          const data = await res.json();
          const loaded: HomepageConfig = data.homepage;
          const currentProjects: HomepageShowcaseItem[] = Array.isArray(data.currentProjectSlides)
            ? data.currentProjectSlides
            : [];
          setAvailableProjectSlides(currentProjects);

          if (!loaded.eventsPreviewItems || loaded.eventsPreviewItems.length === 0) {
            loaded.eventsPreviewItems =
              currentProjects.length > 0
                ? currentProjects
                : eventsData.map((ev) => ({
                    id: ev.id,
                    title: ev.title,
                    category: ev.category,
                    status: ev.status || "Coming Soon",
                    date: ev.date,
                    location: ev.location || "",
                    description: ev.description,
                    image: ev.image,
                    photoSettings: ev.photoSettings,
                  }));
          }
          if (!loaded.newsPreviewItems || loaded.newsPreviewItems.length === 0) {
            const fallbackNews: HomepageNewsItem[] =
              Array.isArray(data.defaultNewsPreviewItems) &&
              data.defaultNewsPreviewItems.length > 0
                ? data.defaultNewsPreviewItems
                : newsData.slice(0, 3).map((n) => ({
                    id: n.id,
                    title: n.title,
                    category: n.category,
                    publishedDate: n.publishedDate,
                    excerpt: n.excerpt,
                    image: n.image,
                    imageAlt: n.imageAlt,
                    author: n.author,
                    publisher: n.publisher,
                    linkUrl: `/cyber-news/${n.id}`,
                  }));
            loaded.newsPreviewItems = fallbackNews;
          }
          setConfig(loaded);
          if (loaded.eventsPreviewItems?.length) {
            setExpandedSlideId(loaded.eventsPreviewItems[0].id);
          }
          if (loaded.newsPreviewItems?.length) {
            setExpandedNewsId(loaded.newsPreviewItems[0].id);
          }
        }
      } catch {
        showToast("Failed to load homepage configuration", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const showcaseSlides: HomepageShowcaseItem[] = config?.eventsPreviewItems || [];
  const newsCards: HomepageNewsItem[] = config?.newsPreviewItems || [];

  const updateShowcaseSlide = (index: number, patch: Partial<HomepageShowcaseItem>) => {
    if (!config) return;
    setConfig({ ...config, eventsPreviewItems: updateListItem(showcaseSlides, index, patch) });
  };

  const addShowcaseSlide = () => {
    if (!config) return;
    const newSlide: HomepageShowcaseItem = {
      id: `home-slide-${Date.now()}`,
      title: "New Upcoming Project / Event",
      category: "Project",
      status: "Coming Soon",
      date: "Coming Soon",
      location: "",
      description: "Describe this upcoming homepage initiative or project highlight.",
      image: "/cyber_summit.jpg",
      photoSettings: { ...LANDSCAPE_PHOTO_FRAMING },
    };
    setConfig({ ...config, eventsPreviewItems: [...showcaseSlides, newSlide] });
    setExpandedSlideId(newSlide.id);
  };

  const removeShowcaseSlide = (index: number) => {
    if (!config) return;
    setConfig({ ...config, eventsPreviewItems: showcaseSlides.filter((_, i) => i !== index) });
  };

  const moveShowcaseSlide = (index: number, direction: "up" | "down") => {
    if (!config) return;
    setConfig({ ...config, eventsPreviewItems: moveListItem(showcaseSlides, index, direction) });
  };

  const loadProjectsIntoCarousel = () => {
    if (!config || availableProjectSlides.length === 0) {
      showToast("No active projects found in Projects tab", "error");
      return;
    }
    const existingByTitle = new Map(
      showcaseSlides.map((s) => [s.title.trim().toLowerCase(), s])
    );
    const merged = availableProjectSlides.map((proj) => {
      const existing = existingByTitle.get(proj.title.trim().toLowerCase());
      return existing
        ? {
            ...proj,
            image: existing.image || proj.image,
            photoSettings: existing.photoSettings || proj.photoSettings,
          }
        : proj;
    });
    setConfig({ ...config, eventsPreviewItems: merged });
    setExpandedSlideId(merged[0]?.id || null);
    showToast(`Loaded ${merged.length} current project(s) into Homepage carousel. Click Save to publish.`);
  };

  const updateNewsCard = (index: number, patch: Partial<HomepageNewsItem>) => {
    if (!config) return;
    setConfig({ ...config, newsPreviewItems: updateListItem(newsCards, index, patch) });
  };

  const addNewsCard = () => {
    if (!config) return;
    const newCard: HomepageNewsItem = {
      id: `home-news-${Date.now()}`,
      title: "New Cyber News Highlight",
      category: "Cybersecurity",
      publishedDate: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric",
      }),
      excerpt: "Brief 1-2 line summary shown on the homepage news card.",
      image: "/cyber_hero.jpg",
      author: "SLTC ISACA Desk",
      readingTimeMinutes: 2,
      linkUrl: "/cyber-news",
      photoSettings: { ...LANDSCAPE_PHOTO_FRAMING },
    };
    setConfig({ ...config, newsPreviewItems: [...newsCards, newCard] });
    setExpandedNewsId(newCard.id);
  };

  const removeNewsCard = (index: number) => {
    if (!config) return;
    setConfig({ ...config, newsPreviewItems: newsCards.filter((_, i) => i !== index) });
  };

  const moveNewsCard = (index: number, direction: "up" | "down") => {
    if (!config) return;
    setConfig({ ...config, newsPreviewItems: moveListItem(newsCards, index, direction) });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);

    try {
      const res = await fetch("/api/admin/content/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        showToast("Homepage configuration updated and live!");
      } else {
        showToast("Failed to update homepage", "error");
      }
    } catch {
      showToast("Network error updating homepage", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleSection = (key: keyof HomepageConfig["visibleSections"]) => {
    if (!config) return;
    setConfig({
      ...config,
      visibleSections: {
        ...config.visibleSections,
        [key]: !config.visibleSections[key],
      },
    });
  };

  if (loading || !config) {
    return (
      <div className="py-20 flex justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-blue-950/80 border border-blue-500/30 text-blue-300 text-[10px] font-mono uppercase tracking-wider mb-2">
            <LayoutDashboard className="w-3.5 h-3.5 text-blue-400" />
            <span>HOMEPAGE ARCHITECTURE &amp; SECTIONS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Homepage Content Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure hero titles, CTA destinations, section display ordering, and visibility toggles.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving Changes..." : "Save Homepage Changes"}</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2.5 ${
            message.type === "success"
              ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
              : "bg-rose-950/60 border-rose-500/40 text-rose-300"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Section 1: Hero Banner Settings */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">Hero Section Content</h3>
          <span className="text-[10px] font-mono uppercase text-cyan-400">Live Preview Enabled</span>
        </div>

        {/* Live Hero Banner Preview Box */}
        <div className="p-6 rounded-xl bg-[#02060d] border border-slate-800 relative overflow-hidden text-center">
          <div className="inline-block px-2.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono uppercase tracking-wider mb-3">
            HERO PREVIEW (HOMEPAGE)
          </div>
          <h2
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={
              config.heroTitleSize
                ? { fontSize: `clamp(24px, 4vw, ${Math.min(config.heroTitleSize, 64)}px)` }
                : undefined
            }
          >
            <span className="bg-gradient-to-r from-[#13b5d1] via-[#29b99b] to-[#78be20] bg-clip-text text-transparent">
              {config.heroTitle || "ISACA"}
            </span>{" "}
            <span className="text-white font-semibold">
              {config.heroHighlight || "Student Group"}
            </span>
          </h2>
          <p
            className="text-xs sm:text-sm text-slate-200 mt-2 max-w-md mx-auto"
            style={
              config.heroSubtitleSize
                ? { fontSize: `${Math.min(config.heroSubtitleSize, 26)}px` }
                : undefined
            }
          >
            {config.heroSubtitle || "Sri Lanka Technology Campus"}
          </p>
          <div className="mt-4">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30">
              {config.heroCtaText || "MORE DETAILS"} →
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Brand Title (Gradient Highlight)
            </label>
            <input
              type="text"
              value={config.heroTitle}
              onChange={(e) => setConfig({ ...config, heroTitle: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Title Suffix
            </label>
            <input
              type="text"
              value={config.heroHighlight}
              onChange={(e) => setConfig({ ...config, heroHighlight: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
            Hero Subtitle / University Affiliation
          </label>
          <input
            type="text"
            value={config.heroSubtitle}
            onChange={(e) => setConfig({ ...config, heroSubtitle: e.target.value })}
            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FontSizeSlider
            label="Hero Heading Font Size"
            value={config.heroTitleSize}
            defaultValue={88}
            min={44}
            max={112}
            onChange={(size) => setConfig({ ...config, heroTitleSize: size })}
          />
          <FontSizeSlider
            label="Hero Subtitle Font Size"
            value={config.heroSubtitleSize}
            defaultValue={24}
            min={14}
            max={38}
            onChange={(size) => setConfig({ ...config, heroSubtitleSize: size })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              CTA Button Label
            </label>
            <input
              type="text"
              value={config.heroCtaText}
              onChange={(e) => setConfig({ ...config, heroCtaText: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              CTA Button Destination Link
            </label>
            <input
              type="text"
              value={config.heroCtaLink}
              onChange={(e) => setConfig({ ...config, heroCtaLink: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Section Visibility Toggles */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
          Homepage Section Visibility Toggles
        </h3>
        <p className="text-xs text-slate-400">
          Easily enable or disable sections without modifying source code.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { key: "hero", label: "1. Ambient Hero Canvas" },
            { key: "aboutPreview", label: "2. Who We Are: About Preview" },
            { key: "teamPreview", label: "3. Executive Board Showcase" },
            { key: "committeePreview", label: "4. Leadership & Committee Preview" },
            { key: "eventsPreview", label: "5. Upcoming Events Carousel" },
            { key: "newsPreview", label: "6. Latest Cyber News Desk" },
          ].map((sec) => {
            const isVisible = config.visibleSections[sec.key as keyof HomepageConfig["visibleSections"]];
            return (
              <div
                key={sec.key}
                onClick={() => toggleSection(sec.key as keyof HomepageConfig["visibleSections"])}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  isVisible
                    ? "bg-[#0d1527] border-cyan-500/50 text-white"
                    : "bg-[#030712] border-slate-800 text-slate-500"
                }`}
              >
                <span className="text-xs font-semibold">{sec.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                    isVisible ? "bg-cyan-500/20 text-cyan-300" : "bg-slate-800 text-slate-500"
                  }`}
                >
                  {isVisible ? "Active" : "Hidden"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: About Preview Settings */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              About Preview Section Content
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Customize the &quot;Who are we&quot; section on the homepage, including word-by-word title colors.
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase text-cyan-400">Live Preview Enabled</span>
        </div>

        {/* Live About Section Preview Box */}
        <div className="p-5 rounded-xl bg-[#060c18] border border-slate-800 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <span className="text-[10px] font-mono uppercase text-cyan-400 tracking-wider font-semibold">
              {config.aboutPreviewKicker || "ABOUT OUR ORGANIZATION"}
            </span>
            <h4
              className="text-xl font-bold mt-1"
              style={
                config.aboutPreviewTitleSize
                  ? { fontSize: `clamp(18px, 3vw, ${Math.min(config.aboutPreviewTitleSize, 42)}px)` }
                  : undefined
              }
            >
              <WordColoredHeading
                words={config.aboutPreviewTitleWords}
                rawText={config.aboutPreviewTitle || "Who We Are"}
                defaultColor="#ffffff"
                highlightColor="#22d3ee"
              />
            </h4>
            <p
              className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed"
              style={
                config.aboutPreviewDescSize
                  ? { fontSize: `${Math.min(config.aboutPreviewDescSize, 22)}px` }
                  : undefined
              }
            >
              {config.aboutPreviewDesc || "Organization mission preview..."}
            </p>
            <span className="inline-block mt-3 text-xs text-cyan-400 font-semibold">
              {config.aboutPreviewCtaText || "READ MORE ABOUT OUR MISSION"} →
            </span>
          </div>

          <div className="w-full md:w-52 aspect-[4/3] rounded-lg bg-slate-900 border border-slate-700 overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.aboutPreviewImage || "/about.jpg"}
              alt="About Section Preview"
              style={getPhotoImageStyle(config.aboutPreviewImageSettings, LANDSCAPE_PHOTO_FRAMING)}
              className="w-full h-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/about.jpg";
              }}
            />
          </div>
        </div>

        {/* Word-by-Word Title Styler for About Preview */}
        <WordColorEditor
          label="About Section Heading & Word Colors"
          value={config.aboutPreviewTitle || "Who We Are"}
          words={config.aboutPreviewTitleWords}
          defaultColor="#ffffff"
          fontSize={config.aboutPreviewTitleSize}
          defaultFontSize={54}
          onFontSizeChange={(size) => setConfig({ ...config, aboutPreviewTitleSize: size })}
          helperText="Type the topic heading and click each word to assign individual colors (White, Cyan, Emerald, Sky, Gradient, etc.)."
          onChange={(newText, newWords) =>
            setConfig({
              ...config,
              aboutPreviewTitle: newText,
              aboutPreviewTitleWords: newWords,
            })
          }
        />

        {/* Direct Image Upload Component */}
        <DirectImageUpload
          value={config.aboutPreviewImage}
          onChange={(url) => setConfig({ ...config, aboutPreviewImage: url })}
          category="general"
          label="About Section Showcase Image"
          aspectHint="Landscape image recommended, up to 5MB"
        />

        {/* About Photo Size & Framing Controls */}
        {config.aboutPreviewImage && (
          <PhotoFramingControls
            value={config.aboutPreviewImageSettings}
            onChange={(next) =>
              setConfig({ ...config, aboutPreviewImageSettings: next })
            }
            defaults={LANDSCAPE_PHOTO_FRAMING}
            title="About Showcase Photo Size & Framing"
          />
        )}

        {/* About Section Kicker Icon Picker */}
        <IconPicker
          label="About Section Kicker Icon"
          value={config.aboutPreviewIcon || "ShieldCheck"}
          onChange={(newIcon) => setConfig({ ...config, aboutPreviewIcon: newIcon })}
          helperText="Icon displayed next to the kicker label above 'Who We Are'"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Editorial Kicker Label (e.g. ABOUT OUR ORGANIZATION)
            </label>
            <input
              type="text"
              value={config.aboutPreviewKicker}
              onChange={(e) => setConfig({ ...config, aboutPreviewKicker: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Read More CTA Button Text
            </label>
            <input
              type="text"
              value={config.aboutPreviewCtaText}
              onChange={(e) => setConfig({ ...config, aboutPreviewCtaText: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Description Paragraph
            </label>
            <textarea
              rows={3}
              value={config.aboutPreviewDesc}
              onChange={(e) => setConfig({ ...config, aboutPreviewDesc: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
          <FontSizeSlider
            label="About Description Font Size"
            value={config.aboutPreviewDescSize}
            defaultValue={17}
            min={13}
            max={28}
            onChange={(size) => setConfig({ ...config, aboutPreviewDescSize: size })}
          />
        </div>
      </div>

      {/* Section 4: Executive Board Showcase (Team) */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">
            3. Executive Board Showcase (Team Preview)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the section kicker icon, label, heading, subtitle, and word colors for the executive board on the homepage.
          </p>
        </div>

        {/* Team Kicker Icon Picker */}
        <IconPicker
          label="Executive Board Kicker Icon"
          value={config.teamPreviewIcon || "Users"}
          onChange={(newIcon) => setConfig({ ...config, teamPreviewIcon: newIcon })}
          helperText="Icon displayed next to the kicker label above 'Meet Our Team'"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Executive Board Kicker / Label (e.g. EXECUTIVE BOARD 2026/2027)
            </label>
            <input
              type="text"
              value={config.teamPreviewKicker ?? "EXECUTIVE BOARD 2026/2027"}
              onChange={(e) => setConfig({ ...config, teamPreviewKicker: e.target.value })}
              placeholder="EXECUTIVE BOARD 2026/2027"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Roster CTA Link Label
            </label>
            <input
              type="text"
              value={config.teamPreviewCtaText ?? "VIEW FULL COMMITTEE ROSTER"}
              onChange={(e) => setConfig({ ...config, teamPreviewCtaText: e.target.value })}
              placeholder="VIEW FULL COMMITTEE ROSTER"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>
        </div>

        {/* Team Section Heading */}
        <WordColorEditor
          label="Team Showcase Heading & Word Colors"
          value={config.teamPreviewTitle || "Meet Our Team"}
          words={config.teamPreviewTitleWords}
          defaultColor="#ffffff"
          fontSize={config.teamPreviewTitleSize}
          defaultFontSize={52}
          onFontSizeChange={(size) => setConfig({ ...config, teamPreviewTitleSize: size })}
          helperText="Customize the heading and individual word colors for the executive team section."
          onChange={(newText, newWords) =>
            setConfig({
              ...config,
              teamPreviewTitle: newText,
              teamPreviewTitleWords: newWords,
            })
          }
        />

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Team Section Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={config.teamPreviewDesc ?? "The student leaders driving ISACA Student Group forward with innovation, ethics, and professional development."}
              onChange={(e) => setConfig({ ...config, teamPreviewDesc: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
          <FontSizeSlider
            label="Team Subtitle Font Size"
            value={config.teamPreviewDescSize}
            defaultValue={18}
            min={13}
            max={28}
            onChange={(size) => setConfig({ ...config, teamPreviewDescSize: size })}
          />
        </div>
      </div>

      {/* Section 5: Leadership & Committee Showcase */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">
            4. Leadership & Committee Preview
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the committee kicker icon, label, CTA button, heading, subtitle, and word colors on the homepage.
          </p>
        </div>

        {/* Committee Kicker Icon Picker */}
        <IconPicker
          label="Committee Kicker Icon"
          value={config.committeePreviewIcon || "Award"}
          onChange={(newIcon) => setConfig({ ...config, committeePreviewIcon: newIcon })}
          helperText="Icon displayed next to the kicker label above 'Our Committee'"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Committee Kicker / Label (e.g. LEADERSHIP &amp; COMMITTEE)
            </label>
            <input
              type="text"
              value={config.committeePreviewKicker ?? "LEADERSHIP & COMMITTEE"}
              onChange={(e) => setConfig({ ...config, committeePreviewKicker: e.target.value })}
              placeholder="LEADERSHIP & COMMITTEE"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Roster CTA Link Label
            </label>
            <input
              type="text"
              value={config.committeePreviewCtaText ?? "VIEW FULL COMMITTEE ROSTER"}
              onChange={(e) => setConfig({ ...config, committeePreviewCtaText: e.target.value })}
              placeholder="VIEW FULL COMMITTEE ROSTER"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>
        </div>

        {/* Committee Section Heading */}
        <WordColorEditor
          label="Committee Section Heading & Word Colors"
          value={config.committeePreviewTitle || "Our Committee"}
          words={config.committeePreviewTitleWords}
          defaultColor="#ffffff"
          fontSize={config.committeePreviewTitleSize}
          defaultFontSize={52}
          onFontSizeChange={(size) => setConfig({ ...config, committeePreviewTitleSize: size })}
          helperText="Customize the heading and word colors for the committee preview section on the homepage."
          onChange={(newText, newWords) =>
            setConfig({
              ...config,
              committeePreviewTitle: newText,
              committeePreviewTitleWords: newWords,
            })
          }
        />

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Committee Section Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={config.committeePreviewDesc ?? "Meet the student officials guiding ISACA Student Group towards academic excellence, technical innovation, and digital security awareness."}
              onChange={(e) => setConfig({ ...config, committeePreviewDesc: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
          <FontSizeSlider
            label="Committee Subtitle Font Size"
            value={config.committeePreviewDescSize}
            defaultValue={18}
            min={13}
            max={28}
            onChange={(size) => setConfig({ ...config, committeePreviewDescSize: size })}
          />
        </div>
      </div>

      {/* Section 6: Upcoming Events Carousel Section */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">
            5. Upcoming Events Carousel Section
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the events kicker icon, label, CTA button, heading, subtitle, and word colors on the homepage.
          </p>
        </div>

        {/* Events Kicker Icon Picker */}
        <IconPicker
          label="Events Kicker Icon"
          value={config.eventsPreviewIcon || "Calendar"}
          onChange={(newIcon) => setConfig({ ...config, eventsPreviewIcon: newIcon })}
          helperText="Icon displayed next to the kicker label above 'Upcoming Events'"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Section Kicker / Label
            </label>
            <input
              type="text"
              value={config.eventsPreviewKicker ?? "EVENTS & ACTIVITIES"}
              onChange={(e) => setConfig({ ...config, eventsPreviewKicker: e.target.value })}
              placeholder="EVENTS & ACTIVITIES"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              CTA Link Label
            </label>
            <input
              type="text"
              value={config.eventsPreviewCtaText ?? "VIEW ALL EVENTS"}
              onChange={(e) => setConfig({ ...config, eventsPreviewCtaText: e.target.value })}
              placeholder="VIEW ALL EVENTS"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              CTA Destination URL
            </label>
            <input
              type="text"
              value={config.eventsPreviewCtaLink ?? "/events"}
              onChange={(e) => setConfig({ ...config, eventsPreviewCtaLink: e.target.value })}
              placeholder="/events or /projects"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>
        </div>

        {/* Events Section Heading */}
        <WordColorEditor
          label="Section Heading & Word Colors"
          value={config.eventsPreviewTitle || "Upcoming Events"}
          words={config.eventsPreviewTitleWords}
          defaultColor="#ffffff"
          fontSize={config.eventsPreviewTitleSize}
          defaultFontSize={52}
          onFontSizeChange={(size) => setConfig({ ...config, eventsPreviewTitleSize: size })}
          helperText="Customize the heading (e.g. Upcoming Projects or Upcoming Events)."
          onChange={(newText, newWords) =>
            setConfig({
              ...config,
              eventsPreviewTitle: newText,
              eventsPreviewTitleWords: newWords,
            })
          }
        />

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              Section Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={config.eventsPreviewDesc ?? "Discover our workshops, seminars, and student competitions."}
              onChange={(e) => setConfig({ ...config, eventsPreviewDesc: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
          <FontSizeSlider
            label="Section Subtitle Font Size"
            value={config.eventsPreviewDescSize}
            defaultValue={18}
            min={13}
            max={28}
            onChange={(size) => setConfig({ ...config, eventsPreviewDescSize: size })}
          />
        </div>

        {/* Homepage-Only Carousel Cards Manager */}
        <div className="pt-4 border-t border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Homepage Carousel Slides ({showcaseSlides.length})
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Edits here affect <strong className="text-cyan-300">ONLY the Homepage carousel</strong>. The full Projects page is managed separately under Admin → Projects.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {availableProjectSlides.length > 0 && (
                <button
                  type="button"
                  onClick={loadProjectsIntoCarousel}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/40 text-slate-200 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <span>Load Current Projects ({availableProjectSlides.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={addShowcaseSlide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slide</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {showcaseSlides.map((slide, idx) => {
              const isExpanded = expandedSlideId === slide.id;
              return (
                <div
                  key={slide.id}
                  className="bg-[#060c18] border border-slate-800 rounded-xl overflow-hidden"
                >
                  {/* Slide Accordion Header */}
                  <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#081022]">
                    <button
                      type="button"
                      onClick={() => setExpandedSlideId(isExpanded ? null : slide.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-cyan-300 shrink-0">
                        {idx + 1} / {showcaseSlides.length}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-cyan-400 shrink-0">
                        {slide.category}
                      </span>
                      <span className="text-xs font-semibold text-white truncate">
                        {slide.title || "Untitled Slide"}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveShowcaseSlide(idx, "up")}
                        className="p-1 text-slate-500 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === showcaseSlides.length - 1}
                        onClick={() => moveShowcaseSlide(idx, "down")}
                        className="p-1 text-slate-500 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeShowcaseSlide(idx)}
                        disabled={showcaseSlides.length <= 1}
                        className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                        title="Remove Slide"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedSlideId(isExpanded ? null : slide.id)}
                        className="p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                        title={isExpanded ? "Collapse" : "Expand"}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Slide Editor */}
                  {isExpanded && (
                    <div className="p-4 space-y-4 border-t border-slate-800/80">
                      {/* Live 16:10 Card Preview */}
                      <div className="p-4 rounded-xl bg-[#030712] border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-6 aspect-[16/10] rounded-md overflow-hidden bg-slate-900 border border-slate-700/70 relative">
                          {slide.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={slide.image}
                              alt={slide.title}
                              style={getPhotoImageStyle(slide.photoSettings, LANDSCAPE_PHOTO_FRAMING)}
                              className="w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                              No Image
                            </div>
                          )}
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/85 border border-slate-700 text-[10px] font-mono text-slate-200">
                            {idx + 1} / {showcaseSlides.length}
                          </div>
                        </div>

                        <div className="md:col-span-6 space-y-1.5">
                          <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold tracking-wider">
                            {slide.category || "CATEGORY"}
                          </span>
                          <h5 className="text-sm font-bold text-white leading-snug">
                            {slide.title || "Slide Title"}
                          </h5>
                          <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                            {slide.description || "Slide description preview..."}
                          </p>
                          <div className="pt-1 text-[10px] font-mono text-cyan-300 uppercase">
                            {slide.status === "Coming Soon" || slide.date === "Coming Soon"
                              ? "Coming Soon"
                              : slide.date}
                          </div>
                        </div>
                      </div>

                      {/* Image Upload + Photo Size & Framing Controls */}
                      <DirectImageUpload
                        value={slide.image}
                        onChange={(url) => updateShowcaseSlide(idx, { image: url })}
                        category="general"
                        label="Slide Showcase Image"
                        aspectHint="16:10 landscape recommended, up to 5MB"
                      />

                      {slide.image && (
                        <PhotoFramingControls
                          value={slide.photoSettings}
                          onChange={(next) => updateShowcaseSlide(idx, { photoSettings: next })}
                          defaults={LANDSCAPE_PHOTO_FRAMING}
                          title="Slide Photo Size & Framing"
                        />
                      )}

                      {/* Slide Metadata Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Category Tag (e.g. Project, Workshop, Competition)
                          </label>
                          <input
                            type="text"
                            value={slide.category}
                            onChange={(e) => updateShowcaseSlide(idx, { category: e.target.value })}
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Status
                          </label>
                          <select
                            value={slide.status || "Coming Soon"}
                            onChange={(e) =>
                              updateShowcaseSlide(idx, {
                                status: e.target.value as HomepageShowcaseItem["status"],
                              })
                            }
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          >
                            <option value="Coming Soon">Coming Soon</option>
                            <option value="Upcoming">Upcoming (Show Date)</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                          Slide Title
                        </label>
                        <input
                          type="text"
                          value={slide.title}
                          onChange={(e) => updateShowcaseSlide(idx, { title: e.target.value })}
                          className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Date Text (e.g. Coming Soon or Dec 20, 2026)
                          </label>
                          <input
                            type="text"
                            value={slide.date}
                            onChange={(e) => updateShowcaseSlide(idx, { date: e.target.value })}
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Location (Optional)
                          </label>
                          <input
                            type="text"
                            value={slide.location || ""}
                            placeholder="e.g. SLTC Main Auditorium"
                            onChange={(e) => updateShowcaseSlide(idx, { location: e.target.value })}
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          value={slide.description}
                          onChange={(e) => updateShowcaseSlide(idx, { description: e.target.value })}
                          className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 7: Cyber News Desk Section */}
      <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold text-white">
            6. Latest Cyber News Desk Section
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage the news kicker icon, label, CTA button, heading, subtitle, and word colors on the homepage.
          </p>
        </div>

        {/* Cyber News Kicker Icon Picker */}
        <IconPicker
          label="Cyber News Kicker Icon"
          value={config.newsPreviewIcon || "Newspaper"}
          onChange={(newIcon) => setConfig({ ...config, newsPreviewIcon: newIcon })}
          helperText="Icon displayed next to the kicker label above 'Latest Cyber News'"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              News Kicker / Label (e.g. INSIGHTS &amp; PUBLICATIONS)
            </label>
            <input
              type="text"
              value={config.newsPreviewKicker ?? "INSIGHTS & PUBLICATIONS"}
              onChange={(e) => setConfig({ ...config, newsPreviewKicker: e.target.value })}
              placeholder="INSIGHTS & PUBLICATIONS"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              View All News CTA Link Text
            </label>
            <input
              type="text"
              value={config.newsPreviewCtaText ?? "VIEW ALL NEWS"}
              onChange={(e) => setConfig({ ...config, newsPreviewCtaText: e.target.value })}
              placeholder="VIEW ALL NEWS"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              CTA Destination URL
            </label>
            <input
              type="text"
              value={config.newsPreviewCtaLink ?? "/cyber-news"}
              onChange={(e) => setConfig({ ...config, newsPreviewCtaLink: e.target.value })}
              placeholder="/cyber-news"
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
            />
          </div>
        </div>

        {/* Cyber News Section Heading */}
        <WordColorEditor
          label="Cyber News Desk Heading & Word Colors"
          value={config.newsPreviewTitle || "Latest Cyber News"}
          words={config.newsPreviewTitleWords}
          defaultColor="#ffffff"
          fontSize={config.newsPreviewTitleSize}
          defaultFontSize={52}
          onFontSizeChange={(size) => setConfig({ ...config, newsPreviewTitleSize: size })}
          helperText="Customize the heading for the latest cyber news desk preview."
          onChange={(newText, newWords) =>
            setConfig({
              ...config,
              newsPreviewTitle: newText,
              newsPreviewTitleWords: newWords,
            })
          }
        />

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
              News Section Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={config.newsPreviewDesc ?? "Stay informed about the latest developments in cybersecurity, technology and digital security."}
              onChange={(e) => setConfig({ ...config, newsPreviewDesc: e.target.value })}
              className="w-full bg-[#030712] border border-slate-700 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>
          <FontSizeSlider
            label="News Section Subtitle Font Size"
            value={config.newsPreviewDescSize}
            defaultValue={18}
            min={13}
            max={28}
            onChange={(size) => setConfig({ ...config, newsPreviewDescSize: size })}
          />
        </div>

        {/* Homepage-Only News Cards Manager */}
        <div className="pt-4 border-t border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Homepage News Cards ({newsCards.length})
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Edits here affect <strong className="text-cyan-300">ONLY the Homepage news cards</strong>. Your full Cyber News feed (/cyber-news) stays separate.
              </p>
            </div>
            <button
              type="button"
              onClick={addNewsCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Card</span>
            </button>
          </div>

          <div className="space-y-3">
            {newsCards.map((card, idx) => {
              const isExpanded = expandedNewsId === card.id;
              return (
                <div
                  key={card.id}
                  className="bg-[#060c18] border border-slate-800 rounded-xl overflow-hidden"
                >
                  {/* Card Accordion Header */}
                  <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#081022]">
                    <button
                      type="button"
                      onClick={() => setExpandedNewsId(isExpanded ? null : card.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-cyan-300 shrink-0">
                        {idx + 1} / {newsCards.length}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-cyan-400 shrink-0">
                        {card.category}
                      </span>
                      <span className="text-xs font-semibold text-white truncate">
                        {card.title || "Untitled Card"}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveNewsCard(idx, "up")}
                        className="p-1 text-slate-500 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === newsCards.length - 1}
                        onClick={() => moveNewsCard(idx, "down")}
                        className="p-1 text-slate-500 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeNewsCard(idx)}
                        disabled={newsCards.length <= 1}
                        className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                        title="Remove Card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedNewsId(isExpanded ? null : card.id)}
                        className="p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                        title={isExpanded ? "Collapse" : "Expand"}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Card Editor */}
                  {isExpanded && (
                    <div className="p-4 space-y-4 border-t border-slate-800/80">
                      {/* Live 16:10 News Card Preview */}
                      <div className="p-4 rounded-xl bg-[#030712] border border-slate-800 max-w-sm mx-auto">
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#0a1120]">
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                            {card.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={card.image}
                                alt={card.title}
                                style={getPhotoImageStyle(card.photoSettings, LANDSCAPE_PHOTO_FRAMING)}
                                className="w-full h-full"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                                No Image
                              </div>
                            )}
                            <span className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-300 bg-[#030712]/85 border border-cyan-500/40 rounded">
                              {card.category || "CATEGORY"}
                            </span>
                            <span className="absolute top-2 right-2 px-2 py-0.5 text-[9px] text-slate-300 bg-[#030712]/85 border border-white/10 rounded">
                              {card.readingTimeMinutes || 2}m read
                            </span>
                          </div>
                          <div className="p-3.5 space-y-1.5">
                            <div className="text-[10px] text-slate-400">{card.publishedDate}</div>
                            <h5 className="text-xs font-bold text-white line-clamp-2">{card.title}</h5>
                            <p className="text-[11px] text-slate-400 line-clamp-2">{card.excerpt}</p>
                            <div className="pt-2 border-t border-white/10 flex justify-between text-[10px]">
                              <span className="text-slate-400 truncate">{card.author || "ISACA Desk"}</span>
                              <span className="text-cyan-300 font-semibold">READ STORY →</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Image Upload + Photo Size & Framing Controls */}
                      <DirectImageUpload
                        value={card.image}
                        onChange={(url) => updateNewsCard(idx, { image: url })}
                        category="general"
                        label="Card Cover Image"
                        aspectHint="16:10 landscape recommended, up to 5MB"
                      />

                      {card.image && (
                        <PhotoFramingControls
                          value={card.photoSettings}
                          onChange={(next) => updateNewsCard(idx, { photoSettings: next })}
                          defaults={LANDSCAPE_PHOTO_FRAMING}
                          title="Card Photo Size & Framing"
                        />
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Category Tag
                          </label>
                          <input
                            type="text"
                            value={card.category}
                            onChange={(e) => updateNewsCard(idx, { category: e.target.value })}
                            placeholder="AI Security"
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Published Date
                          </label>
                          <input
                            type="text"
                            value={card.publishedDate}
                            onChange={(e) => updateNewsCard(idx, { publishedDate: e.target.value })}
                            placeholder="November 06, 2026"
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Read Time (Mins)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={60}
                            value={card.readingTimeMinutes || 2}
                            onChange={(e) =>
                              updateNewsCard(idx, {
                                readingTimeMinutes: Math.max(1, parseInt(e.target.value, 10) || 1),
                              })
                            }
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                          Headline / Title
                        </label>
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) => updateNewsCard(idx, { title: e.target.value })}
                          className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                          Short Summary / Excerpt
                        </label>
                        <textarea
                          rows={2}
                          value={card.excerpt}
                          onChange={(e) => updateNewsCard(idx, { excerpt: e.target.value })}
                          className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Author / Desk Name
                          </label>
                          <input
                            type="text"
                            value={card.author || ""}
                            placeholder="NCSC Intelligence Desk"
                            onChange={(e) => updateNewsCard(idx, { author: e.target.value })}
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                            Read Story Link URL (Optional)
                          </label>
                          <input
                            type="text"
                            value={card.linkUrl || ""}
                            placeholder="/cyber-news or https://..."
                            onChange={(e) => updateNewsCard(idx, { linkUrl: e.target.value })}
                            className="w-full bg-[#030712] border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
