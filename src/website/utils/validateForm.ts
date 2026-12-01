import { z, ZodError, ZodType } from "zod";

export function validateForm<T>(
  schema: ZodType<T>,
  formData: unknown,
): {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
} {
  const result = schema.safeParse(formData);
  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }
  const errors: Record<string, string> = {};
  result.error.issues.forEach((issue) => {
    const field = issue.path.join(".");

    if (!errors[field]) {
      errors[field] = issue.message;
    }
  });

  return {
    success: false,
    errors,
  };
}
