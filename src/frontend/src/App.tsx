import {
  ChevronDown,
  Clapperboard,
  Film,
  Instagram,
  LayoutGrid,
  Mail,
  Megaphone,
  Menu,
  MessageCircle,
  MonitorPlay,
  Play,
  Star,
  Tv2,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Category =
  | "Reels / Shorts Editing"
  | "YouTube Long Videos"
  | "Ads / Promotional Videos"
  | "Social Media Content"
  | "Other Edits";

interface VideoItem {
  url: string;
  embedUrl: string;
  title: string;
  category: Category;
  platform: string;
}

// ─── Video Categorization ─────────────────────────────────────────────────────
function categorizeVideo(url: string): Category {
  const lower = url.toLowerCase();
  if (lower.includes("/shorts/")) return "Reels / Shorts Editing";
  if (lower.includes("tiktok.com")) return "Reels / Shorts Editing";
  if (lower.includes("/reel/")) return "Reels / Shorts Editing";
  if (lower.includes("youtube.com/watch") || lower.includes("youtu.be"))
    return "YouTube Long Videos";
  if (lower.includes("instagram.com")) return "Social Media Content";
  if (lower.includes("facebook.com") || lower.includes("fb.watch"))
    return "Social Media Content";
  return "Other Edits";
}

function getEmbedUrl(url: string): string {
  const autoplayParams = "?autoplay=1&mute=1&rel=0";
  // youtu.be short links
  const ytShort = url.match(/youtu\.be\/([\w-]+)/);
  if (ytShort)
    return `https://www.youtube.com/embed/${ytShort[1]}${autoplayParams}`;
  // youtube.com/shorts/
  const ytShorts = url.match(/youtube\.com\/shorts\/([\w-]+)/);
  if (ytShorts)
    return `https://www.youtube.com/embed/${ytShorts[1]}${autoplayParams}`;
  // youtube.com/watch?v=
  const ytWatch = url.match(/[?&]v=([\w-]+)/);
  if (ytWatch)
    return `https://www.youtube.com/embed/${ytWatch[1]}${autoplayParams}`;
  // Instagram reel (note: Instagram embeds are limited, so link only)
  return url;
}

function getPlatform(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes("youtube") || lower.includes("youtu.be")) return "YouTube";
  if (lower.includes("instagram")) return "Instagram";
  if (lower.includes("tiktok")) return "TikTok";
  if (lower.includes("facebook") || lower.includes("fb.watch"))
    return "Facebook";
  return "Video";
}

function buildVideoItem(
  url: string,
  title?: string,
  overrideCategory?: Category,
): VideoItem {
  const category = overrideCategory ?? categorizeVideo(url);
  const embedUrl = getEmbedUrl(url);
  const platform = getPlatform(url);
  return {
    url,
    embedUrl,
    category,
    platform,
    title: title ?? `${platform} Video`,
  };
}

// ─── Real Video Data ──────────────────────────────────────────────────────────
const allVideos: VideoItem[] = [
  // YouTube Long Videos (all existing videos)
  buildVideoItem(
    "https://youtu.be/sSfa4eHTcbU?si=hTK-XqNNZr6H_Wb6",
    "YouTube Edit",
    "YouTube Long Videos",
  ),
  buildVideoItem(
    "https://youtu.be/tVdnv1Q4_QY?si=jZt0COqW4MpG_42G",
    "YouTube Edit",
    "YouTube Long Videos",
  ),
  buildVideoItem(
    "https://youtu.be/lcUmFFqQ3ks?si=gTOccnWDxTiqis7D",
    "YouTube Edit",
    "YouTube Long Videos",
  ),
  buildVideoItem(
    "https://youtu.be/b9nmBlWV6nA?si=Hb86Vf9TicYrwl_a",
    "YouTube Edit",
    "YouTube Long Videos",
  ),
  // Reels / Shorts Editing
  buildVideoItem(
    "https://youtube.com/shorts/N1igSA6NU0U?si=FJH0X11G8P693ERd",
    "Short Form Edit",
    "Reels / Shorts Editing",
  ),
  buildVideoItem(
    "https://youtube.com/shorts/I2UbTXOYFGc?si=6_7BufiTeJc77qeu",
    "Short Form Edit",
    "Reels / Shorts Editing",
  ),
  buildVideoItem(
    "https://youtube.com/shorts/t74wHmLH_f4?si=6hewFdbI02geDH8l",
    "Short Form Edit",
    "Reels / Shorts Editing",
  ),
  buildVideoItem(
    "https://youtube.com/shorts/LuEeJy-LNEQ?si=9f1VxhDuGoUnQ5uw",
    "Short Form Edit",
    "Reels / Shorts Editing",
  ),
];

const CATEGORIES: {
  label: Category;
  icon: React.ElementType;
  color: "orange" | "blue";
}[] = [
  { label: "Reels / Shorts Editing", icon: Clapperboard, color: "orange" },
  { label: "YouTube Long Videos", icon: Tv2, color: "blue" },
  { label: "Ads / Promotional Videos", icon: Megaphone, color: "orange" },
  { label: "Social Media Content", icon: MonitorPlay, color: "blue" },
  { label: "Other Edits", icon: Film, color: "orange" },
];

// ─── Scroll Reveal Section Wrapper ───────────────────────────────────────────
function RevealSection({
  children,
  className = "",
  delay = 0,
  id,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  id?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add("visible");
            }, delay);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <section
      ref={ref}
      id={id}
      style={style}
      className={`section-reveal ${className}`}
    >
      {children}
    </section>
  );
}

// ─── Animated Subtitle Cycler ─────────────────────────────────────────────────
const subtitles = ["Reels", "YouTube", "Shorts", "Ads"];

function SubtitleCycler() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % subtitles.length);
        setVisible(true);
      }, 400);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <span
      style={{
        display: "inline-block",
        transition: "opacity 0.4s ease, transform 0.4s ease",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-8px)",
        color: "#00BFFF",
        textShadow:
          "0 0 10px rgba(0,191,255,0.8), 0 0 30px rgba(0,191,255,0.4)",
      }}
    >
      {subtitles[index]}
    </span>
  );
}

// ─── Services Data ────────────────────────────────────────────────────────────
const services = [
  {
    icon: Film,
    title: "Reels Editing",
    desc: "Viral-ready short-form reels that captivate and convert",
    color: "orange" as const,
  },
  {
    icon: Play,
    title: "YouTube Editing",
    desc: "Cinematic long-form videos with pro pacing & color grade",
    color: "blue" as const,
  },
  {
    icon: Zap,
    title: "Shorts / TikTok",
    desc: "Hook-first vertical content optimized for max retention",
    color: "orange" as const,
  },
  {
    icon: Megaphone,
    title: "Ad Videos",
    desc: "High-converting brand ads that stop the scroll instantly",
    color: "blue" as const,
  },
];

// ─── Helper: is this a reel/short? ───────────────────────────────────────────
function isReelOrShort(video: VideoItem): boolean {
  return (
    video.category === "Reels / Shorts Editing" ||
    video.url.toLowerCase().includes("/shorts/")
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  const displayedVideos =
    activeCategory === "All"
      ? allVideos
      : allVideos.filter((v) => v.category === activeCategory);

  // Determine if all displayed videos are reels/shorts (pure reels view)
  const allReels =
    displayedVideos.length > 0 && displayedVideos.every(isReelOrShort);

  return (
    <div
      style={{ background: "#0a0a0f", minHeight: "100vh", overflowX: "hidden" }}
    >
      {/* ── Navbar */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: scrolled ? "rgba(10,10,15,0.95)" : "rgba(10,10,15,0.7)",
          backdropFilter: "blur(16px)",
          borderBottom: scrolled
            ? "1px solid rgba(255,117,24,0.2)"
            : "1px solid transparent",
          transition: "all 0.3s ease",
          padding: "0 2rem",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "70px",
          }}
        >
          <button
            type="button"
            onClick={() => scrollTo("hero")}
            data-ocid="nav.link"
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              fontSize: "1.6rem",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#FF7518",
              textShadow:
                "0 0 10px rgba(255,117,24,0.8), 0 0 30px rgba(255,117,24,0.4)",
              letterSpacing: "-0.02em",
            }}
          >
            KD
          </button>

          <div
            className="hidden md:flex"
            style={{ display: "flex", alignItems: "center", gap: "2rem" }}
          >
            {["Work", "Services", "Contact"].map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => scrollTo(item.toLowerCase())}
                data-ocid="nav.link"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.7)",
                  fontSize: "0.9rem",
                  fontWeight: 500,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  transition: "color 0.2s ease",
                  padding: "0.25rem 0",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#FF7518";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "rgba(255,255,255,0.7)";
                }}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo("contact")}
              data-ocid="nav.primary_button"
              style={{
                padding: "0.5rem 1.5rem",
                background: "transparent",
                border: "1.5px solid #FF7518",
                borderRadius: "6px",
                color: "#FF7518",
                fontWeight: 600,
                fontSize: "0.875rem",
                cursor: "pointer",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                boxShadow:
                  "0 0 12px rgba(255,117,24,0.3), inset 0 0 12px rgba(255,117,24,0.05)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,117,24,0.15)";
                e.currentTarget.style.boxShadow =
                  "0 0 24px rgba(255,117,24,0.6), 0 0 48px rgba(255,117,24,0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.boxShadow =
                  "0 0 12px rgba(255,117,24,0.3), inset 0 0 12px rgba(255,117,24,0.05)";
              }}
            >
              Hire Me
            </button>
          </div>

          <button
            type="button"
            className="md:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={{
              background: "none",
              border: "none",
              color: "#FF7518",
              cursor: "pointer",
            }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              background: "rgba(10,10,15,0.98)",
              borderTop: "1px solid rgba(255,117,24,0.2)",
              padding: "1.5rem 2rem",
              display: "flex",
              flexDirection: "column",
              gap: "1.25rem",
            }}
          >
            {["Work", "Services", "Contact"].map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => scrollTo(item.toLowerCase())}
                data-ocid="nav.link"
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.8)",
                  fontSize: "1rem",
                  fontWeight: 500,
                  textAlign: "left",
                  cursor: "pointer",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo("contact")}
              data-ocid="nav.primary_button"
              style={{
                padding: "0.75rem 1.5rem",
                background: "transparent",
                border: "1.5px solid #FF7518",
                borderRadius: "6px",
                color: "#FF7518",
                fontWeight: 600,
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Hire Me
            </button>
          </div>
        )}
      </nav>

      {/* ── Hero Section */}
      <section
        id="hero"
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "8rem 2rem 4rem",
          overflow: "hidden",
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "15%",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,117,24,0.12) 0%, transparent 70%)",
            animation: "blobMove1 8s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "15%",
            right: "10%",
            width: "450px",
            height: "450px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(0,191,255,0.12) 0%, transparent 70%)",
            animation: "blobMove2 10s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative", zIndex: 1, maxWidth: "900px" }}>
          <div
            className="animate-fade-in"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.4rem 1rem",
              border: "1px solid rgba(0,191,255,0.4)",
              borderRadius: "100px",
              marginBottom: "2rem",
              color: "#00BFFF",
              fontSize: "0.8rem",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              boxShadow: "0 0 16px rgba(0,191,255,0.2)",
            }}
          >
            <Star size={12} fill="#00BFFF" />
            Available for Freelance
            <Star size={12} fill="#00BFFF" />
          </div>

          <h1
            className="animate-fade-slide-up"
            style={{
              fontSize: "clamp(3rem, 8vw, 7rem)",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              marginBottom: "0.5rem",
              color: "white",
            }}
          >
            Kush Das
          </h1>
          <h2
            className="animate-fade-slide-up delay-200"
            style={{
              fontSize: "clamp(1.5rem, 4vw, 3.5rem)",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              marginBottom: "1.5rem",
              color: "#FF7518",
              textShadow:
                "0 0 20px rgba(255,117,24,0.7), 0 0 50px rgba(255,117,24,0.3)",
            }}
          >
            — Video Editor
          </h2>

          <div
            className="animate-fade-in delay-400"
            style={{
              fontSize: "clamp(1rem, 2.5vw, 1.4rem)",
              color: "rgba(255,255,255,0.6)",
              marginBottom: "3rem",
              fontWeight: 400,
              letterSpacing: "0.02em",
            }}
          >
            Crafting <SubtitleCycler />{" "}
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              content that stops the scroll
            </span>
          </div>

          <div
            className="animate-fade-in delay-500"
            style={{
              display: "flex",
              gap: "1.25rem",
              justifyContent: "center",
              flexWrap: "wrap",
              marginBottom: "4rem",
            }}
          >
            <button
              type="button"
              onClick={() => scrollTo("work")}
              data-ocid="hero.primary_button"
              style={{
                padding: "0.875rem 2.5rem",
                background: "#FF7518",
                border: "none",
                borderRadius: "8px",
                color: "#0a0a0f",
                fontWeight: 700,
                fontSize: "1rem",
                cursor: "pointer",
                letterSpacing: "0.03em",
                boxShadow:
                  "0 0 25px rgba(255,117,24,0.6), 0 0 60px rgba(255,117,24,0.3)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 40px rgba(255,117,24,0.9), 0 0 80px rgba(255,117,24,0.5)";
                e.currentTarget.style.transform =
                  "translateY(-2px) scale(1.03)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 25px rgba(255,117,24,0.6), 0 0 60px rgba(255,117,24,0.3)";
                e.currentTarget.style.transform = "translateY(0) scale(1)";
              }}
            >
              View My Work
            </button>
            <button
              type="button"
              onClick={() => scrollTo("contact")}
              data-ocid="hero.secondary_button"
              style={{
                padding: "0.875rem 2.5rem",
                background: "transparent",
                border: "1.5px solid #00BFFF",
                borderRadius: "8px",
                color: "#00BFFF",
                fontWeight: 600,
                fontSize: "1rem",
                cursor: "pointer",
                letterSpacing: "0.03em",
                boxShadow:
                  "0 0 15px rgba(0,191,255,0.3), inset 0 0 15px rgba(0,191,255,0.05)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(0,191,255,0.12)";
                e.currentTarget.style.boxShadow =
                  "0 0 30px rgba(0,191,255,0.6), 0 0 60px rgba(0,191,255,0.3)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.boxShadow =
                  "0 0 15px rgba(0,191,255,0.3), inset 0 0 15px rgba(0,191,255,0.05)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              Let&apos;s Connect
            </button>
          </div>

          <div
            className="animate-fade-in delay-700"
            style={{
              display: "flex",
              gap: "3rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {[
              { value: "50+", label: "Projects" },
              { value: "30+", label: "Clients" },
              { value: "3+", label: "Platforms" },
            ].map((stat) => (
              <div key={stat.label} style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "2.2rem",
                    fontWeight: 800,
                    color: "#FF7518",
                    textShadow: "0 0 15px rgba(255,117,24,0.6)",
                    lineHeight: 1,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "rgba(255,255,255,0.5)",
                    marginTop: "0.3rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="animate-float"
          style={{
            position: "absolute",
            bottom: "2.5rem",
            left: "50%",
            transform: "translateX(-50%)",
            color: "rgba(255,255,255,0.3)",
          }}
        >
          <ChevronDown size={24} />
        </div>
      </section>

      {/* ── About Section */}
      <RevealSection
        id="about"
        style={{
          padding: "7rem 2rem",
          maxWidth: "900px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            width: "60px",
            height: "3px",
            background: "linear-gradient(90deg, #FF7518, #00BFFF)",
            borderRadius: "2px",
            marginBottom: "1.5rem",
            boxShadow: "0 0 15px rgba(255,117,24,0.5)",
          }}
        />
        <h2
          style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: 700,
            color: "white",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            marginBottom: "1.5rem",
          }}
        >
          Crafting{" "}
          <span
            style={{
              color: "#FF7518",
              textShadow:
                "0 0 15px rgba(255,117,24,0.6), 0 0 40px rgba(255,117,24,0.3)",
            }}
          >
            Stories
          </span>{" "}
          Through Every Frame
        </h2>
        <p
          style={{
            fontSize: "1.1rem",
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.8,
            maxWidth: "680px",
            margin: "0 auto 1.5rem",
          }}
        >
          I&apos;m a video editor specializing in high-impact social media
          content — from cinematic YouTube edits to viral Instagram Reels. I
          turn raw footage into scroll-stopping stories that build brands and
          grow audiences.
        </p>
        <p
          style={{
            fontSize: "1rem",
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.8,
            maxWidth: "600px",
            margin: "0 auto",
          }}
        >
          Based in Silchar, India · Working globally with creators, brands &
          agencies across every major platform.
        </p>
      </RevealSection>

      {/* ── Stats Bar */}
      <section
        style={{
          padding: "4rem 2rem",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {[
            { num: "4+", label: "Years Experience", ocid: "stats.card.1" },
            { num: "50+", label: "Projects Completed", ocid: "stats.card.2" },
            { num: "Big", label: "Creators Worked With", ocid: "stats.card.3" },
            { num: "100%", label: "Client Satisfaction", ocid: "stats.card.4" },
          ].map(({ num, label, ocid }) => (
            <div
              key={label}
              data-ocid={ocid}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,117,24,0.3)",
                borderRadius: "16px",
                padding: "2rem 1.5rem",
                textAlign: "center",
                boxShadow:
                  "0 0 24px rgba(255,117,24,0.12), inset 0 1px 0 rgba(255,255,255,0.05)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                style={{
                  fontSize: "clamp(2.5rem, 6vw, 3.5rem)",
                  fontWeight: 900,
                  color: "#FF7518",
                  textShadow: "0 0 20px rgba(255,117,24,0.7)",
                  lineHeight: 1,
                  marginBottom: "0.5rem",
                  letterSpacing: "-0.02em",
                }}
              >
                {num}
              </div>
              <div
                style={{
                  fontSize: "0.9rem",
                  color: "rgba(255,255,255,0.6)",
                  fontWeight: 500,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Portfolio Section */}
      <RevealSection
        id="work"
        style={{ padding: "7rem 2rem", maxWidth: "1200px", margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <p
            style={{
              fontSize: "0.8rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#00BFFF",
              textShadow: "0 0 10px rgba(0,191,255,0.6)",
              marginBottom: "0.75rem",
              fontWeight: 600,
            }}
          >
            Portfolio
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
              marginBottom: "0.5rem",
            }}
          >
            My{" "}
            <span
              style={{
                color: "#FF7518",
                textShadow: "0 0 15px rgba(255,117,24,0.6)",
              }}
            >
              Work
            </span>
          </h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.95rem" }}>
            Videos are automatically sorted into their category
          </p>
        </div>

        {/* Category Tabs */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            justifyContent: "center",
            marginBottom: "3rem",
          }}
        >
          <CategoryTab
            label="All"
            icon={LayoutGrid}
            active={activeCategory === "All"}
            count={allVideos.length}
            color="blue"
            onClick={() => setActiveCategory("All")}
            ocid="portfolio.tab"
          />
          {CATEGORIES.map((cat) => {
            const count = allVideos.filter(
              (v) => v.category === cat.label,
            ).length;
            return (
              <CategoryTab
                key={cat.label}
                label={cat.label}
                icon={cat.icon}
                active={activeCategory === cat.label}
                count={count}
                color={cat.color}
                onClick={() => setActiveCategory(cat.label)}
                ocid="portfolio.tab"
              />
            );
          })}
        </div>

        {/* Video Grid */}
        {displayedVideos.length === 0 ? (
          <div
            data-ocid="portfolio.empty_state"
            style={{
              textAlign: "center",
              padding: "5rem 2rem",
              border: "1px dashed rgba(255,117,24,0.2)",
              borderRadius: "16px",
              color: "rgba(255,255,255,0.3)",
            }}
          >
            <Film size={40} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
            <p style={{ fontSize: "1rem" }}>No videos in this category yet</p>
            <p
              style={{ fontSize: "0.85rem", marginTop: "0.5rem", opacity: 0.6 }}
            >
              Check back soon!
            </p>
          </div>
        ) : (
          <div
            style={
              allReels
                ? {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1.5rem",
                    justifyContent: "center",
                  }
                : {
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(340px, 1fr))",
                    gap: "2rem",
                  }
            }
          >
            {displayedVideos.map((video, i) => (
              <VideoCard key={video.url} video={video} index={i} />
            ))}
          </div>
        )}
      </RevealSection>

      {/* ── Services Section */}
      <RevealSection
        id="services"
        style={{ padding: "7rem 2rem", maxWidth: "1200px", margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <p
            style={{
              fontSize: "0.8rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#FF7518",
              textShadow: "0 0 10px rgba(255,117,24,0.6)",
              marginBottom: "0.75rem",
              fontWeight: 600,
            }}
          >
            Services
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
            }}
          >
            What I{" "}
            <span
              style={{
                color: "#00BFFF",
                textShadow: "0 0 15px rgba(0,191,255,0.6)",
              }}
            >
              Do
            </span>
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {services.map((svc, i) => (
            <ServiceCard key={svc.title} svc={svc} index={i} />
          ))}
        </div>
      </RevealSection>

      {/* ── Tools Section */}
      <RevealSection
        style={{ padding: "7rem 2rem", maxWidth: "1200px", margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <p
            style={{
              fontSize: "0.8rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#00BFFF",
              textShadow: "0 0 10px rgba(0,191,255,0.6)",
              marginBottom: "0.75rem",
              fontWeight: 600,
            }}
          >
            My Creative Arsenal
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
            }}
          >
            Tools I{" "}
            <span
              style={{
                color: "#FF7518",
                textShadow: "0 0 15px rgba(255,117,24,0.6)",
              }}
            >
              Use
            </span>
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {[
            {
              abbr: "Pr",
              name: "Adobe Premiere Pro",
              color: "#9999FF",
              ocid: "tools.item.1",
            },
            {
              abbr: "Da",
              name: "DaVinci Resolve",
              color: "#FF6B35",
              ocid: "tools.item.2",
            },
            {
              abbr: "Ae",
              name: "Adobe After Effects",
              color: "#D291FF",
              ocid: "tools.item.3",
            },
            {
              abbr: "Ps",
              name: "Adobe Photoshop",
              color: "#31A8FF",
              ocid: "tools.item.4",
            },
            {
              abbr: "Cc",
              name: "CapCut",
              color: "#00C8FF",
              ocid: "tools.item.5",
            },
            {
              abbr: "VN",
              name: "VN Editor",
              color: "#FF4B4B",
              ocid: "tools.item.6",
            },
          ].map(({ abbr, name, color, ocid }) => (
            <div
              key={name}
              data-ocid={ocid}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${color}44`,
                borderRadius: "16px",
                padding: "1.75rem 1rem",
                textAlign: "center",
                boxShadow: `0 0 20px ${color}22`,
                backdropFilter: "blur(10px)",
                transition: "transform 0.2s, box-shadow 0.2s",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateY(-4px)";
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 0 32px ${color}55`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateY(0)";
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 0 20px ${color}22`;
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  background: `${color}22`,
                  border: `2px solid ${color}66`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1rem",
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  color: color,
                  textShadow: `0 0 10px ${color}`,
                  letterSpacing: "-0.02em",
                }}
              >
                {abbr}
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  color: "rgba(255,255,255,0.75)",
                  fontWeight: 600,
                  lineHeight: 1.3,
                }}
              >
                {name}
              </div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* ── Reviews Section */}
      <RevealSection
        style={{ padding: "7rem 2rem", maxWidth: "1200px", margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <p
            style={{
              fontSize: "0.8rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#FF7518",
              textShadow: "0 0 10px rgba(255,117,24,0.6)",
              marginBottom: "0.75rem",
              fontWeight: 600,
            }}
          >
            Client Reviews
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
            }}
          >
            What Creators{" "}
            <span
              style={{
                color: "#00BFFF",
                textShadow: "0 0 15px rgba(0,191,255,0.6)",
              }}
            >
              Say
            </span>
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "2rem",
          }}
        >
          {[
            {
              name: "Aryan Mishra",
              handle: "@aryanvlogs",
              platform: "YouTube Creator",
              review:
                "Bhai tera editing kamaal ka hai! Mera channel grow karne mein Kush ka bahut bada haath hai. Cinematic transitions aur color grading top-notch hai.",
              ocid: "reviews.item.1",
            },
            {
              name: "Sneha Kapoor",
              handle: "@sneha.creates",
              platform: "Instagram Influencer",
              review:
                "My reels went viral after Kush edited them! He understands the vibe perfectly and delivers super fast. Highly recommended for any content creator.",
              ocid: "reviews.item.2",
            },
            {
              name: "RahulTech",
              handle: "@rahultechofficial",
              platform: "Tech YouTuber",
              review:
                "I've worked with many editors but Kush is on another level. His attention to detail and understanding of YouTube SEO thumbnails is exceptional.",
              ocid: "reviews.item.3",
            },
            {
              name: "Priya Nair",
              handle: "@priyanair.ig",
              platform: "Brand Collaborator",
              review:
                "Worked with Kush for our brand campaign. He delivered 10 reels in 3 days, all perfectly on-brand. Will definitely hire again for future projects!",
              ocid: "reviews.item.4",
            },
            {
              name: "Vikram Rao",
              handle: "@vikram_gaming",
              platform: "Gaming Content Creator",
              review:
                "My gaming channel grew from 5K to 50K in 6 months after Kush started editing my videos. The energy and cuts he adds to my content is insane!",
              ocid: "reviews.item.5",
            },
          ].map(({ name, handle, platform, review, ocid }) => (
            <div
              key={name}
              data-ocid={ocid}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(0,191,255,0.2)",
                borderRadius: "20px",
                padding: "2rem",
                backdropFilter: "blur(16px)",
                boxShadow:
                  "0 0 30px rgba(0,191,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "1.25rem",
                  right: "1.5rem",
                  fontSize: "4rem",
                  color: "rgba(0,191,255,0.08)",
                  lineHeight: 1,
                  fontFamily: "serif",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              >
                "
              </div>
              <div
                style={{ display: "flex", gap: "4px", marginBottom: "1.25rem" }}
              >
                {[1, 2, 3, 4, 5].map((s) => (
                  <span
                    key={s}
                    style={{
                      color: "#FF7518",
                      textShadow: "0 0 8px rgba(255,117,24,0.7)",
                      fontSize: "1.1rem",
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <p
                style={{
                  color: "rgba(255,255,255,0.65)",
                  fontSize: "0.95rem",
                  lineHeight: 1.7,
                  marginBottom: "1.5rem",
                  fontStyle: "italic",
                }}
              >
                "{review}"
              </p>
              <div>
                <div
                  style={{
                    color: "white",
                    fontWeight: 700,
                    fontSize: "1rem",
                    marginBottom: "2px",
                  }}
                >
                  {name}
                </div>
                <div
                  style={{
                    color: "#00BFFF",
                    fontSize: "0.8rem",
                    textShadow: "0 0 8px rgba(0,191,255,0.5)",
                  }}
                >
                  {handle}
                </div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.35)",
                    fontSize: "0.75rem",
                    marginTop: "2px",
                  }}
                >
                  {platform}
                </div>
              </div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* ── Contact Section */}
      <RevealSection
        id="contact"
        style={{
          padding: "7rem 2rem 6rem",
          maxWidth: "900px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "0.8rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#00BFFF",
            textShadow: "0 0 10px rgba(0,191,255,0.6)",
            marginBottom: "0.75rem",
            fontWeight: 600,
          }}
        >
          Contact
        </p>
        <h2
          style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: 700,
            color: "white",
            letterSpacing: "-0.02em",
            marginBottom: "0.75rem",
          }}
        >
          Let&apos;s Work{" "}
          <span
            style={{
              color: "#FF7518",
              textShadow: "0 0 15px rgba(255,117,24,0.6)",
            }}
          >
            Together
          </span>
        </h2>
        <p
          style={{
            color: "rgba(255,255,255,0.5)",
            marginBottom: "3.5rem",
            fontSize: "1rem",
          }}
        >
          Ready to take your content to the next level? Let's collaborate!
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "1.25rem",
          }}
        >
          <ContactCard
            icon={<MessageCircle size={28} />}
            label="WhatsApp"
            value="Chat on WhatsApp"
            href="https://wa.me/919394133662"
            color="orange"
            ocid="contact.primary_button"
          />
          <ContactCard
            icon={<Mail size={28} />}
            label="Email"
            value="kushchandradas33@gmail.com"
            href="mailto:kushchandradas33@gmail.com"
            color="blue"
            ocid="contact.secondary_button"
          />
          <ContactCard
            icon={<Instagram size={28} />}
            label="Instagram"
            value="@kush_das09"
            href="https://instagram.com/kush_das09"
            color="orange"
            ocid="contact.button"
          />
        </div>
      </RevealSection>

      {/* ── Footer */}
      <footer
        style={{
          borderTop: "1px solid rgba(255,117,24,0.15)",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.85rem" }}
          >
            Kush Das &copy; {new Date().getFullYear()}
          </span>
          <span style={{ color: "rgba(255,255,255,0.15)" }}>&middot;</span>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {[
              {
                href: "https://wa.me/919394133662",
                icon: <MessageCircle size={16} />,
                hoverColor: "#FF7518",
              },
              {
                href: "mailto:kushchandradas33@gmail.com",
                icon: <Mail size={16} />,
                hoverColor: "#00BFFF",
              },
              {
                href: "https://instagram.com/kush_das09",
                icon: <Instagram size={16} />,
                hoverColor: "#FF7518",
              },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                target={link.href.startsWith("mailto") ? undefined : "_blank"}
                rel="noreferrer"
                data-ocid="footer.link"
                style={{
                  color: "rgba(255,255,255,0.3)",
                  transition: "color 0.2s",
                  display: "flex",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = link.hoverColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "rgba(255,255,255,0.3)";
                }}
              >
                {link.icon}
              </a>
            ))}
          </div>
          <span style={{ color: "rgba(255,255,255,0.15)" }}>&middot;</span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: "rgba(255,255,255,0.25)",
              fontSize: "0.8rem",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "rgba(255,255,255,0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "rgba(255,255,255,0.25)";
            }}
          >
            Built with ♥ using caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}

// ─── Category Tab ─────────────────────────────────────────────────────────────
function CategoryTab({
  label,
  icon: Icon,
  active,
  count,
  color,
  onClick,
  ocid,
}: {
  label: string;
  icon: React.ElementType;
  active: boolean;
  count: number;
  color: "orange" | "blue";
  onClick: () => void;
  ocid: string;
}) {
  const isOrange = color === "orange";
  const accent = isOrange ? "#FF7518" : "#00BFFF";
  const accentRgba = isOrange ? "255,117,24" : "0,191,255";

  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.55rem 1.1rem",
        borderRadius: "100px",
        border: `1.5px solid ${active ? accent : `rgba(${accentRgba},0.25)`}`,
        background: active ? `rgba(${accentRgba},0.12)` : "transparent",
        color: active ? accent : "rgba(255,255,255,0.5)",
        fontSize: "0.82rem",
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.25s ease",
        boxShadow: active ? `0 0 14px rgba(${accentRgba},0.35)` : "none",
        whiteSpace: "nowrap",
      }}
    >
      <Icon size={13} />
      {label}
      {count > 0 && (
        <span
          style={{
            background: active ? accent : `rgba(${accentRgba},0.15)`,
            color: active ? "#0a0a0f" : accent,
            borderRadius: "100px",
            padding: "0 0.45rem",
            fontSize: "0.7rem",
            fontWeight: 700,
            minWidth: "18px",
            textAlign: "center",
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ─── Video Card ───────────────────────────────────────────────────────────────
function VideoCard({ video, index }: { video: VideoItem; index: number }) {
  const [hovered, setHovered] = useState(false);
  const isOrange = index % 2 === 0;
  const accent = isOrange ? "#FF7518" : "#00BFFF";
  const accentRgba = isOrange ? "255,117,24" : "0,191,255";
  const isYouTube = video.embedUrl.includes("youtube.com/embed");
  const isReel = isReelOrShort(video);

  if (isReel) {
    // ── Instagram Reels / YouTube Shorts vertical card
    return (
      <div
        data-ocid={`portfolio.item.${index + 1}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: "260px",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transition: "transform 0.3s ease",
          transform: hovered ? "translateY(-6px)" : "translateY(0)",
        }}
      >
        {/* Phone frame bezel */}
        <div
          style={{
            width: "260px",
            borderRadius: "24px",
            background: "#0a0a0f",
            border: `2px solid rgba(${accentRgba},${hovered ? 0.9 : 0.35})`,
            boxShadow: hovered
              ? `0 0 35px rgba(${accentRgba},0.55), 0 0 70px rgba(${accentRgba},0.2), inset 0 0 0 3px rgba(${accentRgba},0.08)`
              : `0 0 12px rgba(${accentRgba},0.12), inset 0 0 0 3px rgba(0,0,0,0.4)`,
            overflow: "hidden",
            position: "relative",
            transition: "box-shadow 0.3s ease, border-color 0.3s ease",
          }}
        >
          {/* Top notch / speaker bar */}
          <div
            style={{
              height: "10px",
              background: "#080810",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "4px",
                borderRadius: "2px",
                background: "rgba(255,255,255,0.08)",
              }}
            />
          </div>

          {/* 9:16 video area */}
          <div
            style={{
              position: "relative",
              width: "100%",
              paddingBottom: "177.78%", // 9:16 ratio
              background: "#080810",
              overflow: "hidden",
            }}
          >
            {isYouTube ? (
              <iframe
                src={video.embedUrl}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  // Scale up iframe so the vertical content fills the 9:16 container
                  // YouTube Shorts are 9:16 natively, so we scale to fill
                  width: "100%",
                  height: "100%",
                  transform: "translate(-50%, -50%)",
                  border: "none",
                  objectFit: "cover",
                }}
              />
            ) : (
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#080810",
                  textDecoration: "none",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: "50%",
                      background: `rgba(${accentRgba},0.15)`,
                      border: `2px solid ${accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: accent,
                      boxShadow: `0 0 20px rgba(${accentRgba},0.5)`,
                    }}
                  >
                    <Play size={22} fill={accent} />
                  </div>
                  <span
                    style={{
                      color: "rgba(255,255,255,0.5)",
                      fontSize: "0.7rem",
                      letterSpacing: "0.05em",
                      textAlign: "center",
                      padding: "0 1rem",
                    }}
                  >
                    Tap to watch
                  </span>
                </div>
              </a>
            )}
          </div>

          {/* Bottom home bar */}
          <div
            style={{
              height: "16px",
              background: "#080810",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "72px",
                height: "4px",
                borderRadius: "2px",
                background: "rgba(255,255,255,0.12)",
              }}
            />
          </div>
        </div>

        {/* Label below card */}
        <div
          style={{
            marginTop: "0.75rem",
            textAlign: "center",
            width: "100%",
          }}
        >
          <h3
            style={{
              fontWeight: 700,
              fontSize: "0.85rem",
              color: "white",
              marginBottom: "0.2rem",
            }}
          >
            {video.title}
          </h3>
          <span
            style={{
              display: "inline-block",
              padding: "0.15rem 0.6rem",
              borderRadius: "100px",
              fontSize: "0.65rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              background: `rgba(${accentRgba},0.1)`,
              color: accent,
              border: `1px solid rgba(${accentRgba},0.3)`,
            }}
          >
            {video.platform} Short
          </span>
        </div>
      </div>
    );
  }

  // ── Standard 16:9 landscape card
  return (
    <div
      data-ocid={`portfolio.item.${index + 1}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#0e0e16",
        borderRadius: "14px",
        overflow: "hidden",
        border: `1px solid rgba(${accentRgba},${hovered ? 0.8 : 0.25})`,
        boxShadow: hovered
          ? `0 0 30px rgba(${accentRgba},0.4), 0 0 60px rgba(${accentRgba},0.15)`
          : `0 0 8px rgba(${accentRgba},0.08)`,
        transform: hovered ? "translateY(-5px)" : "translateY(0)",
        transition: "all 0.3s ease",
      }}
    >
      {/* Video Embed */}
      <div
        style={{
          position: "relative",
          paddingBottom: "56.25%",
          height: 0,
          background: "#080810",
        }}
      >
        {isYouTube ? (
          <iframe
            src={video.embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              border: "none",
            }}
          />
        ) : (
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#080810",
              textDecoration: "none",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: `rgba(${accentRgba},0.15)`,
                  border: `2px solid ${accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: accent,
                  boxShadow: `0 0 20px rgba(${accentRgba},0.5)`,
                }}
              >
                <Play size={24} fill={accent} />
              </div>
              <span
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "0.75rem",
                  letterSpacing: "0.05em",
                }}
              >
                Tap to watch on Instagram
              </span>
            </div>
          </a>
        )}
      </div>

      {/* Card Footer */}
      <div
        style={{
          padding: "1rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h3
            style={{
              fontWeight: 700,
              fontSize: "0.95rem",
              color: "white",
              marginBottom: "0.2rem",
            }}
          >
            {video.title}
          </h3>
          <p
            style={{
              fontSize: "0.75rem",
              color: "rgba(255,255,255,0.35)",
              letterSpacing: "0.03em",
            }}
          >
            {video.category}
          </p>
        </div>
        <span
          style={{
            padding: "0.2rem 0.7rem",
            borderRadius: "100px",
            fontSize: "0.7rem",
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            background: `rgba(${accentRgba},0.1)`,
            color: accent,
            border: `1px solid rgba(${accentRgba},0.3)`,
            whiteSpace: "nowrap",
          }}
        >
          {video.platform}
        </span>
      </div>
    </div>
  );
}

// ─── Service Card ─────────────────────────────────────────────────────────────
function ServiceCard({
  svc,
  index,
}: { svc: (typeof services)[0]; index: number }) {
  const [hovered, setHovered] = useState(false);
  const isOrange = svc.color === "orange";
  const Icon = svc.icon;

  return (
    <div
      data-ocid={`services.item.${index + 1}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#0e0e16",
        borderRadius: "14px",
        padding: "2rem 1.75rem",
        border: `1px solid ${
          isOrange
            ? hovered
              ? "rgba(255,117,24,0.7)"
              : "rgba(255,117,24,0.25)"
            : hovered
              ? "rgba(0,191,255,0.7)"
              : "rgba(0,191,255,0.25)"
        }`,
        boxShadow: hovered
          ? isOrange
            ? "0 0 30px rgba(255,117,24,0.35), 0 0 60px rgba(255,117,24,0.15)"
            : "0 0 30px rgba(0,191,255,0.35), 0 0 60px rgba(0,191,255,0.15)"
          : "none",
        transform: hovered ? "translateY(-5px)" : "translateY(0)",
        transition: "all 0.3s ease",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: "60px",
          height: "60px",
          borderRadius: "14px",
          background: isOrange ? "rgba(255,117,24,0.1)" : "rgba(0,191,255,0.1)",
          border: `1px solid ${isOrange ? "rgba(255,117,24,0.3)" : "rgba(0,191,255,0.3)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 1.25rem",
          color: isOrange ? "#FF7518" : "#00BFFF",
          boxShadow: isOrange
            ? "0 0 15px rgba(255,117,24,0.25)"
            : "0 0 15px rgba(0,191,255,0.25)",
        }}
      >
        <Icon size={26} />
      </div>
      <h3
        style={{
          fontWeight: 700,
          fontSize: "1.05rem",
          color: "white",
          marginBottom: "0.6rem",
          letterSpacing: "-0.01em",
        }}
      >
        {svc.title}
      </h3>
      <p
        style={{
          fontSize: "0.875rem",
          color: "rgba(255,255,255,0.5)",
          lineHeight: 1.6,
        }}
      >
        {svc.desc}
      </p>
    </div>
  );
}

// ─── Contact Card ─────────────────────────────────────────────────────────────
function ContactCard({
  icon,
  label,
  value,
  href,
  color,
  ocid,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  color: "orange" | "blue";
  ocid: string;
}) {
  const [hovered, setHovered] = useState(false);
  const isOrange = color === "orange";

  return (
    <a
      href={href}
      target={href.startsWith("mailto") ? undefined : "_blank"}
      rel="noreferrer"
      data-ocid={ocid}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "block",
        textDecoration: "none",
        background: "#0e0e16",
        borderRadius: "14px",
        padding: "2rem 1.5rem",
        border: `1px solid ${
          isOrange
            ? hovered
              ? "rgba(255,117,24,0.8)"
              : "rgba(255,117,24,0.3)"
            : hovered
              ? "rgba(0,191,255,0.8)"
              : "rgba(0,191,255,0.3)"
        }`,
        boxShadow: hovered
          ? isOrange
            ? "0 0 30px rgba(255,117,24,0.5), 0 0 60px rgba(255,117,24,0.2)"
            : "0 0 30px rgba(0,191,255,0.5), 0 0 60px rgba(0,191,255,0.2)"
          : isOrange
            ? "0 0 10px rgba(255,117,24,0.08)"
            : "0 0 10px rgba(0,191,255,0.08)",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        transition: "all 0.3s ease",
        textAlign: "center",
      }}
    >
      <div
        style={{
          color: isOrange ? "#FF7518" : "#00BFFF",
          marginBottom: "0.75rem",
          display: "flex",
          justifyContent: "center",
          filter: `drop-shadow(0 0 8px ${isOrange ? "rgba(255,117,24,0.7)" : "rgba(0,191,255,0.7)"})`,
        }}
      >
        {icon}
      </div>
      <div
        style={{
          fontSize: "0.75rem",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.4)",
          marginBottom: "0.4rem",
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "0.9rem",
          color: "white",
          fontWeight: 500,
          wordBreak: "break-all",
        }}
      >
        {value}
      </div>
    </a>
  );
}
