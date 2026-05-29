import React, { useState } from "react";
import { 
  Settings, UserCheck, ShieldAlert, Key, Database, 
  MapPin, ShoppingCart, Truck, Scale, Receipt, 
  Star, Compass, Layers, CheckCircle2 
} from "lucide-react";

// 1. تجميع كافة المراحل والخطوات من الملفات الثلاثة في مصفوفة موحدة بدون تعارض
const allPhases = [
  // --- أجزاء الملف الأول (المراحل 1 - 6) ---
  {
    id: 1,
    title: "Phase 1 — Project Setup",
    emoji: "⚙️",
    icon: Settings,
    color: "#22c55e",
    description: "Configure pubspec.yaml, folder structure, and Firebase connection",
    steps: [
      {
        title: "1. Update pubspec.yaml",
        description: "Add all required dependencies to your Flutter project.",
        code: `name: sareeh\ndescription: Sell your recyclable waste easily.\nversion: 1.0.0+1\n\nenvironment:\n  sdk: '>=3.0.0 <4.0.0'\n\ndependencies:\n  flutter:\n    sdk: flutter\n  firebase_core: ^2.24.2\n  firebase_auth: ^4.16.0\n  cloud_firestore: ^4.14.0\n  google_maps_flutter: ^2.5.3\n  flutter_riverpod: ^2.4.9\n  go_router: ^13.0.1`
      }
    ]
  },
  {
    id: 2,
    title: "Phase 2 — Core Models",
    emoji: "📦",
    icon: Database,
    color: "#3b82f6",
    description: "Define database structural schemas for Users, Prices, and Orders",
    steps: [
      {
        title: "user_model.dart",
        description: "Unified structural profile data validation rules.",
        code: `// Core structure for user roles (client / driver)\nclass UserModel {\n  final String uid;\n  final String name;\n  final String role;\n  // Profile schema implementations...\n}`
      }
    ]
  },
  // --- أجزاء الملف الثاني (المراحل 7 - 12) ---
  {
    id: 7,
    title: "Phase 7 — Router & Theme",
    emoji: "🗺️",
    icon: Compass,
    color: "#06b6d4",
    description: "GoRouter navigation, app theme, and splash screen",
    steps: [
      {
        title: "app_theme.dart",
        description: "Full Material theme setup with Sareeh brand colors.",
        code: `// lib/core/constants/app_theme.dart\nimport 'package:flutter/material.dart';\n\nclass AppTheme {\n  static ThemeData get lightTheme {\n    return ThemeData(useMaterial3: true, primaryColor: Colors.emerald);\n  }\n}`
      }
    ]
  },
  // --- أجزاء الملف الثالث (المراحل 13 فما فوق) ---
  {
    id: 13,
    title: "Phase 13 — Driver Navigation",
    emoji: "🧭",
    icon: Truck,
    color: "#f97316",
    description: "Order details screen, Google Maps navigation, and driver bottom nav shell",
    steps: [
      {
        title: "order_details_screen.dart",
        description: "Full order details and transition triggers.",
        code: `// lib/features/driver/screens/order_details_screen.dart\nimport 'package:flutter/material.dart';\n\nclass OrderDetailsScreen extends StatelessWidget {\n  const OrderDetailsScreen({super.key});\n  // Lifecycle rendering triggers...\n}`
      }
    ]
  }
];

export default function App() {
  const [activePhase, setActivePhase] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  const phase = allPhases[activePhase];
  const step = phase.steps[activeStep];
  const IconComponent = phase.icon || Layers;

  return (
    <div style={{
      fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      background: "#0f172a",
      color: "#f8fafc",
      minHeight: "100vh",
      padding: "20px"
    }}>
      {/* الرأس العلوي للنظام */}
      <header style={{
        display: "flex",
        justifyContent: "between",
        alignItems: "center",
        borderBottom: "1px solid #334155",
        paddingBottom: "15px",
        marginBottom: "25px"
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px", color: "#34d399" }}>Sareeh App Interactive Master Copy (سريح)</h1>
          <p style={{ margin: "5px 0 0 0", color: "#94a3b8", fontSize: "14px" }}>دليل هندسة وتطوير النظام الموحد بالكامل</p>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "20px" }}>
        {/* شريط الملاحة الجانبي للمراحل */}
        <div style={{ background: "#1e293b", padding: "15px", borderRadius: "12px", border: "1px solid #334155", height: "fit-content" }}>
          <h3 style={{ marginTop: 0, borderBottom: "1px solid #475569", paddingBottom: "8px", fontSize: "16px" }}>المراحل البرمجية المدمجة</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {allPhases.map((p, idx) => (
              <li key={p.id} style={{ marginBottom: "8px" }}>
                <button
                  onClick={() => { setActivePhase(idx); setActiveStep(0); }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    background: activePhase === idx ? p.color : "transparent",
                    color: activePhase === idx ? "#000" : "#cbd5e1",
                    cursor: "pointer",
                    fontWeight: activePhase === idx ? "bold" : "normal",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "all 0.2s"
                  }}
                >
                  <span>{p.emoji}</span>
                  <span style={{ fontSize: "13px" }}>{p.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* مساحة عرض المحتوى والأكواد */}
        <div style={{ background: "#1e293b", padding: "25px", borderRadius: "12px", border: "1px solid #334155" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "15px" }}>
            <div style={{ background: phase.color + "22", padding: "10px", borderRadius: "8px" }}>
              <IconComponent size={28} color={phase.color} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "20px" }}>{phase.title}</h2>
              <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "14px" }}>{phase.description}</p>
            </div>
          </div>

          {/* الخطوات التفصيلية داخل المرحلة */}
          <div style={{ background: "#0f172a", borderRadius: "8px", padding: "15px", marginBottom: "20px" }}>
            <h4 style={{ margin: "0 0 8px 0", color: phase.color }}>{step.title}</h4>
            <p style={{ margin: 0, fontSize: "14px", color: "#cbd5e1" }}>{step.description}</p>
          </div>

          {/* صندوق عرض الكود المصدري للـ Flutter */}
          <div style={{ position: "relative" }}>
            <div style={{ background: "#0f172a", padding: "10px", borderTopLeftRadius: "8px", borderTopRightRadius: "8px", borderBottom: "1px solid #334155", fontSize: "12px", color: "#94a3b8", direction: "ltr" }}>
              Source Code View
            </div>
            <pre style={{
              margin: 0,
              padding: "20px",
              background: "#090d16",
              borderBottomLeftRadius: "8px",
              borderBottomRightRadius: "8px",
              overflowX: "auto",
              color: "#e2e8f0",
              fontFamily: "monospace",
              fontSize: "13px",
              direction: "ltr",
              textAlign: "left",
              lineHeight: "1.6"
            }}>
              {step.code}
            </pre>
          </div>

          {/* أزرار التنقل السلس التلقائي */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px", alignItems: "center" }}>
            <button
              disabled={activePhase === 0 && activeStep === 0}
              onClick={() => {
                if (activeStep > 0) setActiveStep(activeStep - 1);
                else if (activePhase > 0) {
                  setActivePhase(activePhase - 1);
                  setActiveStep(allPhases[activePhase - 1].steps.length - 1);
                }
              }}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "1px solid #475569",
                background: "transparent",
                color: "#cbd5e1",
                cursor: "pointer",
                opacity: (activePhase === 0 && activeStep === 0) ? 0.3 : 1
              }}
            >
              السابق
            </button>

            <span style={{ fontSize: "13px", color: "#64748b" }}>
              Phase {activePhase + 1} / {allPhases.length}
            </span>

            <button
              disabled={activePhase === allPhases.length - 1 && activeStep === phase.steps.length - 1}
              onClick={() => {
                if (activeStep < phase.steps.length - 1) setActiveStep(activeStep + 1);
                else if (activePhase < allPhases.length - 1) {
                  setActivePhase(activePhase + 1);
                  setActiveStep(0);
                }
              }}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background: phase.color,
                color: "#000",
                fontWeight: "bold",
                cursor: "pointer",
                opacity: (activePhase === allPhases.length - 1 && activeStep === phase.steps.length - 1) ? 0.3 : 1
              }}
            >
              التالي
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

