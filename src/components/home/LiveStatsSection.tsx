import { useEffect, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, Database, GitBranch, Globe, Server } from 'lucide-react';
import { fetchStats } from '@/lib/api';
import { PROJECTS } from '@/data/projects';
import { LAB_ENTRIES } from '@/data/lab';
import type { PortfolioStats } from '@/types/portfolio';

function formatUptime(seconds: number | null): string {
  if (seconds === null) return 'Unavailable';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m ${seconds % 60}s`;
}

export function LiveStatsSection() {
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchStats()
      .then((data) => {
        if (active) {
          setStats(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Statistics API unreachable');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const registryCount = stats?.portfolio.registeredProjects ?? PROJECTS.length;
  const cloudCount =
    stats?.portfolio.cloudDevOpsBlueprints ?? PROJECTS.filter((p) => p.isCloudDevOps).length;
  const labCount = stats?.portfolio.labEntries ?? LAB_ENTRIES.length;
  const verifiedDeployments =
    stats?.portfolio.verifiedLiveDeployments ??
    PROJECTS.filter((p) => Boolean(p.liveUrl)).length;

  return (
    <section className="border-t border-[#1a1a1f] bg-[#050505] py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
              Live Telemetry &amp; Registry
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
              Real engineering statistics
            </h2>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#71717a]">
            {loading ? (
              <span>Querying /api/stats…</span>
            ) : error ? (
              <span className="inline-flex items-center gap-1.5 text-amber-400">
                <AlertCircle className="h-3.5 w-3.5" />
                Backend offline — showing verified local registry only
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Connected to statistics API
              </span>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-px border border-[#1a1a1f] bg-[#1a1a1f] sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-[#08080a] p-5">
            <div className="flex items-center justify-between text-[#71717a]">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                Registered Projects
              </span>
              <Database className="h-3.5 w-3.5" />
            </div>
            <p className="mt-3 font-display text-3xl font-medium text-white">{registryCount}</p>
            <p className="mt-1.5 text-[11px] text-[#71717a]">
              {cloudCount} Cloud &amp; DevOps · {labCount} lab entries
            </p>
          </div>

          <div className="bg-[#08080a] p-5">
            <div className="flex items-center justify-between text-[#71717a]">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                GitHub Public Repos
              </span>
              <GitBranch className="h-3.5 w-3.5" />
            </div>
            <p className="mt-3 font-display text-3xl font-medium text-white">
              {loading
                ? '…'
                : stats?.github?.available && stats.github.publicRepos !== null
                  ? stats.github.publicRepos
                  : 'Not configured'}
            </p>
            <p className="mt-1.5 text-[11px] text-[#71717a]">
              {stats?.github?.available
                ? `@${stats.github.username} · live REST API`
                : 'Set GITHUB_USERNAME in server env'}
            </p>
          </div>

          <div className="bg-[#08080a] p-5">
            <div className="flex items-center justify-between text-[#71717a]">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                Verified Deployments
              </span>
              <Globe className="h-3.5 w-3.5" />
            </div>
            <p className="mt-3 font-display text-3xl font-medium text-white">
              {verifiedDeployments}
            </p>
            <p className="mt-1.5 text-[11px] text-[#71717a]">
              {stats?.deployments.length
                ? `${stats.deployments.filter((d) => d.status === 'healthy').length}/${stats.deployments.length} probes healthy`
                : 'Configure DEPLOYMENT_HEALTH_URLS'}
            </p>
          </div>

          <div className="bg-[#08080a] p-5">
            <div className="flex items-center justify-between text-[#71717a]">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                API Process Uptime
              </span>
              <Activity className="h-3.5 w-3.5" />
            </div>
            <p className="mt-3 font-display text-3xl font-medium text-white">
              {loading
                ? '…'
                : stats?.uptime.available
                  ? formatUptime(stats.uptime.processUptimeSeconds)
                  : 'Offline'}
            </p>
            <p className="mt-1.5 text-[11px] text-[#71717a]">
              {stats?.visitors.available && stats.visitors.count !== null
                ? `${stats.visitors.count} API-tracked visits`
                : 'No fabricated visitor counts'}
            </p>
          </div>
        </div>

        {/* GitHub languages bar when live data is available */}
        {stats?.github?.available && stats.github.languages.length > 0 && (
          <div className="mt-4 border border-[#1a1a1f] bg-[#08080a] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
                Languages across public GitHub repositories
              </span>
              <Server className="h-3.5 w-3.5 text-[#52525b]" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {stats.github.languages.map((lang) => (
                <span
                  key={lang.name}
                  className="border border-[#24242b] bg-[#0f0f12] px-2.5 py-1 font-mono text-[11px] text-[#d4d4d8]"
                >
                  {lang.name} <span className="text-[#71717a]">({lang.count})</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
