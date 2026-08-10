import React, { useState, useEffect } from 'react';
import { WardrobeItem, StylePersona } from '../types';
import { getStylePersonaAI } from '../services/api';
import { Sparkles, UserCheck, Palette, Award, ShieldCheck, RefreshCw, Plus, CheckCircle2, Shirt, ArrowUpRight, Share2 } from 'lucide-react';

interface StylePersonaViewProps {
  wardrobe: WardrobeItem[];
  persona?: StylePersona;
  onSavePersona: (persona: StylePersona) => void;
}

export const StylePersonaView: React.FC<StylePersonaViewProps> = ({
  wardrobe,
  persona,
  onSavePersona,
}) => {
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    // Auto-generate on first visit if not present
    if (!persona && wardrobe.length > 0 && !loadingAI) {
      handleGeneratePersona();
    }
  }, []);

  const handleGeneratePersona = async () => {
    if (wardrobe.length === 0) {
      alert('Please add clothes to your wardrobe first!');
      return;
    }
    setLoadingAI(true);
    try {
      const result = await getStylePersonaAI(wardrobe);
      onSavePersona(result);
    } catch (err: any) {
      alert(err.message || 'Failed to analyze style persona');
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Style DNA & Identity
            </span>
            <span className="text-xs text-stone-400">
              Based on {wardrobe.length} items in your closet
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
            Your Personal Style ID & Persona
          </h2>
          <p className="text-sm text-stone-400 mt-0.5">
            Gemini AI analyzes your silhouettes, color palettes, formality distribution, and favorite fabrics to articulate your signature style.
          </p>
        </div>

        <button
          onClick={handleGeneratePersona}
          disabled={loadingAI}
          className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white font-semibold rounded-xl border border-stone-700 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50"
        >
          {loadingAI ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing Style DNA...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>{persona ? 'Re-analyze My Style' : '✨ Tell Me My Style'}</span>
            </>
          )}
        </button>
      </div>

      {/* Loading state */}
      {loadingAI && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-16 text-center space-y-4">
          <RefreshCw className="w-8 h-8 animate-spin text-amber-400 mx-auto" />
          <h3 className="text-lg font-serif font-bold text-white">
            Gemini is analyzing your wardrobe collection...
          </h3>
          <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
            Evaluating color palettes, formality spectrums, garment textures, and style tags to determine your aesthetic archetype.
          </p>
        </div>
      )}

      {/* THE STYLE PERSONA PASSPORT CARD */}
      {!loadingAI && persona && (
        <div className="space-y-8">
          {/* Main Hero Persona Card */}
          <div className="bg-gradient-to-br from-stone-900 via-stone-900 to-stone-950 border border-amber-500/40 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-8 border-b border-stone-800">
              <div className="space-y-3 max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-mono uppercase font-bold tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Style Persona Archetype
                  </span>
                  <span className="text-xs text-stone-400 font-mono">
                    ID: #{wardrobe.length}PIECES-2026
                  </span>
                </div>
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
                  {persona.personaTitle}
                </h3>
                <p className="text-base sm:text-lg text-amber-400 font-medium italic">
                  "{persona.tagline}"
                </p>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed pt-2">
                  {persona.summary}
                </p>
              </div>

              {/* Aesthetic Badge */}
              <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 shrink-0 max-w-xs space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Primary Fashion School
                </span>
                <p className="text-sm font-bold text-stone-100">
                  {persona.primaryAesthetic}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-amber-400 pt-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>High Cohesion Wardrobe</span>
                </div>
              </div>
            </div>

            {/* COLOR PALETTE BREAKDOWN */}
            <div className="py-8 border-b border-stone-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>Your Signature Color Palette</span>
                </h4>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {persona.colorPalette.map((color, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-stone-950/70 border border-stone-800/80 flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="w-8 h-8 rounded-lg border border-white/20 shadow-inner"
                        style={{ backgroundColor: color.hexCode || '#4B5563' }}
                      />
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase bg-stone-900 text-stone-400">
                        {color.role}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white truncate">
                        {color.name}
                      </p>
                      <p className="text-[10px] font-mono text-stone-400">
                        {color.hexCode}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FORMALITY BREAKDOWN & SIGNATURE PIECES */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-8">
              {/* Formality Spectrum (5 cols) */}
              <div className="md:col-span-5 space-y-4">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Formality Spectrum
                </h4>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-stone-300 font-medium">Casual / Weekend</span>
                      <span className="text-amber-400 font-mono font-bold">
                        {persona.formalityBreakdown?.casualPct || 35}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-stone-950 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${persona.formalityBreakdown?.casualPct || 35}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-stone-300 font-medium">Smart-Casual / Work</span>
                      <span className="text-amber-400 font-mono font-bold">
                        {persona.formalityBreakdown?.smartCasualPct || 45}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-stone-950 overflow-hidden">
                      <div
                        className="h-full bg-amber-600 rounded-full"
                        style={{ width: `${persona.formalityBreakdown?.smartCasualPct || 45}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-stone-300 font-medium">Formal & Tailored</span>
                      <span className="text-amber-400 font-mono font-bold">
                        {persona.formalityBreakdown?.formalPct || 20}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-stone-950 overflow-hidden">
                      <div
                        className="h-full bg-yellow-600 rounded-full"
                        style={{ width: `${persona.formalityBreakdown?.formalPct || 20}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Signature Pieces & Style Strengths (7 cols) */}
              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Signature Wardrobe Pieces
                  </h4>
                  <ul className="space-y-2">
                    {persona.signaturePieces.map((piece, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-950/60 border border-stone-800 text-xs text-stone-200"
                      >
                        <Shirt className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="font-medium">{piece}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Your Style Strengths
                  </h4>
                  <ul className="space-y-2">
                    {persona.styleStrengths.map((strength, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 p-2.5 rounded-xl bg-stone-950/60 border border-stone-800 text-xs text-stone-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* RECOMMENDATIONS TO ELEVATE YOUR WARDROBE */}
          {persona.recommendedAdditions &&
            persona.recommendedAdditions.length > 0 && (
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                      AI Wardrobe Optimizer
                    </span>
                    <h3 className="text-lg font-serif font-bold text-white mt-0.5">
                      What Missing Staple Would Elevate Your Style?
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {persona.recommendedAdditions.map((rec, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-stone-950/80 border border-stone-800/80 flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                        <Plus className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-stone-100">
                          Add: {rec.itemType}
                        </h4>
                        <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      )}

      {!loadingAI && !persona && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-12 text-center space-y-4">
          <UserCheck className="w-12 h-12 text-amber-400 mx-auto" />
          <h3 className="text-lg font-semibold text-white">
            Discover your Style ID
          </h3>
          <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
            Click the button below to let Gemini analyze your entire wardrobe and generate your personal Style Persona!
          </p>
          <button
            onClick={handleGeneratePersona}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl shadow-md text-sm transition-all"
          >
            ✨ Generate My Style Persona
          </button>
        </div>
      )}
    </div>
  );
};
