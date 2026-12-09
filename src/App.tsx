import { useCallback, useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { CodexModal } from './components/CodexModal';
import { FichaUnlockModal } from './components/FichaUnlockModal';
import { GameHUD } from './components/GameHUD';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { ScreenTransition } from './components/ScreenTransition';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { UpgradeCardModal } from './components/UpgradeCardModal';
import {
  AchievementDef,
  AchievementProgressState,
  loadAchievementState,
  recordAchievementShopPurchase,
  syncAchievementsFromSave,
} from './game/achievements';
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
import {
  CardDefinition,
  FichaDefinition,
  GameState,
  HudSnapshot,
  RunSummary,
} from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const gameStateRef = useRef<GameState>('TITLE_MENU');

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const settingsOpenRef = useRef<boolean>(false);
  const [achievementsOpen, setAchievementsOpen] = useState<boolean>(false);
  const achievementsOpenRef = useRef<boolean>(false);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [cardChoices, setCardChoices] = useState<CardDefinition[]>([]);
  const [cardModalMode, setCardModalMode] = useState<'level_up' | 'shooting_star'>(
    'level_up'
  );
  const [unlockedFichaModal, setUnlockedFichaModal] =
    useState<FichaDefinition | null>(null);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [fpsDisplay, setFpsDisplay] = useState<number>(60);

  const [coins, setCoins] = useState<number>(() => loadCoins());
  const [rerollCost, setRerollCost] = useState<number>(0);
  const seenLevelUpCardsRef = useRef<Set<string>>(new Set());
  const [permanentUpgrades, setPermanentUpgrades] =
    useState<PermanentUpgradeLevels>(() => loadPermanentUpgrades());
  const permanentUpgradesRef = useRef<PermanentUpgradeLevels>(permanentUpgrades);

  const [achievementState, setAchievementState] =
    useState<AchievementProgressState>(() => {
      syncAchievementsFromSave(loadCoins(), loadPermanentUpgrades());
      return loadAchievementState();
    });
  const [achievementToastQueue, setAchievementToastQueue] = useState<
    AchievementDef[]
  >([]);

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

  useEffect(() => {
    achievementsOpenRef.current = achievementsOpen;
  }, [achievementsOpen]);

  const enqueueUnlockedAchievements = useCallback(
    (unlocked: AchievementDef[]) => {
      setAchievementState(loadAchievementState());
      if (unlocked.length === 0) return;
      setAchievementToastQueue((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const fresh = unlocked.filter((a) => !existingIds.has(a.id));
        return fresh.length > 0 ? [...prev, ...fresh] : prev;
      });
    },
    []
  );

  const activeAchievementToast = achievementToastQueue[0] ?? null;

  useEffect(() => {
    if (!activeAchievementToast) return;
    soundEngine.playAchievementUnlock();
    const timer = window.setTimeout(() => {
      setAchievementToastQueue((prev) => prev.slice(1));
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [activeAchievementToast]);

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
    (card: CardDefinition, powerMultiplier = 1) => {
      const engine = engineRef.current;
      if (!engine) return;

      const unlockedFicha = engine.applyCardChoice(
        card,
        cardModalMode,
        powerMultiplier
      );
      setHud(engine.getHudSnapshot());

      if (unlockedFicha) {
        setUnlockedFichaModal(unlockedFicha);
        updateGameState('FICHA_UNLOCK');
        return;
      }

      // Check if excess XP triggers another immediate level up
      if (engine.tryTriggerLevelUp()) {
        const nextChoices = rollUpgradeCards(
          engine.stats,
          engine.nextUpgradeRareBonus,
          engine.nextUpgradeEpicBonus
        );
        seenLevelUpCardsRef.current = new Set(nextChoices.map((c) => c.id));
        setCardModalMode('level_up');
        setRerollCost(engine.getNextRerollCost());
        setCardChoices(nextChoices);
        setHud(engine.getHudSnapshot());
        return;
      }

      updateGameState('PLAYING');
    },
    [cardModalMode, updateGameState]
  );

  const handleContinueFromFichaUnlock = useCallback(() => {
    const engine = engineRef.current;
    setUnlockedFichaModal(null);
    if (!engine) {
      updateGameState('PLAYING');
      return;
    }

    if (engine.tryTriggerLevelUp()) {
      const nextChoices = rollUpgradeCards(
        engine.stats,
        engine.nextUpgradeRareBonus,
        engine.nextUpgradeEpicBonus
      );
      seenLevelUpCardsRef.current = new Set(nextChoices.map((c) => c.id));
      setCardModalMode('level_up');
      setRerollCost(engine.getNextRerollCost());
      setCardChoices(nextChoices);
      setHud(engine.getHudSnapshot());
      updateGameState('LEVEL_UP');
      return;
    }

    setHud(engine.getHudSnapshot());
    updateGameState('PLAYING');
  }, [updateGameState]);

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

    const prevHandIds = new Set(cardChoices.map((c) => c.id));
    prevHandIds.forEach((id) => seenLevelUpCardsRef.current.add(id));

    const nextCards = rollUpgradeCards(
      engine.stats,
      engine.nextUpgradeRareBonus,
      engine.nextUpgradeEpicBonus,
      seenLevelUpCardsRef.current,
      prevHandIds
    );

    const repeatedFromSession = nextCards.some((c) =>
      seenLevelUpCardsRef.current.has(c.id)
    );
    if (repeatedFromSession) {
      seenLevelUpCardsRef.current = new Set([
        ...prevHandIds,
        ...nextCards.map((c) => c.id),
      ]);
    } else {
      nextCards.forEach((c) => seenLevelUpCardsRef.current.add(c.id));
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
    seenLevelUpCardsRef.current = new Set();
    setCardChoices([]);
    setUnlockedFichaModal(null);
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
      enqueueUnlockedAchievements(
        recordAchievementShopPurchase(nextUpgrades, nextCoins)
      );
    },
    [coins, enqueueUnlockedAchievements, permanentUpgrades]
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
      const initialChoices = rollUpgradeCards(
        engine.stats,
        engine.nextUpgradeRareBonus,
        engine.nextUpgradeEpicBonus
      );
      seenLevelUpCardsRef.current = new Set(initialChoices.map((c) => c.id));
      setCardModalMode('level_up');
      setRerollCost(engine.getNextRerollCost());
      setCardChoices(initialChoices);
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

    engine.onAchievementsUnlocked = (unlocked) => {
      enqueueUnlockedAchievements(unlocked);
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
  }, [enqueueUnlockedAchievements, updateGameState]);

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

      if (achievementsOpenRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setAchievementsOpen(false);
        }
        return;
      }

      const state = gameStateRef.current;

      if (state === 'PLAYING') {
        if (e.code === 'Space') {
          e.preventDefault();
          if (e.repeat) return;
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

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        engineRef.current?.releaseJump();
      }
    };

    const handleWindowMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        engineRef.current?.releaseJump();
      }
    };

    const handleWindowBlur = () => {
      engineRef.current?.releaseJump();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mouseup', handleWindowMouseUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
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

  const handleTouchEnd = () => {
    engineRef.current?.releaseJump();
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
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className={`block w-full h-full touch-none ${
          gameState === 'PLAYING' ? 'cursor-crosshair' : 'cursor-default'
        }`}
      />

      <ScreenTransition
        show={showGameplayHud}
        variant="fade"
        exitDurationMs={220}
        zIndexClass="z-20"
        passThroughPointer
      >
        {hud && (
          <GameHUD
            hud={hud}
            onPause={() =>
              updateGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED')
            }
          />
        )}
      </ScreenTransition>

      <ScreenTransition
        show={gameState === 'TITLE_MENU'}
        variant="title"
        exitDurationMs={220}
        zIndexClass="z-20"
        passThroughPointer
      >
        <TitleScreen
          onPlay={startNewRun}
          onOpenShop={() => updateGameState('SHOP')}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenAchievements={() => {
            syncAchievementsFromSave(coins, permanentUpgrades);
            setAchievementState(loadAchievementState());
            setAchievementsOpen(true);
          }}
          onOpenCodex={() => updateGameState('CODEX')}
        />
      </ScreenTransition>

      <ScreenTransition
        show={gameState === 'SHOP'}
        variant="modal"
        exitDurationMs={210}
        zIndexClass="z-30"
      >
        <ShopModal
          coins={coins}
          upgradeLevels={permanentUpgrades}
          onBuy={handleBuyUpgrade}
          onBack={() => updateGameState('TITLE_MENU')}
        />
      </ScreenTransition>

      <ScreenTransition
        show={gameState === 'CODEX'}
        variant="glitch"
        exitDurationMs={240}
        zIndexClass="z-40"
      >
        <CodexModal onClose={() => updateGameState('TITLE_MENU')} />
      </ScreenTransition>

      {gameState === 'LEVEL_UP' && hud && (
        <UpgradeCardModal
          mode={cardModalMode}
          level={hud.level}
          hp={hud.hp}
          maxHp={hud.maxHp}
          cards={cardChoices}
          acquiredCards={hud.acquiredCards}
          acquiredFichas={hud.acquiredFichas}
          coins={coins}
          rerollCost={rerollCost}
          onReroll={handleRerollCards}
          onSelect={handleSelectCard}
        />
      )}

      {gameState === 'FICHA_UNLOCK' && unlockedFichaModal && (
        <FichaUnlockModal
          ficha={unlockedFichaModal}
          onContinue={handleContinueFromFichaUnlock}
        />
      )}

      <ScreenTransition
        show={gameState === 'PAUSED' && hud !== null && !settingsOpen}
        variant="modal"
        exitDurationMs={200}
        zIndexClass="z-30"
      >
        {hud && (
          <PauseModal
            wave={hud.wave}
            level={hud.level}
            stats={hud.stats}
            acquiredCards={hud.acquiredCards}
            acquiredFichas={hud.acquiredFichas}
            onResume={() => updateGameState('PLAYING')}
            onRestart={startNewRun}
            onOpenSettings={() => setSettingsOpen(true)}
            onMainMenu={handleExitToMenuFromPause}
          />
        )}
      </ScreenTransition>

      <ScreenTransition
        show={gameState === 'GAME_OVER' && runSummary !== null}
        variant="modal"
        exitDurationMs={210}
        zIndexClass="z-30"
      >
        {runSummary && (
          <GameOverModal
            summary={runSummary}
            onPlayAgain={startNewRun}
            onMainMenu={() => updateGameState('TITLE_MENU')}
          />
        )}
      </ScreenTransition>

      <ScreenTransition
        show={achievementsOpen}
        variant="modal"
        exitDurationMs={200}
        zIndexClass="z-40"
      >
        <AchievementsModal
          achievementState={achievementState}
          coins={coins}
          upgradeLevels={permanentUpgrades}
          onClose={() => setAchievementsOpen(false)}
        />
      </ScreenTransition>

      <ScreenTransition
        show={settingsOpen}
        variant="modal"
        exitDurationMs={200}
        zIndexClass="z-50"
      >
        <SettingsModal
          settings={settings}
          onChangeSettings={handleUpdateSettings}
          onImportSuccess={({ coins: nextCoins, upgrades, settings: nextSettings }) => {
            setCoins(nextCoins);
            setPermanentUpgrades(upgrades);
            setAchievementState(loadAchievementState());
            handleUpdateSettings(nextSettings);
          }}
          onWipeSave={() => {
            setCoins(0);
            setPermanentUpgrades({});
            setAchievementState(loadAchievementState());
          }}
          onClose={() => setSettingsOpen(false)}
        />
      </ScreenTransition>

      {activeAchievementToast && (
        <div
          key={activeAchievementToast.id}
          className="pointer-events-none fixed bottom-5 left-5 sm:bottom-6 sm:left-6 z-50 max-w-xs sm:max-w-sm animate-achievement-toast"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3 rounded-xl bg-slate-950/95 border border-amber-400/60 px-4 py-3 shadow-[0_10px_30px_rgba(245,158,11,0.22)] backdrop-blur-md">
            <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-300 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-mono-tabular text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                Conquista Desbloqueada
              </div>
              <div className="font-display text-sm font-bold text-slate-50 truncate">
                {activeAchievementToast.name}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {activeAchievementToast.description}
              </div>
            </div>
          </div>
        </div>
      )}

      {settings.showFps && (
        <div className="pointer-events-none fixed bottom-3 right-3 z-50 bg-slate-950/85 border border-slate-800 rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-bold text-emerald-400">
          {fpsDisplay} FPS
        </div>
      )}
    </div>
  );
}
