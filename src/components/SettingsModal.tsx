import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  HardDrive,
  Monitor,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  exportSaveString,
  GameSettings,
  importSaveString,
  wipeAllSaveData,
} from '../game/settings';
import { PermanentUpgradeLevels } from '../game/shop';
import { CustomSlider } from './CustomSlider';

interface SettingsModalProps {
  settings: GameSettings;
  onChangeSettings: (next: GameSettings) => void;
  onImportSuccess: (data: {
    coins: number;
    upgrades: PermanentUpgradeLevels;
    settings: GameSettings;
  }) => void;
  onWipeSave: () => void;
  onClose: () => void;
}

type SettingsTab = 'volume' | 'tela' | 'save';

export function SettingsModal({
  settings,
  onChangeSettings,
  onImportSuccess,
  onWipeSave,
  onClose,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('volume');
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
    steps?: string[];
  } | null>(null);
  const [wipeStep, setWipeStep] = useState<'idle' | 'confirm'>('idle');

  const update = (patch: Partial<GameSettings>) => {
    onChangeSettings({ ...settings, ...patch });
  };

  const handleDownloadSave = () => {
    const data = exportSaveString();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'antonio-vs-meteoros-save.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({
      type: 'success',
      text: 'Arquivo de save assinado baixado com sucesso.',
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 64_000) {
      setStatusMsg({
        type: 'error',
        text: 'Etapa 1/5 falhou: arquivo grande demais para ser um save válido.',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setStatusMsg({
          type: 'error',
          text: 'Não foi possível ler o arquivo selecionado.',
        });
        return;
      }

      const res = importSaveString(reader.result);
      if (!res.ok || !res.upgrades || !res.settings || res.coins === undefined) {
        setStatusMsg({
          type: 'error',
          text: res.error || 'Erro ao validar arquivo de save.',
          steps: res.verifiedSteps,
        });
        return;
      }

      onImportSuccess({
        coins: res.coins,
        upgrades: res.upgrades,
        settings: res.settings,
      });
      setStatusMsg({
        type: 'success',
        text: 'Save verificado e importado com sucesso!',
        steps: res.verifiedSteps,
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmWipe = () => {
    wipeAllSaveData();
    onWipeSave();
    setWipeStep('idle');
    setStatusMsg({
      type: 'success',
      text: 'Todos os dados do save foram apagados.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-heading"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-slate-900/95 border border-purple-500/35 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800 shrink-0">
          <h2
            id="settings-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-50"
          >
            Configurações
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            aria-label="Fechar configurações"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveTab('volume');
                setStatusMsg(null);
              }}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                activeTab === 'volume'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>Volume</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('tela');
                setStatusMsg(null);
              }}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                activeTab === 'tela'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Tela</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('save');
                setStatusMsg(null);
                setWipeStep('idle');
              }}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                activeTab === 'save'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <HardDrive className="w-4 h-4" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div key={activeTab} className="space-y-5 animate-tab-in">
          {activeTab === 'volume' && (
            <div className="space-y-4">
              <VolumeControlRow
                label="Volume geral"
                description="Controla o volume mestre de todo o jogo."
                value={settings.masterVolume}
                muted={settings.masterMuted}
                onVolumeChange={(v) => update({ masterVolume: v })}
                onToggleMute={() => update({ masterMuted: !settings.masterMuted })}
              />

              <VolumeControlRow
                label="Volume da música"
                description="Trilha sonora do menu, combate e batalhas contra chefes."
                value={settings.musicVolume}
                muted={settings.musicMuted}
                onVolumeChange={(v) => update({ musicVolume: v })}
                onToggleMute={() => update({ musicMuted: !settings.musicMuted })}
              />

              <VolumeControlRow
                label="Volume in game"
                description="Disparos laser, explosões, saltos e alertas de chefes."
                value={settings.sfxVolume}
                muted={settings.sfxMuted}
                onVolumeChange={(v) => update({ sfxVolume: v })}
                onToggleMute={() => update({ sfxMuted: !settings.sfxMuted })}
              />

              <VolumeControlRow
                label="Volume da UI"
                description="Cliques em botões, menus e compras na loja."
                value={settings.uiVolume}
                muted={settings.uiMuted}
                onVolumeChange={(v) => update({ uiVolume: v })}
                onToggleMute={() => update({ uiMuted: !settings.uiMuted })}
              />
            </div>
          )}

          {activeTab === 'tela' && (
            <div className="space-y-4">
              {/* Screen Shake */}
              <div className="flex items-center justify-between gap-4 bg-slate-950/75 border border-slate-800 rounded-xl p-4">
                <div>
                  <div className="text-sm font-semibold text-slate-100">
                    Screen Shake
                  </div>
                  <div className="text-xs text-slate-400">
                    Tremor de tela durante explosões e impactos na base.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => update({ screenShake: !settings.screenShake })}
                  className={`min-w-[104px] py-2 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    settings.screenShake
                      ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {settings.screenShake ? 'Ligado' : 'Desligado'}
                </button>
              </div>

              {/* FPS Maximo */}
              <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-100">
                      FPS máximo
                    </div>
                    <div className="text-xs text-slate-400">
                      Limita a taxa de quadros por segundo do jogo.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      update({ maxFpsEnabled: !settings.maxFpsEnabled })
                    }
                    className={`min-w-[104px] py-2 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      settings.maxFpsEnabled
                        ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {settings.maxFpsEnabled ? 'Ligado' : 'Desligado'}
                  </button>
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <CustomSlider
                    min={30}
                    max={240}
                    step={5}
                    value={settings.maxFps}
                    disabled={!settings.maxFpsEnabled}
                    accent="sky"
                    ariaLabel="Limite máximo de FPS"
                    onChange={(val) => update({ maxFps: val })}
                  />
                  <span className="font-mono-tabular text-xs font-bold text-slate-200 w-20 text-right">
                    {settings.maxFpsEnabled
                      ? `${settings.maxFps} FPS`
                      : 'Ilimitado'}
                  </span>
                </div>
              </div>

              {/* FPS na tela */}
              <div className="flex items-center justify-between gap-4 bg-slate-950/75 border border-slate-800 rounded-xl p-4">
                <div>
                  <div className="text-sm font-semibold text-slate-100">
                    FPS na tela
                  </div>
                  <div className="text-xs text-slate-400">
                    Exibe o contador de FPS em tempo real no canto da tela.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => update({ showFps: !settings.showFps })}
                  className={`min-w-[104px] py-2 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    settings.showFps
                      ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {settings.showFps ? 'Ligado' : 'Desligado'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'save' && (
            <div className="space-y-4">
              {statusMsg && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs space-y-2 ${
                    statusMsg.type === 'success'
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {statusMsg.type === 'success' ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{statusMsg.text}</span>
                  </div>

                  {statusMsg.steps && statusMsg.steps.length > 0 && (
                    <div className="pl-6 space-y-1 text-[11px] text-slate-300">
                      {statusMsg.steps.map((step) => (
                        <div key={step} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Import / Export (arquivo assinado apenas, sem edição manual) */}
              <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-4 space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-100 mb-1">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    <span>Importar / Exportar Save</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Exporte seu progresso em um arquivo assinado (.json) ou
                    importe um arquivo salvo. Todos os arquivos importados
                    passam por 5 etapas de verificação de integridade.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadSave}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 text-sky-400" />
                    <span>Exportar Save (.json)</span>
                  </button>

                  <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    <span>Importar Arquivo (.json)</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Wipe Save (2-step verification) */}
              <div className="bg-slate-950/75 border border-rose-500/30 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-rose-300">
                      Apagar Save
                    </div>
                    <div className="text-xs text-slate-400">
                      Remove permanentemente moedas, melhorias da loja e
                      recordes salvos.
                    </div>
                  </div>

                  {wipeStep === 'idle' && (
                    <button
                      type="button"
                      onClick={() => setWipeStep('confirm')}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Apagar Save</span>
                    </button>
                  )}
                </div>

                {wipeStep === 'confirm' && (
                  <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 p-3.5 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-rose-200">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>
                        Confirmação necessária: esta ação não pode ser desfeita.
                        Deseja mesmo apagar todo o seu progresso?
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setWipeStep('idle')}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmWipe}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Confirmar e Apagar</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface VolumeControlRowProps {
  label: string;
  description: string;
  value: number;
  muted: boolean;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
}

function VolumeControlRow({
  label,
  description,
  value,
  muted,
  onVolumeChange,
  onToggleMute,
}: VolumeControlRowProps) {
  const pct = Math.round(value * 100);
  return (
    <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-100">{label}</div>
          <div className="text-xs text-slate-400">{description}</div>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            muted
              ? 'bg-rose-950/80 border border-rose-500/40 text-rose-300 hover:bg-rose-900'
              : 'bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700'
          }`}
        >
          {muted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>Mutado</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-sky-400" />
              <span>Ativo</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-4">
        <CustomSlider
          min={0}
          max={100}
          step={1}
          value={pct}
          accent="purple"
          ariaLabel={label}
          onChange={(val) => onVolumeChange(val / 100)}
        />
        <span className="font-mono-tabular text-xs font-bold text-slate-200 w-12 text-right">
          {muted ? '0%' : `${pct}%`}
        </span>
      </div>
    </div>
  );
}
