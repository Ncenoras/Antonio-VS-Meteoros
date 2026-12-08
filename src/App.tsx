import { useCallback, useEffect, useRef, useState } from 'react';
import { CodexModal } from './components/CodexModal';
import { GameHUD } from './components/GameHUD';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { UpgradeCardModal } from './components/UpgradeCardModal';
import { soundEngine } from './game/audio';
import { rollSpecialCards, rollUpgradeCards } from './game/cards';
import { GameEngine } from './game/engine';
import { renderGame, renderTitleScene } from './game/renderer';
import { GameSettings, loadSettings, saveSettings } from './game/settings';
import {
  loadCoins,
  loadPermanentUpgrades,
  PermanentUpgradeDef,
  PermanentUpgradeLevels,
  saveCoins,
  savePermanentUpgrades,
} from './game/shop';
import { CardDefinition, GameState, HudSnapshot, RunSummary } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const gameStateRef = useRef<GameState>('TITLE_MENU');

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const settingsOpenRef = useRef<boolean>(false);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [cardChoices, setCardChoices] = useState<CardDefinition[]>([]);
  const [cardModalMode, setCardModalMode] = useState<'level_up' | 'shooting_star'>(
    'level_up'
  );
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [fpsDisplay, setFpsDisplay] = useState<number>(60);

  const [coins, setCoins] = useState<number>(() => loadCoins());
  const [rerollCost, setRerollCost] = useState<number>(0);
  const [permanentUpgrades, setPermanentUpgrades] =
    useState<PermanentUpgradeLevels>(() => loadPermanentUpgrades());
  const permanentUpgradesRef = useRef<PermanentUpgradeLevels>(permanentUpgrades);

  const [settings, setSettings] = useState<GameSettings>(() => {
    const loaded = loadSettings();
    soundEngine.applySettings(loaded);
    return loaded;
  });
  const settingsRef = useRef<GameSettings>(settings);

  useEffect(() => {
    permanentUpgradesRef.current = permanentUpgrades;
  }, [permanentUpgrades]);

  useEffect(() => {
    settingsOpenRef.current = settingsOpen;
  }, [settingsOpen]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    settingsRef.current = next;
    saveSettings(next);
    soundEngine.applySettings(next);
    if (engineRef.current) {
      engineRef.current.screenShakeEnabled = next.screenShake;
    }
  }, []);

  const updateGameState = useCallback((next: GameState) => {
    gameStateRef.current = next;
    setGameState(next);
  }, []);

  const handleSelectCard = useCallback(
    (card: CardDefinition) => {
      const engine = engineRef.current;
      if (!engine) return;

      card.apply(engine.stats, engine.player);
      engine.acquiredCards[card.id] = (engine.acquiredCards[card.id] || 0) + 1;
      engine.syncDrones();

      setHud(engine.getHudSnapshot());

      // Check if excess XP triggers another immediate level up
      if (engine.xp >= engine.xpToNext) {
        engine.xp -= engine.xpToNext;
        engine.level += 1;
        engine.xpToNext = Math.round(engine.xpToNext * 1.28 + 18);
        soundEngine.playLevelUp();
        setCardModalMode('level_up');
        setRerollCost(engine.getNextRerollCost());
        setCardChoices(rollUpgradeCards(engine.stats));
        setHud(engine.getHudSnapshot());
        return;
      }

      updateGameState('PLAYING');
    },
    [updateGameState]
  );

  const handleRerollCards = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const cost = engine.getNextRerollCost();
    if (cost > 0 && coins < cost) return;

    if (cost > 0) {
      const nextCoins = coins - cost;
      setCoins(nextCoins);
      saveCoins(nextCoins);
    }

    engine.rerollsUsed += 1;
    setRerollCost(engine.getNextRerollCost());
    soundEngine.playReroll();

    const prevKey = cardChoices.map((c) => c.id).join(',');
    let nextCards = rollUpgradeCards(engine.stats);
    if (nextCards.map((c) => c.id).join(',') === prevKey) {
      nextCards = rollUpgradeCards(engine.stats);
    }
    setCardChoices(nextCards);
  }, [cardChoices, coins]);

  const startNewRun = useCallback(() => {
    soundEngine.unlock();
    const engine = engineRef.current;
    if (!engine) return;
    engine.screenShakeEnabled = settingsRef.current.screenShake;
    engine.reset(
      window.innerWidth,
      window.innerHeight,
      permanentUpgradesRef.current
    );
    setRunSummary(null);
    setCardChoices([]);
    setRerollCost(0);
    setHud(engine.getHudSnapshot());
    updateGameState('PLAYING');
  }, [updateGameState]);

  const handleExitToMenuFromPause = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      const { totalCoins } = engine.awardCurrentRunCoins(false);
      setCoins(totalCoins);
    }
    updateGameState('TITLE_MENU');
  }, [updateGameState]);

  const handleBuyUpgrade = useCallback(
    (upgrade: PermanentUpgradeDef) => {
      soundEngine.unlock();
      const currentLevel = permanentUpgrades[upgrade.id] || 0;
      if (currentLevel >= upgrade.maxLevel) return;
      const cost = upgrade.costs[currentLevel];
      if (coins < cost) return;

      const nextCoins = coins - cost;
      const nextUpgrades: PermanentUpgradeLevels = {
        ...permanentUpgrades,
        [upgrade.id]: currentLevel + 1,
      };

      setCoins(nextCoins);
      setPermanentUpgrades(nextUpgrades);
      saveCoins(nextCoins);
      savePermanentUpgrades(nextUpgrades);
      soundEngine.playPurchase();
    },
    [coins, permanentUpgrades]
  );

  // Global UI button click sound
  useEffect(() => {
    const handleGlobalButtonClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const btn = target.closest('button:not(:disabled)');
      if (btn) {
        soundEngine.unlock();
        soundEngine.playUiClick();
      }
    };

    window.addEventListener('click', handleGlobalButtonClick, true);
    return () =>
      window.removeEventListener('click', handleGlobalButtonClick, true);
  }, []);

  // Initialize Engine, Canvas resize, and Main Loop (with Max FPS & FPS counter)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = new GameEngine(window.innerWidth, window.innerHeight);
    engine.screenShakeEnabled = settingsRef.current.screenShake;
    engineRef.current = engine;

    engine.onLevelUp = () => {
      setCardModalMode('level_up');
      setRerollCost(engine.getNextRerollCost());
      setCardChoices(rollUpgradeCards(engine.stats));
      setHud(engine.getHudSnapshot());
      updateGameState('LEVEL_UP');
    };

    engine.onShootingStarReward = () => {
      setCardModalMode('shooting_star');
      setCardChoices(rollSpecialCards());
      setHud(engine.getHudSnapshot());
      updateGameState('LEVEL_UP');
    };

    engine.onGameOver = (summary) => {
      setRunSummary(summary);
      setCoins(summary.totalCoins);
      setHud(engine.getHudSnapshot());
      updateGameState('GAME_OVER');
    };

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(w, h);
    };

    handleResize();
    setHud(engine.getHudSnapshot());
    window.addEventListener('resize', handleResize);

    let lastLogicTime = performance.now();
    let lastRenderTime = performance.now();
    let hudSyncAccum = 0;
    let fpsFrames = 0;
    let fpsWindowStart = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);

      const curSettings = settingsRef.current;
      if (curSettings.maxFpsEnabled) {
        const minFrameMs = 1000 / curSettings.maxFps;
        if (now - lastRenderTime < minFrameMs - 0.8) {
          return;
        }
      }
      lastRenderTime = now;

      const dt = (now - lastLogicTime) / 1000;
      lastLogicTime = now;

      if (curSettings.showFps) {
        fpsFrames += 1;
        const elapsed = now - fpsWindowStart;
        if (elapsed >= 400) {
          setFpsDisplay(Math.round((fpsFrames * 1000) / elapsed));
          fpsFrames = 0;
          fpsWindowStart = now;
        }
      }

      const currentState = gameStateRef.current;
      if (currentState === 'PLAYING' && !settingsOpenRef.current) {
        engine.update(dt);
        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.05) {
          hudSyncAccum = 0;
          setHud(engine.getHudSnapshot());
        }
        renderGame(ctx, engine.getRenderData(true));
      } else if (
        currentState === 'TITLE_MENU' ||
        currentState === 'SHOP' ||
        currentState === 'CODEX'
      ) {
        engine.time += Math.min(dt, 0.05);
        renderTitleScene(
          ctx,
          engine.width,
          engine.height,
          engine.time,
          engine.stars
        );
      } else {
        renderGame(ctx, engine.getRenderData(false));
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [updateGameState]);

  // Keyboard & Mouse Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (settingsOpenRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setSettingsOpen(false);
        }
        return;
      }

      const state = gameStateRef.current;

      if (state === 'PLAYING') {
        if (e.code === 'Space') {
          e.preventDefault();
          soundEngine.unlock();
          engineRef.current?.jump();
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          updateGameState('PAUSED');
        }
      } else if (state === 'PAUSED') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          updateGameState('PLAYING');
        }
      } else if (state === 'SHOP' || state === 'CODEX') {
        if (e.code === 'Escape') {
          e.preventDefault();
          updateGameState('TITLE_MENU');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cardChoices, handleSelectCard, updateGameState]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING' || settingsOpenRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    engineRef.current?.setMouseX(e.clientX - rect.left);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING' || settingsOpenRef.current) return;
    if (e.button === 0) {
      soundEngine.unlock();
      engineRef.current?.jump();
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING' || settingsOpenRef.current) return;
    if (e.touches.length > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      engineRef.current?.setMouseX(e.touches[0].clientX - rect.left);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING' || settingsOpenRef.current) return;
    if (e.touches.length > 0) {
      soundEngine.unlock();
      const rect = e.currentTarget.getBoundingClientRect();
      engineRef.current?.setMouseX(e.touches[0].clientX - rect.left);
      engineRef.current?.jump();
    }
  };

  const showGameplayHud =
    gameState !== 'TITLE_MENU' &&
    gameState !== 'SHOP' &&
    gameState !== 'CODEX' &&
    hud !== null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#05060f]">
      <canvas
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseDown={handleCanvasMouseDown}
        onTouchMove={handleTouchMove}
        onTouchStart={handleTouchStart}
        className={`block w-full h-full touch-none ${
          gameState === 'PLAYING' ? 'cursor-crosshair' : 'cursor-default'
        }`}
      />

      {showGameplayHud && (
        <GameHUD
          hud={hud}
          onPause={() =>
            updateGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED')
          }
        />
      )}

      {gameState === 'TITLE_MENU' && (
        <TitleScreen
          onPlay={startNewRun}
          onOpenShop={() => updateGameState('SHOP')}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenCodex={() => updateGameState('CODEX')}
        />
      )}

      {gameState === 'SHOP' && (
        <ShopModal
          coins={coins}
          upgradeLevels={permanentUpgrades}
          onBuy={handleBuyUpgrade}
          onBack={() => updateGameState('TITLE_MENU')}
        />
      )}

      {gameState === 'CODEX' && (
        <CodexModal onClose={() => updateGameState('TITLE_MENU')} />
      )}

      {gameState === 'LEVEL_UP' && hud && (
        <UpgradeCardModal
          mode={cardModalMode}
          level={hud.level}
          cards={cardChoices}
          acquiredCards={hud.acquiredCards}
          coins={coins}
          rerollCost={rerollCost}
          onReroll={handleRerollCards}
          onSelect={handleSelectCard}
        />
      )}

      {gameState === 'PAUSED' && hud && !settingsOpen && (
        <PauseModal
          wave={hud.wave}
          level={hud.level}
          stats={hud.stats}
          acquiredCards={hud.acquiredCards}
          onResume={() => updateGameState('PLAYING')}
          onRestart={startNewRun}
          onOpenSettings={() => setSettingsOpen(true)}
          onMainMenu={handleExitToMenuFromPause}
        />
      )}

      {gameState === 'GAME_OVER' && runSummary && (
        <GameOverModal
          summary={runSummary}
          onPlayAgain={startNewRun}
          onMainMenu={() => updateGameState('TITLE_MENU')}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onChangeSettings={handleUpdateSettings}
          onImportSuccess={({ coins: nextCoins, upgrades, settings: nextSettings }) => {
            setCoins(nextCoins);
            setPermanentUpgrades(upgrades);
            handleUpdateSettings(nextSettings);
          }}
          onWipeSave={() => {
            setCoins(0);
            setPermanentUpgrades({});
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {settings.showFps && (
        <div className="pointer-events-none fixed bottom-3 right-3 z-50 bg-slate-950/85 border border-slate-800 rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-bold text-emerald-400">
          {fpsDisplay} FPS
        </div>
      )}
    </div>
  );
}
