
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
  Briefcase
} from 'lucide-react';

// --- Types & Constants ---

type VideoTemplate = 'speed' | 'privacy' | 'roi' | 'trust' | 'staff' | 'trial';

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
  trial: 10000
};

// --- Audio Engine Setup ---

// We create a global audio context and graph to allow internal recording
const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;
let masterGain: GainNode | null = null;
let streamDestination: MediaStreamAudioDestinationNode | null = null;
let musicSource: MediaElementAudioSourceNode | null = null;

const initAudioGraph = (audioElement: HTMLAudioElement) => {
  if (!audioCtx || masterGain) return;

  // 1. Create Master Gain (Volume Control)
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 1.0;

  // 2. Create Stream Destination (For Recording)
  streamDestination = audioCtx.createMediaStreamDestination();

  // 3. Connect Music Element
  // Note: Element must have crossOrigin="anonymous"
  try {
    musicSource = audioCtx.createMediaElementSource(audioElement);
    musicSource.connect(masterGain);
  } catch (e) {
    console.warn("Could not connect audio element source", e);
  }

  // 4. Connect Master to Speakers AND Recorder
  masterGain.connect(audioCtx.destination);
  masterGain.connect(streamDestination);
};

// Helper to generate noise buffer for "Whoosh"
let noiseBuffer: AudioBuffer | null = null;
const getNoiseBuffer = () => {
  if (!audioCtx) return null;
  if (noiseBuffer) return noiseBuffer;
  const bufferSize = audioCtx.sampleRate * 2; // 2 seconds
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
};

const synth = {
  // Helper to connect synth nodes to our Master Gain instead of destination directly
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
    
    // Fundamental
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    synth.connectToMaster(gain1);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, t); // A5
    gain1.gain.setValueAtTime(0, t);
    gain1.gain.linearRampToValueAtTime(vol, t + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
    osc1.start(t);
    osc1.stop(t + 1.5);

    // Harmonic
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    synth.connectToMaster(gain2);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1760, t); // A6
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
  trial: "Vishwas karne se pehle istemal karein! RTO Buddy de raha hai poore 15 din ka FREE Trial. Aaj hi download karein aur farak dekhein. No credit card needed!"
};

// --- Vector Brand Icon Component ---
const BrandIcon: React.FC<{ className?: string, iconSize?: number }> = ({ className = "", iconSize = 24 }) => {
  return (
    <div className={`bg-cyan-500 text-white flex items-center justify-center shadow-sm ${className}`}>
      <Layers size={iconSize} strokeWidth={2.5} />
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

      {/* Phase 1: Problem */}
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

      {/* Phase 2: Solution */}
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

      {/* Phase 3: Brand/Trust */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 8.2, type: "spring" }}
        onAnimationStart={() => synth.playWhoosh()}
        className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-cyan-900"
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
          transition={{ delay: 8.8 }}
          onAnimationStart={() => synth.playSuccess()}
          className="flex items-center gap-2 mt-3 bg-white/10 px-4 py-1 rounded-full border border-white/20"
        >
           <span className="text-xl">🇮🇳</span>
           <span className="text-white font-semibold">Made in India</span>
        </motion.div>

        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 9 }}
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
    </div>
  );
};

const VideoPrivacy: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#0b141a] relative overflow-hidden flex flex-col font-sans">
      
      {/* WhatsApp Header */}
      <div className="h-16 bg-[#1f2c34] flex items-center px-4 gap-3 border-b border-slate-800 z-20 shrink-0">
        <BrandIcon className="w-10 h-10 rounded-full shrink-0" iconSize={20} />
        <div>
          <h3 className="text-white font-semibold">RTO Expert</h3>
          <p className="text-xs text-white/60">Online</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-4 relative flex flex-col gap-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-opacity-5 bg-repeat overflow-hidden">
        
        {/* Msg 1: User */}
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

        {/* Msg 2: RTO Expert - Warning */}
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

        {/* Msg 3: User Reaction */}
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

        {/* Floating Privacy Shield Animation */}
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
      
      {/* Title */}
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

      {/* Comparison: Manual */}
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

      {/* Comparison: RTO Buddy */}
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

       {/* Big Savings Reveal */}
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
    <div className="w-full h-full bg-white relative overflow-hidden flex flex-col items-center p-8 font-display text-slate-900">
       <motion.div 
         animate={{ rotate: 360 }}
         transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
         className="absolute top-[-150px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tr from-cyan-100 to-blue-50 rounded-[40%] blur-3xl opacity-60"
       />

       <motion.div
         initial={{ y: 20, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         transition={{ delay: 0.5 }}
         className="relative z-10 flex flex-col items-center mt-12"
       >
         <div className="w-3 h-32 flex items-center justify-center mb-6">
           <div className="w-28 h-28 rounded-[2.5rem] shadow-2xl overflow-hidden bg-white border-2 border-slate-100">
              <img src="https://chutney.pythonanywhere.com/static/full_logo.png" className="w-full h-full object-cover object-left" alt="RTO Buddy" />
           </div>
         </div>

         <motion.h1 
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 1 }}
           className="text-center text-3xl font-black leading-tight mb-2"
         >
           Aapke Documents <br/>
           <span className="text-cyan-600">Aapke Paas.</span>
         </motion.h1>
         
         <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "80px" }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="h-1.5 bg-cyan-500 rounded-full mb-8"
         />
       </motion.div>

       <div className="w-full space-y-4 relative z-10">
         {[
            { t: '100% Offline', i: <ShieldCheck size={20}/> }, 
            { t: 'Unlimited Files', i: <Zap size={20}/> }, 
            { t: 'Made in India 🇮🇳', i: <IndianRupee size={20}/> }
         ].map((item, i) => (
           <motion.div 
             key={item.t}
             initial={{ x: -30, opacity: 0 }}
             animate={{ x: 0, opacity: 1 }}
             transition={{ delay: 2.5 + (i * 0.4) }}
             onAnimationStart={() => synth.playPop()}
             className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-lg shadow-slate-200/50"
           >
             <div className="w-10 h-10 bg-cyan-50 rounded-full flex items-center justify-center text-cyan-600">
               {item.i}
             </div>
             <span className="font-bold text-lg text-slate-800">{item.t}</span>
           </motion.div>
         ))}
       </div>

       <motion.div 
         initial={{ scale: 0.9, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         transition={{ delay: 4.5 }}
         onAnimationStart={() => synth.playSuccess()}
         className="mt-auto mb-8 w-full"
       >
         <div className="bg-slate-900 text-white text-center py-4 rounded-xl font-bold text-xl shadow-2xl">
           rtobuddy.in
         </div>
         <div className="flex justify-center items-center gap-2 mt-4 opacity-50">
           <span className="text-[10px] text-slate-500">{VYKE_COPYRIGHT}</span>
         </div>
       </motion.div>
    </div>
  );
};

const VideoStaff: React.FC = () => {
  return (
    <div className="w-full h-full bg-slate-900 relative overflow-hidden flex flex-col font-display">
       {/* Background */}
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

          {/* Visualizing Waste */}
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


// --- Main Application ---

const App: React.FC = () => {
  const [activeTemplate, setActiveTemplate] = useState<VideoTemplate>('speed');
  const [playbackKey, setPlaybackKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recProgress, setRecProgress] = useState(0);
  const [musicUrl, setMusicUrl] = useState<string>('');
  const [isCustomMusic, setIsCustomMusic] = useState(false);
  const [copied, setCopied] = useState(false);
  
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
    { id: 'staff', name: 'Staff Efficiency', desc: 'For Dealers (Salary Saver)', icon: <Users className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.CORPORATE },
    { id: 'trial', name: '15-Day Free Trial', desc: 'The Hook (Offer)', icon: <CalendarCheck className="w-4 h-4" />, defaultMusic: MUSIC_TRACKS.HIGH_ENERGY },
  ];

  // Initialize Audio Graph once
  useEffect(() => {
    if (audioRef.current) {
      // Must set this BEFORE loading source
      audioRef.current.crossOrigin = "anonymous";
      
      // Delay initialization to wait for user interaction usually, but here we prep it.
      // We will actually connect it in handleStartRecording or handlePlay if not done.
      // Ideally we do it once.
      const init = () => initAudioGraph(audioRef.current!);
      // We can try to init immediately if allowed, or wait for first play.
      // Browsers are strict about AudioContext.
      window.addEventListener('click', init, { once: true });
      return () => window.removeEventListener('click', init);
    }
  }, []);

  // Update music when template changes
  useEffect(() => {
    if (!isCustomMusic) {
      const template = templates.find(t => t.id === activeTemplate);
      if (template) {
        setMusicUrl(template.defaultMusic);
      }
    }
  }, [activeTemplate, isCustomMusic]);

  // Set default volume via Audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.35; 
    }
  }, [musicUrl]);

  const handlePlay = () => {
    resumeAudioContext();
    // Ensure graph is init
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

  const handleStartRecording = async () => {
    // 1. Resume Audio Context
    resumeAudioContext();
    if (audioRef.current) initAudioGraph(audioRef.current);

    try {
      // 2. Get Video Stream (No Audio requested from tab to avoid Safari issues)
      // Safari requires user gesture for getDisplayMedia. This function is called by click.
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { 
          displaySurface: "browser",
          frameRate: 30
        },
        audio: false // IMPORTANT: We capture audio internally!
      });

      // 3. Combine with Internal Audio Stream
      // If streamDestination isn't ready (audio ctx failed), we just record video.
      const tracks = [
        ...screenStream.getVideoTracks(),
        ...(streamDestination ? streamDestination.stream.getAudioTracks() : [])
      ];
      
      const combinedStream = new MediaStream(tracks);

      // 4. Setup Recorder
      // Safari prefers video/mp4
      let mimeType = "video/webm";
      if (MediaRecorder.isTypeSupported("video/mp4")) {
        mimeType = "video/mp4";
      }

      const mediaRecorder = new MediaRecorder(combinedStream, { mimeType });
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `rto-buddy-${activeTemplate}.${mimeType === "video/mp4" ? "mp4" : "webm"}`;
        a.click();
        
        // Stop all tracks
        screenStream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
        setRecProgress(0);
      };

      // 5. Start Recording & Play Animation
      mediaRecorder.start();
      setIsRecording(true);
      
      // Reset and Play
      handleReset();
      setTimeout(() => {
         handlePlay();
         // Start Timer for Auto Stop
         const duration = TEMPLATE_DURATIONS[activeTemplate];
         const startTime = Date.now();
         
         const timer = setInterval(() => {
           const elapsed = Date.now() - startTime;
           const p = Math.min(100, (elapsed / duration) * 100);
           setRecProgress(p);
           
           if (elapsed >= duration) {
             clearInterval(timer);
             mediaRecorder.stop();
           }
         }, 100);
      }, 500);

    } catch (err: any) {
      if (err.name !== 'NotAllowedError') {
        console.error("Recording error:", err);
        alert("Recording failed. Please try again.");
      }
      setIsRecording(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col md:flex-row font-sans">
      
      {/* Audio Element: Background Music */}
      {/* crossorigin anonymous is crucial for WebAudio capture */}
      <audio ref={audioRef} src={musicUrl} loop crossOrigin="anonymous" />

      {/* Sidebar Controls */}
      <div className="w-full md:w-80 bg-slate-900 border-r border-slate-800 p-6 flex flex-col shrink-0 z-50 h-auto md:h-screen overflow-y-auto">
        <div className="flex items-center gap-3 mb-8">
          <BrandIcon className="w-10 h-10 rounded-lg shrink-0" iconSize={20} />
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">RTO Buddy</h1>
            <p className="text-xs text-slate-500">Video Studio</p>
          </div>
        </div>

        {/* Template Selector */}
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

        {/* Script Assistant */}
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

        {/* Audio Controls */}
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
      </div>

      {/* Main Stage */}
      <div className="flex-1 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black flex flex-col items-center justify-center p-4 md:p-8 relative">
        
        {/* Playback Controls */}
        <div className="mb-8 flex flex-col items-center gap-4 z-10 w-full max-w-md">
          <div className="flex items-center gap-4">
            {!isRecording ? (
              <button 
                onClick={handleStartRecording}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold shadow-lg shadow-red-900/40 transition-all active:scale-95"
              >
                <Download className="w-5 h-5" />
                Download Video
              </button>
            ) : (
              <div className="flex items-center gap-3 px-6 py-3 bg-slate-800 text-red-400 rounded-full font-bold border border-red-500/30 animate-pulse">
                <StopCircle className="w-5 h-5" />
                Recording...
              </div>
            )}

            <button 
              onClick={handlePlay}
              disabled={isRecording}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full font-bold shadow-[0_0_40px_rgba(6,182,212,0.4)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-current" />
              Preview
            </button>
          </div>

          {/* Recording Progress Bar */}
          {isRecording && (
            <div className="w-full space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-bold uppercase tracking-widest">
                <span>Generating Video...</span>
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

        {/* Phone Frame */}
        <div 
          className="relative bg-black rounded-[2.5rem] shadow-2xl border-[8px] border-slate-800 ring-1 ring-white/10"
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
              {activeTemplate === 'trial' && <VideoTrial key={`trial-${playbackKey}`} />}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="mt-8 text-center text-slate-500 text-xs font-mono">
           <p>1080x1920 (9:16) • RTO Buddy Studio • Safari Supported</p>
        </div>
      </div>
    </div>
  );
};

export default App;
