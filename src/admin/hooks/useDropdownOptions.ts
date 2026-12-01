import { useState, useEffect } from "react";
import api from "@/admin/lib/axios";
import { getSectionConfig } from "@/admin/config/adminConfig";
import { GetNestedValue } from "@/admin/components/cells/GetNestedValue";

export interface FieldOption {
  label: string;
  value: string;
}

/**
 * A custom hook to fetch and format dropdown options from any admin section.
 * @param sectionKey - The key of the section in ADMIN_SECTION_REGISTRY (e.g., "platter", "typology")
 * @param labelField - The field to use as the label (defaults to "name" or "title")
 * @param valueField - The field to use as the value (defaults to "_id" or "id")
 */
export function useDropdownOptions(
  sectionKey: string | undefined,
  labelField?: string,
  valueField: string = "id", // Changed default to id as per project standard
  customEndpoint?: string,
) {
  const [options, setOptions] = useState<FieldOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sectionKey && !customEndpoint) return;

    const fetchOptions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        let apiPath = "";
        if (customEndpoint) {
          apiPath = customEndpoint;
        } else if (sectionKey) {
          const config = getSectionConfig(sectionKey);
          apiPath = config.endpoint;
        }

        if (!apiPath) return;

        // We fetch with a large limit to get all options for the dropdown
        const response = await api.get(apiPath, {
          params: { limit: 100 },
        });

        const rawData = response.data;
        const data = rawData?.data || rawData || [];
        const rows: any[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.rows)
            ? data.rows
            : Array.isArray(data?.subtypes)
              ? data.subtypes
              : Array.isArray(rawData?.subtypes)
                ? rawData.subtypes
                : [];

        // Determine label field if not provided
        // We check common fields like name, title, label
        const firstRow = rows[0];
        const labelKeys = ["pageName", "projectName", "name", "title", "label"];
        const inferredLabelField =
          labelField ||
          (firstRow
            ? labelKeys.find(
                (key) => key in firstRow && typeof firstRow[key] === "string",
              ) || "name"
            : "name");

        const formattedOptions = rows.map((row: any) => {
          // If row wraps a subTypology / relation object (e.g. from /admin/typologymapping/:id/subtypes)
          const childObj = row.subTypology || row.subtypology || row;

          let rawVal: any;
          if (
            valueField &&
            valueField !== "id" &&
            valueField !== "_id" &&
            row[valueField] !== undefined
          ) {
            rawVal = row[valueField];
          } else if (row.subTypologyId) {
            rawVal = row.subTypologyId;
          } else if (childObj && (childObj.id || childObj._id)) {
            rawVal = childObj.id || childObj._id;
          } else {
            rawVal = row[valueField] || row.id || row._id;
          }

          const val =
            typeof rawVal === "string" &&
            valueField !== "id" &&
            valueField !== "_id"
              ? rawVal.toLowerCase()
              : rawVal;

          let labelVal: any;
          if (labelField && GetNestedValue(row, labelField) !== undefined) {
            labelVal = GetNestedValue(row, labelField);
          } else if (
            labelField &&
            childObj &&
            GetNestedValue(childObj, labelField) !== undefined
          ) {
            labelVal = GetNestedValue(childObj, labelField);
          } else if (
            childObj &&
            (childObj[inferredLabelField] || childObj.name || childObj.title)
          ) {
            labelVal =
              childObj[inferredLabelField] || childObj.name || childObj.title;
          } else {
            labelVal =
              row[inferredLabelField] ||
              row.name ||
              row.projectName ||
              row.title ||
              "Unknown Name";
          }

          return {
            label: String(labelVal),
            value: val,
          };
        });

        setOptions(formattedOptions);
      } catch (err: any) {
        console.error(`Error fetching options for ${sectionKey}:`, err);
        setError(err.message || "Failed to fetch options");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOptions();
  }, [sectionKey, labelField, valueField, customEndpoint]);

  return { options, isLoading, error };
}
