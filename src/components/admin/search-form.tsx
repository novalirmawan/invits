import Form from "next/form";
import { inputClass } from "@/components/form-styles";
import { SearchButton } from "./search-button";

type Props = {
  action: string;
  label: string;
  placeholder: string;
  value: string;
  /** Isian tersembunyi, misalnya saringan yang sedang dipakai */
  children?: React.ReactNode;
};

export function SearchForm({
  action,
  label,
  placeholder,
  value,
  children,
}: Props) {
  return (
    <Form action={action} className="mt-5">
      {children}
      <label htmlFor="cari" className="font-medium">
        {label}
      </label>
      <div className="flex items-end gap-2">
        <input
          id="cari"
          name="cari"
          type="search"
          // Mengikuti alamat saat berpindah halaman.
          key={value}
          defaultValue={value}
          maxLength={200}
          placeholder={placeholder}
          className={inputClass}
        />
        <SearchButton />
      </div>
    </Form>
  );
}
