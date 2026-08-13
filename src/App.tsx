import { useState, useRef } from 'react';
import { Agentation } from 'agentation';
import { Dynamic3DBackground } from './components/Dynamic3DBackground';
import { FormatTabs } from './components/FormatTabs';
import { CardForm } from './components/CardForm';
import { CanvasStudio } from './components/CanvasStudio';
import { ActionToolbar } from './components/ActionToolbar';
import { ToastMessage, ToastStack } from './components/Toast';
import { CardData, CustomizerOptions, RenderFormat } from './engine/types';
import { Heart, Sparkles } from 'lucide-react';

export function App() {
  const studioRef = useRef<HTMLDivElement>(null);

  const [format, setFormat] = useState<RenderFormat>('card');
  const [userImage, setUserImage] = useState<HTMLImageElement | null>(null);

  const [cardData, setCardData] = useState<CardData>({
    name: 'ge',
    role: 'Product',
    teamName: 'htshs',
    builderId: 'HH-GOA-FM-7310',
    handle: '@ge_builder',
    title: 'Product Architect',
    photoEffect: 'duotone',
    zoom: 1.0,
    offsetX: 0,
    offsetY: 0,
    isFlipped: false,
  });

  const [options] = useState<CustomizerOptions>({
    showScanlines: true,
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: 'info' | 'success' | 'error') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const scrollToStudio = () => {
    studioRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#066436] text-[#FFFBE6] selection:bg-[#FFEE00] selection:text-[#060F08] font-['Space_Grotesk'] antialiased">
      {/* Front Section: Dynamic 3D Hacker House Goa Hero */}
      <Dynamic3DBackground onMakeMyIdClick={scrollToStudio} />

      {/* Main Interactive Studio Container */}
      <main ref={studioRef} className="max-w-6xl mx-auto px-4 py-16">
        {/* Format Selector Pill Tabs */}
        <FormatTabs currentFormat={format} onFormatChange={setFormat} />

        {/* Studio Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mt-8">
          {/* Left Column: Live Interactive Canvas Preview */}
          <div className="lg:col-span-6 sticky top-8 flex flex-col items-center">
            <CanvasStudio
              format={format}
              userImage={userImage}
              cardData={cardData}
              options={options}
              onCardDataChange={(updated) => setCardData((prev) => ({ ...prev, ...updated }))}
            />

            <ActionToolbar format={format} onToast={addToast} />
          </div>

          {/* Right Column: Control Form Panel */}
          <div className="lg:col-span-6 bg-[#044A27]/80 p-6 sm:p-8 rounded-3xl border-2 border-[#FFEE00]/30 shadow-2xl backdrop-blur-md">
            <CardForm
              cardData={cardData}
              onChange={(updated) => setCardData((prev) => ({ ...prev, ...updated }))}
              userImage={userImage}
              onImageSelected={(img) => setUserImage(img)}
              onToast={addToast}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-[#FFEE00]/30 py-10 px-4 text-center text-xs text-[#FFFBE6]/80 bg-[#044A27]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className="w-4 h-4 text-[#FFEE00]" />
            <span className="text-white">HACKER HOUSE GOA 2026</span>
            <span>· GOA, INDIA</span>
          </div>
          <p className="flex items-center gap-1 font-bold">
            Built with <Heart className="w-4 h-4 text-[#FF007F] fill-[#FF007F]" /> for Goa Hackers. Tag <strong className="text-[#FFEE00]">#FRAMEINGOA</strong> on X!
          </p>
        </div>
      </footer>

      {/* Toast Stack */}
      <ToastStack toasts={toasts} onDismiss={removeToast} />

      {/* Agentation Annotation Tool for AI Agents (Dev-only) */}
      {import.meta.env.DEV && (
        <Agentation
          endpoint="http://localhost:4747"
          onSessionCreated={(sessionId) => {
            console.log('Agentation session started:', sessionId);
          }}
        />
      )}
    </div>
  );
}
