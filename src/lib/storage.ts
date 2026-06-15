import type { MissionReport } from '../types';

/** Build a human-readable report string for copy / download. */
export function reportToText(r: MissionReport): string {
  const pct = Math.round((r.score / r.total) * 100);
  const lines = [
    'LabMate AI — Mission Report',
    '============================',
    `Mission: ${r.missionId}`,
    `Completed: ${new Date(r.completedAtISO).toLocaleString()}`,
    `Score: ${r.score}/${r.total} (${pct}%)`,
    `XP earned: +${r.xpEarned}`,
    '',
    'What you learned:',
    ...r.learned.map((l) => `  • ${l}`),
    '',
    'Weak areas:',
    ...(r.weakAreas.length ? r.weakAreas.map((w) => `  • ${w}`) : ['  • None — great work!']),
    '',
    'What to revise next:',
    ...r.reviseSuggestions.map((s) => `  • ${s}`),
    '',
    'Keep experimenting! — Volt 🔆',
  ];
  return lines.join('\n');
}

/** Trigger a client-side download of the report as a .txt file. */
export function downloadReport(r: MissionReport): void {
  const blob = new Blob([reportToText(r)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `labmate-report-${r.missionId}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function copyReport(r: MissionReport): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(reportToText(r));
    return true;
  } catch {
    return false;
  }
}
