import { EmptyState, Surface } from "@/components/ui/feedback";
import { configService } from "@/infrastructure/config/env-config";

export default function HomePage() {
  const { appName, appVersion } = configService.getPublicConfig();

  return (
    <main className="space-y-6">
      <header>
        <p className="text-sm font-medium tracking-[0.18em] text-zinc-400 uppercase">{appName}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Foundation ready.</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
          Phase 1 shell is online. Feature screens arrive in later phases.
        </p>
      </header>

      <Surface>
        <p className="text-sm text-zinc-500">Version {appVersion}</p>
        <p className="mt-2 text-sm leading-relaxed">
          Clean Architecture layers, Dexie schema, provider ports, theme, and PWA installability are
          in place.
        </p>
      </Surface>

      <EmptyState
        title="No ideas yet"
        description="Recording and AI interview land in upcoming phases. Navigation is wired now."
      />
    </main>
  );
}
