import React, { useState, useEffect } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import TopBar from './TopBar';
import TargetWord from './TargetWord';
import LetterBlocks from './LetterBlocks';
import WelcomeScreen from './WelcomeScreen';
import ErrorScreen from './ErrorScreen';
import Celebration from '../Celebration/CelebrationWrapper';
import ResultsPanel from '../ResultsPanel/ResultsPanel';
import { preloadCoreAssets, preloadQuestionAssets } from '../utils/preloadAssets';
import './GameBoard.css';

const GameBoard: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const {
    state,
    currentWord,
    totalWords,
    placeTile,
    returnTile,
    clearSlots,
    restart,
    loadDemoMode,
    retryInit,
  } = useGameLogic();

  useEffect(() => {
    preloadCoreAssets();
  }, []);

  useEffect(() => {
    if (state.words.length > 0) {
      preloadQuestionAssets(state.words);
    }
  }, [state.words]);

  useEffect(() => {
    if (state.isLoading) {
      setHasStarted(false);
      setShowCelebration(false);
      setShowResults(false);
    }
  }, [state.isLoading]);

  // Trigger celebration on win
  useEffect(() => {
    if (state.phase === 'game-over' && !showResults && !showCelebration && !state.isLoading) {
      const totalAttempts = state.correctCount + (state.wrongCount || 0);
      const percentage = totalAttempts > 0 ? (state.correctCount / totalAttempts) * 100 : 0;
      
      if (percentage >= 50) {
        setShowCelebration(true);
      } else {
        setShowResults(true);
      }
    }
  }, [state.phase, showResults, showCelebration, state.correctCount, state.wrongCount, state.isLoading]);

  // Handle transition from Celebration to Results
  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    setShowResults(true);
  };

  const handleRetry = () => {
    setShowResults(false);
    setShowCelebration(false);
    restart();
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  };

  if (state.error || (!state.isLoading && !hasStarted && totalWords === 0)) {
    return (
      <ErrorScreen
        onExit={handleBack}
        description={
          state.error?.toLowerCase().includes('lessonid')
            ? 'لا يمكننا العثور على الدرس المطلوب. يرجى التأكد من الرابط أو العودة للرئيسية.'
            : (state.error || 'لا يمكننا العثور على هذه الصفحة. دعنا نذهب إلى مكان مألوف.')
        }
      />
    );
  }

  if (!hasStarted || state.isLoading) {
    return (
      <WelcomeScreen
        totalQuestions={totalWords}
        onStart={() => setHasStarted(true)}
        isLoading={state.isLoading}
        error={null}
        onExit={handleBack}
      />
    );
  }

  const finalScore = state.completedData ? state.completedData.score : state.score;
  const coinsEarned = state.completedData ? state.completedData.coins : (state.score * 2);

  return (
    <div className="gameboard">
      <Stars />
      
      {/* Top bar (moved outside game-frame) */}
      <TopBar
        currentIndex={state.currentIndex}
        totalWords={totalWords}
        score={state.score}
        elapsedSeconds={state.elapsedSeconds}
        onExit={handleBack}
      />

      <div className="game-frame">
        <div className="game-content">
          {/* Target word card */}
          <div className="target-section">
            <TargetWord
              hint={currentWord.hint}
              questionText={currentWord.questionText}
              imageUrl={currentWord.imageUrl}
              audioUrl={currentWord.audioUrl}
              correctAnswer={currentWord.word}
            />
          </div>

          {/* Letter tiles + slots */}
          <LetterBlocks
            tiles={state.tiles}
            slots={state.slots}
            checkResult={state.checkResult}
            phase={state.phase}
            onTileClick={placeTile}
            onSlotClick={returnTile}
            onClear={clearSlots}
          />
        </div>
      </div>

      {/* Submitting indicator */}
      {state.phase === 'submitting' && (
        <div className="submitting-overlay" aria-busy="true">
          <div className="submitting-spinner" />
        </div>
      )}

      {/* End Game Overlays */}
      <Celebration
        isVisible={showCelebration}
        onComplete={handleCelebrationComplete}
      />

      {showResults && (
        <ResultsPanel
          correctAnswers={state.correctCount}
          wrongAnswers={state.wrongCount || 0}
          coins={coinsEarned}
          onRetry={handleRetry}
          onBack={handleBack}
        />
      )}
    </div>
  );
};

/* ── Decorative stars background ─────────────────────────────────────────── */
const Stars: React.FC = () => (
  <div className="stars-container" aria-hidden>
    {Array.from({ length: 60 }, (_, i) => (
      <div
        key={i}
        className="star"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 40}%`,
          width: `${1 + Math.random() * 2.5}px`,
          height: `${1 + Math.random() * 2.5}px`,
          animationDelay: `${Math.random() * 4}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
        }}
      />
    ))}
  </div>
);

export default GameBoard;
