import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import {
  ANDROID_SOURCE_FILES,
  buildCombinedAndroidSourceMarkdown,
  type AndroidSourceFile,
} from '../data/androidCodeFiles';

export function AndroidCodeView() {
  const [selectedPath, setSelectedPath] = useState(ANDROID_SOURCE_FILES[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile: AndroidSourceFile =
    ANDROID_SOURCE_FILES.find((f) => f.path === selectedPath) ?? ANDROID_SOURCE_FILES[0];

  const groups = Array.from(new Set(ANDROID_SOURCE_FILES.map((f) => f.group)));

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      setCopiedPath(null);
    }
  };

  const handleDownloadFile = () => {
    const fileName = activeFile.path.split('/').pop() ?? 'PatternBank.kt';
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBundle = () => {
    const md = buildCombinedAndroidSourceMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'PatternBank-Android-Kotlin-Compose-Room.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end dark:border-[#2A313C]">
        <div>
          <h1 className="text-balance font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl dark:text-[#E6EDF3]">
            Android Source Code
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5F6368] dark:text-[#8B949E]">
            Complete offline Kotlin, Jetpack Compose, Material Design 3, and Room database implementation — copy any file or export the full project bundle.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadBundle}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#254EDB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D40B8] dark:bg-[#3B6EF5] dark:hover:bg-[#5280FA]"
        >
          <Download className="h-4 w-4" />
          Download All Files
        </button>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white lg:grid-cols-[290px_1fr] dark:border-[#2A313C] dark:bg-[#161B22]">
        <aside className="max-h-[70vh] overflow-y-auto border-b border-[#E5E7EB] bg-[#F8F9FA] p-4 lg:border-b-0 lg:border-r dark:border-[#2A313C] dark:bg-[#0E1116]">
          {groups.map((group) => (
            <div key={group} className="mb-5 last:mb-0">
              <h2 className="mb-2 px-2 font-[var(--font-display)] text-xs font-semibold text-[#5F6368] dark:text-[#8B949E]">
                {group}
              </h2>
              <ul className="space-y-0.5">
                {ANDROID_SOURCE_FILES.filter((f) => f.group === group).map((file) => {
                  const active = file.path === activeFile.path;
                  const shortName =
                    file.path === 'app/build.gradle.kts'
                      ? 'app/build.gradle.kts'
                      : (file.path.split('/').pop() ?? file.path);
                  return (
                    <li key={file.path}>
                      <button
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#254EDB]/10 text-[#254EDB] dark:bg-[#7FA3FF]/15 dark:text-[#7FA3FF]'
                            : 'text-[#374151] hover:bg-slate-200/70 dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                        }`}
                      >
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                        <span className="truncate">{shortName}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3.5 dark:border-[#2A313C]">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-semibold text-[#111318] dark:text-[#E6EDF3]">
                {activeFile.path}
              </p>
              <p className="truncate text-xs text-[#5F6368] dark:text-[#8B949E]">{activeFile.description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopyFile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
              >
                {copiedPath === activeFile.path ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedPath === activeFile.path ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
              >
                <Download className="h-3.5 w-3.5" />
                Save File
              </button>
            </div>
          </div>

          <pre className="max-h-[64vh] flex-1 overflow-auto bg-[#0E1116] p-5 font-mono text-xs leading-relaxed text-[#E6EDF3]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
