import type { Metadata } from "next";

import { JournalEditor } from "@/features/journal/components/journal-editor";

export const metadata: Metadata = {
  title: "Trang nhật ký mới",
  robots: { index: false, follow: false },
};

export default function NewJournalEntryPage() {
  return (
    <JournalEditor
      initialMood={null}
      linkedMemories={[]}
      linkedMemoriesTotal={0}
    />
  );
}
