"use client";

import { ConfigProvider, unstableSetRender } from "antd";
import { createRoot, type Root } from "react-dom/client";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { antdTheme } from "@/lib/theme";

dayjs.locale("vi");

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider theme={antdTheme} locale={viVN}>
      {children}
    </ConfigProvider>
  );
}

// message.*, Modal.confirm... gọi tĩnh nằm ngoài cây React nên phải bọc theme riêng
ConfigProvider.config({ holderRender: (children) => <ThemeProvider>{children}</ThemeProvider> });

// App Router của Next 15 chạy React 19, còn antd 5 vẽ message/Modal tĩnh bằng API đã bị bỏ ở React 19:
// thiếu đoạn này thì chúng không hiện gì và cũng không báo lỗi. Bỏ khi lên antd 6.
const roots = new WeakMap<Element | DocumentFragment, Root>();
unstableSetRender((node, container) => {
  const root = roots.get(container) ?? createRoot(container);
  roots.set(container, root);
  root.render(node);
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, 0)); // không unmount giữa lúc React đang render
    root.unmount();
    roots.delete(container);
  };
});
