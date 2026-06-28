"use client";
import { motion } from "framer-motion";
import { AnalysisState } from "@/types";
import { Brain, Search, BarChart3, Users, CheckCircle, Gavel } from "lucide-react";

const STEPS = [
  { id:"researching", icon:Search,   label:"Researching Company",       sub:"Fetching live market data" },
  { id:"financial",   icon:BarChart3, label:"Analyzing Fundamentals",    sub:"Processing financials & news" },
  { id:"committee",   icon:Users,     label:"Committee Deliberating",    sub:"4 analysts working in sequence" },
  { id:"decision",    icon:Gavel,     label:"Generating Recommendation", sub:"Chairperson finalizing verdict" },
];

export function LoadingScreen({state,company}:{state:AnalysisState;company:string}) {
  const curIdx = STEPS.findIndex(s=>s.id===state.step);

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,transition:{duration:0.2}}}
      className="min-h-[88vh] flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Brain icon */}
        <motion.div animate={{scale:[1,1.06,1]}} transition={{repeat:Infinity,duration:2.2,ease:"easeInOut"}}
          className="w-16 h-16 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center"
          style={{boxShadow:"0 0 40px rgba(99,102,241,0.35)"}}>
          <Brain className="w-8 h-8 text-white"/>
        </motion.div>

        <h2 className="text-xl font-bold text-center mb-1">
          Analyzing <span className="gradient-text">{company}</span>
        </h2>
        <p className="text-white/35 text-xs text-center mb-7 min-h-[16px] transition-all">{state.message}</p>

        {/* Progress bar */}
        <div className="w-full bg-white/5 rounded-full h-1 mb-7 overflow-hidden">
          <motion.div className="h-full rounded-full"
            style={{background:"linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4)"}}
            initial={{width:"0%"}} animate={{width:`${state.progress}%`}}
            transition={{duration:0.9,ease:"easeInOut"}}/>
        </div>

        {/* Steps */}
        <div className="space-y-2">
          {STEPS.map((step,idx)=>{
            const done=idx<curIdx, active=idx===curIdx;
            const Icon=step.icon;
            return (
              <motion.div key={step.id} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:idx*0.08}}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  active ?"glass border border-violet-500/30 bg-violet-500/5"
                  :done  ?"opacity-55"
                  :"opacity-20"
                }`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  active?"bg-violet-500/20":done?"bg-emerald-500/15":"bg-white/5"
                }`}>
                  {done ?<CheckCircle className="w-3.5 h-3.5 text-emerald-400"/>
                        :<Icon className={`w-3.5 h-3.5 ${active?"text-violet-400":"text-white/25"}`}/>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium leading-tight ${active?"text-white":done?"text-emerald-400":"text-white/30"}`}>{step.label}</p>
                  {active && <p className="text-[10px] text-white/30 mt-0.5">{step.sub}</p>}
                </div>
                {active && (
                  <div className="flex gap-1 ml-auto shrink-0">
                    {[0,1,2].map(i=>(
                      <motion.div key={i} animate={{scale:[1,1.5,1],opacity:[0.3,1,0.3]}}
                        transition={{repeat:Infinity,duration:0.9,delay:i*0.2}}
                        className="w-1.5 h-1.5 rounded-full bg-violet-400"/>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-white/18 mt-7">Sequential analysis · ~60s total · Never crashes</p>
      </div>
    </motion.div>
  );
}
