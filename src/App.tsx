import { useCallback, useMemo, useState } from 'react';
import { AppShell, ModuleId } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { EngineDynoModule } from './components/EngineDynoModule';
import { DrivetrainBrakingModule } from './components/DrivetrainBrakingModule';
import { DiagnosticsModule } from './components/DiagnosticsModule';
import { WorkshopSpecsModule } from './components/WorkshopSpecsModule';
import { TutorialsModule } from './components/TutorialsModule';
import { BooksLibraryModule } from './components/BooksLibraryModule';
import { AgentPrefill, AiAgentModule } from './components/AiAgentModule';
import { ENGINE_PRESETS } from './data/workshopSpecsData';
import {
  calculateEngineMetrics,
  DrivetrainParams,
  EngineParams,
} from './engine/calculations';

function shouldSkipSplashOnStart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(shouldSkipSplashOnStart() ? false : true);
  const [activeModule, setActiveModule] = useState<ModuleId>('motor');
  const [tutorialCategoryFilter, setTutorialCategoryFilter] = useState<string>('Todas');
  const [agentPrefill, setAgentPrefill] = useState<AgentPrefill | null>(null);

  const defaultPreset = ENGINE_PRESETS[0];
  const [engineParams, setEngineParams] = useState<EngineParams>(defaultPreset.params);
  const [drivetrainParams, setDrivetrainParams] = useState<DrivetrainParams>({
    ...defaultPreset.drivetrainPreset,
    maxRpm: defaultPreset.params.redlineRpm,
    engineTorqueNm: 350,
    drivetrainEfficiencyPct: 88,
  });

  const engineMetrics = useMemo(() => calculateEngineMetrics(engineParams), [engineParams]);

  const syncedDrivetrain = useMemo<DrivetrainParams>(
    () => ({
      ...drivetrainParams,
      maxRpm: engineParams.redlineRpm,
      engineTorqueNm: engineMetrics.peakTorqueNm,
    }),
    [drivetrainParams, engineParams.redlineRpm, engineMetrics.peakTorqueNm]
  );

  const handleApplyPreset = (presetId: string) => {
    const found = ENGINE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setEngineParams(found.params);
    setDrivetrainParams((prev) => ({
      ...prev,
      ...found.drivetrainPreset,
      maxRpm: found.params.redlineRpm,
    }));
  };

  const handleOpenTutorials = (category?: string) => {
    setTutorialCategoryFilter(category || 'Todas');
    setActiveModule('tutoriales');
  };

  const handleConsultAgentFromDtc = (data: { dtcCode: string; symptom: string }) => {
    setAgentPrefill({
      dtcCode: data.dtcCode,
      symptom: data.symptom,
      includeEngineContext: false,
      nonce: Date.now(),
    });
    setActiveModule('agente');
  };

  const handleConsultAgentFromEngine = () => {
    setAgentPrefill({
      vehicle: `Motor ${engineMetrics.totalDisplacementL.toFixed(2)} L · ${engineParams.cylinders} Cilindros (${engineParams.fuelType})`,
      dtcCode: '',
      symptom: `Evaluar confiabilidad mecánica, riesgo de detonación/preignición y margen térmico con la configuración actual del dinamómetro (${engineMetrics.peakPowerHp} HP, ${engineMetrics.peakTorqueNm} Nm, velocidad de pistón ${engineMetrics.meanPistonSpeedMs} m/s).`,
      includeEngineContext: true,
      nonce: Date.now(),
    });
    setActiveModule('agente');
  };

  const handleEnterApp = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <SplashScreen onEnter={handleEnterApp} />;
  }

  return (
    <AppShell activeModule={activeModule} onSelectModule={setActiveModule}>
      {activeModule === 'motor' && (
        <EngineDynoModule
          engineParams={engineParams}
          onChangeEngineParams={setEngineParams}
          onApplyPreset={handleApplyPreset}
          onOpenTutorials={handleOpenTutorials}
          onConsultAgent={handleConsultAgentFromEngine}
        />
      )}

      {activeModule === 'transmision' && (
        <DrivetrainBrakingModule
          drivetrain={syncedDrivetrain}
          onChangeDrivetrain={setDrivetrainParams}
          onOpenTutorials={handleOpenTutorials}
        />
      )}

      {activeModule === 'diagnostico' && (
        <DiagnosticsModule onConsultAgent={handleConsultAgentFromDtc} />
      )}

      {activeModule === 'agente' && (
        <AiAgentModule
          engineParams={engineParams}
          engineMetrics={engineMetrics}
          prefill={agentPrefill}
          onSelectModule={setActiveModule}
        />
      )}

      {activeModule === 'especificaciones' && (
        <WorkshopSpecsModule onOpenTutorials={handleOpenTutorials} />
      )}

      {activeModule === 'biblioteca' && (
        <BooksLibraryModule onSelectModule={setActiveModule} />
      )}

      {activeModule === 'tutoriales' && (
        <TutorialsModule key={tutorialCategoryFilter} initialCategory={tutorialCategoryFilter} />
      )}
    </AppShell>
  );
}
