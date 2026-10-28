import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calculator as CalculatorIcon,
  Building2,
  Layers,
  Square,
  Paintbrush,
  Triangle,
  ArrowLeft,
  Weight,
  Truck,
  Ruler,
  Droplets,
  BrickWall,
  RotateCcw,
} from "lucide-react";

type CalcTab = "concrete" | "bricks" | "excavation" | "flooring" | "painting";

interface CalcResult {
  label: string;
  value: string;
}

const API_BASE = "http://localhost:8000";

const tabs: { id: CalcTab; label: string; icon: any }[] = [
  { id: "concrete", label: "Concrete", icon: Building2 },
  { id: "bricks", label: "Bricks", icon: Layers },
  { id: "excavation", label: "Excavation", icon: Triangle },
  { id: "flooring", label: "Flooring", icon: Square },
  { id: "painting", label: "Painting", icon: Paintbrush },
];

const CalculatorPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CalcTab>("concrete");
  const [results, setResults] = useState<CalcResult[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [apiMode, setApiMode] = useState<"auto" | "local">("auto");
  const [apiError, setApiError] = useState(false);

  const [concreteLength, setConcreteLength] = useState("");
  const [concreteWidth, setConcreteWidth] = useState("");
  const [concreteThickness, setConcreteThickness] = useState("");
  const [concreteMix, setConcreteMix] = useState("1:2:4");

  const [wallLength, setWallLength] = useState("");
  const [wallHeight, setWallHeight] = useState("");
  const [wallThickness, setWallThickness] = useState("half");

  const [excavLength, setExcavLength] = useState("");
  const [excavWidth, setExcavWidth] = useState("");
  const [excavDepth, setExcavDepth] = useState("");
  const [soilType, setSoilType] = useState("normal");

  const [floorLength, setFloorLength] = useState("");
  const [floorWidth, setFloorWidth] = useState("");
  const [tileSize, setTileSize] = useState("400x400");
  const [wastage, setWastage] = useState("10");

  const [paintLength, setPaintLength] = useState("");
  const [paintWidth, setPaintWidth] = useState("");
  const [paintHeight, setPaintHeight] = useState("");
  const [doors, setDoors] = useState("2");
  const [windows, setWindows] = useState("2");

  const clearQS = () => {
    setResults([]);
    setApiError(false);
    setConcreteLength(""); setConcreteWidth(""); setConcreteThickness(""); setConcreteMix("1:2:4");
    setWallLength(""); setWallHeight(""); setWallThickness("half");
    setExcavLength(""); setExcavWidth(""); setExcavDepth(""); setSoilType("normal");
    setFloorLength(""); setFloorWidth(""); setTileSize("400x400"); setWastage("10");
    setPaintLength(""); setPaintWidth(""); setPaintHeight(""); setDoors("2"); setWindows("2");
  };

  // --- Arithmetic calculator engine ---
  const [display, setDisplay] = useState("0");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [expression, setExpression] = useState("");
  const [justEvaluated, setJustEvaluated] = useState(false);

  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [display, expression]);

  const inputDigit = (digit: string) => {
    if (waitingForOperand || justEvaluated) {
      setDisplay(digit);
      setWaitingForOperand(false);
      setJustEvaluated(false);
    } else {
      setDisplay(prev => prev === "0" ? digit : prev + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand || justEvaluated) {
      setDisplay("0.");
      setWaitingForOperand(false);
      setJustEvaluated(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(prev => prev + ".");
    }
  };

  const toggleSign = () => {
    setDisplay(prev => (parseFloat(prev) * -1).toString());
  };

  const backspace = () => {
    if (waitingForOperand || justEvaluated) return;
    setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : "0");
  };

  const clearAll = () => {
    setDisplay("0");
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
    setExpression("");
    setJustEvaluated(false);
  };

  const performOperation = (nextOperator: string) => {
    const current = parseFloat(display);

    if (operator && prevValue !== null) {
      const result = compute(prevValue, current, operator);
      setDisplay(result.toString());
      setExpression(`${prevValue} ${operator} ${current} =`);
      setPrevValue(result);
    } else {
      setPrevValue(current);
      setExpression(`${current} ${nextOperator}`);
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
    setJustEvaluated(false);
  };

  const compute = (a: number, b: number, op: string): number => {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "×": return a * b;
      case "÷": return b !== 0 ? a / b : 0;
      default: return b;
    }
  };

  const evaluate = () => {
    if (operator === null || prevValue === null) return;
    const current = parseFloat(display);
    const result = compute(prevValue, current, operator);
    setDisplay(result.toString());
    setExpression(`${prevValue} ${operator} ${current} =`);
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(true);
    setJustEvaluated(true);
  };

  const percentage = () => {
    setDisplay(prev => (parseFloat(prev) / 100).toString());
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key >= "0" && e.key <= "9") { inputDigit(e.key); return; }
    if (e.key === ".") { inputDecimal(); return; }
    if (e.key === "+") { performOperation("+"); return; }
    if (e.key === "-") { performOperation("-"); return; }
    if (e.key === "*" || e.key === "x") { performOperation("×"); return; }
    if (e.key === "/") { e.preventDefault(); performOperation("÷"); return; }
    if (e.key === "Enter" || e.key === "=") { e.preventDefault(); evaluate(); return; }
    if (e.key === "Backspace") { backspace(); return; }
    if (e.key === "Escape") { clearAll(); return; }
  }, [display, prevValue, operator, waitingForOperand, justEvaluated]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // --- QS calculators ---
  const calcConcreteLocal = () => {
    const l = parseFloat(concreteLength);
    const w = parseFloat(concreteWidth);
    const t = parseFloat(concreteThickness);
    if (!l || !w || !t) return [];
    const vol = l * w * (t / 1000);
    const ratios: Record<string, number[]> = { "1:2:4": [1, 2, 4], "1:3:6": [1, 3, 6], "1:1.5:3": [1, 1.5, 3] };
    const [c, s, a] = ratios[concreteMix] || [1, 2, 4];
    const total = c + s + a;
    const dry = vol * 1.54;
    return [
      { label: "Total volume", value: `${vol.toFixed(2)} m³` },
      { label: "Cement (50kg bags)", value: `${Math.ceil(dry * (c / total) / 0.035)} bags` },
      { label: "Sand required", value: `${(dry * (s / total) * 1.6).toFixed(2)} tonnes` },
      { label: "Aggregate required", value: `${(dry * (a / total) * 1.5).toFixed(2)} tonnes` },
    ];
  };

  const calcBricksLocal = () => {
    const l = parseFloat(wallLength);
    const h = parseFloat(wallHeight);
    if (!l || !h) return [];
    const area = l * h;
    const isHalf = wallThickness === "half";
    return [
      { label: "Wall area", value: `${area.toFixed(2)} m²` },
      { label: "Bricks needed", value: `${Math.ceil(area * (isHalf ? 60 : 120) * 1.05).toLocaleString()} pcs` },
      { label: "Mortar cement", value: `${Math.ceil((area * (isHalf ? 0.02 : 0.04) / 0.035) * 0.33 * 1.3)} bags` },
      { label: "Mortar sand", value: `${(area * (isHalf ? 0.02 : 0.04) * 1.2).toFixed(2)} tonnes` },
    ];
  };

  const calcExcavationLocal = () => {
    const l = parseFloat(excavLength);
    const w = parseFloat(excavWidth);
    const d = parseFloat(excavDepth);
    if (!l || !w || !d) return [];
    const vol = l * w * d;
    const loose = vol * (soilType === "rock" ? 1.5 : 1.25);
    return [
      { label: "In-situ volume", value: `${vol.toFixed(2)} m³` },
      { label: "Loose volume", value: `${loose.toFixed(2)} m³` },
      { label: "Truck loads (6m³)", value: `${Math.ceil(loose / 6)} trips` },
    ];
  };

  const calcFlooringLocal = () => {
    const l = parseFloat(floorLength);
    const w = parseFloat(floorWidth);
    if (!l || !w) return [];
    const area = l * w;
    const sizes: Record<string, number> = { "300x300": 0.09, "400x400": 0.16, "500x500": 0.25, "600x600": 0.36 };
    const perTile = sizes[tileSize] || 0.16;
    const wastePct = parseFloat(wastage) || 10;
    const tiles = Math.ceil((area / perTile) * (1 + wastePct / 100));
    return [
      { label: "Floor area", value: `${area.toFixed(2)} m²` },
      { label: "Tiles needed", value: `${tiles.toLocaleString()} pcs` },
      { label: "Boxes (4 pcs/box)", value: `${Math.ceil(tiles / 4)} boxes` },
    ];
  };

  const calcPaintingLocal = () => {
    const l = parseFloat(paintLength);
    const w = parseFloat(paintWidth);
    const h = parseFloat(paintHeight);
    if (!l || !w || !h) return [];
    const walls = 2 * (l + w) * h;
    const netWalls = walls - (parseFloat(doors) || 0) * 1.6 - (parseFloat(windows) || 0) * 1.2;
    const total = netWalls + l * w;
    const litres = Math.ceil((total / 10) * 2);
    return [
      { label: "Net wall area", value: `${netWalls.toFixed(2)} m²` },
      { label: "Ceiling area", value: `${(l * w).toFixed(2)} m²` },
      { label: "Total paintable area", value: `${total.toFixed(2)} m²` },
      { label: "Paint needed (2 coats)", value: `${litres} litres` },
      { label: "5L buckets", value: `${Math.ceil(litres / 5)} buckets` },
    ];
  };

  const callApi = useCallback(async (endpoint: string, body: any) => {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data.results as CalcResult[];
  }, []);

  const handleQSCalculate = async () => {
    setIsCalculating(true);
    setApiError(false);

    const localCalcs: Record<CalcTab, () => CalcResult[]> = {
      concrete: calcConcreteLocal,
      bricks: calcBricksLocal,
      excavation: calcExcavationLocal,
      flooring: calcFlooringLocal,
      painting: calcPaintingLocal,
    };

    const apiEndpoints: Record<CalcTab, { path: string; body: any }> = {
      concrete: {
        path: "/calculate/concrete",
        body: { length: parseFloat(concreteLength), width: parseFloat(concreteWidth), thickness_mm: parseFloat(concreteThickness), mix_ratio: concreteMix },
      },
      bricks: {
        path: "/calculate/bricks",
        body: { wall_length: parseFloat(wallLength), wall_height: parseFloat(wallHeight), wall_thickness: wallThickness },
      },
      excavation: {
        path: "/calculate/excavation",
        body: { length: parseFloat(excavLength), width: parseFloat(excavWidth), depth: parseFloat(excavDepth), soil_type: soilType },
      },
      flooring: {
        path: "/calculate/flooring",
        body: { room_length: parseFloat(floorLength), room_width: parseFloat(floorWidth), tile_size: tileSize, wastage_pct: parseFloat(wastage) || 10 },
      },
      painting: {
        path: "/calculate/painting",
        body: { room_length: parseFloat(paintLength), room_width: parseFloat(paintWidth), ceiling_height: parseFloat(paintHeight), doors: parseInt(doors) || 0, windows: parseInt(windows) || 0 },
      },
    };

    try {
      if (apiMode === "auto") {
        const ep = apiEndpoints[activeTab];
        if (ep.body.length && ep.body.width) {
          const apiResults = await callApi(ep.path, ep.body);
          setResults(apiResults);
          setIsCalculating(false);
          return;
        }
      }
    } catch {
      // fall through
    }

    setResults(localCalcs[activeTab]());
    if (apiMode === "auto") setApiMode("local");
    setIsCalculating(false);
  };

  const resultIcons: Record<string, any> = {
    "Total volume": Ruler,
    "Cement": Weight,
    "Sand": Weight,
    "Aggregate": Weight,
    "Truck": Truck,
    "Mortar": Droplets,
    "Bricks": BrickWall,
    "Paint": Droplets,
  };

  const getResultIcon = (label: string) => {
    for (const key of Object.keys(resultIcons)) {
      if (label.startsWith(key)) return resultIcons[key];
    }
    return Ruler;
  };

  const activeResult = tabs.find(t => t.id === activeTab);
  const ActiveIcon = activeResult?.icon || CalculatorIcon;

  const skeuo =
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_rgba(0,0,0,0.35),0_4px_6px_rgba(0,0,0,0.2)] active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.4),0_1px_0_rgba(0,0,0,0.2)] active:translate-y-[3px]";

  const btnBase = "rounded-xl py-3 text-sm font-bold select-none transition-all duration-75 " + skeuo;
  const btnDark = "bg-gradient-to-b from-[#484852] to-[#32323a] text-white border-b-[3px] border-[#222228] active:from-[#32323a] active:to-[#484852]";
  const btnOp = "bg-gradient-to-b from-[#f0a030] to-[#c87810] text-white border-b-[3px] border-[#a06008] active:from-[#c87810] active:to-[#f0a030]";
  const btnEq = "bg-gradient-to-b from-[#3a70b0] to-[#1e4a82] text-white border-b-[3px] border-[#14305a] active:from-[#1e4a82] active:to-[#3a70b0]";
  const btnClear = "bg-gradient-to-b from-[#e05050] to-[#b03030] text-white border-b-[3px] border-[#802020] active:from-[#b03030] active:to-[#e05050]";
  const btnFn = "bg-gradient-to-b from-[#606068] to-[#484850] text-gray-200 border-b-[3px] border-[#303038] active:from-[#484850] active:to-[#606068]";

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-[#08090b] text-gray-900 dark:text-white">
      <div className="mx-auto max-w-lg px-3 py-4 sm:px-4 sm:py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-full p-2 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
              <CalculatorIcon className="h-5 w-5 text-[#2a5c9a]" />
              QS Calculator
            </h2>
          </div>
        </div>

        {/* === CALCULATOR DEVICE === */}
        <div className="bg-[#1a1d24] rounded-3xl border border-[#2a2d35] shadow-2xl p-4 sm:p-5 space-y-3">
          {/* LCD Screen — realistic gray LCD */}
          <div className="bg-[#dce2e8] rounded-2xl border-2 border-[#b0b8c0] p-3 sm:p-4 shadow-inner min-h-[88px]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono font-bold text-[#4a5a6a]/60 uppercase tracking-widest">
                {activeTab}
              </span>
              <span className="text-[10px] font-mono text-[#4a5a6a]/40">QS MODE</span>
            </div>
            <div
              ref={displayRef}
              className="overflow-x-auto whitespace-nowrap scroll-smooth"
            >
              {expression && (
                <div className="text-xs font-mono text-[#4a5a6a]/60 text-right h-4 truncate">{expression}</div>
              )}
              <div className="text-3xl sm:text-4xl font-mono font-bold text-[#1a1a2e] text-right tracking-wider tabular-nums min-h-[40px] leading-tight">
                {formatDisplay(display)}
              </div>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-5 gap-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setActiveTab(t.id); setResults([]); }}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-bold select-none transition-all duration-75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.3)] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] active:translate-y-[2px] ${
                    activeTab === t.id
                      ? "bg-gradient-to-b from-[#3a70b0] to-[#1e4a82] text-white border-b-[3px] border-[#14305a]"
                      : "bg-gradient-to-b from-[#484852] to-[#32323a] text-gray-400 hover:text-white border-b-[3px] border-[#222228]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="leading-none">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* QS Input Section — expandable */}
          <details className="group" open>
            <summary className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-400 uppercase tracking-wider py-1 select-none list-none">
              <div className="w-4 h-4 rounded bg-[#2a5c9a]/15 flex items-center justify-center shrink-0">
                <ActiveIcon className="w-2.5 h-2.5 text-[#2a5c9a]" />
              </div>
              <span className="flex-1">{activeTab} — Enter Dimensions</span>
              <RotateCcw className="w-3 h-3 text-gray-500 hover:text-white" onClick={(e) => { e.stopPropagation(); clearQS(); }} />
            </summary>
            <div className="mt-3 space-y-3">
              {activeTab === "concrete" && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">L (m)</label>
                      <input type="number" min="0" step="0.1" value={concreteLength} onChange={(e) => setConcreteLength(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">W (m)</label>
                      <input type="number" min="0" step="0.1" value={concreteWidth} onChange={(e) => setConcreteWidth(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">T (mm)</label>
                      <input type="number" min="0" step="5" value={concreteThickness} onChange={(e) => setConcreteThickness(e.target.value)} placeholder="0" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-gray-500 mb-1 block">Mix ratio</label>
                    <Select value={concreteMix} onValueChange={setConcreteMix}>
                      <SelectTrigger className="h-9 text-sm bg-[#252830] border-[#2a2d35] text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1:2:4">1:2:4 (Standard)</SelectItem>
                        <SelectItem value="1:1.5:3">1:1.5:3 (Strong)</SelectItem>
                        <SelectItem value="1:3:6">1:3:6 (Lean)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              {activeTab === "bricks" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Length (m)</label>
                      <input type="number" min="0" step="0.1" value={wallLength} onChange={(e) => setWallLength(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Height (m)</label>
                      <input type="number" min="0" step="0.1" value={wallHeight} onChange={(e) => setWallHeight(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-gray-500 mb-1 block">Wall thickness</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setWallThickness("half")} className={`rounded-xl py-2.5 text-xs font-bold select-none transition-all duration-75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.3)] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] active:translate-y-[2px] ${wallThickness === "half" ? "bg-gradient-to-b from-[#3a70b0] to-[#1e4a82] text-white border-b-[3px] border-[#14305a]" : "bg-gradient-to-b from-[#484852] to-[#32323a] text-gray-400 hover:text-white border-b-[3px] border-[#222228]"}`}>Half brick</button>
                      <button type="button" onClick={() => setWallThickness("one")} className={`rounded-xl py-2.5 text-xs font-bold select-none transition-all duration-75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.3)] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] active:translate-y-[2px] ${wallThickness === "one" ? "bg-gradient-to-b from-[#3a70b0] to-[#1e4a82] text-white border-b-[3px] border-[#14305a]" : "bg-gradient-to-b from-[#484852] to-[#32323a] text-gray-400 hover:text-white border-b-[3px] border-[#222228]"}`}>One brick</button>
                    </div>
                  </div>
                </>
              )}
              {activeTab === "excavation" && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">L (m)</label>
                      <input type="number" min="0" step="0.1" value={excavLength} onChange={(e) => setExcavLength(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">W (m)</label>
                      <input type="number" min="0" step="0.1" value={excavWidth} onChange={(e) => setExcavWidth(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">D (m)</label>
                      <input type="number" min="0" step="0.1" value={excavDepth} onChange={(e) => setExcavDepth(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-gray-500 mb-1 block">Soil type</label>
                    <Select value={soilType} onValueChange={setSoilType}>
                      <SelectTrigger className="h-9 text-sm bg-[#252830] border-[#2a2d35] text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal earth</SelectItem>
                        <SelectItem value="rock">Rock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              {activeTab === "flooring" && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Length (m)</label>
                      <input type="number" min="0" step="0.1" value={floorLength} onChange={(e) => setFloorLength(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Width (m)</label>
                      <input type="number" min="0" step="0.1" value={floorWidth} onChange={(e) => setFloorWidth(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Tile size</label>
                      <Select value={tileSize} onValueChange={setTileSize}>
                        <SelectTrigger className="h-9 text-sm bg-[#252830] border-[#2a2d35] text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="300x300">300 × 300 mm</SelectItem>
                          <SelectItem value="400x400">400 × 400 mm</SelectItem>
                          <SelectItem value="500x500">500 × 500 mm</SelectItem>
                          <SelectItem value="600x600">600 × 600 mm</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Wastage (%)</label>
                      <input type="number" min="0" max="30" value={wastage} onChange={(e) => setWastage(e.target.value)} placeholder="10" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                </>
              )}
              {activeTab === "painting" && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">L (m)</label>
                      <input type="number" min="0" step="0.1" value={paintLength} onChange={(e) => setPaintLength(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">W (m)</label>
                      <input type="number" min="0" step="0.1" value={paintWidth} onChange={(e) => setPaintWidth(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">H (m)</label>
                      <input type="number" min="0" step="0.1" value={paintHeight} onChange={(e) => setPaintHeight(e.target.value)} placeholder="0.00" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Doors</label>
                      <input type="number" min="0" value={doors} onChange={(e) => setDoors(e.target.value)} placeholder="2" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 mb-1 block">Windows</label>
                      <input type="number" min="0" value={windows} onChange={(e) => setWindows(e.target.value)} placeholder="2" className="w-full h-9 px-3 text-sm rounded-xl bg-[#252830] border border-[#2a2d35] text-white placeholder:text-gray-600 outline-none focus:border-[#2a5c9a]/50 transition-colors" />
                    </div>
                  </div>
                </>
              )}

              {/* QS Calculate button */}
              <button
                onClick={handleQSCalculate}
                disabled={isCalculating}
                className="w-full rounded-2xl bg-[#2a5c9a] text-white font-bold py-3 text-sm hover:bg-[#2563a0] shadow-[0_2px_10px_rgba(42,92,154,0.25)] active:scale-95 transition-all duration-150 disabled:opacity-60"
              >
                {isCalculating ? "Calculating..." : `Calculate ${activeTab}`}
              </button>

              {/* QS Results */}
              {results.length > 0 && (
                <div className="bg-[#0d1f1a] rounded-xl border border-[#2a3d35] p-3 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-[#18c930]/60 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-[#18c930]" />
                    Results
                  </div>
                  {results.map((r, i) => {
                    const Icon = getResultIcon(r.label);
                    return (
                      <div key={i} className="flex items-center justify-between py-1 border-b border-[#18c930]/5 last:border-0">
                        <div className="flex items-center gap-2">
                          <Icon className="w-3 h-3 text-[#18c930]/40" />
                          <span className="text-xs font-mono text-[#18c930]/70">{r.label}</span>
                        </div>
                        <span className="text-sm font-mono font-bold text-[#18c930] tabular-nums">{r.value}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </details>

          {/* Separator */}
          <div className="border-t border-[#2a2d35] pt-1" />

          {/* === FULL ARITHMETIC KEYPAD === */}
          <div className="grid grid-cols-4 gap-2">
            {/* Row 1 */}
            <button type="button" onClick={clearAll} className={`${btnBase} ${btnClear}`}>AC</button>
            <button type="button" onClick={backspace} className={`${btnBase} ${btnFn}`}>⌫</button>
            <button type="button" onClick={percentage} className={`${btnBase} ${btnFn}`}>%</button>
            <button type="button" onClick={() => performOperation("÷")} className={`${btnBase} ${btnOp} ${operator === "÷" ? "ring-2 ring-[#f0a030] ring-offset-1 ring-offset-[#2a2a30]" : ""}`}>÷</button>

            {/* Row 2 */}
            <button type="button" onClick={() => inputDigit("7")} className={`${btnBase} ${btnDark}`}>7</button>
            <button type="button" onClick={() => inputDigit("8")} className={`${btnBase} ${btnDark}`}>8</button>
            <button type="button" onClick={() => inputDigit("9")} className={`${btnBase} ${btnDark}`}>9</button>
            <button type="button" onClick={() => performOperation("×")} className={`${btnBase} ${btnOp} ${operator === "×" ? "ring-2 ring-[#f0a030] ring-offset-1 ring-offset-[#2a2a30]" : ""}`}>×</button>

            {/* Row 3 */}
            <button type="button" onClick={() => inputDigit("4")} className={`${btnBase} ${btnDark}`}>4</button>
            <button type="button" onClick={() => inputDigit("5")} className={`${btnBase} ${btnDark}`}>5</button>
            <button type="button" onClick={() => inputDigit("6")} className={`${btnBase} ${btnDark}`}>6</button>
            <button type="button" onClick={() => performOperation("-")} className={`${btnBase} ${btnOp} ${operator === "-" ? "ring-2 ring-[#f0a030] ring-offset-1 ring-offset-[#2a2a30]" : ""}`}>−</button>

            {/* Row 4 */}
            <button type="button" onClick={() => inputDigit("1")} className={`${btnBase} ${btnDark}`}>1</button>
            <button type="button" onClick={() => inputDigit("2")} className={`${btnBase} ${btnDark}`}>2</button>
            <button type="button" onClick={() => inputDigit("3")} className={`${btnBase} ${btnDark}`}>3</button>
            <button type="button" onClick={() => performOperation("+")} className={`${btnBase} ${btnOp} ${operator === "+" ? "ring-2 ring-[#f0a030] ring-offset-1 ring-offset-[#2a2a30]" : ""}`}>+</button>

            {/* Row 5 */}
            <button type="button" onClick={toggleSign} className={`${btnBase} ${btnFn}`}>±</button>
            <button type="button" onClick={() => inputDigit("0")} className={`${btnBase} ${btnDark}`}>0</button>
            <button type="button" onClick={inputDecimal} className={`${btnBase} ${btnDark}`}>.</button>
            <button type="button" onClick={evaluate} className={`${btnBase} ${btnEq}`}>=</button>
          </div>

          {/* Keyboard shortcut hint */}
          <div className="text-[9px] font-mono text-gray-600 text-center pt-1">
            Keyboard: 0-9 · + - * / · Enter · Backspace · Esc
          </div>
        </div>

        <p className="text-center text-[10px] text-gray-400 mt-4 font-mono">
          Constructly QS Calculator v1.0
        </p>
      </div>
    </div>
  );
};

function formatDisplay(val: string): string {
  const num = parseFloat(val);
  if (isNaN(num)) return "0";
  if (Number.isInteger(num)) return num.toLocaleString();
  const parts = val.split(".");
  const intPart = parseInt(parts[0]).toLocaleString();
  return parts[1] !== undefined ? `${intPart}.${parts[1]}` : intPart;
}

export default CalculatorPage;
