"use client";

import React, { useMemo, useState, useEffect } from "react";

import {
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineExternalLink,
  HiOutlineEye,
} from "react-icons/hi";

import Pagination from "./pagination";
import { DataTableProps } from "../../types/dataTable";
import SearchInput from "./SearchInput";
import SelectRows from "./SelectRows";
import ConfirmModal from "./ConfirmModal";

import { SequenceCell } from "../cells/SequenceCell";
import { StatusToggleCell } from "../cells/StatusToggleCell";
import { TableButton } from "../cells/TableButton";
import { CellValue } from "../cells/CellValue";
import { GetNestedValue } from "../cells/GetNestedValue";
import api from "../../lib/axios";
import toast from "react-hot-toast";
import { PROJECT_SECTION_LIST_FIELDS } from "../../config/projectsConfig";
import { PAGE_SECTION_LIST_FIELDS } from "../../config/pagesConfig";
import { ListColumn, ViewField } from "@/admin/config/adminConfig";

export interface PaginationInfo {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
}

interface ExtendedColumn<T> {
  key: keyof T | string;
  title: string;
  width?: string;
  className?: string;
  render?: (row: T, index: number) => React.ReactNode;

  dataKey?: string;
  type?: string;
  isAction?: boolean;
  linkTemplate?: string;
  linkTextType?: "url" | "pageName";
  showIcon?: boolean;
  badge?: boolean;
  truncate?: boolean;
  isLink?: boolean;
  payloadKey?: string;
}

interface ExtendedDataTableProps<T extends { id?: string }> extends Omit<
  DataTableProps<T>,
  "columns"
> {
  columns: ExtendedColumn<T>[];

  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;

  showActions?: boolean;

  onSearch?: (term: string) => void;
  searchPlaceholder?: string;
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  customActions?: {
    label: string;
    render: (row: T) => React.ReactNode;
  }[];

  endpoint?: string;
  onRefresh?: () => void;
  updateSequence?: (id: any, val: number, path?: any) => Promise<any> | any;
  slug?: string;
  showView?: boolean;
  onView?: (row: T) => void;
  viewFields?: ViewField[];
}

export default function DataTable<T extends { id?: string }>({
  data,
  columns,
  pagination,
  onPageChange,
  onLimitChange,
  emptyMessage = "No data found",
  footerText,
  rowKey,
  animated = true,

  onEdit,
  onDelete,

  showActions = true,

  onSearch,
  searchPlaceholder = "Search...",

  customActions = [],

  endpoint,
  onRefresh,
  updateSequence,
  slug,
  showView = false,
  onView,
  viewFields = [] as ViewField[],
}: ExtendedDataTableProps<T>) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<T | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewRow, setViewRow] = useState<T | null>(null);

  const openDeleteModal = (row: T) => {
    setSelectedRow(row);
    setConfirmOpen(true);
  };

  const closeDeleteModal = () => {
    setConfirmOpen(false);
    setSelectedRow(null);
  };

  const handleDelete = () => {
    if (selectedRow && onDelete) {
      onDelete(selectedRow);
    }

    closeDeleteModal();
  };

  const openViewModal = (row: T) => {
    setViewRow(row);
    setViewOpen(true);
  };

  const closeViewModal = () => {
    setViewOpen(false);
    setViewRow(null);
  };

  const truncate = (val: any) =>
    typeof val === "string" && val.length > 50
      ? `${val.slice(0, 50)}....`
      : (val ?? "-");

  const isImageUrl = (value: any) =>
    typeof value === "string" &&
    (value.startsWith("http") || value.startsWith("/")) &&
    /\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(value);

  const isVideoUrl = (value: any) =>
    typeof value === "string" &&
    (value.startsWith("http") || value.startsWith("/")) &&
    /\.(mp4|webm|ogg)$/i.test(value);

  const getLinkHref = (template: string, row: any) => {
    return template.replace(/\{(\w+)\}/g, (match, key) => {
      if (key === "slug" && slug) return slug;
      let value = GetNestedValue(row, key);
      if (key === "id" && (value === undefined || value === null)) {
        value = GetNestedValue(row, "_id");
      }
      return value !== undefined && value !== null ? String(value) : match;
    });
  };

  const renderCellContent = (
    column: ExtendedColumn<T>,
    row: T,
    rowIndex: number,
  ) => {
    if (column.render) {
      return column.render(row, rowIndex);
    }

    const rowId = String(row.id || (row as any)._id || "");
    const dataKey = column.dataKey || String(column.key);

    // 1. Sequence Cell
    if (dataKey === "seq" || dataKey === "sequence") {
      const seqPath = column.linkTemplate
        ? getLinkHref(column.linkTemplate, row)
        : endpoint
          ? `${endpoint.split("?")[0]}/${rowId}/seq`
          : undefined;

      return (
        <SequenceCell
          rowId={rowId}
          value={Number(GetNestedValue(row as any, dataKey)) || 0}
          path={seqPath}
          updateSequence={async (id, val, path) => {
            if (updateSequence) {
              try {
                await updateSequence(id, val, path);
                toast.success("Sequence updated successfully");
                if (onRefresh) onRefresh();
              } catch (error) {
                toast.error("Failed to update sequence");
              }
            } else if (path) {
              try {
                await api.patch(path, { seq: val });
                toast.success("Sequence updated successfully");
                if (onRefresh) onRefresh();
              } catch (error) {
                toast.error("Failed to update sequence");
              }
            }
          }}
        />
      );
    }

    // 2. Status Toggle Cell
    if (
      column.type === "toggle" ||
      dataKey === "status" ||
      dataKey === "isFeature" ||
      dataKey === "feature" ||
      dataKey === "isPopular" ||
      dataKey === "isHome" ||
      dataKey === "isPage"
    ) {
      const base = endpoint ? endpoint.split("?")[0] : "";
      let togglePath = "";
      let fieldName = column.payloadKey || dataKey;

      if (dataKey === "status") {
        togglePath = `${base}/${rowId}/status`;
        fieldName = column.payloadKey || "status";
      } else if (
        dataKey === "isFeatured" ||
        dataKey === "isFeature" ||
        dataKey === "feature"
      ) {
        togglePath = `${base}/${rowId}/feature`;
        fieldName =
          column.payloadKey ||
          (column.key === "feature" ? "feature" : "isFeature");
      } else {
        togglePath = `${base}/${rowId}/${dataKey}`;
        fieldName = column.payloadKey || dataKey;
      }

      const cellValue =
        GetNestedValue(row as any, dataKey) ??
        GetNestedValue(row as any, "isFeature") ??
        GetNestedValue(row as any, "feature");

      return (
        <StatusToggleCell
          rowId={rowId}
          status={cellValue}
          fieldName={fieldName}
          endpoint={togglePath}
          onRefresh={onRefresh || (() => {})}
        />
      );
    }

    // 3. Action / Link Button Cell
    if (column.isAction && column.linkTemplate) {
      const href = getLinkHref(column.linkTemplate, row);
      return (
        <TableButton
          label={column.title}
          icon={column.showIcon !== false}
          href={href}
        />
      );
    }

    // 4. More Details Cell
    if (column.key === "more_details") {
      const type = (row as any).type;
      const listFields =
        PROJECT_SECTION_LIST_FIELDS[type] || PAGE_SECTION_LIST_FIELDS[type];
      const hasListFields = listFields && listFields.length > 0;
      if (!hasListFields) {
        return (
          <span className="text-gray-400 text-xs italic">No more details</span>
        );
      }

      const href = column.linkTemplate
        ? getLinkHref(column.linkTemplate, row)
        : `/admin/project/${(row as any).projectId || rowId}/sections/${type}`;

      return <TableButton label="More Details" icon={true} href={href} />;
    }

    // 5. render links
    if (column.isLink) {
      const getPageNameFromUrl = (urlStr: string) => {
        try {
          const pathname = urlStr.startsWith("/")
            ? urlStr
            : new URL(urlStr).pathname;
          if (pathname === "/") return "Home";
          const parts = pathname.split("/").filter(Boolean);
          const lastPart = parts[parts.length - 1] || "";
          return lastPart
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
        } catch {
          return urlStr;
        }
      };

      const val = GetNestedValue(row as any, dataKey);
      if (!val) return <span className="text-gray-400">-</span>;

      const href = String(val);
      const isAbsolute = /^(https?:\/\/|mailto:|tel:)/i.test(href);
      const url = isAbsolute ? href : `https://${href}`;

      const displayWord =
        column.linkTextType === "pageName" ? getPageNameFromUrl(href) : href;

      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-blue-500 hover:text-blue-700 hover:underline font-medium text-sm transition-colors"
        >
          <span className="truncate max-w-[140px]" title={href}>
            {displayWord}
          </span>
          <HiOutlineExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      );
    }

    // 5. Fallback to CellValue
    return <CellValue column={column as any} row={row as any} />;
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      {onSearch && (
        <SearchInput onSearch={onSearch} placeholder={searchPlaceholder} />
      )}

      {/* Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm shadow-gray-200/60">
        {data.length === 0 ? (
          <div className="flex items-center justify-center py-20 text-sm text-gray-400">
            {emptyMessage}
          </div>
        ) : (
          <div className="">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    #
                  </th>

                  {columns.map((column) => (
                    <th
                      key={String(column.key)}
                      className={`px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500 ${column.className || ""}`}
                      style={{
                        width: column.width,
                      }}
                    >
                      {column.title}
                    </th>
                  ))}

                  {showActions && (
                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  )}

                  {showView && (
                    <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                      View
                    </th>
                  )}

                  {customActions.length > 0 && (
                    <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Custom Actions
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {data.map((row, rowIndex) => {
                  const serial =
                    ((pagination?.page || 1) - 1) * (pagination?.limit || 10) +
                    rowIndex +
                    1;

                  return (
                    <tr
                      key={rowKey(row, rowIndex)}
                      className="group transition-colors hover:bg-blue-50/30"
                    >
                      {/* Serial */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-gray-400">
                          {String(serial).padStart(2, "0")}
                        </span>
                      </td>

                      {/* Dynamic Columns */}
                      {columns.map((column) => (
                        <td key={String(column.key)} className="px-5 py-4">
                          {renderCellContent(column, row, rowIndex)}
                        </td>
                      ))}

                      {/* Actions */}
                      {showActions && (
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {onEdit && (
                              <button
                                onClick={() => onEdit(row)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                              >
                                <HiOutlinePencil className="text-sm" />
                              </button>
                            )}

                            {onDelete && (
                              <button
                                onClick={() => openDeleteModal(row)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                              >
                                <HiOutlineTrash className="text-sm" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}

                      {/* View Cell */}
                      {showView && (
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center">
                            <button
                              onClick={() => {
                                if (onView) {
                                  onView(row);
                                } else {
                                  openViewModal(row);
                                }
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                              title="View Details"
                            >
                              <HiOutlineEye className="text-lg" />
                            </button>
                          </div>
                        </td>
                      )}

                      {/* Custom Actions */}
                      {customActions.length > 0 && (
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            {customActions.map((action, index) => (
                              <div key={index}>{action.render(row)}</div>
                            ))}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        {data.length > 0 && (
          <div className="border-t border-gray-100 text-xs text-gray-400 flex justify-between items-center px-5 py-3">
            <div className="">
              {footerText
                ? footerText(pagination.total)
                : `Showing ${pagination.total} items`}
            </div>

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={onPageChange}
            />

            <SelectRows
              value={pagination.limit.toString()}
              onChange={(e) => onLimitChange?.(Number(e))}
              placeholder="Select rows"
              options={[
                { label: "10 Rows", value: "10" },
                { label: "25 Rows", value: "25" },
                { label: "50 Rows", value: "50" },
              ]}
            />
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
        title="Delete Item?"
        message="This action cannot be undone."
      />

      {/* View Modal */}
      {viewOpen && viewRow && (
        <div
          onClick={closeViewModal}
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-gray-100 bg-white shadow-2xl flex flex-col max-h-[85vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <HiOutlineEye className="text-xl text-blue-500 animate-pulse" />
                <span>Row Details</span>
              </h3>
              <button
                onClick={closeViewModal}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {viewFields.map((field) => {
                  const key = field.dataKey || field.key;
                  const value = GetNestedValue(viewRow as any, key);

                  if (typeof value === "function") return null;

                  let renderedVal: React.ReactNode = "";

                  if (value === null || value === undefined || value === "") {
                    renderedVal = <span className="text-gray-400">—</span>;
                  } else if (typeof value === "object") {
                    renderedVal = (
                      <pre className="bg-gray-50 text-xs text-gray-700 p-2.5 rounded-lg overflow-x-auto max-w-full font-mono border border-gray-100">
                        {JSON.stringify(value, null, 2)}
                      </pre>
                    );
                  } else if (isImageUrl(value)) {
                    renderedVal = (
                      <a
                        href={String(value)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block max-w-xs group relative overflow-hidden rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all"
                      >
                        <img
                          src={String(value)}
                          alt={field.title}
                          className="max-h-48 w-full object-contain bg-gray-50 group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      </a>
                    );
                  } else if (isVideoUrl(value)) {
                    renderedVal = (
                      <video
                        src={String(value)}
                        controls
                        className="max-h-48 w-full max-w-xs rounded-lg border border-gray-200 bg-black"
                      />
                    );
                  } else if (
                    (key.toLowerCase().includes("date") ||
                      key.toLowerCase().endsWith("at")) &&
                    (typeof value === "string" || typeof value === "number") &&
                    !isNaN(new Date(value).getTime())
                  ) {
                    renderedVal = (
                      <span className="text-gray-700 break-words whitespace-pre-wrap">
                        {new Date(value).toLocaleString()}
                      </span>
                    );
                  } else {
                    renderedVal = (
                      <span className="text-gray-700 break-words whitespace-pre-wrap">
                        {String(value)}
                      </span>
                    );
                  }

                  return (
                    <div
                      key={field.key}
                      className="border-b border-gray-50 pb-3"
                    >
                      <span className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
                        {field.title}
                      </span>

                      <div className="text-sm font-medium">{renderedVal}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-100 px-6 py-4 flex justify-end">
              <button
                onClick={closeViewModal}
                className="rounded-xl border border-gray-200 px-6 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
