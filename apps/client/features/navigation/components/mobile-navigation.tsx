import { BrandMark } from "@/components/system/brand-mark";
import { MobileNavigationFrame } from "./mobile-navigation-frame";
export function MobileNavigation() {
  return (
    <MobileNavigationFrame>
      <BrandMark className="size-9" />
      <div className="min-w-0 flex-1">
        <h2 id="mobile-navigation-title" className="font-display font-medium">
          Magnum Opus
        </h2>
        <p className="text-sm text-muted-foreground">
          Chọn không gian muốn bước vào.
        </p>
      </div>
    </MobileNavigationFrame>
  );
}
