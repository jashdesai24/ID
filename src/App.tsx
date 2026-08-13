import { useState, useRef, useMemo } from 'react';
import { Agentation } from 'agentation';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ModeSelector, type GeneratorMode } from './components/Generator/ModeSelector';
import { PhotoUploader } from './components/Generator/PhotoUploader';
import { FormInputs } from './components/Generator/FormInputs';
import { LivePreview } from './components/Generator/LivePreview';
import { ResultModal } from './components/Generator/ResultModal';
import { useImageUpload } from './hooks/useImageUpload';
import { useShare } from './hooks/useShare';
import { renderCardToCanvas, type CardRenderOptions } from './utils/canvasRenderer';

export function App() {
  const generatorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<GeneratorMode>('portrait');
  const [name, setName] = useState<string>('Jash Desai');
  const [role, setRole] = useState<string>('Full Stack');
  const [teamName, setTeamName] = useState<string>('Build Ship Repeat');
  const [builderTitle, setBuilderTitle] = useState<string>('CODE WIZARD');
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [finalCanvas, setFinalCanvas] = useState<HTMLCanvasElement | null>(null);

  const {
    imageElement,
    imageUrl,
    pan,
    zoom,
    filter,
    isLoading,
    error,
    handleFileUpload,
    setPan,
    setZoom,
    setFilter,
    resetTransform,
    clearImage,
  } = useImageUpload();

  const { copiedToClipboard, downloadImage, shareToX, copyImageToClipboard } = useShare();

  const builderId = useMemo(() => {
    const roleCode = role.split(' ').map((w) => w[0]).join('').toUpperCase().substring(0, 2) || 'FS';
    return `HH-GOA-${roleCode}-1746`;
  }, [role]);

  const cardOptions: CardRenderOptions = useMemo(
    () => ({
      name,
      role,
      teamName,
      builderTitle,
      builderId,
      photoFilter: filter,
      imageElement,
      pan,
      zoom,
      mode,
    }),
    [name, role, teamName, builderTitle, builderId, filter, imageElement, pan, zoom, mode]
  );

  const scrollToGenerator = () => {
    generatorRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleGenerateFinalPass = async () => {
    try {
      const renderedCanvas = await renderCardToCanvas(cardOptions);
      setFinalCanvas(renderedCanvas);
      setShowResultModal(true);
    } catch (err) {
      console.error('Final canvas generation failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#044326] text-[#fcf8ec] flex flex-col font-sans selection:bg-[#ffe500] selection:text-[#044326]">
      {/* Top Header */}
      <Header onStartClick={scrollToGenerator} />

      {/* Main Hero Section */}
      <Hero onStartClick={scrollToGenerator} />

      {/* Generator Experience Workspace */}
      <main ref={generatorRef} className="max-w-7xl mx-auto w-full px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-block bg-[#ff007f] text-[#ffe500] font-mono-tech font-bold text-xs px-3 py-1 rounded-full mb-3 shadow-sm">
            ✦ BUILDER ID STUDIO ✦
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif-header font-black text-[#ffe500] tracking-tight uppercase">
            FRAME YOUR IDENTITY
          </h2>
          <p className="font-mono-tech text-xs sm:text-sm text-[#fcf8ec]/80 mt-2">
            Customize your pass details & preview live graphics in real time
          </p>
        </div>

        {/* 2-Column Responsive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: CONTROLS & INPUTS */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-6">
            <ModeSelector mode={mode} onModeChange={setMode} />

            <PhotoUploader
              imageUrl={imageUrl}
              isLoading={isLoading}
              error={error}
              zoom={zoom}
              filter={filter}
              onFileUpload={handleFileUpload}
              onZoomChange={setZoom}
              onFilterChange={setFilter}
              onReset={resetTransform}
              onClear={clearImage}
            />

            <FormInputs
              name={name}
              role={role}
              teamName={teamName}
              builderTitle={builderTitle}
              builderId={builderId}
              onNameChange={setName}
              onRoleChange={setRole}
              onTeamNameChange={setTeamName}
              onTitleChange={setBuilderTitle}
            />
          </div>

          {/* RIGHT COLUMN: LIVE CANVAS PREVIEW */}
          <div className="lg:col-span-6 xl:col-span-7 flex justify-center sticky top-24">
            <LivePreview
              options={cardOptions}
              mode={mode}
              onGenerateClick={handleGenerateFinalPass}
              onDownloadClick={(canvas) => downloadImage(canvas, `hhgoa-${mode}-2026.png`)}
              onShareClick={(canvas) => shareToX(canvas, { name, title: builderTitle, id: builderId, team: teamName })}
              onPanChange={setPan}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#ffe500]/20 bg-[#044326] py-8 px-4 text-center font-mono-tech text-xs text-[#fcf8ec]/60">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-3">
          <a href="https://hhgoa.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#ffe500]">
            HHGOA.COM
          </a>
          <span>•</span>
          <a href="https://x.com/247pmstudio" target="_blank" rel="noopener noreferrer" className="hover:text-[#ffe500]">
            @247PMSTUDIO
          </a>
          <span>•</span>
          <span className="text-[#ffe500] font-bold">#FRAMEINGOA</span>
        </div>
        <p>© 2026 Hacker House Goa. Built with ⚡ for 500 Elite Builders.</p>
      </footer>

      {/* Result Modal Screen */}
      {showResultModal && (
        <ResultModal
          canvas={finalCanvas}
          copiedToClipboard={copiedToClipboard}
          onDownload={() => finalCanvas && downloadImage(finalCanvas, `hhgoa-${mode}-2026.png`)}
          onShareToX={() => shareToX(finalCanvas, { name, title: builderTitle, id: builderId, team: teamName })}
          onCopyClipboard={() => finalCanvas && copyImageToClipboard(finalCanvas)}
          onClose={() => setShowResultModal(false)}
        />
      )}

      {/* Agentation Overlay for Dev Mode */}
      {import.meta.env.DEV && <Agentation endpoint="http://localhost:4747" />}
    </div>
  );
}

export default App;
