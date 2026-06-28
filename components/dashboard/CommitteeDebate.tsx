"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CommitteeMessage } from "@/types";
import { MessageSquare, Play, RotateCcw } from "lucide-react";

const SPEAKER_CFG: Record<string,(string)[]> = {
  "Benjamin Graham":     ["📚","bg-amber-500/10 border-amber-500/25","text-amber-400"],
  "Cathie Wood":         ["🚀","bg-violet-500/10 border-violet-500/25","text-violet-400"],
  "Risk Officer":        ["🛡️","bg-red-500/10 border-red-500/25","text-red-400"],
  "Market Sentiment":    ["📡","bg-cyan-500/10 border-cyan-500/25","text-cyan-400"],
  "Committee Chairperson":["⚖️","bg-emerald-500/10 border-emerald-500/30","text-emerald-400"],
};

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      {[0,1,2].map(i=>(
        <motion.div key={i} animate={{scale:[1,1.4,1],opacity:[0.3,1,0.3]}} transition={{repeat:Infinity,duration:0.9,delay:i*0.18}}
          className="w-1.5 h-1.5 rounded-full bg-white/30"/>
      ))}
    </div>
  );
}

function ChatBubble({msg, index, showTyping}:{msg:CommitteeMessage;index:number;showTyping:boolean}) {
  const cfg = SPEAKER_CFG[msg.speaker] || ["🤖","bg-white/5 border-white/10","text-white/60"];
  const isChair = msg.speaker.includes("Chair");

  return (
    <motion.div initial={{opacity:0,x:-16,y:4}} animate={{opacity:1,x:0,y:0}} transition={{duration:0.35,ease:"easeOut"}}>
      {showTyping && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex items-center gap-2 mb-1 px-1">
          <span className="text-sm">{cfg[0]}</span>
          <span className={`text-[11px] font-semibold ${cfg[2]}`}>{msg.speaker}</span>
          <span className="text-[10px] text-white/25">is typing</span>
          <TypingDots/>
        </motion.div>
      )}
      <div className={`rounded-xl border p-4 ${cfg[1]} ${isChair?"ring-1 ring-emerald-500/20":""}`}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-base">{cfg[0]}</span>
            <span className={`text-[12px] font-bold ${cfg[2]}`}>{msg.speaker}</span>
            <span className="text-[10px] text-white/25 hidden sm:inline">{msg.role}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {msg.type==="analysis" && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-white/8 text-white/35">ANALYSIS</span>}
            {msg.type==="debate"   && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-400">DEBATE</span>}
            {msg.type==="decision" && <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-400">FINAL</span>}
          </div>
        </div>
        <p className="text-sm text-white/60 leading-relaxed">{msg.message}</p>
      </div>
    </motion.div>
  );
}

export function CommitteeDebate({transcript}:{transcript:CommitteeMessage[]}) {
  const sorted = [...transcript].sort((a,b)=>a.timestamp-b.timestamp);
  const [shown,setShown]     = useState<CommitteeMessage[]>([]);
  const [playing,setPlaying] = useState(false);
  const [typingIdx,setTypingIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);

  const showAll = () => { setShown(sorted); setPlaying(false); setTypingIdx(-1); };

  const replay = () => {
    setShown([]); setPlaying(true); setTypingIdx(-1);
    let i=0;
    const next = () => {
      if(i>=sorted.length){ setPlaying(false); setTypingIdx(-1); return; }
      setTypingIdx(i);
      setTimeout(()=>{
        setShown(prev=>[...prev,sorted[i]]);
        setTypingIdx(-1);
        i++;
        if(i<sorted.length) setTimeout(next, 900);
        else { setPlaying(false); }
      }, 800);
    };
    setTimeout(next,200);
  };

  useEffect(()=>{ showAll(); },[transcript]);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[shown]);

  return (
    <div className="glass rounded-2xl border border-white/5 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-violet-400"/>
          <h2 className="text-base font-bold text-white/80">Committee Debate</h2>
          <span className="text-[11px] text-white/25 font-mono">{transcript.length} messages</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={showAll} disabled={playing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] glass border border-white/8 text-white/40 hover:text-white disabled:opacity-40 transition-colors">
            <RotateCcw className="w-3 h-3"/> All
          </button>
          <button onClick={replay} disabled={playing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] bg-violet-600/25 border border-violet-500/30 text-violet-300 hover:bg-violet-600/40 disabled:opacity-50 transition-colors">
            <Play className="w-3 h-3"/> {playing?"Playing...":"Replay"}
          </button>
        </div>
      </div>
      <div className="p-4 space-y-3 max-h-[580px] overflow-y-auto scroll-hidden">
        <AnimatePresence>
          {shown.map((msg,i)=>(
            <ChatBubble key={`${msg.speaker}-${msg.timestamp}`} msg={msg} index={i} showTyping={false}/>
          ))}
        </AnimatePresence>
        {typingIdx>=0 && sorted[typingIdx] && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className={`rounded-xl border p-3 ${(SPEAKER_CFG[sorted[typingIdx].speaker]||["","bg-white/5 border-white/10",""])[1]}`}>
            <TypingDots/>
          </motion.div>
        )}
        {shown.length===0&&!playing && (
          <div className="text-center py-10 text-white/20 text-sm">Click Replay to watch the debate unfold</div>
        )}
        <div ref={bottomRef}/>
      </div>
    </div>
  );
}
