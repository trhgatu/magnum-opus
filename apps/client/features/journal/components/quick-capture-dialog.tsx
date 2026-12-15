"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { captureAccount, saveCapture } from "../actions/quick-capture";

export default function QuickCaptureDialog({ ownerId }: { ownerId: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const attempt = useRef("");
  const busy = useRef(false);
  const [content, setContent] = useState("");
  const [phase, setPhase] = useState<"edit" | "saving" | "unknown" | "invalid">(
    "edit",
  );
  const [saved, setSaved] = useState<{ id: string; changed: boolean } | null>(
    null,
  );
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [verification, setVerification] = useState(0);
  const pending = phase === "saving";
  function reset() {
    attempt.current = "";
    setContent("");
    setPhase("edit");
    dialog.current?.close();
  }
  useEffect(() => {
    let active = true;
    function check() {
      if (!dialog.current?.open) return;
      setCheckFailed(false);
      setChecking(true);
      if (document.hidden) return;
      void captureAccount()
        .then((id) => {
          if (!active) return;
          if (id !== ownerId) {
            reset();
            window.location.reload();
            return;
          }
          setChecking(false);
        })
        .catch(() => {
          if (active) setCheckFailed(true);
        });
    }
    if (verification) check();
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", check);
    };
  }, [ownerId, verification]);
  useEffect(() => {
    if (!content) return;
    function warn(event: BeforeUnloadEvent) {
      if (!dialog.current?.open) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [content]);
  function cancel() {
    if (busy.current) return;
    if (content && !window.confirm("Bỏ nội dung ghi nhanh đang soạn?")) return;
    reset();
  }
  async function submit() {
    if (busy.current || !content.trim() || checking) return;
    busy.current = true;
    setPhase("saving");
    try {
      attempt.current ||= crypto.randomUUID();
      const result = await saveCapture(ownerId, attempt.current, content);
      if (result.status === "account") {
        reset();
        window.location.reload();
        return;
      }
      if (result.status === "saved") {
        reset();
        setSaved(result);
        return;
      }
      setPhase(result.status);
    } catch {
      setPhase("unknown");
    } finally {
      busy.current = false;
    }
  }
  return (
    <>
      {saved && (
        <div
          role="status"
          className="absolute right-4 top-full mt-2 flex max-w-[90vw] items-center gap-3 rounded-xl border bg-background p-3 text-sm shadow-lg"
        >
          {saved.changed ? "Bài đã được chỉnh sửa." : "Đã lưu bản nháp."}
          <Link
            className="underline"
            href={"/journal/" + saved.id}
            onClick={() => setSaved(null)}
          >
            Mở bài
          </Link>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setSaved(null)}
          >
            ✕
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="capture-title"
        aria-describedby="capture-note"
        onCancel={(e) => {
          e.preventDefault();
          cancel();
        }}
        className="fixed inset-0 m-auto w-[min(32rem,94vw)] rounded-2xl border bg-background p-6 text-foreground shadow-lg backdrop:bg-black/40"
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <h2 id="capture-title" className="font-display text-2xl">
            Ghi nhanh
          </h2>
          <p id="capture-note" className="text-sm text-muted-foreground">
            Lưu thành một bản nháp Nhật ký mới, chỉ bạn xem được.
          </p>
          {checking && (
            <p role="status">
              {checkFailed
                ? "Chưa xác minh được tài khoản. Hãy thử lại khi có mạng."
                : "Đang kiểm tra tài khoản…"}
            </p>
          )}
          {checking && checkFailed && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setVerification((n) => n + 1)}
            >
              Kiểm tra lại tài khoản
            </Button>
          )}
          <Textarea
            aria-label="Nội dung ghi nhanh"
            className="min-h-36 max-h-[45dvh]"
            placeholder="Bạn muốn ghi lại điều gì?"
            value={checking ? "" : content}
            readOnly={pending || checking || phase === "unknown"}
            onChange={(e) => {
              setContent(e.target.value);
              setPhase("edit");
            }}
          />
          {phase === "unknown" && (
            <p role="alert">
              Chưa xác nhận được đã lưu hay chưa. Thử lại với cùng nội dung để
              tránh tạo thêm bài.
            </p>
          )}
          {phase === "invalid" && (
            <p role="alert">
              Chưa lưu được. Hãy kiểm tra nội dung hoặc rút ngắn bài rồi thử
              lại.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={cancel}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={checking || pending || !content.trim()}
            >
              {pending
                ? "Đang lưu…"
                : phase === "unknown"
                  ? "Thử lại"
                  : "Lưu bản nháp"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
