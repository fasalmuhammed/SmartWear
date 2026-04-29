import { useState, useEffect, useRef } from "react";
import "./HowItWorks.css";

const STEPS = [
  {
    id: 1,
    iconClass: "wardrobe",
    title: "Build Your Wardrobe",
    desc: "Add your clothes with photos, names, colors, and categories so SmartWear knows exactly what you own.",
    color: "#7C57FF",
    detail: "You can also mark clothes as in laundry so unavailable items are excluded automatically.",
  },
  {
    id: 2,
    iconClass: "weather",
    title: "Live Weather Context",
    desc: "SmartWear checks the weather for your selected city and adjusts suggestions around temperature and conditions.",
    color: "#4fa3e0",
    detail: "Hot weather favors lighter looks. Cooler weather pushes the styling toward layers and covered shoes.",
  },
  {
    id: 3,
    iconClass: "ai",
    title: "Chat with AI Stylist",
    desc: "Ask for a look for work, travel, parties, meetings, or casual outings and get an outfit from your real wardrobe.",
    color: "#C9A96E",
    detail: "Each suggestion uses your real item IDs, so you always know exactly what to wear.",
  },
  {
    id: 4,
    iconClass: "market",
    title: "Marketplace Suggestions",
    desc: "If something important is missing, SmartWear can suggest what to buy and show direct shopping links.",
    color: "#e05555",
    detail: "This helps complete outfits or travel plans when essentials like ties, rain jackets, or thermals are missing.",
  },
  {
    id: 5,
    iconClass: "avatar",
    title: "Live Avatar Preview",
    desc: "See the selected outfit reflected visually in the avatar so the result feels easier to understand at a glance.",
    color: "#22c55e",
    detail: "The avatar updates as the chosen top, bottom, shoes, and accessories change.",
  },
  {
    id: 6,
    iconClass: "packing",
    title: "Smart Packing",
    desc: "Enter a destination and duration to get a compact day-by-day packing plan matched to the forecast.",
    color: "#f59e0b",
    detail: "The trip planner also highlights missing travel essentials and gives a clean packing checklist.",
  },
];

const FLOW = [
  { label: "Add wardrobe", arrow: true },
  { label: "Describe need", arrow: true },
  { label: "Weather checked", arrow: true },
  { label: "AI suggests look", arrow: true },
  { label: "Preview or pack", arrow: false },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(null);
  const [visible, setVisible] = useState([]);
  const stepRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.dataset.idx, 10);
            setVisible((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
          }
        });
      },
      { threshold: 0.15 }
    );

    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="hiw-root">
      <div className="hiw-hero">
        <div className="hiw-hero-badge">How SmartWear Works</div>
        <h1 className="hiw-hero-title">
          A Simple Flow,
          <br />
          <span className="hiw-hero-gradient">From Wardrobe to Outfit</span>
        </h1>
        <p className="hiw-hero-sub">
          SmartWear is easiest to understand as a usage flow: add your clothes, ask for help, and let the app build
          suggestions from what you actually own.
        </p>
        <div className="hiw-flow-bar">
          {FLOW.map((item, i) => (
            <div key={i} className="hiw-flow-step-wrap">
              <div className="hiw-flow-node">{item.label}</div>
              {item.arrow && <div className="hiw-flow-arrow">-&gt;</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="hiw-steps-grid">
        {STEPS.map((step, idx) => (
          <div
            key={step.id}
            ref={(el) => (stepRefs.current[idx] = el)}
            data-idx={idx}
            className={`hiw-step-card ${visible.includes(idx) ? "visible" : ""} ${activeStep === step.id ? "expanded" : ""}`}
            style={{ "--step-color": step.color }}
            onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
          >
            <div className="hiw-step-number">0{step.id}</div>
            <div className={`hiw-step-icon hiw-step-icon-badge hiw-step-icon-${step.iconClass}`} aria-hidden="true" />
            <h3 className="hiw-step-title">{step.title}</h3>
            <p className="hiw-step-desc">{step.desc}</p>
            {activeStep === step.id && (
              <div className="hiw-step-detail">
                <div className="hiw-step-detail-bar" />
                <p>{step.detail}</p>
              </div>
            )}
            <div className="hiw-step-hint">{activeStep === step.id ? "Hide details" : "Learn more"}</div>
          </div>
        ))}
      </div>

      <div className="hiw-cta">
        <div className="hiw-cta-glow" />
        <div className="hiw-cta-inner">
          <div className="hiw-cta-icon">SW</div>
          <h2 className="hiw-cta-title">Start with one request</h2>
          <p className="hiw-cta-sub">Open AI Stylist and ask for an outfit, or use Smart Packing for your next trip.</p>
        </div>
      </div>
    </div>
  );
}
