"use client";

/**
 * FilterSelect Component
 * 
 * Reusable dropdown selector used for filtering data tables in the admin dashboard.
 * 
 * How API Filtering Works:
 * 1. Options Resolution:
 *    - Static options: Provided directly in `filterConfig.options` (e.g., [{ label: "Online", value: "online" }]).
 *    - Dynamic options: Fetched via `useDropdownOptions` if `filterConfig.dynamicSource` is configured.
 * 
 * 2. Selection Event:
 *    - Selecting an option (or "All ...") triggers `onChange(val, label)`.
 *    - The parent page receives `val` and updates its active filter state.
 * 
 * 3. API Call Trigger:
 *    - The parent component includes the filter key-value pair into `params` when invoking the GET request 
 *      (e.g., `api.get(endpoint, { params: { page: 1, limit: 10, [filterName]: val } })`).
 */

import React from "react";
import { FilterConfig } from "@/admin/config/adminConfig";
import { useDropdownOptions } from "@/admin/hooks/useDropdownOptions";
import SelectRows from "./SelectRows";

interface FilterSelectProps {
  /** Filter definition (name, label, options or dynamicSource) */
  filterConfig: FilterConfig;
  /** Currently selected option value */
  value: string;
  /** Callback fired when user selects a new filter option */
  onChange: (val: string, label: string) => void;
}

export default function FilterSelect({
  filterConfig,
  value,
  onChange,
}: FilterSelectProps) {
  // Fetch dynamic dropdown options if dynamicSource or customEndpoint is configured
  const { options, isLoading } = useDropdownOptions(
    filterConfig.dynamicSource,
    filterConfig.labelField,
    filterConfig.valueField || "id",
    filterConfig.customEndpoint,
  );

  // Use dynamic options if dynamicSource or customEndpoint is set; otherwise fallback to static options array
  const resolvedOptions =
    filterConfig.dynamicSource || filterConfig.customEndpoint
      ? options
      : filterConfig.options || [];

  return (
    <SelectRows
      value={value}
      onChange={(val) => {
        // Find matching option label to pass back to parent onChange handler
        const found = resolvedOptions.find((opt) => opt.value === val);
        onChange(val, found ? found.label : "");
      }}
      options={[
        // Default "All" option resets the filter (empty string value)
        { label: `All ${filterConfig.label}`, value: "" },
        ...resolvedOptions,
      ]}
      placeholder={isLoading ? "Loading..." : `All ${filterConfig.label}`}
    />
  );
}
