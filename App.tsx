
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  FileWarning, 
  Zap, 
  TrendingUp, 
  ShieldCheck,
  Download,
  Lock,
  Server,
  Clock,
  IndianRupee,
  Music,
  Video,
  StopCircle,
  Upload,
  Mic,
  Layers, 
  Copy,
  Check,
  Volume2,
  Users,
  CalendarCheck,
  Briefcase,
  HelpCircle,
  MousePointerClick,
  Monitor,
  Maximize2,
  Minimize2,
  Keyboard,
  FileVideo,
  Code2,
  Terminal,
  AlertTriangle,
  Calculator,
  AlertOctagon,
  Smile,
  Ban,
  Coins,
  BarChart3,
  ArrowUpRight,
  PieChart,
  EyeOff
} from 'lucide-react';

// --- Types & Constants ---

type VideoTemplate = 'speed' | 'privacy' | 'roi' | 'trust' | 'staff' | 'trial' | 'staff_chaos' | 'owner_math' | 'dealer_profits' | 'hidden_costs';

const PHONESIZE = {
  width: 360,
  height: 640
};

// --- Audio Assets (Music) ---

const MUSIC_TRACKS = {
  HIGH_ENERGY: "https://cdn.pixabay.com/download/audio/2022/05/16/audio_db6591201e.mp3?filename=future-bass-113028.mp3", 
  SUSPENSE: "https://cdn.pixabay.com/download/audio/2022/03/24/audio_3232cf782b.mp3?filename=motivational-corporate-112373.mp3", 
  CORPORATE: "https://cdn.pixabay.com/download/audio/2022/02/07/audio_6582531a74.mp3?filename=upbeat-corporate-110055.mp3", 
  INSPIRING: "https://cdn.pixabay.com/download/audio/2022/01/26/audio_d0c6ff1e65.mp3?filename=soft-corporate-11066.mp3" 
};

const TEMPLATE_DURATIONS: Record<VideoTemplate, number> = {
  speed: 13000,
  privacy: 10000,
  roi: 9000,
  trust: 10000,
  staff: 10000,
  trial: 10000,
  staff_chaos: 11000,
  owner_math: 13000,
  dealer_profits: 12000,
  hidden_costs: 14000
};

// --- Audio Engine Setup ---

const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;
let masterGain: GainNode | null = null;
let streamDestination: MediaStreamAudioDestinationNode | null = null;
let musicSource: MediaElementAudioSourceNode | null = null;

const initAudioGraph = (audioElement: HTMLAudioElement) => {
  if (!audioCtx || masterGain) return;

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 1.0;

  streamDestination = audioCtx.createMediaStreamDestination();

  try {
    musicSource = audioCtx.createMediaElementSource(audioElement);
    musicSource.connect(masterGain);
  } catch (e) {
    // Ignore errors if source already connected
  }

  masterGain.connect(audioCtx.destination);
  masterGain.connect(streamDestination);
};

let noiseBuffer: AudioBuffer | null = null;
const getNoiseBuffer = () => {
  if (!audioCtx) return null;
  if (noiseBuffer) return noiseBuffer;
  const bufferSize = audioCtx.sampleRate * 2; 
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
};

const synth = {
  connectToMaster: (node: AudioNode) => {
    if (masterGain) node.connect(masterGain);
    else if (audioCtx) node.connect(audioCtx.destination);
  },

  playPop: (vol = 0.3) => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    synth.connectToMaster(gain);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
    
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    
    osc.start(t);
    osc.stop(t + 0.1);
  },

  playSuccess: (vol = 0.4) => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    synth.connectToMaster(gain1);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, t); 
    gain1.gain.setValueAtTime(0, t);
    gain1.gain.linearRampToValueAtTime(vol, t + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
    osc1.start(t);
    osc1.stop(t + 1.5);

    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    synth.connectToMaster(gain2);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1760, t);
    gain2.gain.setValueAtTime(0, t);
    gain2.gain.linearRampToValueAtTime(vol * 0.3, t + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.01, t + 1.0);
    osc2.start(t);
    osc2.stop(t + 1.0);
  },

  playNotification: (vol = 0.5) => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    synth.connectToMaster(gain);

    osc.type = 'sine';
    gain.gain.setValueAtTime(vol, t);
    
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.setValueAtTime(1200, t + 0.1);
    gain.gain.setTargetAtTime(0, t + 0.3, 0.05);
    
    osc.start(t);
    osc.stop(t + 0.4);
  },

  playWhoosh: (vol = 0.2) => {
    if (!audioCtx) return;
    const buffer = getNoiseBuffer();
    if (!buffer) return;
    
    const t = audioCtx.currentTime;
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.exponentialRampToValueAtTime(2000, t + 0.2);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.5);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.2);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    
    source.connect(filter);
    filter.connect(gain);
    synth.connectToMaster(gain);
    
    source.start(t);
    source.stop(t + 0.5);
  },

  playTyping: (vol = 0.2) => {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    const buffer = getNoiseBuffer();
    if (!buffer) return;

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);

    source.connect(filter);
    filter.connect(gain);
    synth.connectToMaster(gain);
    
    source.start(t);
    source.stop(t + 0.05);
  },
  
  playRegister: (vol = 0.4) => {
     if(!audioCtx) return;
     const t = audioCtx.currentTime;
     
     const osc = audioCtx.createOscillator();
     const gain = audioCtx.createGain();
     synth.connectToMaster(gain);

     osc.frequency.setValueAtTime(1200, t);
     osc.frequency.exponentialRampToValueAtTime(2000, t + 0.1);
     gain.gain.setValueAtTime(vol, t);
     gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
     osc.start(t);
     osc.stop(t + 0.3);
  }
};

const resumeAudioContext = () => {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(e => console.warn("Could not resume audio context", e));
  }
};

const VYKE_COPYRIGHT = "© 2025 Vyke Retail Private Limited";

const VOICEOVER_SCRIPTS: Record<VideoTemplate, string> = {
  speed: "Kya aap abhi bhi online tools ke ads aur limits se pareshan hain? RTO Buddy apnaayein! Sirf 3 second mein document compress aur split karein. Fast, Offline aur Secure.",
  privacy: "Savdhaan! Online websites par customer ka Aadhaar upload na karein. Yeh data foreign servers par jaata hai! RTO Buddy offline hai aur 100% secure. Aapka data, sirf aapke PC par.",
  roi: "100 documents process karne mein 8 ghante kyu barbaad karna? RTO Buddy ke saath ye kaam sirf 5 minute mein karein. Staff ka time bachayein aur productivity badhayein.",
  trust: "RTO Buddy - Aapke documents, aapke paas. 100% Offline, Unlimited files, aur Made in India. Auto Dealers ka sabse bharosemand saathi.",
  staff: "Kya aap apne staff ko loading screen dekhne ki salary de rahe hain? RTO Buddy ke saath manual work khatam. Smart dealers choose smart tools.",
  trial: "Vishwas karne se pehle istemal karein! RTO Buddy de raha hai poore 15 din ka FREE Trial. Aaj hi download karein aur farak dekhein. No credit card needed!",
  staff_chaos: "Server down? File limit reached? Kya aapka staff aadha time intezaar mein bita raha hai? RTO Buddy ke saath non-stop kaam karein. No waiting, only working.",
  owner_math: "Free tools asal mein free nahi hote! Agar staff roz 1 ghanta waste kare, toh mahine ke 30 ghante gaye. Calculate kariye loss! RTO Buddy bachata hai aapka paisa.",
  dealer_profits: "Smart Business Owner wahi jo paise bachaye. RTO Buddy se processing cost 90% kam karein. Saal ke 1 Lakh se zyada ki bachat. Aaj hi upgrade karein.",
  hidden_costs: "Free tools asal mein muft nahi hote! Ye sites customer data churaati hain. Aur ads dekhne mein staff ka roz 1 ghanta barbaad hota hai. Mahine ke 30 ghante ka loss! RTO Buddy bachaye aapka data aur paisa."
};

const BrandIcon: React.FC<{ className?: string, iconSize?: number }> = ({ className = "", iconSize = 24 }) => {
  return (
    <div className={`bg-cyan-500 text-white flex items-center justify-center shadow-sm ${className}`}>
      <Layers size={iconSize} strokeWidth={2.5} />
    </div>
  );
};

const VideoOutro: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: delay, type: "spring" }}
      onAnimationStart={() => synth.playWhoosh()}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-cyan-900 font-display"
    >
      <div className="relative mb-6">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }} 
          className="absolute inset-0 bg-cyan-500 blur-3xl opacity-20 rounded-full" 
        />
        <div className="w-32 h-32 flex items-center justify-center relative z-10">
            <BrandIcon className="w-28 h-28 rounded-[2.5rem] shadow-2xl" iconSize={64} />
        </div>
      </div>
      
      <h1 className="text-4xl font-black text-white tracking-tight text-center">
        RTO BUDDY
      </h1>
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.6 }}
        onAnimationStart={() => synth.playSuccess()}
        className="flex items-center gap-2 mt-3 bg-white/10 px-4 py-1 rounded-full border border-white/20"
      >
          <span className="text-xl">🇮🇳</span>
          <span className="text-white font-semibold">Made in India</span>
      </motion.div>

      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: delay + 0.8 }}
        onAnimationStart={() => synth.playPop()}
        className="absolute bottom-12 w-full px-8 flex flex-col items-center"
      >
        <div className="bg-white text-cyan-900 font-bold py-4 rounded-xl text-center text-xl shadow-lg shadow-cyan-900/50 w-full">
          Download Free Trial
        </div>
        <p className="text-center text-cyan-200/60 text-xs mt-3">rtobuddy.in</p>
        
        <div className="mt-8 opacity-60 text-center">
            <span className="text-[10px] text-white/70 uppercase tracking-widest block font-medium">
              {VYKE_COPYRIGHT}
            </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

const RemotionPanel: React.FC<{ activeTemplate: VideoTemplate }> = ({ activeTemplate }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(`
// --- Remotion Code for Template: ${activeTemplate} ---
// Install: npm i remotion @remotion/player
// Run: npx remotion render src/index.tsx ${activeTemplate} out.mp4

import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from 'remotion';
// ... (Your animation logic here) ...
// This is a placeholder for the dev export functionality.
    `);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 mt-4">
      <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm mb-3">
        <Code2 size={16} />
        Developer Export
      </div>
      <p className="text-xs text-slate-400 mb-3">
        Use Remotion to render high-quality MP4s offline if browser recording fails.
      </p>
      <div className="bg-slate-950 p-3 rounded-lg font-mono text-[10px] text-slate-300 border border-white/5 mb-3 overflow-x-auto whitespace-pre">
        npx remotion render src/Video.tsx {activeTemplate} out.mp4
      </div>
      <button 
        onClick={handleCopy}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center justify-center gap-2"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        Copy CLI Command
      </button>
    </div>
  );
};

// --- Animation Components ---
const VideoSpeed: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center font-display">
      <motion.div 
        animate={{ 
          background: [
            "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)",
            "linear-gradient(180deg, #7f1d1d 0%, #450a0a 100%)",
            "linear-gradient(180deg, #064e3b 0%, #065f46 100%)",
            "linear-gradient(180deg, #0891b2 0%, #155e75 100%)"
          ]
        }}
        transition={{ duration: 12, times: [0, 0.2, 0.5, 0.8] }}
        className="absolute inset-0 z-0"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="z-10 text-center w-full px-6"
      >
        <motion.div 
          animate={{ opacity: [1, 1, 0], scale: [1, 1, 0.8], display: "none" }}
          transition={{ duration: 4, times: [0, 0.9, 1] }}
          className="flex flex-col items-center"
        >
          <div className="flex gap-2 mb-6">
             <FileWarning className="w-16 h-16 text-red-500" />
          </div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-6">
            Online PDF Tools?
          </h2>
          
          <div className="space-y-3 w-full">
            {[
              { t: "5 File Limit", i: <XCircle className="w-5 h-5 text-red-500" /> },
              { t: "Annoying Ads", i: <XCircle className="w-5 h-5 text-red-500" /> },
              { t: "Unsafe Servers", i: <Server className="w-5 h-5 text-red-500" /> }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ x: idx % 2 === 0 ? -50 : 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + (idx * 0.7) }}
                onAnimationStart={() => synth.playPop()}
                className="bg-red-500/20 border border-red-500/50 p-3 rounded-lg flex items-center gap-3"
              >
                {item.i}
                <span className="text-red-100 font-bold">{item.t}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0], display: ["none", "flex", "flex", "none"] }}
        transition={{ delay: 4, duration: 4, times: [0, 0.1, 0.9, 1] }}
        onAnimationStart={() => synth.playWhoosh()}
        className="absolute inset-0 z-20 flex-col items-center justify-center bg-black/60 backdrop-blur-md px-6"
      >
        <Zap className="w-24 h-24 text-yellow-400 mb-6 drop-shadow-[0_0_25px_rgba(250,204,21,0.6)]" />
        <h2 className="text-4xl font-black text-white text-center italic">
          3 SECONDS
        </h2>
        <p className="text-cyan-400 font-bold text-xl mt-2">Per Document</p>
        
        <div className="w-full bg-slate-800 h-3 rounded-full mt-8 overflow-hidden border border-slate-700">
          <motion.div 
            animate={{ width: ["0%", "100%"] }}
            transition={{ delay: 4.2, duration: 0.5, repeat: 3, repeatDelay: 0.5 }}
            onAnimationStart={() => setTimeout(() => synth.playSuccess(), 200)}
            className="h-full bg-gradient-to-r from-cyan-400 to-green-400"
          />
        </div>
      </motion.div>

      <VideoOutro delay={8.2} />
    </div>
  );
};

const VideoPrivacy: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#0b141a] relative overflow-hidden flex flex-col font-sans">
      
      <div className="h-16 bg-[#1f2c34] flex items-center px-4 gap-3 border-b border-slate-800 z-20 shrink-0">
        <BrandIcon className="w-10 h-10 rounded-full shrink-0" iconSize={20} />
        <div>
          <h3 className="text-white font-semibold">RTO Expert</h3>
          <p className="text-xs text-white/60">Online</p>
        </div>
      </div>

      <div className="flex-1 p-4 relative flex flex-col gap-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-opacity-5 bg-repeat overflow-hidden">
        
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onAnimationStart={() => {
            synth.playPop();
          }}
          transition={{ delay: 0.5 }}
          className="self-start max-w-[85%] bg-[#1f2c34] p-3 rounded-tr-lg rounded-br-lg rounded-bl-lg text-sm text-white shadow-sm"
        >
          Bro, I use online PDF tools for customer documents. It's free! 🤑
          <span className="block text-[10px] text-slate-400 text-right mt-1">10:00 AM</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onAnimationStart={() => {
             synth.playNotification();
          }}
          transition={{ delay: 2.5 }}
          className="self-end max-w-[85%] bg-[#005c4b] p-3 rounded-tl-lg rounded-br-lg rounded-bl-lg text-sm text-white shadow-sm"
        >
          STOP! 🛑 Those websites send Aadhaar & PAN to <span className="font-bold text-red-300 underline decoration-red-400">Chinese Servers!</span>
          <span className="block text-[10px] text-green-200 text-right mt-1">10:01 AM</span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          onAnimationStart={() => {
            synth.playPop();
          }}
          transition={{ delay: 4.5, type: "spring" }}
          className="self-start text-4xl mt-2"
        >
          😱 😱
        </motion.div>

        <motion.div 
          initial={{ y: 300, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 6, type: "spring", damping: 15 }}
          onAnimationStart={() => synth.playWhoosh()}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-6"
        >
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <ShieldCheck className="w-24 h-24 text-green-400 mb-4" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-white text-center mb-2">
            Switch to Offline
          </h2>
          <div className="bg-slate-800 rounded-lg p-4 w-full space-y-3 border border-slate-700">
             {[
               "Data never leaves PC",
               "100% Secure",
               "Indian Company 🇮🇳"
             ].map((text, i) => (
               <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 6.5 + (i * 0.3) }}
                onAnimationStart={() => synth.playPop()}
                className="flex items-center gap-3"
               >
                 <CheckCircle2 className="w-5 h-5 text-green-400" />
                 <span className="text-sm text-slate-200">{text}</span>
               </motion.div>
             ))}
          </div>
          
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 7.8 }}
            onAnimationStart={() => synth.playSuccess()}
            className="mt-6 bg-cyan-500 text-white font-bold py-3 px-8 rounded-full shadow-lg flex items-center gap-2"
          >
            <BrandIcon className="w-6 h-6 rounded-md" iconSize={14} />
            Get RTO Buddy
          </motion.div>

          <div className="mt-8 text-center">
             <span className="text-[10px] text-white/40 block">
               {VYKE_COPYRIGHT}
             </span>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

const VideoROI: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-950 relative overflow-hidden flex flex-col p-6 font-display">
      <div className="absolute top-0 left-0 w-full h-64 bg-cyan-500/10 blur-3xl rounded-full translate-y-[-50%]" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mt-6 mb-8 text-center"
      >
        <div className="flex justify-center mb-4">
          <BrandIcon className="w-14 h-14 rounded-2xl" iconSize={28} />
        </div>
        <h2 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">For Dealers & Agents</h2>
        <h1 className="text-3xl font-black text-white leading-none">
          100 Files <br/>
          <span className="text-cyan-500">Processing Time</span>
        </h1>
      </motion.div>

      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 1 }}
        onAnimationStart={() => synth.playPop()}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 relative overflow-hidden flex items-center justify-between"
      >
        <div>
          <div className="text-slate-400 text-xs font-bold uppercase mb-1">Online Tools</div>
          <div className="text-3xl font-black text-red-500">8 HOURS</div>
        </div>
        <Clock className="w-8 h-8 text-red-500/50" />
      </motion.div>

      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 2.5 }}
        onAnimationStart={() => synth.playWhoosh()}
        className="bg-gradient-to-r from-cyan-900/40 to-blue-900/40 border border-cyan-500/50 rounded-2xl p-4 mb-8 relative overflow-hidden flex items-center justify-between shadow-[0_0_30px_rgba(6,182,212,0.15)]"
      >
        <div>
          <div className="text-cyan-400 text-xs font-bold uppercase mb-1">With RTO Buddy</div>
          <motion.div 
            initial={{ scale: 1.5, color: '#fff' }}
            animate={{ scale: 1, color: '#22d3ee' }}
            transition={{ delay: 2.7 }}
            className="text-4xl font-black"
          >
            5 MINS
          </motion.div>
        </div>
        <Zap className="w-10 h-10 text-cyan-400 fill-current" />
      </motion.div>

       <motion.div 
         initial={{ scale: 0, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         transition={{ delay: 4, type: "spring", stiffness: 200 }}
         onAnimationStart={() => synth.playRegister()}
         className="flex-1 flex flex-col items-center justify-center relative bg-slate-900/50 rounded-3xl border border-slate-800"
       >
         <div className="absolute inset-0 bg-gradient-to-t from-green-500/10 to-transparent rounded-3xl" />
         <h3 className="text-slate-400 text-xs font-bold uppercase mb-2 relative z-10">Monthly Staff Cost Saved</h3>
         <div className="flex items-center text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500 relative z-10">
           ₹15,000+
         </div>
       </motion.div>

       <div className="mt-6 text-center">
         <p className="text-slate-500 text-xs font-mono mb-4">Based on 100 docs/day average</p>
         <div className="flex items-center justify-center gap-2 opacity-60">
           <span className="text-[10px] text-white/50">{VYKE_COPYRIGHT}</span>
         </div>
       </div>
    </div>
  );
};

const VideoTrust: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950" />
      
      <div className="relative z-10 flex flex-col h-full p-6 items-center justify-center text-center">
         <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            onAnimationStart={() => synth.playWhoosh()}
            className="mb-8"
         >
            <BrandIcon className="w-24 h-24 rounded-3xl shadow-2xl shadow-cyan-500/20" iconSize={48} />
         </motion.div>

         <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-3xl font-black text-white mb-8"
         >
            India's Most Trusted <br/>
            <span className="text-cyan-400">RTO Software</span>
         </motion.h1>

         <div className="w-full space-y-4">
            {[
              { t: "100% Offline Privacy", i: <ShieldCheck className="text-emerald-400" /> },
              { t: "Unlimited Documents", i: <Zap className="text-yellow-400" /> },
              { t: "Made In India 🇮🇳", i: <CheckCircle2 className="text-orange-400" /> }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ x: idx % 2 === 0 ? -50 : 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.5 + (idx * 0.5) }}
                onAnimationStart={() => synth.playPop()}
                className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-xl flex items-center gap-4 shadow-lg"
              >
                <div className="bg-white/10 p-2 rounded-lg">
                  {item.i}
                </div>
                <span className="text-white font-bold text-lg tracking-wide">{item.t}</span>
              </motion.div>
            ))}
         </div>
         
         <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 4 }}
           className="mt-8 bg-cyan-500/20 px-4 py-2 rounded-full border border-cyan-500/30"
         >
            <p className="text-cyan-200 text-xs font-bold uppercase tracking-widest">Used by 500+ Dealers</p>
         </motion.div>
      </div>
      <VideoOutro delay={6} />
    </div>
  );
};

const VideoStaff: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-slate-900" />
       
       <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ duration: 1 }}
         className="relative z-10 flex-1 flex flex-col p-6"
       >
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-red-500/20 p-3 rounded-full"><Users className="text-red-500" size={32} /></div>
            <h2 className="text-xl font-bold text-white uppercase leading-tight">Owner's<br/>Nightmare</h2>
          </div>

          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-2xl font-black text-slate-200 mb-8 leading-tight"
          >
            Are you paying staff <br/> to <span className="text-red-400">WAIT</span> for uploads?
          </motion.h1>

          <div className="space-y-4">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 1.5, duration: 1 }}
                onAnimationStart={() => synth.playPop()}
                className="bg-slate-800 rounded-xl p-4 border border-slate-700 relative overflow-hidden"
             >
                <div className="flex justify-between items-center relative z-10">
                   <span className="font-bold text-slate-400 text-sm">Online Tools</span>
                   <span className="font-bold text-red-400">Waiting...</span>
                </div>
                <motion.div 
                  className="absolute bottom-0 left-0 h-1 bg-red-500"
                  animate={{ width: "80%" }}
                  transition={{ delay: 1.5, duration: 2 }}
                />
             </motion.div>

             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 3, duration: 0.5 }}
                onAnimationStart={() => synth.playWhoosh()}
                className="bg-cyan-900/30 rounded-xl p-4 border border-cyan-500/50 relative overflow-hidden"
             >
                <div className="flex justify-between items-center relative z-10">
                   <span className="font-bold text-cyan-400 text-sm">RTO Buddy</span>
                   <span className="font-bold text-cyan-400">DONE! ✅</span>
                </div>
                <motion.div 
                  className="absolute bottom-0 left-0 h-1 bg-cyan-400"
                  animate={{ width: "100%" }}
                  transition={{ delay: 3, duration: 0.2 }}
                />
             </motion.div>
          </div>

          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 4.5, type: "spring" }}
            onAnimationStart={() => synth.playSuccess()}
            className="mt-auto mb-12 bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-2xl text-center shadow-2xl"
          >
             <Briefcase className="w-10 h-10 text-white mx-auto mb-3" />
             <h3 className="text-2xl font-black text-white mb-1">Automate Boring Work</h3>
             <p className="text-indigo-200 text-sm">Save 2 hours daily per staff member.</p>
          </motion.div>
       </motion.div>
    </div>
  );
};

const VideoStaffChaos: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-950 relative overflow-hidden flex flex-col font-display">
       {/* Phase 1: Problem */}
       <motion.div 
         animate={{ opacity: [1, 1, 0] }}
         transition={{ duration: 4, times: [0, 0.9, 1] }}
         className="absolute inset-0 bg-red-950/40 z-20 flex flex-col items-center justify-center p-6 text-center"
       >
          <motion.div 
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 0.3 }}
          >
             <AlertOctagon className="w-20 h-20 text-red-500 mb-4" />
          </motion.div>
          
          <h1 className="text-3xl font-black text-white mb-2 uppercase">Daily Chaos?</h1>
          
          <div className="space-y-2 mt-6 w-full">
            {["Server Down 😫", "Daily Limit Exceeded 🛑", "Slow Uploads ⏳"].map((t, i) => (
              <motion.div
                key={i}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + (i * 0.5) }}
                onAnimationStart={() => synth.playPop()}
                className="bg-red-500/20 text-red-200 font-bold p-3 rounded-xl border border-red-500/30"
              >
                {t}
              </motion.div>
            ))}
          </div>
       </motion.div>

       {/* Phase 2: Solution */}
       <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         transition={{ delay: 4, duration: 0.5 }}
         onAnimationStart={() => synth.playWhoosh()}
         className="absolute inset-0 z-10 bg-slate-900 flex flex-col p-6"
       >
          <div className="flex-1 flex flex-col justify-center items-center text-center">
             <motion.div
               initial={{ scale: 0 }}
               animate={{ scale: 1 }}
               transition={{ delay: 4.5, type: "spring" }}
               className="mb-6"
             >
                <BrandIcon className="w-20 h-20 rounded-3xl" iconSize={40} />
             </motion.div>

             <motion.h2 
               initial={{ y: 20, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               transition={{ delay: 5 }}
               className="text-2xl font-black text-white mb-8"
             >
               Make Staff Happy 😊
             </motion.h2>

             <div className="grid grid-cols-2 gap-4 w-full">
                <motion.div 
                   initial={{ scale: 0.8, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   transition={{ delay: 5.5 }}
                   onAnimationStart={() => synth.playPop()}
                   className="bg-cyan-500/10 border border-cyan-500/30 p-4 rounded-2xl flex flex-col items-center"
                >
                   <Zap className="text-cyan-400 mb-2" />
                   <span className="font-bold text-cyan-200 text-sm">No Waiting</span>
                </motion.div>
                <motion.div 
                   initial={{ scale: 0.8, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   transition={{ delay: 5.8 }}
                   onAnimationStart={() => synth.playPop()}
                   className="bg-green-500/10 border border-green-500/30 p-4 rounded-2xl flex flex-col items-center"
                >
                   <Server className="text-green-400 mb-2" />
                   <span className="font-bold text-green-200 text-sm">No Limits</span>
                </motion.div>
             </div>
          </div>

          <motion.div 
            initial={{ y: 50 }}
            animate={{ y: 0 }}
            transition={{ delay: 6.5 }}
            onAnimationStart={() => synth.playSuccess()}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 p-4 rounded-xl text-center shadow-lg"
          >
            <h3 className="font-bold text-white text-lg">Work Faster Today</h3>
            <p className="text-xs text-white/80">rtobuddy.in</p>
          </motion.div>
       </motion.div>
    </div>
  );
};

const VideoOwnerMath: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
       {/* Background Pattern */}
       <div className="absolute inset-0 bg-[linear-gradient(45deg,#0f172a_25%,transparent_25%,transparent_75%,#0f172a_75%,#0f172a),linear-gradient(45deg,#0f172a_25%,transparent_25%,transparent_75%,#0f172a_75%,#0f172a)] [background-size:20px_20px] [background-position:0_0,10px_10px] opacity-20" />
       
       {/* Animated Red Coins Falling Background */}
       {[...Array(8)].map((_, i) => (
         <motion.div
           key={i}
           initial={{ y: -50, opacity: 0, rotate: 0 }}
           animate={{ y: 700, opacity: [0, 0.4, 0], rotate: 360 }}
           transition={{ duration: 4, delay: i * 0.8, repeat: Infinity }}
           className="absolute text-red-500/20 z-0"
           style={{ left: `${Math.random() * 80 + 10}%` }}
         >
           <Coins size={32} />
         </motion.div>
       ))}

       <div className="relative z-10 flex flex-col h-full p-6">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-3 mb-6"
          >
             <div className="bg-green-500/20 p-2 rounded-lg">
               <Calculator className="text-green-400 w-6 h-6" />
             </div>
             <div>
               <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Dealer Math</h2>
               <h1 className="text-xl font-black text-white">"Free" Tools Cost?</h1>
             </div>
          </motion.div>

          <motion.div 
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white text-slate-900 rounded-sm p-6 font-mono text-sm relative origin-top shadow-xl flex-1 mb-6 flex flex-col"
            style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }}
          >
             {/* Receipt jagged edge */}
             <div className="absolute bottom-[-8px] left-0 right-0 h-4 bg-white [clip-path:polygon(0%_0%,5%_100%,10%_0%,15%_100%,20%_0%,25%_100%,30%_0%,35%_100%,40%_0%,45%_100%,50%_0%,55%_100%,60%_0%,65%_100%,70%_0%,75%_100%,80%_0%,85%_100%,90%_0%,95%_100%,100%_0%)]" />

             <div className="text-center border-b-2 border-dashed border-slate-300 pb-3 mb-4 font-black text-lg">
               LOSS CALCULATOR
             </div>

             <div className="space-y-4 flex-1">
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 1 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <span className="text-slate-600">Wait Time/Day</span>
                 <span className="font-bold">1 Hour</span>
               </motion.div>
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 2 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <span className="text-slate-600">Staff Count</span>
                 <span className="font-bold">x 2 Staff</span>
               </motion.div>
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 3 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <span className="text-slate-600">Days/Month</span>
                 <span className="font-bold">x 25 Days</span>
               </motion.div>
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 4 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between font-bold text-red-600 border-t-2 border-slate-200 pt-3 text-lg"
               >
                 <span>Wasted Hours</span>
                 <span>50 HRS</span>
               </motion.div>
               <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 5 }}
                  className="bg-red-50 p-3 rounded text-center text-xs text-red-800 font-bold border border-red-100"
               >
                 ⚠️ Paying salary for waiting!
               </motion.div>
             </div>

             <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 6, type: "spring" }}
                onAnimationStart={() => synth.playRegister()}
                className="mt-4 pt-4 border-t-2 border-black border-dashed text-center"
             >
                <div className="text-xs text-slate-500 uppercase font-bold mb-1">Estimated Loss / Year</div>
                <div className="text-4xl font-black text-slate-900 tracking-tighter">₹ 60,000+</div>
             </motion.div>

             {/* Stamp Animation */}
             <motion.div
               initial={{ opacity: 0, scale: 3, rotate: -20 }}
               animate={{ opacity: 0.2, scale: 1, rotate: -20 }}
               transition={{ delay: 6.5, type: "spring", bounce: 0.5 }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-8 border-red-600 text-red-600 font-black text-6xl px-4 py-2 rounded-lg -rotate-12 pointer-events-none z-20"
             >
               LOSS
             </motion.div>
          </motion.div>
       </div>
       <VideoOutro delay={8} />
    </div>
  );
};

const VideoHiddenCosts: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
       {/* Background Pattern */}
       <div className="absolute inset-0 bg-[linear-gradient(45deg,#0f172a_25%,transparent_25%,transparent_75%,#0f172a_75%,#0f172a),linear-gradient(45deg,#0f172a_25%,transparent_25%,transparent_75%,#0f172a_75%,#0f172a)] [background-size:20px_20px] [background-position:0_0,10px_10px] opacity-40" />
       
       <div className="relative z-10 flex flex-col h-full p-6">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-3 mb-6"
          >
             <div className="bg-red-500/20 p-2 rounded-lg">
               <AlertTriangle className="text-red-400 w-6 h-6" />
             </div>
             <div>
               <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Dealer Warning</h2>
               <h1 className="text-xl font-black text-white">The Real Cost of "FREE"</h1>
             </div>
          </motion.div>

          <motion.div 
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white text-slate-900 rounded-sm p-6 font-mono text-sm relative origin-top shadow-xl flex-1 mb-6 flex flex-col"
            style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }}
          >
             <div className="absolute bottom-[-8px] left-0 right-0 h-4 bg-white [clip-path:polygon(0%_0%,5%_100%,10%_0%,15%_100%,20%_0%,25%_100%,30%_0%,35%_100%,40%_0%,45%_100%,50%_0%,55%_100%,60%_0%,65%_100%,70%_0%,75%_100%,80%_0%,85%_100%,90%_0%,95%_100%,100%_0%)]" />

             <div className="text-center border-b-2 border-dashed border-slate-300 pb-3 mb-4 font-black text-lg">
               HIDDEN COSTS BILL
             </div>

             <div className="space-y-5 flex-1 pt-2">
               <motion.div 
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: 1 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <div className="flex items-center gap-2">
                    <EyeOff size={16} className="text-red-500" />
                    <span className="text-slate-800 font-bold">Customer Data</span>
                 </div>
                 <span className="font-black text-red-600 bg-red-100 px-2 py-0.5 rounded text-xs">STOLEN? 😱</span>
               </motion.div>

               <motion.div 
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: 2.5 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <div className="flex items-center gap-2">
                    <MousePointerClick size={16} className="text-orange-500" />
                    <span className="text-slate-800 font-bold">Ads & Popups</span>
                 </div>
                 <span className="font-bold text-slate-600">30 Hrs/Mo</span>
               </motion.div>

               <motion.div 
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: 4 }}
                 onAnimationStart={() => synth.playPop()}
                 className="flex justify-between items-center"
               >
                 <div className="flex items-center gap-2">
                    <Users size={16} className="text-slate-500" />
                    <span className="text-slate-800 font-bold">Staff Salary</span>
                 </div>
                 <span className="font-bold text-red-600">WASTED</span>
               </motion.div>

               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ delay: 5.5 }}
                 className="bg-slate-100 p-3 rounded text-center text-xs text-slate-600 italic border border-slate-200 mt-4"
               >
                 "Free tools are never free. You pay with Time & Privacy."
               </motion.div>
             </div>

             <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 7, type: "spring" }}
                onAnimationStart={() => synth.playRegister()}
                className="mt-4 pt-4 border-t-2 border-black border-dashed text-center"
             >
                <div className="text-xs text-slate-500 uppercase font-bold mb-1">Total Cost</div>
                <div className="text-3xl font-black text-red-600 tracking-tighter">TIME & DATA LOSS</div>
             </motion.div>
          </motion.div>
       </div>
       <VideoOutro delay={9} />
    </div>
  );
};

const VideoDealerProfits: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
       <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900" />
       
       <div className="relative z-10 h-full flex flex-col p-6">
          <motion.div 
             initial={{ opacity: 0, y: -20 }}
             animate={{ opacity: 1, y: 0 }}
             className="text-center mb-6"
          >
             <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full border border-white/10 mb-3">
               <Briefcase size={14} className="text-cyan-400" />
               <span className="text-xs font-bold text-white uppercase tracking-wider">Business Growth</span>
             </div>
             <h1 className="text-3xl font-black text-white leading-tight">
               Profit <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">Maximizer</span>
             </h1>
          </motion.div>

          {/* Phase 1: The Problem (Red) */}
          <motion.div 
             animate={{ opacity: [1, 0.5], scale: [1, 0.95] }}
             transition={{ delay: 4, duration: 1 }}
             className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 mb-4 relative overflow-hidden"
          >
             <div className="flex justify-between items-start mb-2">
               <div>
                 <div className="text-red-200 text-xs font-bold uppercase mb-1">Old Way (Manual)</div>
                 <div className="text-xl font-bold text-white">High Cost 📉</div>
               </div>
               <div className="bg-red-500/20 p-2 rounded-lg">
                 <Ban className="text-red-400 w-6 h-6" />
               </div>
             </div>
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: "80%" }}
               transition={{ duration: 1.5, delay: 0.5 }}
               className="h-2 bg-red-500 rounded-full opacity-60"
             />
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="text-[10px] text-red-300 mt-2 font-mono"
             >
               Server issues + Staff Delays = Loss
             </motion.div>
          </motion.div>

          {/* Phase 2: The Solution (Green) */}
          <motion.div 
             initial={{ y: 50, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             transition={{ delay: 4.5 }}
             onAnimationStart={() => synth.playWhoosh()}
             className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 mb-6 relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <TrendingUp size={80} className="text-emerald-400" />
             </div>
             
             <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="text-emerald-200 text-xs font-bold uppercase mb-1">New Way (RTO Buddy)</div>
                    <div className="text-2xl font-black text-white">Efficiency 🚀</div>
                  </div>
                  <BrandIcon className="w-10 h-10 rounded-xl" iconSize={20} />
                </div>
                
                <div className="flex gap-2 items-end h-16 mb-2">
                   {[30, 50, 70, 100].map((h, i) => (
                     <motion.div 
                       key={i}
                       initial={{ height: 0 }}
                       animate={{ height: `${h}%` }}
                       transition={{ delay: 5 + (i * 0.2), type: "spring" }}
                       onAnimationStart={() => synth.playPop()}
                       className="flex-1 bg-emerald-400 rounded-t-sm"
                     />
                   ))}
                </div>
                <div className="text-xs font-bold text-emerald-300 text-center">Processing Speed 100x</div>
             </div>
          </motion.div>

          {/* Phase 3: The Big Number */}
          <motion.div 
             initial={{ scale: 0.5, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             transition={{ delay: 7, type: "spring" }}
             onAnimationStart={() => synth.playRegister()}
             className="text-center mt-auto mb-8"
          >
             <div className="text-slate-400 text-sm font-bold uppercase mb-2">Projected Annual Savings</div>
             <div className="text-5xl font-black text-white tracking-tight flex items-center justify-center gap-1">
               <IndianRupee size={32} className="mt-2 text-yellow-400" />
               1.8 Lakhs
             </div>
             <motion.div 
               animate={{ scale: [1, 1.1, 1] }}
               transition={{ repeat: Infinity, duration: 1.5 }}
               className="inline-block bg-yellow-400 text-black text-xs font-black px-3 py-1 rounded-full mt-3"
             >
               PROFIT ADDED
             </motion.div>
          </motion.div>

          <div className="text-center opacity-50">
             <span className="text-[10px] text-white">{VYKE_COPYRIGHT}</span>
          </div>
       </div>
    </div>
  );
};

const VideoTrial: React.FC = () => {
  return (
    <div className="w-full h-full bg-white relative overflow-hidden flex flex-col font-display text-slate-900">
       <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

       <div className="relative z-10 flex flex-col h-full items-center justify-center p-6 text-center">
          
          <motion.div 
             initial={{ scale: 0 }}
             animate={{ scale: 1 }}
             transition={{ type: "spring", bounce: 0.5 }}
             onAnimationStart={() => synth.playWhoosh()}
             className="mb-6"
          >
             <BrandIcon className="w-24 h-24 rounded-3xl shadow-xl" iconSize={48} />
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl font-bold text-slate-500 uppercase tracking-widest mb-2"
          >
            Don't Pay Us Yet!
          </motion.h2>

          <motion.h1 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, type: "spring" }}
            onAnimationStart={() => synth.playPop()}
            className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-cyan-500 to-blue-600 mb-8"
          >
            FREE
          </motion.h1>

          <div className="relative w-full max-w-[280px] aspect-square bg-slate-100 rounded-2xl border-2 border-slate-200 flex flex-col items-center justify-center shadow-inner mb-8 overflow-hidden">
             <CalendarCheck className="absolute text-slate-200 w-48 h-48 -rotate-12" />
             <motion.div 
               initial={{ y: 50, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               transition={{ delay: 2 }}
               onAnimationStart={() => synth.playRegister()}
               className="relative z-10 text-center"
             >
                <div className="text-5xl font-black text-slate-800">15</div>
                <div className="text-xl font-bold text-slate-600 uppercase">Days Trial</div>
             </motion.div>
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3 }}
                className="absolute bottom-4 text-xs font-bold text-green-600 bg-green-100 px-3 py-1 rounded-full"
             >
                No Credit Card Required
             </motion.div>
          </div>

          <motion.div 
             initial={{ y: 100 }}
             animate={{ y: 0 }}
             transition={{ delay: 4 }}
             onAnimationStart={() => synth.playSuccess()}
             className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-xl shadow-2xl"
          >
             Download Now
             <span className="block text-xs font-normal text-slate-400 mt-1">rtobuddy.in</span>
          </motion.div>
       </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTemplate, setActiveTemplate] = useState<VideoTemplate>('speed');
  const [playbackKey, setPlaybackKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recProgress, setRecProgress] = useState(0);
  const [musicUrl, setMusicUrl] = useState<string>('');
  const [isCustomMusic, setIsCustomMusic] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [showCinemaTip, setShowCinemaTip] = useState(false);
  const [showRemotion, setShowRemotion] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);

  const templates: { 
    id: VideoTemplate; 
    name: string; 
    desc: string; 
    icon: React.ReactNode;
    defaultMusic: string; 
  }[] = [
    { id: 'speed', name: 'Speed & Problem', desc: 'Message 1 (High Energy)', icon: <Zap className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.HIGH_ENERGY },
    { id: 'privacy', name: 'Privacy Warning', desc: 'Message 2 (Suspense)', icon: <Lock className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.SUSPENSE },
    { id: 'roi', name: 'Business ROI', desc: 'Message 3 (Corporate)', icon: <TrendingUp className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.CORPORATE },
    { id: 'trust', name: 'Brand Trust', desc: 'Message 4 (Inspiring)', icon: <ShieldCheck className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.INSPIRING },
    { id: 'staff', name: 'Staff Efficiency', desc: 'Salary Saver (Visual)', icon: <Users className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.CORPORATE },
    { id: 'staff_chaos', name: 'Staff Chaos', desc: 'Problem vs Solution', icon: <AlertOctagon className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.HIGH_ENERGY },
    { id: 'owner_math', name: 'Owner Savings', desc: 'Salary Calculator', icon: <Calculator className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.CORPORATE },
    { id: 'hidden_costs', name: 'Hidden Costs', desc: 'Data Risk + Time', icon: <AlertTriangle className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.SUSPENSE },
    { id: 'dealer_profits', name: 'Dealer Profits', desc: 'Business Growth', icon: <BarChart3 className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.INSPIRING },
    { id: 'trial', name: '15-Day Free Trial', desc: 'The Hook (Offer)', icon: <CalendarCheck className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.HIGH_ENERGY },
  ];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.crossOrigin = "anonymous";
      const init = () => initAudioGraph(audioRef.current!);
      window.addEventListener('click', init, { once: true });
      return () => window.removeEventListener('click', init);
    }
  }, []);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) handleReset();
        else handlePlay();
      }
      if (e.code === 'KeyF') {
        setIsCinemaMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  useEffect(() => {
    if (isCinemaMode) {
      setShowCinemaTip(true);
      const timer = setTimeout(() => setShowCinemaTip(false), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowCinemaTip(false);
    }
  }, [isCinemaMode]);

  useEffect(() => {
    if (!isCustomMusic) {
      const template = templates.find(t => t.id === activeTemplate);
      if (template) {
        setMusicUrl(template.defaultMusic);
      }
    }
  }, [activeTemplate, isCustomMusic]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.35; 
    }
  }, [musicUrl]);

  const handlePlay = () => {
    resumeAudioContext();
    if (audioRef.current) initAudioGraph(audioRef.current);
    
    setPlaybackKey(prev => prev + 1);
    setIsPlaying(true);
    if(audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.warn("Audio play blocked", e));
    }
  };

  const handleReset = () => {
    setPlaybackKey(prev => prev + 1);
    setIsPlaying(false);
    if(audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleTemplateChange = (id: VideoTemplate) => {
    setActiveTemplate(id);
    handleReset();
    setCopied(false);
  };

  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMusicUrl(url);
      setIsCustomMusic(true);
    }
  };

  const revertMusic = () => {
    setIsCustomMusic(false);
    const template = templates.find(t => t.id === activeTemplate);
    if(template) setMusicUrl(template.defaultMusic);
  };

  const copyScript = () => {
    navigator.clipboard.writeText(VOICEOVER_SCRIPTS[activeTemplate]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- Optimized Safari Recorder ---
  const handleStartRecording = async () => {
    resumeAudioContext();
    if (audioRef.current) initAudioGraph(audioRef.current);

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { 
          displaySurface: "browser", 
          frameRate: 30,
        },
        audio: false 
      });

      const tracks = [
        ...screenStream.getVideoTracks(),
        ...(streamDestination ? streamDestination.stream.getAudioTracks() : [])
      ];
      
      const combinedStream = new MediaStream(tracks);

      let options: MediaRecorderOptions = { mimeType: 'video/webm' };
      if (MediaRecorder.isTypeSupported('video/webm; codecs=vp9')) {
         options = { mimeType: 'video/webm; codecs=vp9' };
      } else if (MediaRecorder.isTypeSupported('video/mp4; codecs=h264')) {
        options = { mimeType: 'video/mp4; codecs=h264' };
      } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        options = { mimeType: 'video/mp4' };
      }

      const mediaRecorder = new MediaRecorder(combinedStream, options);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const type = options.mimeType || 'video/webm';
        const ext = type.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `rto-buddy-${activeTemplate}.${ext}`;
        a.click();
        
        screenStream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
        setRecProgress(0);
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      handleReset();
      setTimeout(() => {
         handlePlay();
         const duration = TEMPLATE_DURATIONS[activeTemplate];
         const startTime = Date.now();
         
         const timer = setInterval(() => {
           const elapsed = Date.now() - startTime;
           const p = Math.min(100, (elapsed / duration) * 100);
           setRecProgress(p);
           
           if (elapsed >= duration + 500) { 
             clearInterval(timer);
             mediaRecorder.stop();
           }
         }, 100);
      }, 800);

    } catch (err: any) {
      if (err.name !== 'NotAllowedError') {
        console.error("Recording error:", err);
        alert("Recording failed. Please try using Chrome on Desktop.");
      }
      setIsRecording(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-white flex flex-col md:flex-row font-sans ${isCinemaMode ? 'overflow-hidden' : ''}`}>
      
      <audio ref={audioRef} src={musicUrl} loop crossOrigin="anonymous" />

      {/* Sidebar - Hidden in Cinema Mode */}
      <div className={`w-full md:w-80 bg-slate-900 border-r border-slate-800 p-6 flex flex-col shrink-0 z-50 h-auto md:h-screen overflow-y-auto transition-all duration-500 ${isCinemaMode ? '-ml-80 opacity-0' : ''}`}>
        <div className="flex items-center gap-3 mb-8">
          <BrandIcon className="w-10 h-10 rounded-lg shrink-0" iconSize={20} />
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">RTO Buddy</h1>
            <p className="text-xs text-slate-500">Video Studio</p>
          </div>
        </div>

        <div className="flex bg-slate-800 p-1 rounded-lg mb-6 text-xs font-bold">
           <button 
             onClick={() => setShowRemotion(false)}
             className={`flex-1 py-2 rounded-md transition-all ${!showRemotion ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
           >
             Templates
           </button>
           <button 
             onClick={() => setShowRemotion(true)}
             className={`flex-1 py-2 rounded-md transition-all ${showRemotion ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
           >
             Export Code
           </button>
        </div>

        {!showRemotion ? (
          <>
            <div className="space-y-3 mb-8">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Select Campaign</p>
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleTemplateChange(t.id)}
                  disabled={isRecording}
                  className={`w-full text-left p-3 rounded-xl transition-all border ${
                    activeTemplate === t.id 
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.1)]' 
                      : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400 border-transparent hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    {t.icon}
                    <span className="font-bold text-sm">{t.name}</span>
                  </div>
                  <p className="text-xs opacity-70 ml-7">{t.desc}</p>
                </button>
              ))}
            </div>

            <div className="mb-6 bg-indigo-900/20 border border-indigo-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <Mic className="w-3 h-3" />
                  Voiceover Script (Hindi)
                </div>
                <button 
                  onClick={copyScript}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-indigo-300" />}
                </button>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg text-[11px] leading-relaxed text-slate-300 italic border border-white/5 font-mono">
                "{VOICEOVER_SCRIPTS[activeTemplate]}"
              </div>
            </div>

            <div className="mb-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <div className="flex items-center gap-2 mb-3 text-sm font-bold text-slate-300">
                <Music className="w-4 h-4 text-cyan-400" />
                Audio Source
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => musicInputRef.current?.click()}
                  disabled={isRecording}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs py-3 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 font-bold shadow-lg shadow-indigo-900/20"
                >
                  <Upload className="w-3 h-3" />
                  Upload Voiceover File
                </button>
                {isCustomMusic && (
                  <button 
                    onClick={revertMusic}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-xs py-2 px-3 rounded-lg transition-colors text-slate-400"
                  >
                    Revert to Background Music
                  </button>
                )}
              </div>
              <input 
                type="file" 
                accept="audio/*" 
                className="hidden" 
                ref={musicInputRef}
                onChange={handleMusicUpload}
              />
            </div>
            
            <div className="mt-auto pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Keyboard className="w-3 h-3" />
                <span>Shortcuts</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <span className="bg-slate-800 p-1 rounded">Space: Play/Pause</span>
                <span className="bg-slate-800 p-1 rounded">F: Cinema Mode</span>
              </div>
            </div>
          </>
        ) : (
          <RemotionPanel activeTemplate={activeTemplate} />
        )}
      </div>

      {/* Main Stage */}
      <div className={`flex-1 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black flex flex-col items-center justify-center p-4 md:p-8 relative transition-all duration-500 ${isCinemaMode ? 'fixed inset-0 z-[100] bg-black' : ''}`}>
        
        {/* Cinema Mode Toggle */}
        <button 
          onClick={() => setIsCinemaMode(!isCinemaMode)}
          className="absolute top-6 right-6 z-50 p-2 bg-slate-800 text-slate-400 rounded-full hover:bg-slate-700 hover:text-white transition-colors"
          title={isCinemaMode ? "Exit Cinema Mode (F)" : "Enter Cinema Mode (F)"}
        >
           {isCinemaMode ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
        </button>

        {/* Playback Controls */}
        <div className={`mb-8 flex flex-col items-center gap-4 z-10 w-full max-w-md transition-all duration-500 ${isCinemaMode ? 'opacity-0 hover:opacity-100' : ''}`}>
          <div className="flex items-center gap-4">
            {!isRecording && !isCinemaMode && (
              <button 
                onClick={handleStartRecording}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold shadow-lg shadow-red-900/40 transition-all active:scale-95"
              >
                <FileVideo className="w-5 h-5" />
                Record & Save
              </button>
            )}
            
            {!isCinemaMode && (
               <button 
                onClick={() => setIsCinemaMode(true)}
                className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-bold border border-slate-700 transition-all active:scale-95"
               >
                 <Maximize2 className="w-4 h-4" />
                 Cinema Mode
               </button>
            )}

            <button 
              onClick={handlePlay}
              disabled={isRecording}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full font-bold shadow-[0_0_40px_rgba(6,182,212,0.4)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-current" />
              {isCinemaMode ? "Play Video" : "Preview"}
            </button>
          </div>

          {!isRecording && !isCinemaMode && (
            <p className="text-[10px] text-slate-500 bg-slate-900/50 px-3 py-1 rounded-full border border-slate-800">
               ⚠️ For best results, use <strong>Google Chrome</strong> on Desktop.
            </p>
          )}

          {isRecording && (
            <div className="w-full space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-bold uppercase tracking-widest">
                <span>Recording...</span>
                <span>{Math.round(recProgress)}%</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-red-500"
                  style={{ width: `${recProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 text-center">Do not switch tabs while recording</p>
            </div>
          )}
        </div>
        
        {/* Cinema Mode Tip Overlay */}
        <AnimatePresence>
          {showCinemaTip && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-24 z-[110] bg-slate-800/90 text-white px-6 py-3 rounded-full shadow-2xl backdrop-blur flex items-center gap-3 border border-slate-700"
            >
              <div className="bg-cyan-500 p-1 rounded text-xs font-bold text-slate-900">PRO TIP</div>
              <div className="text-sm">
                Press <span className="font-bold text-cyan-400 mx-1">Win + Alt + R</span> to record perfect 60fps video!
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Phone Frame */}
        <motion.div 
          layout
          className={`relative bg-black rounded-[2.5rem] shadow-2xl border-[8px] border-slate-800 ring-1 ring-white/10 ${isCinemaMode ? 'scale-[1.2]' : ''}`}
          style={{ width: PHONESIZE.width, height: PHONESIZE.height }}
        >
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-800 rounded-b-xl z-50 flex items-center justify-center">
             <div className="w-16 h-1.5 bg-slate-900 rounded-full opacity-50"></div>
          </div>
          
          {/* Canvas */}
          <div className="w-full h-full rounded-[2rem] overflow-hidden bg-slate-900 relative">
            <AnimatePresence mode="wait">
              {activeTemplate === 'speed' && <VideoSpeed key={`speed-${playbackKey}`} />}
              {activeTemplate === 'privacy' && <VideoPrivacy key={`privacy-${playbackKey}`} />}
              {activeTemplate === 'roi' && <VideoROI key={`roi-${playbackKey}`} />}
              {activeTemplate === 'trust' && <VideoTrust key={`trust-${playbackKey}`} />}
              {activeTemplate === 'staff' && <VideoStaff key={`staff-${playbackKey}`} />}
              {activeTemplate === 'staff_chaos' && <VideoStaffChaos key={`staff_chaos-${playbackKey}`} />}
              {activeTemplate === 'owner_math' && <VideoOwnerMath key={`owner_math-${playbackKey}`} />}
              {activeTemplate === 'dealer_profits' && <VideoDealerProfits key={`dealer_profits-${playbackKey}`} />}
              {activeTemplate === 'trial' && <VideoTrial key={`trial-${playbackKey}`} />}
              {activeTemplate === 'hidden_costs' && <VideoHiddenCosts key={`hidden_costs-${playbackKey}`} />}
            </AnimatePresence>
          </div>
        </motion.div>
        
        {!isCinemaMode && (
          <div className="mt-8 text-center text-slate-500 text-xs font-mono">
            <p>1080x1920 (9:16) • RTO Buddy Studio • Safari Supported</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
