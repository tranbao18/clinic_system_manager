"use client";

import { Select } from "antd";
import dayjs from "dayjs";
import { searchText } from "@/lib/utils";

export interface PatientOption {
  _id: string;
  fullname: string;
  phone?: string;
  dob?: string;
}

interface Props {
  id: string;
  patients: PatientOption[];
  value?: string;
  onChange: (id: string) => void;
}

/** Ô chọn bệnh nhân: gõ tên (không cần dấu) hoặc số điện thoại, hiện kèm ngày sinh để phân biệt người trùng tên. */
export default function PatientSelect({ id, patients, value, onChange }: Props) {
  const options = patients.map((p) => {
    const detail = [p.phone, p.dob && dayjs(p.dob).isValid() ? `sinh ${dayjs(p.dob).format("DD/MM/YYYY")}` : ""].filter(Boolean).join(" · ");
    return { value: p._id, label: detail ? `${p.fullname} (${detail})` : p.fullname, name: p.fullname, detail };
  });

  return (
    // Danh sách phải nằm trong hộp thoại Radix, đặt ở body thì không bấm được
    <div className="relative">
      <Select
        id={id}
        showSearch
        className="w-full"
        placeholder="Gõ tên hoặc số điện thoại"
        value={options.some((o) => o.value === value) ? value : undefined}
        onChange={onChange}
        options={options}
        filterOption={(input, option) => searchText(option?.label ?? "").includes(searchText(input.trim()))}
        optionRender={({ data }) => (
          <div>
            <div className="truncate">{data.name}</div>
            {data.detail && <div className="truncate text-xs text-muted-foreground">{data.detail}</div>}
          </div>
        )}
        notFoundContent="Không tìm thấy bệnh nhân"
        getPopupContainer={(node) => node.parentElement ?? document.body}
      />
    </div>
  );
}
