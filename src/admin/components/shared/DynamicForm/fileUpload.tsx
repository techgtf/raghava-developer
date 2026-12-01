import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import {
  HiOutlinePhotograph,
  HiOutlineVideoCamera,
  HiOutlineDocumentText,
} from "react-icons/hi";

function FileUpload({
  label,
  name,
  value,
  file,
  type,
  accept,
  onChange,
  onClear,
  required,
  allowHeavy,
  maxSize,
}: {
  label: string;
  name: string;
  value?: string;
  file?: File | null;
  type: "image" | "video" | "file";
  accept?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear?: (name: string) => void | Promise<void>;
  required?: boolean;
  allowHeavy?: boolean;
  maxSize?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isClearing, setIsClearing] = useState(false);
  const preview = useMemo(() => {
    if (file) {
      return URL.createObjectURL(file);
    }

    return value || "";
  }, [file, value]);

  return (
    <div className="w-full">
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>

      <label className="group flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 transition-all hover:border-blue-400 hover:bg-blue-50/30">
        <input
          ref={inputRef}
          type="file"
          name={name}
          data-allow-heavy={allowHeavy}
          data-max-size={maxSize}
          accept={
            accept ||
            (type === "image"
              ? "image/png, image/jpeg, image/jpg, image/avif, image/webp"
              : type === "video"
                ? "video/*"
                : "*")
          }
          className="hidden"
          onChange={onChange}
        />

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
          {type === "image" ? (
            <HiOutlinePhotograph className="text-xl text-blue-600" />
          ) : type === "video" ? (
            <HiOutlineVideoCamera className="text-xl text-purple-600" />
          ) : (
            <HiOutlineDocumentText className="text-xl text-emerald-600" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-700">Upload {type}</p>

          <p className="truncate text-xs text-gray-400">
            {file?.name || "Click to browse"}
          </p>
        </div>
      </label>

      {(file || value) && (
        <button
          type="button"
          onClick={async () => {
            setIsClearing(true);
            try {
              await onClear?.(name);
              if (inputRef.current) inputRef.current.value = "";
            } finally {
              setIsClearing(false);
            }
          }}
          disabled={isClearing}
          className="mt-2 text-xs font-medium text-red-600 transition-colors hover:text-red-700 hover:underline"
        >
          {isClearing ? "Removing..." : "Clear file"}
        </button>
      )}

      {preview && (
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-2">
          {type === "image" ? (
            <div className="relative h-28 w-full overflow-hidden rounded-lg">
              <Image
                src={preview}
                alt={label}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : type === "video" ? (
            <video
              src={preview}
              controls
              className="h-32 w-full rounded-lg object-cover"
            />
          ) : (
            <div className="flex items-center gap-2 p-2 text-sm text-gray-700">
              <HiOutlineDocumentText className="text-xl text-emerald-600 min-w-[30px]" />
              <a
                href={preview}
                target="_blank"
                rel="noreferrer"
                className="truncate text-blue-600 hover:underline"
              >
                {file?.name || value || "View File"}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FileUpload;
