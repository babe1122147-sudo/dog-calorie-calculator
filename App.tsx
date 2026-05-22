import React, { useState, useMemo } from "react";
import { 
  Bone, 
  Flame, 
  Scale, 
  Sparkles, 
  Info, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Baby, 
  Heart, 
  HelpCircle,
  RotateCcw,
  Plus,
  Minus,
  Utensils,
  BookOpen,
  Check
} from "lucide-react";

// Life stage option interface
interface LifeStage {
  id: string;
  name: string;
  factor: number;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const LIFE_STAGES: LifeStage[] = [
  { id: "puppy_young", name: "4個月以下的幼犬", factor: 3.0, description: "快速發育成長期，需要豐沛能量", icon: Baby, tag: "幼犬" },
  { id: "puppy_older", name: "4-12個月的幼犬", factor: 2.0, description: "平穩成長階段，維持骨骼與體態", icon: Baby, tag: "幼犬" },
  { id: "high_activity", name: "高活動量成犬", factor: 1.8, description: "運動犬、工作犬，每日活動2小時以上", icon: Activity, tag: "成犬" },
  { id: "intact_adult", name: "未結紮的成犬", factor: 1.8, description: "未絕育成年犬，維持基礎代謝需求", icon: Heart, tag: "成犬" },
  { id: "neutered_adult", name: "已結紮的成犬", factor: 1.6, description: "已完成節育，代謝與活動量稍降", icon: CheckCircle2, tag: "成犬" },
  { id: "obesity_prone", name: "肥胖傾向成犬", factor: 1.4, description: "易胖體質、低活動量或熟齡毛孩", icon: HelpCircle, tag: "成犬" },
  { id: "weight_loss", name: "減重中的成犬", factor: 1.2, description: "肥胖控制中，精確限制熱量攝取", icon: Scale, tag: "成犬" }
];

export default function App() {
  // Input states
  const [weight, setWeight] = useState<number>(5.5);
  const [derFactor, setDerFactor] = useState<number>(1.6);
  const [selectedStageId, setSelectedStageId] = useState<string>("neutered_adult");
  const [feedCalorie, setFeedCalorie] = useState<number>(4080);
  const [petName, setPetName] = useState<string>("毛毛");
  const [mealsPerDay, setMealsPerDay] = useState<number>(3); // Standard 3 meals
  
  // Custom factor state
  const [isCustomFactor, setIsCustomFactor] = useState<boolean>(false);
  const [customFactorVal, setCustomFactorVal] = useState<string>("1.6");

  // Mode Selection: Sync vs Legacy
  // 'sync': Daily energy = RER * chosen DER factor (scientific standard)
  // 'legacy': Daily energy = RER * 1.5 (as hardcoded in user's excel picture)
  const [calcMode, setCalcMode] = useState<"sync" | "legacy">("sync");

  // Detailed education panel visibility
  const [showEducation, setShowEducation] = useState<boolean>(true);

  // Quick weight adjustment
  const adjustWeight = (amount: number) => {
    setWeight((prev) => {
      const newVal = parseFloat((prev + amount).toFixed(1));
      return newVal > 0.1 ? newVal : 0.1;
    });
  };

  // Quick calorie adjustment
  const adjustCalorie = (amount: number) => {
    setFeedCalorie((prev) => {
      const newVal = prev + amount;
      return newVal >= 1000 && newVal <= 6000 ? newVal : prev;
    });
  };

  // Standard calculation logic
  const calculations = useMemo(() => {
    // Basic metabolic rate: RER = 70 * (weight ^ 0.75)
    const rerVal = 70 * Math.pow(weight, 0.75);
    const rer = Math.round(rerVal);

    // Calculate calories: 
    // In legacy mode, daily calories is rounded( RER * 1.5 )
    // In sync mode, daily calories is rounded( RER * derFactor )
    const factorToUse = calcMode === "sync" ? derFactor : 1.5;
    const dailyCalories = Math.round(rerVal * factorToUse);

    // Calculate feed weight (g):
    // Formula in prompt: round((70 * (B4^0.75) * B5)/(B6/1000),0)
    // Here, B5 is the dynamic factor (derFactor) and B6 is feedCalorie
    const dailyFeedWeight = feedCalorie > 0
      ? Math.round((rerVal * derFactor) / (feedCalorie / 1000))
      : 0;

    // Per meal grams
    const gramsPerMeal = parseFloat((dailyFeedWeight / mealsPerDay).toFixed(1));

    // Cups representation (Assuming default 100g standard pet scoop/cup)
    const cupsPerDay = parseFloat((dailyFeedWeight / 100).toFixed(1));

    return {
      rer,
      dailyCalories,
      dailyFeedWeight,
      gramsPerMeal,
      cupsPerDay,
      actualRerVal: rerVal
    };
  }, [weight, derFactor, feedCalorie, calcMode, mealsPerDay]);

  // Handle preset life stage selection
  const handleStageSelect = (stage: LifeStage) => {
    setIsCustomFactor(false);
    setSelectedStageId(stage.id);
    setDerFactor(stage.factor);
    setCustomFactorVal(String(stage.factor));
  };

  // Custom factor handler
  const handleCustomFactorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomFactorVal(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      setSelectedStageId("");
      setDerFactor(num);
    }
  };

  // Is is matching the exact spreadsheet scenario
  const isOriginalSpreadsheetScenario = 
    weight === 5.5 && 
    derFactor === 1.6 && 
    feedCalorie === 4080;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#FAF6EE] to-[#F3EBDB] py-8 px-4 sm:px-6 lg:px-8 font-sans text-stone-800">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Header */}
        <header className="mb-8 text-center" id="app-header">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100/80 rounded-full border border-amber-200 text-amber-800 text-sm font-semibold mb-3">
            <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
            毛孩營養食量精算師
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight font-rounded flex items-center justify-center gap-2">
            🐶 狗狗每日熱量與飼料克數精算器
          </h1>
          <p className="mt-2 text-stone-600 max-w-xl mx-auto text-sm sm:text-base">
            專為愛犬設計！輸入體重與飼料配方，1秒算出每餐精準食量，為毛孩維持健康體態。
          </p>
        </header>

        {/* Double Mode Notification Toggle (The Corrective Guidance) */}
        <div className="mb-6 bg-white/95 rounded-2xl p-5 border border-amber-200/60 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-950 flex items-center gap-2 text-sm sm:text-base">
                  🔍 智慧計算提示：試算表公式校對說明
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                  原試算表中有一個常見的邏輯不一致：在計算「每日熱量」時寫死了 <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900">1.5</code> 的固定係數，但在計算「每日飼料」時卻使用您選擇的需求因子。這會使每日熱量顯示和實際給予的飼料量（克數）產生誤差！
                </p>
              </div>
            </div>
            
            {/* Embedded Formula Mode Selector */}
            <div className="w-full sm:w-auto shrink-0 bg-stone-100 p-1 rounded-xl flex">
              <button
                id="btn-mode-sync"
                onClick={() => setCalcMode("sync")}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  calcMode === "sync"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                正確同步推薦
              </button>
              <button
                id="btn-mode-legacy"
                onClick={() => setCalcMode("legacy")}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  calcMode === "legacy"
                    ? "bg-amber-100 text-amber-800 shadow-xs border border-amber-200"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                還原試算表邏輯
              </button>
            </div>
          </div>
          
          <div className="mt-3 text-xs text-amber-800/90 pl-11 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/50">
            {calcMode === "sync" ? (
              <span>🌟 <strong>正確同步模式 (科學推薦)</strong>：我們為您修正了此問題！此時每日熱量 = RER × 您選擇的需求因子 <strong>({derFactor})</strong>，能正確對應每日飼料克數。</span>
            ) : (
              <span>💡 <strong>試算表原始模式</strong>：每日熱量固定乘上 <strong>1.5</strong> 係數（如 5.5kg 顯示 377kcal），而飼料量乘上需求因子 <strong>({derFactor})</strong> 算出 99 克（實際含 402kcal）。</span>
            )}
          </div>
        </div>

        {/* Primary Interactive Bento Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="calculator-core">
          
          {/* Left Column: Parameter Inputs (7 cols on large) */}
          <section className="lg:col-span-7 space-y-6">
            
            {/* Card 1: Puppy/Dog Profile & Weight Setup */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs" id="card-pet-profile">
              <div className="flex items-center gap-2 mb-4 text-stone-950 font-bold text-lg border-b border-stone-100 pb-3">
                <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                  <Scale className="w-5 h-5 text-amber-600" />
                </span>
                1. 填寫毛孩基本資料
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Pet Name input */}
                <div>
                  <label htmlFor="pet-name-input" className="block text-sm font-semibold text-stone-700 mb-1.5">
                    毛孩尊姓大名
                  </label>
                  <div className="relative">
                    <input
                      id="pet-name-input"
                      type="text"
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white text-sm"
                      placeholder="例如：毛毛、小黑..."
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                    />
                    <span className="absolute right-3 top-3.5 text-xs text-stone-400">🐶</span>
                  </div>
                </div>

                {/* Weight Input in kg */}
                <div>
                  <label htmlFor="pet-weight-input" className="block text-sm font-semibold text-stone-700 mb-1.5">
                    毛孩體重 (kg) <span className="text-[#bf1e2e]">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        id="pet-weight-input"
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="120"
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-4 py-3 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white text-base font-bold pr-12"
                        value={weight || ""}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setWeight(isNaN(val) ? 0 : val);
                        }}
                      />
                      <span className="absolute right-4 top-3 mt-[1px] text-sm text-stone-500 font-medium">kg</span>
                    </div>

                    {/* Weight adjustments */}
                    <div className="flex gap-1">
                      <button
                        type="button"
                        id="weight-minus"
                        onClick={() => adjustWeight(-0.5)}
                        className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl border border-stone-200 transition-colors duration-150"
                        title="體重減少 0.5 kg"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        id="weight-plus"
                        onClick={() => adjustWeight(0.5)}
                        className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl border border-stone-200 transition-colors duration-150"
                        title="體重增加 0.5 kg"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Responsive Weight Helper presets */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-stone-500 font-medium mr-1.5">快速代入體重：</span>
                {[2, 5.5, 10, 15, 20, 30].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeight(w)}
                    className={`px-3 py-1 bg-stone-100 hover:bg-amber-100 rounded-full text-xs text-stone-700 border transition-all duration-150 ${
                      weight === w ? "border-amber-500 bg-amber-50 text-amber-950 font-semibold" : "border-stone-200"
                    }`}
                  >
                    {w === 5.5 ? "5.5 kg (標準範例)" : `${w} kg`}
                  </button>
                ))}
              </div>
            </div>

            {/* Card 2: Life Stages Table (Interactive pre-setter) */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs" id="card-life-factor">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
                <div className="flex items-center gap-2 text-stone-950 font-bold text-lg">
                  <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                    <Heart className="w-5 h-5 text-amber-600" />
                  </span>
                  2. 點選生命階段，代入需求因子 (DER)
                </div>
                
                {/* Custom factor indicator toggle */}
                <button
                  type="button"
                  onClick={() => {
                    const nextIsCustom = !isCustomFactor;
                    setIsCustomFactor(nextIsCustom);
                    if (nextIsCustom) {
                      setSelectedStageId("");
                    } else {
                      const defaultStage = LIFE_STAGES.find((stage) => stage.id === "neutered_adult")!;
                      setSelectedStageId(defaultStage.id);
                      setDerFactor(defaultStage.factor);
                      setCustomFactorVal(String(defaultStage.factor));
                    }
                  }}
                  className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all duration-150 ${
                    isCustomFactor 
                      ? "bg-amber-50 border-amber-300 text-amber-900" 
                      : "bg-stone-100 border-stone-200 hover:bg-stone-200 text-stone-700"
                  }`}
                >
                  {isCustomFactor ? "✓ 自訂模式中" : "+ 自訂數值"}
                </button>
              </div>

              {/* Direct Input for Factor DER if chosen Custom */}
              {isCustomFactor && (
                <div className="mb-4 p-4 bg-amber-50/50 rounded-xl border border-amber-300/60 transition-all duration-150">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold text-stone-900">自訂需求因子 (DER Factor)</h4>
                      <p className="text-xs text-stone-500 mt-0.5">如果您有特殊需求的獸醫指示，可自訂此乘數。</p>
                    </div>
                    <div className="relative w-36">
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="8.0"
                        className="w-full bg-white border border-amber-300 rounded-lg px-3 py-1.5 text-stone-900 text-sm font-bold text-center block"
                        value={customFactorVal}
                        onChange={handleCustomFactorChange}
                      />
                      <span className="absolute right-2 top-2 text-[10px] text-stone-400">DER</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Life Stage Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5" id="life-stage-container">
                {LIFE_STAGES.map((stage) => {
                  const Icon = stage.icon;
                  const isSelected = !isCustomFactor && selectedStageId === stage.id;
                  
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      id={`stage-card-${stage.id}`}
                      onClick={() => handleStageSelect(stage)}
                      className={`text-left p-3.5 rounded-xl border transition-all duration-200 relative group overflow-hidden ${
                        isSelected
                          ? "border-amber-500 bg-amber-50/60 rings-2 rings-amber-500/10 shadow-xs"
                          : "border-stone-200 bg-stone-50/40 hover:bg-stone-50 hover:border-amber-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg shrink-0 ${
                            isSelected ? "bg-amber-500 text-white" : "bg-stone-200/80 text-stone-600 group-hover:bg-amber-100 group-hover:text-amber-800"
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-stone-900 font-bold block text-sm">
                              {stage.name}
                            </span>
                          </div>
                        </div>
                        
                        {/* The Factor Badge */}
                        <div className={`px-2 py-0.5 rounded text-xs font-bold font-mono tracking-tight shrink-0 ${
                          isSelected ? "bg-amber-600 text-white" : "bg-stone-200 text-stone-700"
                        }`}>
                          {stage.factor === 1.8 && stage.id === "high_activity" ? "≥ 1.8" : stage.factor}
                        </div>
                      </div>
                      
                      <p className="text-xs text-stone-500 mt-2 line-clamp-2 leading-normal italic pl-[32px]">
                        {stage.description}
                      </p>

                      {isSelected && (
                        <div className="absolute right-0 bottom-0 pr-1.5 pb-1 bg-amber-50/20">
                          <Check className="w-4 h-4 text-amber-600" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Status footer inside card */}
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span>點擊上方按鈕可即時更新套用計算</span>
                <span className="font-semibold text-stone-700">當前需求因子：<span className="font-mono text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded text-sm font-extrabold">{derFactor}</span></span>
              </div>
            </div>

            {/* Card 3: Feed Energy Density */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs" id="card-feed-calorie">
              <div className="flex items-center gap-2 mb-4 text-stone-950 font-bold text-lg border-b border-stone-100 pb-3">
                <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                  <Bone className="w-5 h-5 text-amber-600" />
                </span>
                3. 輸入目前飼料熱量
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                <div>
                  <label htmlFor="feed-calorie-input" className="block text-sm font-semibold text-stone-700 mb-1">
                    飼料配方熱量 (kcal/kg) <span className="text-[#bf1e2e]">*</span>
                  </label>
                  <p className="text-xs text-stone-500 mb-2 font-light">通常標記在配料包裝袋上</p>
                  
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        id="feed-calorie-input"
                        type="number"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-4 py-3 text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white text-base font-bold pr-20"
                        value={feedCalorie || ""}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setFeedCalorie(isNaN(val) ? 0 : val);
                        }}
                      />
                      <span className="absolute right-3 top-3 mt-[1px] text-xs text-stone-500 font-medium">kcal/kg</span>
                    </div>

                    {/* Calorie adjustments */}
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        id="calorie-minus"
                        onClick={() => adjustCalorie(-100)}
                        className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl border border-stone-200 transition-colors duration-150"
                        title="飼料熱量減少 100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        id="calorie-plus"
                        onClick={() => adjustCalorie(100)}
                        className="p-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl border border-stone-200 transition-colors duration-150"
                        title="飼料熱量增加 100"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sourcing presets / common dry foods */}
                <div>
                  <span className="block text-xs font-semibold text-stone-600 mb-2">飼料熱量類型快速鍵：</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFeedCalorie(3200)}
                      className={`p-2 bg-stone-50 hover:bg-amber-50 rounded-lg text-xs text-stone-700 border text-center transition-all duration-150 ${
                        feedCalorie === 3200 ? "border-amber-500 bg-amber-50 text-amber-950 font-bold" : "border-stone-200"
                      }`}
                    >
                      💤 減肥低油糧 (3200)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedCalorie(3600)}
                      className={`p-2 bg-stone-50 hover:bg-amber-50 rounded-lg text-xs text-stone-700 border text-center transition-all duration-150 ${
                        feedCalorie === 3600 ? "border-amber-500 bg-amber-50 text-amber-950 font-bold" : "border-stone-200"
                      }`}
                    >
                      🏡 全齡一般糧 (3600)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedCalorie(4080)}
                      className={`p-2 bg-stone-50 hover:bg-amber-50 rounded-lg text-xs text-stone-700 border text-center transition-all duration-150 ${
                        feedCalorie === 4080 ? "border-amber-500 bg-amber-50 text-amber-950 font-bold" : "border-stone-200"
                      }`}
                    >
                      🌟 高能幼犬糧 (4080)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedCalorie(4400)}
                      className={`p-2 bg-stone-50 hover:bg-amber-50 rounded-lg text-xs text-stone-700 border text-center transition-all duration-150 ${
                        feedCalorie === 4400 ? "border-amber-500 bg-amber-50 text-amber-950 font-bold" : "border-stone-200"
                      }`}
                    >
                      🍖 凍乾鮮肉糧 (4400)
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </section>

          {/* Right Column: Giant Results Display in Bento Style (5 cols) */}
          <section className="lg:col-span-12 xl:lg:col-span-5 lg:col-span-5 space-y-6">

            {/* Main Result Panel Card */}
            <div className="bg-amber-600 text-white rounded-2xl p-6 shadow-md relative overflow-hidden" id="card-calorie-result">
              {/* Decorative background paw */}
              <div className="absolute right-[-20px] bottom-[-20px] opacity-10 text-[180px] pointer-events-none select-none font-sans">
                🐾
              </div>

              <div className="flex items-center justify-between mb-4 pb-2 border-b border-amber-500/50">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-amber-500 rounded-lg text-amber-100">
                    <Utensils className="w-5 h-5" />
                  </span>
                  <span className="font-semibold text-lg">
                    {petName ? `${petName} 的` : "毛孩的"}每日食量報告
                  </span>
                </div>
                {isOriginalSpreadsheetScenario && (
                  <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs select-none">
                    對應原試算表範例
                  </span>
                )}
              </div>

              {/* Grid with main calculations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
                
                {/* 1. Daily calories */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div>
                    <span className="text-amber-100 text-xs font-semibold block flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 fill-amber-100" />
                      每日所需熱量
                    </span>
                    <span className="font-serif inline-block text-4xl font-extrabold mt-1">
                      {calculations.dailyCalories}
                    </span>
                    <span className="text-xs text-white/80 ml-1 font-medium">kcal</span>
                  </div>
                  <div className="mt-3 text-[11px] text-amber-100/90 leading-normal">
                    {calcMode === "sync" ? (
                      <span>RER × {derFactor} (精確模式)</span>
                    ) : (
                      <span>RER × 1.5 (原試算表硬代)</span>
                    )}
                  </div>
                </div>

                {/* 2. Daily Feed weight gram */}
                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 flex flex-col justify-between text-stone-900">
                  <div>
                    <span className="text-amber-900/95 text-xs font-bold block flex items-center gap-1">
                      <Bone className="w-3.5 h-3.5 text-amber-700" />
                      每日飼料重量
                    </span>
                    <span className="font-serif inline-block text-4xl font-extrabold mt-1 text-amber-700" id="feed-weight-display">
                      {calculations.dailyFeedWeight}
                    </span>
                    <span className="text-xs text-stone-700 ml-1 font-bold">g (克)</span>
                  </div>
                  <div className="mt-3 text-[11px] text-amber-800 leading-normal">
                    <span>基於 {derFactor} 係數與 {feedCalorie} kcal/kg 換算</span>
                  </div>
                </div>

              </div>

              {/* Extra micro indicators: cup estimations */}
              <div className="mt-4 pt-4 border-t border-amber-500/50 bg-[#c2410c]/20 p-3.5 rounded-lg text-sm leading-relaxed flex items-center gap-3">
                <span className="text-xl">🍚</span>
                <p className="text-xs text-amber-50">
                  以一般 <strong className="text-white">標準100g塑膠量米杯</strong> 估算，{petName ? petName : "毛孩"} 每天約需要 <strong className="text-white text-base">{calculations.cupsPerDay}</strong> 杯飼料。建議以克重實際秤量最為精確。
                </p>
              </div>
            </div>

            {/* Card: Meal Splitting Planner helper (Extremely high usability) */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs" id="card-meal-planner">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
                <div className="flex items-center gap-2 text-stone-950 font-bold text-base">
                  <span className="p-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold leading-none">
                    STEP 4
                  </span>
                  🍲 貼心分餐餵食計畫
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-stone-500 mb-2">
                  設定每日餵食次數：
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      id={`meal-btn-${num}`}
                      onClick={() => setMealsPerDay(num)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all duration-150 border ${
                        mealsPerDay === num
                          ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                          : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
                      }`}
                    >
                      {num} 餐 {num === 2 ? "/ 日" : num === 3 ? "（推薦）" : ""}
                    </button>
                  ))}
                </div>
              </div>

              {/* Portion calculation display */}
              <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100 text-stone-800">
                <div className="flex justify-between items-center text-xs text-stone-500 pb-2 border-b border-amber-200/40">
                  <span>分餐計畫明細</span>
                  <span>總量 ({calculations.dailyFeedWeight}g) ÷ ({mealsPerDay}餐)</span>
                </div>
                <div className="pt-3 flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold flex items-center gap-1.5 text-stone-800">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      每餐定額投餵：
                    </span>
                    <span className="font-mono text-base font-extrabold text-amber-700 bg-amber-100/60 px-2.5 py-0.5 rounded-lg">
                      {calculations.gramsPerMeal} <span className="text-xs font-bold">g</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500 leading-normal mt-1">
                    💡 提示：幼犬常需每日 3~4 餐，成犬常每日 2~3 餐。若為多餐時，按此克數平分，更能有效減少胃脹氣，穩定飯後血糖喔！
                  </p>
                </div>
              </div>
            </div>

            {/* Quick reference block: RER (Resting Energy Requirement) formula explainer */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-3" id="card-formula-breakdown">
              <h4 className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-stone-500" />
                科學公式拆解算式
              </h4>
              <div className="space-y-2 text-xs text-stone-600 leading-relaxed font-mono">
                <div className="p-2 bg-stone-50 rounded-lg">
                  <p className="font-semibold text-stone-700 mb-0.5">1. 靜止能量需求 (RER)</p>
                  <span>＝ 70 × (體重)<sup>0.75</sup></span>
                  <div className="text-stone-500 mt-1">
                    ＝ 70 × ({weight})<sup>0.75</sup> = <strong className="text-stone-800">{calculations.rer}</strong> kcal/日
                  </div>
                </div>

                <div className="p-2 bg-stone-50 rounded-lg">
                  <p className="font-semibold text-stone-700 mb-0.5">2. 每日能量需求 (DER)</p>
                  {calcMode === "sync" ? (
                    <div>
                      <span>＝ RER × 需求因子 ({derFactor})</span>
                      <div className="text-stone-500 mt-1">
                        ＝ {calculations.rer} × {derFactor} = <strong className="text-amber-700 font-bold">{calculations.dailyCalories}</strong> kcal/日
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span>＝ RER × 1.5</span>
                      <div className="text-stone-500 mt-1">
                        ＝ {calculations.rer} × 1.5 = <strong className="text-amber-700 font-bold">{calculations.dailyCalories}</strong> kcal/日 (與飼料克數無同步)
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-2 bg-stone-50 rounded-lg">
                  <p className="font-semibold text-stone-700 mb-0.5">3. 每日飼料克數</p>
                  <span>＝ (RER × 需求因子) / (飼料熱量 / 1000)</span>
                  <div className="text-stone-500 mt-1">
                    ＝ ( {calculations.rer} × {derFactor} ) / ({feedCalorie / 1000}) 
                    ＝ <strong className="text-amber-700 font-bold">{calculations.dailyFeedWeight}</strong> g/日
                  </div>
                </div>
              </div>
            </div>

          </section>

        </div>

        {/* Dynamic Interactive Reference Table with click handlers as a nice, clean table card */}
        <section className="mt-8 bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs" id="reference-info-section">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4 flex-wrap gap-2">
            <h3 className="font-bold text-stone-900 text-lg flex items-center gap-2">
              📊 生命階段與需求因子對照表 (DER Factor)
            </h3>
            <span className="text-xs text-stone-500">
              💡 點擊任一橫列，即會自動帶入上方計算機
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-100">
            <table className="w-full text-sm text-left text-stone-600 border-collapse">
              <thead className="bg-stone-100 text-stone-800 text-xs uppercase font-semibold">
                <tr>
                  <th scope="col" className="px-6 py-3.5">狀態類型</th>
                  <th scope="col" className="px-6 py-3.5">生命階段</th>
                  <th scope="col" className="px-6 py-3.5 text-center">需求因子 (DER)</th>
                  <th scope="col" className="px-6 py-3.5">健康特點說明</th>
                  <th scope="col" className="px-6 py-3.5 text-right">快速操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {LIFE_STAGES.map((stage) => {
                  const isSelected = !isCustomFactor && selectedStageId === stage.id;
                  return (
                    <tr
                      key={stage.id}
                      onClick={() => handleStageSelect(stage)}
                      className={`cursor-pointer transition-colors duration-150 hover:bg-amber-50/50 ${
                        isSelected ? "bg-amber-50/60 font-medium" : "even:bg-stone-50/30"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                          stage.tag === "幼犬" ? "bg-blue-50 text-blue-700 border border-blue-200/50" : "bg-teal-50 text-teal-700 border border-teal-200/50"
                        }`}>
                          {stage.tag}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-stone-900">
                        {stage.name}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-mono font-bold px-2.5 py-1 rounded text-sm ${
                          isSelected ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-800"
                        }`}>
                          {stage.factor === 1.8 && stage.id === "high_activity" ? "≥ 1.8" : stage.factor}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-stone-500 leading-normal">
                        {stage.description}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all duration-150 ${
                            isSelected 
                              ? "bg-amber-600 text-white border-amber-600 shadow-xs" 
                              : "bg-white text-amber-700 border-amber-200 hover:bg-amber-50"
                          }`}
                        >
                          {isSelected ? "套用中" : "套用"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Corrective/Veterinary Educational Knowledge Base (Highly requested in prompt) */}
        {showEducation && (
          <section className="mt-8 bg-amber-50/70 rounded-2xl p-6 border border-amber-200/60 shadow-xs" id="section-vet-science">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-amber-100 text-amber-800 rounded-lg">
                  <Info className="w-5 h-5 text-amber-700" />
                </span>
                <h3 className="font-bold text-stone-900 text-lg">
                  🩺 專業獸醫與寵物營養學小常識
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEducation(false)}
                className="text-stone-400 hover:text-stone-600 text-xs font-semibold px-2 py-1 rounded-lg"
              >
                收合隱藏
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-stone-600 leading-relaxed">
              
              {/* Point 1 */}
              <div className="p-4 bg-white rounded-xl border border-amber-200/40">
                <h4 className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                  <span>📐</span> 為什麼是 0.75 次方？
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed font-light">
                  哺乳動物的身體熱量消耗和「體表面積/代謝體重」密切相關，而非單純的體重成正比。<code>70 × 體重 ⁰.⁷⁵</code> 是世界公認最精確的犬貓靜止代謝率 (RER) 計算公式，能正確縮放不同體型犬隻的代謝基準！
                </p>
              </div>

              {/* Point 2 */}
              <div className="p-4 bg-white rounded-xl border border-amber-200/40">
                <h4 className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                  <span>🍖</span> 飼料熱量標示秘訣
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed font-light">
                  如果包裝上寫 <code>ME 380kcal/100g</code>，請乘上十倍（等於 <code>3800 kcal/kg</code>）後輸入本工具。通常高油脂的生肉糧與幼犬糧熱量高達 4000 ~ 4500 kcal/kg，而老犬、減肥糧則落在 3000 ~ 3400 kcal/kg 之間。
                </p>
              </div>

              {/* Point 3 */}
              <div className="p-4 bg-white rounded-xl border border-amber-200/40">
                <h4 className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                  <span>🐕</span> 體重動態觀察與微調
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed font-light">
                  計算出來的數值是健康狗狗的「起點基準」。因為每隻愛犬的基因、日常氣溫與基礎運動力不同。建議依照此克數餵食兩週，並觀察便便（太軟表示餵多了，太硬乾表示水或食物偏少）與體重起伏，動態增減 5-10% 食量。
                </p>
              </div>

            </div>
          </section>
        )}

        {/* Standard footer */}
        <footer className="mt-12 text-center text-xs text-stone-500 pb-8 border-t border-stone-200 pt-6">
          <p>© {new Date().getFullYear()} 萌犬餐包：狗狗熱量與飼料克數試算小助手</p>
          <p className="mt-1">科學公式：RER = 70 × (Weight)⁰.⁷⁵ | 專業配方食量估算</p>
        </footer>

      </div>
    </div>
  );
}
