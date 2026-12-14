"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

const TABS = ["work", "lifecycle"] as const;
type ProjectTab = (typeof TABS)[number];

export function ProjectDetailTabs({
  workContent,
  lifecycleContent,
  workCount,
  lifecycleSummary,
}: {
  workContent: ReactNode;
  lifecycleContent: ReactNode;
  workCount: number;
  lifecycleSummary: string;
}) {
  const [activeTab, setActiveTab] = useState<ProjectTab>("work");
  const id = useId();
  const tabRefs = useRef<Record<ProjectTab, HTMLButtonElement | null>>({
    work: null,
    lifecycle: null,
  });
  const tabIds: Record<ProjectTab, string> = {
    work: `${id}-work-tab`,
    lifecycle: `${id}-lifecycle-tab`,
  };
  const panelIds: Record<ProjectTab, string> = {
    work: `${id}-work-panel`,
    lifecycle: `${id}-lifecycle-panel`,
  };

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = TABS.indexOf(activeTab);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight")
      nextIndex = (currentIndex + 1) % TABS.length;
    if (event.key === "ArrowLeft")
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Nội dung Project"
        className="flex gap-6 overflow-x-auto border-b"
      >
        <button
          ref={(element) => {
            tabRefs.current.work = element;
          }}
          id={tabIds.work}
          type="button"
          role="tab"
          aria-selected={activeTab === "work"}
          aria-controls={panelIds.work}
          tabIndex={activeTab === "work" ? 0 : -1}
          onClick={() => setActiveTab("work")}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeTab === "work"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          Công việc
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
            {workCount}
          </span>
        </button>
        <button
          ref={(element) => {
            tabRefs.current.lifecycle = element;
          }}
          id={tabIds.lifecycle}
          type="button"
          role="tab"
          aria-selected={activeTab === "lifecycle"}
          aria-controls={panelIds.lifecycle}
          tabIndex={activeTab === "lifecycle" ? 0 : -1}
          onClick={() => setActiveTab("lifecycle")}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeTab === "lifecycle"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          Vòng đời &amp; hoạt động
          <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
            {lifecycleSummary}
          </span>
        </button>
      </div>

      <section
        id={panelIds.work}
        role="tabpanel"
        aria-label="Công việc"
        tabIndex={0}
        hidden={activeTab !== "work"}
      >
        {workContent}
      </section>
      <section
        id={panelIds.lifecycle}
        role="tabpanel"
        aria-label="Vòng đời & hoạt động"
        tabIndex={0}
        hidden={activeTab !== "lifecycle"}
      >
        {lifecycleContent}
      </section>
    </div>
  );
}
