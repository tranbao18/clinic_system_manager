"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchOutlined, UserOutlined } from "@ant-design/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getMenuByRole } from "@/lib/menu";
import { getPatients, type Patient } from "@/lib/services/patientsService";
import { cn, searchText } from "@/lib/utils";

const PATIENTS_HREF = "/dashboard/patients";
const MAX_PATIENTS = 8;

/** Tìm nhanh (Ctrl+K): mở trang trong menu của vai trò hiện tại, hoặc hồ sơ bệnh nhân theo tên / số điện thoại. */
export default function CommandPalette({ role }: { role: string }) {
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientState, setPatientState] = useState<"loading" | "ready" | "failed">("loading");

  const menu = getMenuByRole(role.toLowerCase());
  const canSeePatients = menu.some((m) => m.href === PATIENTS_HREF);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      // Đang mở hộp thoại khác (có thể đang nhập dở) thì không chen vào
      const busy = [...document.querySelectorAll("[role=dialog]")].some((d) => d.getClientRects().length > 0);
      if (!busy) setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    if (!canSeePatients) return;
    let stale = false;
    setPatientState("loading");
    getPatients()
      .then((list) => {
        if (stale) return;
        setPatients(list);
        setPatientState("ready");
      })
      .catch(() => {
        if (!stale) setPatientState("failed");
      });
    return () => {
      stale = true;
    };
  }, [open, canSeePatients]);

  const q = searchText(query.trim());
  const items = [
    ...menu
      .filter((m) => searchText(m.label).includes(q))
      .map((m) => ({ id: m.href, href: m.href, icon: m.icon, label: m.label, detail: "Trang" })),
    ...(q && canSeePatients
      ? patients
          .filter((p) => searchText(`${p.fullname} ${p.phone ?? ""}`).includes(q))
          .slice(0, MAX_PATIENTS)
          .map((p) => ({ id: p._id, href: `${PATIENTS_HREF}/${p._id}`, icon: <UserOutlined />, label: p.fullname, detail: p.phone ?? "" }))
      : []),
  ];

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    // Bộ gõ tiếng Việt dùng Enter để chốt chữ
    if (e.nativeEvent.isComposing || items.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(items[active].href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Tìm nhanh"
        aria-keyshortcuts="Control+K"
        className="flex h-[38px] items-center gap-2 rounded-md border bg-white px-3 text-sm text-muted-foreground hover:bg-muted md:w-64"
      >
        <SearchOutlined />
        <span className="max-md:hidden">Tìm nhanh...</span>
        <kbd className="ml-auto rounded border px-1.5 font-mono text-xs max-md:hidden">Ctrl K</kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="top-[10%] translate-y-0 gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">Tìm nhanh</DialogTitle>
          <DialogDescription className="sr-only">Dùng phím mũi tên để chọn, Enter để mở, Esc để đóng</DialogDescription>
          <input
            role="combobox"
            aria-label="Tìm trang hoặc bệnh nhân"
            aria-expanded
            aria-controls="command-list"
            aria-activedescendant={items[active] ? `command-${items[active].id}` : undefined}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={canSeePatients ? "Tìm trang, tên bệnh nhân hoặc số điện thoại" : "Tìm trang"}
            className="h-12 w-full border-b px-4 text-base !outline-none"
          />
          <div id="command-list" ref={listRef} role="listbox" aria-label="Kết quả" className="max-h-[50vh] overflow-y-auto p-2">
            {items.map((item, i) => (
              <div
                key={item.id}
                id={`command-${item.id}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => go(item.href)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-md px-3 py-2", i === active && "bg-primary-50 text-primary-700")}
              >
                {item.icon}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.detail}</span>
              </div>
            ))}
          </div>
          <div role="status" className="px-5 pb-3 text-sm text-muted-foreground empty:hidden">
            {q && canSeePatients && patientState === "loading"
              ? "Đang tải bệnh nhân..."
              : q && canSeePatients && patientState === "failed"
                ? "Không tải được danh sách bệnh nhân"
                : items.length === 0
                  ? "Không tìm thấy kết quả"
                  : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
