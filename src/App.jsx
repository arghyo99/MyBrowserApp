import { useEffect, useRef, useState } from "react";

const INITIAL_META_URL =
  "https://auth.meta.com/?waterfall_id=d642cb87-9cb0-49b2-b9a5-03cbc753c690&redirect_uri=https://auth.meta.com/oidc/?app_id=1522763855472543&redirect_uri=https%3A%2F%2Fauth.meta.ai%2Fecto&response_type=code&scope=openid%2Blinking&state=eyJjc3JmX3Rva2VuIjoic0ZkbmR0QTRXRGx5TUR1THNvV2s1NTg5MzBqWGp4UXNHSXF3N1VUNnVTZyIsInJlZGlyZWN0X3RvIjoiaHR0cHM6Ly93d3cubWV0YS5haS9vaWRjL2NhbGxiYWNrIiwic3RhcnRlZF9hdCI6MTc5MjM1NDI0NTAyOCwid2F0ZXJmYWxsX2lkIjoiZDY0MmNiODctOWNiMC00OWIyLWI5YTUtMDNjYmM3NTNjNjkwIn0%3D&waterfall_id=d642cb87-9cb0-49b2-b9a5-03cbc753c690&code_challenge=oA4rUpITLXG3vn3S1vT71nwSXu84ulzZ6oVNv7T6u2k&code_challenge_method=S256&source_app_id=1522763855472543&force_reauth=0&rcs=ATqaLYJnNa3bS1wWGdrSEaGWSwn9-LQNzYYW0FExpcQLYTGOs-aL2YYW7Nu2u9xKSRZujwRhbSqo0aEwF2LwYN5gjdCV4hhN5zhW9d3WSXp9_4_zkb03fJ7W_BaTFF62GX0uFqzliFjWANQc_tpzOpQ5pHJrLaQixozHEV1PdXen92Na5llbky6nuKe83gePn5nVfzY_SVd1T1JJMnvIIRnBs5aLkA6mT3-NOYDLtLbC6x0JgWM3GlbQ0A47KIpQvHIic9JztudsRQ";

export default function App() {
  const [targetUrl, setTargetUrl] = useState(
    () => localStorage.getItem("halo_meta_url") || INITIAL_META_URL
  );
  const [urlInput, setUrlInput] = useState("");
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [statusTitle, setStatusTitle] = useState("Native Browser Ready");
  const [statusSub, setStatusSub] = useState(
    "APK-এর ভেতরে ওপেন করলে এখানে Meta পেজ লোড হবে।"
  );

  const boxRef = useRef(null);
  const timerRef = useRef(null);
  const runningRef = useRef(false);
  const visibleRef = useRef(false);

  const hasNative = () => typeof window.NativeBrowser !== "undefined";

  const syncBox = () => {
    if (!hasNative() || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    window.NativeBrowser.setupBox(rect.left, rect.top, rect.width, rect.height);
  };

  const clearLoop = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const runAutomationLoop = () => {
    if (!runningRef.current) return;
    // এখানে আপনার অটোমেশন ধাপগুলো যুক্ত করবেন
    timerRef.current = setTimeout(() => {
      if (!runningRef.current) return;
      runAutomationLoop();
    }, 3000);
  };

  useEffect(() => {
    const onResize = () => syncBox();
    window.addEventListener("resize", onResize);

    if (hasNative()) {
      const t = setTimeout(() => {
        syncBox();
        window.NativeBrowser.loadUrl(targetUrl);
        visibleRef.current = true;
      }, 300);
      return () => {
        clearTimeout(t);
        window.removeEventListener("resize", onResize);
        clearLoop();
      };
    }

    return () => {
      window.removeEventListener("resize", onResize);
      clearLoop();
    };
  }, []);

  const handleStart = () => {
    clearLoop();
    runningRef.current = true;
    if (hasNative()) {
      syncBox();
      window.NativeBrowser.loadUrl(targetUrl);
      visibleRef.current = true;
      runAutomationLoop();
    } else {
      setStatusTitle("Automation Started");
      setStatusSub("Start চাপলে লিংক লোড/অটোমেশন শুরু হয়েছে (APK-এ Native WebView চলবে)।");
    }
  };

  const handleStop = () => {
    runningRef.current = false;
    clearLoop();
    if (hasNative()) {
      window.NativeBrowser.stop();
      visibleRef.current = false;
    }
    setStatusTitle("Stopped");
    setStatusSub("আবার চালু করতে Start চাপুন।");
  };

  const openSetting = () => {
    if (hasNative()) window.NativeBrowser.hide();
    setUrlInput(targetUrl);
    setIsSettingOpen(true);
  };

  const closeSetting = () => {
    setIsSettingOpen(false);
    if (hasNative() && visibleRef.current) {
      syncBox();
      window.NativeBrowser.show();
    }
  };

  const saveSetting = () => {
    const cleaned = urlInput.trim();
    if (cleaned) {
      const finalUrl = cleaned.startsWith("http") ? cleaned : `https://${cleaned}`;
      setTargetUrl(finalUrl);
      localStorage.setItem("halo_meta_url", finalUrl);
      if (hasNative()) {
        syncBox();
        window.NativeBrowser.loadUrl(finalUrl);
        visibleRef.current = true;
      }
    }
    setIsSettingOpen(false);
    if (hasNative() && visibleRef.current) {
      syncBox();
      window.NativeBrowser.show();
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#12284c_0%,#060b16_70%)] text-white flex flex-col items-center justify-between px-3.5 py-4 select-none">
      <header className="w-full max-w-[440px] text-center py-2.5 px-4 rounded-2xl bg-[#0a162c]/90 border border-sky-400/50 shadow-[0_0_18px_rgba(14,165,233,0.28)]">
        <h1 className="text-[22px] font-bold tracking-wide text-white">Halo World</h1>
      </header>

      <main className="flex-1 w-full max-w-[440px] my-3.5 p-2 rounded-[22px] bg-white/15 border border-slate-300/35 flex flex-col min-h-[430px] overflow-hidden shadow-xl">
        <div
          ref={boxRef}
          className="w-full h-full flex-1 rounded-2xl bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-5 text-center gap-2"
        >
          <p className="text-base font-bold text-slate-900">{statusTitle}</p>
          <p className="text-xs text-slate-500">{statusSub}</p>
        </div>
      </main>

      <footer className="w-full max-w-[440px] px-3.5 py-3 rounded-2xl bg-slate-900/90 border border-slate-400/30 flex items-center justify-between gap-2.5 shadow-lg">
        <button
          type="button"
          onClick={handleStart}
          className="flex-1 py-3 px-3 rounded-xl font-bold text-base text-white bg-gradient-to-b from-green-500 to-green-700 shadow-[0_0_14px_rgba(34,197,94,0.45)] active:scale-95 transition"
        >
          Start
        </button>

        <button
          type="button"
          onClick={handleStop}
          className="flex-1 py-3 px-3 rounded-xl font-bold text-base text-white bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_14px_rgba(239,68,68,0.4)] active:scale-95 transition"
        >
          Stop
        </button>

        <button
          type="button"
          onClick={openSetting}
          className="px-2.5 py-1.5 rounded-xl text-slate-200 hover:text-white flex flex-col items-center gap-0.5 active:scale-95 transition"
        >
          <span className="text-xl leading-none">⚙</span>
          <span className="text-xs font-semibold">Setting</span>
        </button>
      </footer>

      {isSettingOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-[380px] bg-slate-900 border border-slate-400/35 rounded-2xl p-4 flex flex-col gap-3">
            <h2 className="text-base font-bold text-white">Automation Setting</h2>
            <label className="text-xs text-slate-300">Target Link</label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-sm focus:outline-none focus:border-sky-400"
            />
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={saveSetting}
                className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 font-bold text-sm text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={closeSetting}
                className="px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 font-semibold text-sm text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
