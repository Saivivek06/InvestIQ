"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useScroll, useTransform, AnimatePresence, useInView } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search, TrendingUp, Brain, Users, Zap, BarChart3, Shield,
  ArrowRight, Sparkles, FileText, Clock, Play, ChevronRight,
  MessageSquare, Star, CheckCircle
} from "lucide-react";

/* ── Particle canvas ─────────────────────────────────────── */
function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf: number;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const N = 60;
    const pts = Array.from({length:N}, ()=>({
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height,
      vx:(Math.random()-0.5)*0.3,
      vy:(Math.random()-0.5)*0.3,
      r: Math.random()*1.5+0.5,
      opacity: Math.random()*0.4+0.1,
    }));

    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      pts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>canvas.width) p.vx*=-1;
        if(p.y<0||p.y>canvas.height) p.vy*=-1;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(99,102,241,${p.opacity})`;
        ctx.fill();
      });
      pts.forEach((a,i)=>{
        pts.slice(i+1).forEach(b=>{
          const d=Math.hypot(a.x-b.x,a.y-b.y);
          if(d<120){
            ctx.beginPath();
            ctx.moveTo(a.x,a.y);
            ctx.lineTo(b.x,b.y);
            ctx.strokeStyle=`rgba(99,102,241,${0.06*(1-d/120)})`;
            ctx.lineWidth=0.5;
            ctx.stroke();
          }
        });
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  },[]);
  return <canvas ref={ref} id="particle-canvas" />;
}

/* ── Animated gradient blobs ─────────────────────────────── */
function Blobs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{zIndex:0}}>
      <motion.div animate={{x:[0,80,0],y:[0,-60,0],scale:[1,1.15,1]}} transition={{duration:20,repeat:Infinity,ease:"easeInOut"}}
        className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full"
        style={{background:"radial-gradient(circle,rgba(99,102,241,0.12) 0%,transparent 65%)"}} />
      <motion.div animate={{x:[0,-90,0],y:[0,70,0],scale:[1,0.85,1]}} transition={{duration:26,repeat:Infinity,ease:"easeInOut",delay:5}}
        className="absolute -top-20 right-0 w-[600px] h-[600px] rounded-full"
        style={{background:"radial-gradient(circle,rgba(6,182,212,0.09) 0%,transparent 65%)"}} />
      <motion.div animate={{x:[0,50,0],y:[0,-40,0]}} transition={{duration:32,repeat:Infinity,ease:"easeInOut",delay:10}}
        className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full"
        style={{background:"radial-gradient(circle,rgba(139,92,246,0.08) 0%,transparent 65%)"}} />
      <div className="absolute inset-0 dot-grid" />
    </div>
  );
}

/* ── Animated counter ────────────────────────────────────── */
function Counter({to,suffix="",duration=1.5}:{to:number;suffix?:string;duration?:number}) {
  const [val,setVal]=useState(0);
  const ref=useRef<HTMLSpanElement>(null);
  const inView=useInView(ref,{once:true});
  useEffect(()=>{
    if(!inView) return;
    const start=performance.now();
    const tick=(now:number)=>{
      const p=Math.min((now-start)/(duration*1000),1);
      const ease=1-Math.pow(1-p,3);
      setVal(Math.round(ease*to));
      if(p<1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },[inView,to,duration]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ── Stock ticker ────────────────────────────────────────── */
const TICKERS=[
  {s:"AAPL",p:"$201.47",c:"+1.2%",up:true},{s:"TSLA",p:"$248.93",c:"+3.7%",up:true},
  {s:"NVDA",p:"$131.38",c:"-0.8%",up:false},{s:"MSFT",p:"$415.22",c:"+0.5%",up:true},
  {s:"AMZN",p:"$198.70",c:"+2.1%",up:true},{s:"GOOGL",p:"$175.84",c:"-1.3%",up:false},
  {s:"META",p:"$559.12",c:"+4.2%",up:true},{s:"BRK",p:"$458.00",c:"+0.3%",up:true},
  {s:"JPM",p:"$221.54",c:"+0.7%",up:true},{s:"V",p:"$277.89",c:"-0.4%",up:false},
];
function Ticker() {
  const doubled=[...TICKERS,...TICKERS,...TICKERS];
  return (
    <div className="w-full overflow-hidden border-y border-white/[0.05] bg-black/20 py-2.5 relative">
      <div className="absolute left-0 inset-y-0 w-16 bg-gradient-to-r from-[#080C14] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-16 bg-gradient-to-l from-[#080C14] to-transparent z-10 pointer-events-none" />
      <motion.div animate={{x:["0%","-33.33%"]}} transition={{duration:35,repeat:Infinity,ease:"linear"}}
        className="flex gap-8 whitespace-nowrap w-max">
        {doubled.map((t,i)=>(
          <div key={i} className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono font-bold text-white/55">{t.s}</span>
            <span className="text-[11px] font-mono text-white/30">{t.p}</span>
            <span className={`text-[11px] font-semibold ${t.up?"text-emerald-400":"text-red-400"}`}>{t.c}</span>
            <span className="text-white/10">|</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ── AI Committee preview cards ──────────────────────────── */
const COMMITTEE=[
  {name:"Benjamin Graham",emoji:"📚",color:"from-amber-500/10 to-transparent",border:"border-amber-500/20",badge:"PASS",badgeColor:"bg-red-500/20 text-red-400",msg:"Tesla trades at 65× earnings — dangerously overvalued. No margin of safety exists at current prices."},
  {name:"Cathie Wood",emoji:"🚀",color:"from-violet-500/10 to-transparent",border:"border-violet-500/20",badge:"INVEST",badgeColor:"bg-emerald-500/20 text-emerald-400",msg:"FSD optionality and energy storage TAM justify the premium. 5-year compounding runway is exceptional."},
  {name:"Risk Officer",emoji:"🛡️",color:"from-red-500/10 to-transparent",border:"border-red-500/20",badge:"PASS",badgeColor:"bg-red-500/20 text-red-400",msg:"BYD and legacy OEMs are closing the gap. Beta of 2.1 signals elevated downside in a risk-off environment."},
  {name:"Chairperson",emoji:"⚖️",color:"from-emerald-500/10 to-transparent",border:"border-emerald-500/30",badge:"INVEST ✓",badgeColor:"bg-emerald-500/20 text-emerald-400",msg:"Committee votes 2–2. Growth optionality and sentiment momentum tip the scales. Final verdict: INVEST."},
];
function CommitteePreview() {
  const [shown,setShown]=useState(0);
  const [replaying,setReplaying]=useState(false);
  useEffect(()=>{
    if(shown>=COMMITTEE.length) return;
    const t=setTimeout(()=>setShown(n=>n+1),shown===0?600:1800);
    return ()=>clearTimeout(t);
  },[shown]);
  const replay=()=>{ setReplaying(true); setShown(0); setTimeout(()=>setReplaying(false),200); };

  return (
    <div className="w-full max-w-sm xl:max-w-md">
      <div className="glass-strong rounded-2xl overflow-hidden shadow-2xl shadow-black/60">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-black/20">
          <div className="flex gap-1.5">{["bg-red-500/70","bg-amber-500/70","bg-emerald-500/70"].map(c=><div key={c} className={`w-2.5 h-2.5 rounded-full ${c}`}/>)}</div>
          <span className="ml-2 text-[11px] text-white/30 font-mono flex-1">Tesla TSLA · Committee Analysis</span>
          <div className="flex items-center gap-1.5">
            <motion.div animate={{opacity:[1,0.3,1]}} transition={{repeat:Infinity,duration:1.5}} className="w-1.5 h-1.5 rounded-full bg-emerald-400"/>
            <span className="text-[10px] text-emerald-400 font-medium">Live</span>
          </div>
        </div>
        <div className="p-4 space-y-2.5 min-h-[280px]">
          <AnimatePresence>
            {COMMITTEE.slice(0,shown).map((m,i)=>(
              <motion.div key={i} initial={{opacity:0,y:10,scale:0.97}} animate={{opacity:1,y:0,scale:1}} transition={{duration:0.35}}
                className={`border rounded-xl p-3.5 bg-gradient-to-br ${m.color} ${m.border}`}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{m.emoji}</span>
                    <span className="text-[12px] font-bold text-white/80">{m.name}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.badgeColor}`}>{m.badge}</span>
                </div>
                <p className="text-[11px] text-white/45 leading-relaxed">{m.msg}</p>
              </motion.div>
            ))}
          </AnimatePresence>
          {shown<COMMITTEE.length&&(
            <div className="flex items-center gap-2 px-1 pt-1">
              {[0,1,2].map(i=>(
                <motion.div key={i} animate={{scale:[1,1.5,1],opacity:[0.3,1,0.3]}} transition={{repeat:Infinity,duration:1,delay:i*0.2}}
                  className="w-1.5 h-1.5 rounded-full bg-violet-400"/>
              ))}
              <span className="text-[11px] text-white/25">Committee deliberating...</span>
            </div>
          )}
          {shown>=COMMITTEE.length&&(
            <motion.button initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.5}}
              onClick={replay}
              className="w-full py-2 rounded-lg border border-white/8 text-[11px] text-white/25 hover:text-white/50 hover:border-white/15 transition-all flex items-center justify-center gap-1.5">
              <Play className="w-3 h-3"/> Replay demo
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── How it works ────────────────────────────────────────── */
const HOW=[
  {n:"01",icon:Search,title:"Enter any company",desc:"Type a company name or ticker. We fetch live financial data, news, and market context automatically.",color:"text-violet-400"},
  {n:"02",icon:Users,title:"Committee convenes",desc:"4 AI analysts — each with a distinct philosophy — independently research and form a position.",color:"text-cyan-400"},
  {n:"03",icon:MessageSquare,title:"Debate & deliberate",desc:"The committee challenges each other's views. The Chairperson moderates and arbitrates.",color:"text-amber-400"},
  {n:"04",icon:TrendingUp,title:"Verdict delivered",desc:"INVEST or PASS — with full thesis, key risks, confidence score, and downloadable PDF report.",color:"text-emerald-400"},
];

/* ── Features ────────────────────────────────────────────── */
const FEATURES=[
  {icon:Brain,title:"Multi-Agent AI",desc:"4 analysts with distinct philosophies debate every angle before reaching consensus.",glow:"rgba(139,92,246,0.2)",border:"border-violet-500/20"},
  {icon:Users,title:"Live Committee Debate",desc:"Watch real-time debate: Graham vs Wood vs Risk vs Sentiment — raw and unfiltered.",glow:"rgba(6,182,212,0.2)",border:"border-cyan-500/20"},
  {icon:Zap,title:"What-If Simulator",desc:"\"What if revenue drops 20%?\" Instant scenario re-analysis by the full committee.",glow:"rgba(245,158,11,0.2)",border:"border-amber-500/20"},
  {icon:MessageSquare,title:"Follow-up Chat",desc:"Ask anything after analysis. The committee answers using the full research context.",glow:"rgba(16,185,129,0.2)",border:"border-emerald-500/20"},
  {icon:FileText,title:"PDF Export",desc:"Download a polished 5-page dark-themed report. Recruiter-ready and professional.",glow:"rgba(244,63,94,0.2)",border:"border-rose-500/20"},
  {icon:Sparkles,title:"Explain Like I'm 10",desc:"Complex Wall Street analysis translated into simple, fun everyday language instantly.",glow:"rgba(20,184,166,0.2)",border:"border-teal-500/20"},
];

const STATS=[
  {icon:Brain,val:4,suffix:"",label:"AI Analysts",color:"from-violet-500 to-purple-600"},
  {icon:Clock,val:60,suffix:"s",label:"Avg Analysis",color:"from-cyan-500 to-blue-600"},
  {icon:BarChart3,val:8,suffix:"+",label:"Features",color:"from-emerald-500 to-teal-600"},
  {icon:Star,val:99,suffix:"%",label:"Uptime",color:"from-orange-500 to-amber-600"},
];

const COMPANIES=["Apple","Tesla","NVIDIA","Microsoft","Amazon","Google","Meta"];

/* ── Main page ───────────────────────────────────────────── */
export default function LandingPage() {
  const [query,setQuery]=useState("");
  const [focused,setFocused]=useState(false);
  const [loading,setLoading]=useState(false);
  const router=useRouter();

  const go=(c:string)=>{ if(!c.trim()||loading) return; setLoading(true); router.push(`/dashboard?company=${encodeURIComponent(c.trim())}`); };

  return (
    <div className="min-h-screen bg-[#080C14] text-white overflow-x-hidden">
      <ParticleField/>
      <Blobs/>

      {/* ── NAV ─────────────────────────────── */}
      <motion.nav initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
        className="relative z-20 flex items-center justify-between px-5 sm:px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <TrendingUp className="w-4 h-4 text-white"/>
          </div>
          <span className="font-black text-[17px] tracking-tight">InvestIQ</span>
        </div>
        <div className="hidden md:flex items-center gap-1 text-[11px] text-white/25 font-mono">
          <span>OpenRouter</span><span className="mx-2 opacity-30">·</span>
          <span>LangGraph</span><span className="mx-2 opacity-30">·</span>
          <span>Next.js 15</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.div animate={{opacity:[1,0.3,1]}} transition={{repeat:Infinity,duration:2}} className="w-2 h-2 rounded-full bg-emerald-400"/>
          <span className="text-[11px] text-emerald-400/80 font-medium hidden sm:block">AI Online</span>
        </div>
      </motion.nav>

      {/* ── HERO ─────────────────────────────── */}
      <section className="relative z-10 flex flex-col items-center justify-center px-5 sm:px-8 pt-10 pb-6 text-center min-h-[88vh]">
        <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.7,delay:0.1}}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/8 text-[12px] text-violet-300 mb-10">
            <motion.span animate={{rotate:[0,15,-15,0]}} transition={{repeat:Infinity,duration:3,delay:2}}>✨</motion.span>
            <span>Multi-Agent · Sequential Analysis · OpenRouter</span>
            <ChevronRight className="w-3.5 h-3.5 text-violet-400/50"/>
          </div>

          {/* Headline */}
          <div className="space-y-1 mb-8">
            <h1 className="text-[44px] sm:text-6xl lg:text-[80px] font-black leading-[1.0] tracking-tight text-white">
              Your Personal
            </h1>
            <h1 className="text-[44px] sm:text-6xl lg:text-[80px] font-black leading-[1.0] tracking-tight gradient-text-animated">
              AI Investment
            </h1>
            <h1 className="text-[44px] sm:text-6xl lg:text-[80px] font-black leading-[1.0] tracking-tight text-white/90">
              Committee
            </h1>
          </div>

          <p className="text-base sm:text-lg text-white/40 max-w-lg mx-auto mb-12 leading-relaxed font-light">
            Enter any public company. Four AI analysts research, debate, and vote —
            delivering institutional-grade{" "}
            <span className="text-emerald-400 font-semibold">INVEST</span> or{" "}
            <span className="text-red-400 font-semibold">PASS</span> in 60 seconds.
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.35}} className="w-full max-w-xl mx-auto mb-6">
          <motion.div animate={focused?{scale:1.01}:{scale:1}} transition={{duration:0.2}}
            className="rounded-2xl p-[1px]"
            style={{background:focused?"linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)":"linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0.04))"}}>
            <div className="flex items-center gap-3 bg-[#0d1525] rounded-[15px] px-4 sm:px-5 py-3.5">
              <Search className={`w-5 h-5 shrink-0 transition-colors duration-300 ${focused?"text-violet-400":"text-white/25"}`}/>
              <input type="text" value={query} onChange={e=>setQuery(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&go(query)}
                onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
                placeholder="Company name or ticker (e.g. Tesla, AAPL)..."
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none text-sm sm:text-base min-w-0"/>
              <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                onClick={()=>go(query)} disabled={loading||!query.trim()}
                className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-sm font-bold disabled:opacity-40 shrink-0 shadow-lg shadow-violet-500/20 whitespace-nowrap">
                {loading
                  ?<motion.span animate={{rotate:360}} transition={{repeat:Infinity,duration:0.8,ease:"linear"}}>⟳</motion.span>
                  :<><span className="hidden sm:inline">Analyze</span><ArrowRight className="w-4 h-4"/></>
                }
              </motion.button>
            </div>
          </motion.div>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
            <span className="text-[11px] text-white/20">Try:</span>
            {COMPANIES.map((c,i)=>(
              <motion.button key={c} initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} transition={{delay:0.4+i*0.05}}
                whileHover={{scale:1.08,y:-1}} whileTap={{scale:0.95}}
                onClick={()=>go(c)}
                className="px-2.5 py-1 rounded-full text-[11px] bg-white/4 border border-white/8 text-white/40 hover:bg-violet-500/15 hover:border-violet-500/35 hover:text-white/80 transition-all">
                {c}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Stats grid — 2-col mobile / 4-col desktop */}
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.5}}
          className="w-full max-w-2xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
          {STATS.map((s,i)=>(
            <motion.div key={s.label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.55+i*0.08}}
              whileHover={{y:-3,scale:1.02}}
              className="glass rounded-xl p-3.5 border border-white/5 flex flex-col items-center gap-1.5 cursor-default card-lift">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}>
                <s.icon className="w-4 h-4 text-white"/>
              </div>
              <span className="text-xl font-black gradient-text leading-none">
                <Counter to={s.val} suffix={s.suffix}/>
              </span>
              <span className="text-[10px] text-white/35 text-center leading-tight">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── TICKER ───────────────────────────── */}
      <div className="relative z-10"><Ticker/></div>

      {/* ── DEMO PREVIEW ─────────────────────── */}
      <section className="relative z-10 px-5 sm:px-8 py-20 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-14 lg:gap-20">
          <motion.div initial={{opacity:0,x:-24}} whileInView={{opacity:1,x:0}} viewport={{once:true,margin:"-60px"}}
            className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/5 text-[11px] text-cyan-400 mb-5">
              <Play className="w-3 h-3"/> Live Committee Demo
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-5 leading-tight">
              Watch AI analysts <span className="gradient-text">argue</span> your investment
            </h2>
            <p className="text-white/40 text-[15px] leading-relaxed mb-7 max-w-lg">
              Each agent holds a distinct philosophy. They examine identical data and reach different conclusions.
              The Chairperson arbitrates — delivering a final verdict with complete reasoning.
            </p>
            <div className="space-y-2">
              {[
                {e:"📚",n:"Benjamin Graham",d:"Value · Intrinsic worth · Margin of safety"},
                {e:"🚀",n:"Cathie Wood",     d:"Growth · Innovation · Disruption"},
                {e:"🛡️",n:"Risk Officer",    d:"Debt · Competition · Macro risk"},
                {e:"📡",n:"Sentiment Analyst",d:"News · Market perception · Momentum"},
              ].map(a=>(
                <motion.div key={a.n} whileHover={{x:5}}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 transition-all">
                  <span className="text-lg shrink-0">{a.e}</span>
                  <div className="min-w-0">
                    <span className="text-sm font-semibold text-white/80">{a.n}</span>
                    <span className="text-[11px] text-white/30 ml-2 hidden sm:inline">{a.d}</span>
                  </div>
                  <CheckCircle className="w-3.5 h-3.5 text-violet-400/50 ml-auto shrink-0"/>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{opacity:0,x:24}} whileInView={{opacity:1,x:0}} viewport={{once:true,margin:"-60px"}}
            className="flex-shrink-0 w-full lg:w-auto flex justify-center">
            <CommitteePreview/>
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────── */}
      <section className="relative z-10 px-5 sm:px-8 pb-20 max-w-7xl mx-auto">
        <motion.div initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black mb-3">How it <span className="gradient-text">works</span></h2>
          <p className="text-white/35 text-sm max-w-sm mx-auto">From company name to institutional-grade analysis in four steps.</p>
        </motion.div>
        <div className="relative">
          {/* Connecting line - desktop only */}
          <div className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-violet-500/30 via-cyan-500/30 to-emerald-500/30" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW.map((h,i)=>(
              <motion.div key={h.n} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.1}}
                className="relative flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl glass border border-white/8 flex items-center justify-center mb-4 relative z-10">
                  <h.icon className={`w-6 h-6 ${h.color}`}/>
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#080C14] border border-white/10 flex items-center justify-center">
                    <span className="text-[8px] font-black text-white/40">{h.n}</span>
                  </div>
                </div>
                <h3 className="font-bold text-sm mb-2 text-white/85">{h.title}</h3>
                <p className="text-[12px] text-white/35 leading-relaxed">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────── */}
      <section className="relative z-10 px-5 sm:px-8 pb-20 max-w-7xl mx-auto">
        <motion.div initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black mb-3">Every feature you <span className="gradient-text">need</span></h2>
          <p className="text-white/35 text-sm max-w-xs mx-auto">Production-grade. Recruiter-ready. Built to impress.</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f,i)=>(
            <motion.div key={f.title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.07}}
              whileHover={{y:-6}}
              className={`relative group glass rounded-2xl p-6 border ${f.border} overflow-hidden cursor-default card-lift`}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{background:`radial-gradient(circle at 50% 0%,${f.glow} 0%,transparent 70%)`}}/>
              <div className="relative w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <f.icon className="w-5 h-5 text-white/60"/>
              </div>
              <h3 className="relative font-bold text-white/90 mb-2 text-sm">{f.title}</h3>
              <p className="relative text-[13px] text-white/35 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────── */}
      <section className="relative z-10 px-5 sm:px-8 pb-28 max-w-3xl mx-auto text-center">
        <motion.div initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
          className="rounded-3xl p-[1px]"
          style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6 50%,#06b6d4)"}}>
          <div className="bg-[#0d1525] rounded-[23px] px-8 sm:px-14 py-14">
            <motion.div animate={{scale:[1,1.1,1]}} transition={{duration:3,repeat:Infinity}} className="text-4xl mb-5">🧠</motion.div>
            <h2 className="text-3xl sm:text-4xl font-black mb-4">
              Ready to meet your<br/><span className="gradient-text-animated">AI Committee?</span>
            </h2>
            <p className="text-white/40 text-sm mb-8 max-w-sm mx-auto leading-relaxed">
              Free, no signup required. Just enter a company and watch the committee work.
            </p>
            <motion.button whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.97}}
              onClick={()=>document.querySelector<HTMLInputElement>("input[type=text]")?.focus()}
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-bold shadow-2xl shadow-violet-500/30 text-sm sm:text-base">
              Start Analyzing <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5"/>
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ───────────────────────────── */}
      <footer className="relative z-10 border-t border-white/[0.05] px-5 sm:px-8 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <TrendingUp className="w-2.5 h-2.5 text-white"/>
            </div>
            <span className="font-bold text-sm">InvestIQ</span>
            <span className="text-white/20 text-xs hidden sm:block">· AI Investment Committee</span>
          </div>
          <p className="text-[11px] text-white/20 text-center">
            OpenRouter · LangGraph · Next.js 15 · For educational purposes only — not financial advice
          </p>
        </div>
      </footer>
    </div>
  );
}
