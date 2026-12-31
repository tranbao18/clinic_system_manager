import type { ThemeConfig } from "antd";
import palette from "./palette.json";

// Design system MediCare+: màu lấy từ palette.json (dùng chung với tailwind.config.js)
const focusRing = (color: string) => `0 0 0 2px ${palette.background}, 0 0 0 4px ${color}`;

const inputTokens = {
  lineWidth: 1.5,
  activeShadow: focusRing(palette.primary.DEFAULT),
  errorActiveShadow: focusRing(palette.error),
};

export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: palette.primary.DEFAULT,
    colorPrimaryHover: palette.primary[700],
    colorPrimaryActive: palette.primary[800],
    colorPrimaryBg: palette.primary[50],
    colorPrimaryBgHover: palette.primary[100],
    colorInfo: palette.primary.DEFAULT,
    colorSuccess: palette.success,
    colorWarning: palette.warning,
    colorError: palette.error,
    colorLink: palette.primary.DEFAULT,
    colorLinkHover: palette.primary[700],
    colorLinkActive: palette.primary[800],
    colorTextBase: palette.foreground,
    colorTextSecondary: palette.mutedForeground,
    colorTextDescription: palette.mutedForeground,
    colorTextPlaceholder: palette.disabled,
    colorBgLayout: palette.background,
    colorBorder: palette.inputBorder,
    colorBorderSecondary: palette.border,
    fontFamily: "var(--font-body), sans-serif",
    fontFamilyCode: "var(--font-mono), monospace",
    fontSize: 16,
    fontSizeSM: 14,
    fontSizeHeading1: 34,
    fontSizeHeading2: 26,
    fontSizeHeading3: 20,
    fontSizeHeading4: 20,
    borderRadius: 8,
    borderRadiusSM: 4,
    borderRadiusLG: 8,
    controlHeight: 44,
    controlHeightSM: 36,
    controlHeightLG: 52,
    controlInteractiveSize: 20,
    boxShadowTertiary: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
    boxShadowSecondary: "0 20px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06)",
  },
  components: {
    Button: {
      fontWeight: 600,
      contentFontSize: 15,
      contentFontSizeSM: 13,
      contentFontSizeLG: 16,
      paddingInline: 24,
      paddingInlineSM: 16,
      paddingInlineLG: 32,
      borderRadiusSM: 8,
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      defaultColor: palette.primary.DEFAULT,
      defaultBorderColor: palette.primary.DEFAULT,
      defaultHoverBg: palette.primary[50],
      defaultActiveBg: palette.primary[100],
      colorBgContainerDisabled: palette.border,
      colorTextDisabled: palette.disabled,
    },
    Card: { bodyPadding: 24, headerFontSize: 20 },
    Descriptions: { labelColor: palette.mutedForeground },
    Input: inputTokens,
    InputNumber: inputTokens,
    DatePicker: inputTokens,
    Select: { lineWidth: 1.5, activeOutlineColor: palette.primary.DEFAULT },
    Form: { labelColor: palette.foreground, labelFontSize: 14, verticalLabelPadding: "0 0 6px" },
    Table: {
      headerBg: palette.primary[50],
      headerColor: palette.foreground,
      headerBorderRadius: 0,
      rowHoverBg: palette.primary[50],
      borderColor: palette.border,
      cellFontSize: 14,
      cellFontSizeMD: 14,
      cellFontSizeSM: 14,
      cellPaddingBlock: 12,
    },
    Modal: { borderRadiusLG: 12, titleFontSize: 20 },
    Layout: {
      bodyBg: palette.background,
      headerBg: palette.surface,
      headerPadding: "0 24px",
      lightSiderBg: palette.surface,
      lightTriggerBg: palette.surface,
      lightTriggerColor: palette.primary.DEFAULT,
    },
    Menu: {
      itemHeight: 48,
      iconSize: 20,
      itemColor: palette.mutedForeground,
      itemHoverColor: palette.primary[700],
      itemHoverBg: palette.primary[50],
      itemActiveBg: palette.primary[100],
      itemSelectedBg: palette.primary[100],
      itemSelectedColor: palette.primary[700],
      activeBarBorderWidth: 0,
    },
    Tooltip: { colorBgSpotlight: palette.foreground },
  },
};

/** Thứ tự màu biểu đồ đã kiểm phân biệt được với người mù màu; giữ nguyên thứ tự khi thêm chuỗi. */
export const chartColors = ["#0077B6", "#D9732B", "#0E8F7E", "#8A5FD0", "#B8860B"];
export const chartOtherColor = palette.disabled;

/** Bảng thông tin: 2 cột từ màn hình lg, hẹp hơn thì 1 cột. antd tự điền 3 cột cho mốc bị thiếu nên phải khai đủ. */
export const descriptionColumns = { xs: 1, sm: 1, md: 1, lg: 2, xl: 2, xxl: 2 };
