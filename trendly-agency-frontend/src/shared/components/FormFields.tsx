import * as React from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Input } from "@/shared/ui/Input";
import { MoneyInput } from "@/shared/ui/MoneyInput";
import { Textarea } from "@/shared/ui/Textarea";
import { TagInput, type TagInputProps } from "@/shared/ui/TagInput";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/ui/Field";
import { Select, SelectContent, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { SearchableSelect, type SearchableSelectOption } from "@/shared/ui/SearchableSelect";
import { useTranslation } from "react-i18next";

interface BaseFormFieldProps {
  label?: string;
  id?: string;
  required?: boolean;
  error?: string | string[] | null;
  className?: string;
  children: React.ReactNode;
}

export function BaseFormField({
  label,
  id,
  required,
  error,
  className,
  children,
}: BaseFormFieldProps) {
  const hasError = !!error;

  return (
    <Field data-invalid={hasError || undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={id} className="flex items-center gap-1">
          {label}
          {required ? <span className="text-destructive">*</span> : null}
        </FieldLabel>
      )}
      {children}
      {hasError && (
        <FieldError
          id={id ? `${id}-error` : undefined}
          errors={Array.isArray(error) ? error : error ? [error] : []}
          className="text-sm"
        />
      )}
    </Field>
  );
}

interface ManualFormInputProps extends Omit<React.ComponentProps<typeof Input>, "error"> {
  label?: string;
  required?: boolean;
  error?: string | string[] | null;
  transformValue?: (value: string) => string;
}

export function FormInput({
  label,
  id,
  required,
  error,
  transformValue,
  onChange,
  ...props
}: ManualFormInputProps) {
  const fieldId = id ?? props.name;
  const hasError = !!error;

  return (
    <BaseFormField label={label} id={fieldId} required={required} error={error}>
      <div className="relative">
        <Input
          id={fieldId}
          uiSize="lg"
          {...props}
          onChange={(e) => {
            const val = transformValue ? transformValue(e.target.value) : e.target.value;
            if (onChange) {
              const newEvent = { ...e, target: { ...e.target, value: val } };
              onChange(newEvent as React.ChangeEvent<HTMLInputElement>);
            }
          }}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? `${fieldId}-error` : undefined}
        />
        {hasError && (
          <span className="text-destructive absolute top-1/2 right-3 -translate-y-1/2" aria-hidden>
            <AlertCircle className="size-4" />
          </span>
        )}
      </div>
    </BaseFormField>
  );
}

interface ManualFormMoneyInputProps {
  label?: string;
  id?: string;
  required?: boolean;
  error?: string | string[] | null;
  value: string;
  onChange: (digitsOnly: string) => void;
  placeholder?: string;
  currency?: string;
}

export function FormMoneyInput({
  label,
  id,
  required,
  error,
  value,
  onChange,
  placeholder,
  currency,
}: ManualFormMoneyInputProps) {
  const hasError = !!error;
  return (
    <BaseFormField label={label} id={id} required={required} error={error}>
      <MoneyInput
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        currency={currency}
        error={hasError}
      />
    </BaseFormField>
  );
}

interface ManualFormTextareaProps extends Omit<React.ComponentProps<typeof Textarea>, "error"> {
  label?: string;
  required?: boolean;
  error?: string | string[] | null;
}

export function FormTextarea({ label, id, required, error, ...props }: ManualFormTextareaProps) {
  const fieldId = id ?? props.name;
  const hasError = !!error;

  return (
    <BaseFormField label={label} id={fieldId} required={required} error={error}>
      <Textarea
        id={fieldId}
        {...props}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? `${fieldId}-error` : undefined}
      />
    </BaseFormField>
  );
}

interface ManualFormTagInputProps extends Omit<TagInputProps, "hasError"> {
  label?: string;
  required?: boolean;
  error?: string | string[] | null;
  hint?: string;
}

export function FormTagInput({
  label,
  id,
  required,
  error,
  hint,
  ...props
}: ManualFormTagInputProps) {
  const fieldId = id ?? props.name;
  const hasError = !!error;

  return (
    <BaseFormField label={label} id={fieldId} required={required} error={error}>
      <TagInput {...props} id={fieldId} hasError={hasError} hint={hint} />
    </BaseFormField>
  );
}

interface ManualFormSelectProps extends React.ComponentProps<typeof Select> {
  label?: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  error?: string | string[] | null;
  children: React.ReactNode;
}

export function FormSelect({
  label,
  id,
  placeholder,
  required,
  error,
  children,
  ...props
}: ManualFormSelectProps) {
  const { t } = useTranslation();
  const fieldId = id;
  const hasError = !!error;

  return (
    <BaseFormField label={label} id={fieldId} required={required} error={error}>
      <Select {...props}>
        <SelectTrigger id={fieldId} uiSize="lg" aria-invalid={hasError || undefined}>
          <SelectValue placeholder={placeholder ?? t("common.select")} />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </BaseFormField>
  );
}

interface FormTextFieldProps<T extends FieldValues> extends Omit<
  ManualFormInputProps,
  "value" | "onChange" | "onBlur" | "name"
> {
  control: Control<T>;
  name: Path<T>;
}

export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  id,
  placeholder,
  type = "text",
  required,
  disabled,
  transformValue,
  ...props
}: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormInput
          {...props}
          label={label}
          id={id ?? name}
          required={required}
          error={fieldState.error?.message}
          type={type}
          placeholder={placeholder}
          value={field.value ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          disabled={disabled}
          transformValue={transformValue}
          ref={field.ref}
        />
      )}
    />
  );
}

export function FormPasswordField<T extends FieldValues>({
  control,
  name,
  label,
  id,
  placeholder,
  required,
  disabled,
  ...props
}: Omit<FormTextFieldProps<T>, "type">) {
  const [visible, setVisible] = React.useState(false);
  const fieldId = id ?? name;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const hasError = !!fieldState.error?.message;

        return (
          <BaseFormField
            label={label}
            id={fieldId}
            required={required}
            error={fieldState.error?.message}
          >
            <div className="relative">
              <Input
                {...props}
                id={fieldId}
                uiSize="lg"
                type={visible ? "text" : "password"}
                placeholder={placeholder}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={disabled}
                ref={field.ref}
                className="pr-10"
                aria-invalid={hasError || undefined}
                aria-describedby={hasError ? `${fieldId}-error` : undefined}
              />
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
                onClick={() => setVisible((v) => !v)}
                tabIndex={-1}
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </BaseFormField>
        );
      }}
    />
  );
}

interface FormSelectFieldProps<T extends FieldValues> extends Omit<
  ManualFormSelectProps,
  "value" | "onValueChange" | "name"
> {
  control: Control<T>;
  name: Path<T>;
}

export function FormSelectField<T extends FieldValues>({
  control,
  name,
  label,
  id,
  placeholder,
  required,
  disabled,
  children,
}: FormSelectFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormSelect
          label={label}
          id={id ?? name}
          required={required}
          error={fieldState.error?.message}
          placeholder={placeholder}
          value={field.value}
          onValueChange={field.onChange}
          disabled={disabled}
        >
          {children}
        </FormSelect>
      )}
    />
  );
}

interface ManualFormSearchableSelectProps {
  label?: string;
  id?: string;
  options: SearchableSelectOption[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  required?: boolean;
  error?: string | string[] | null;
  disabled?: boolean;
  clearable?: boolean;
  loading?: boolean;
  loadingLabel?: string;
}

export function FormSearchableSelect({
  label,
  id,
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  required,
  error,
  disabled,
  clearable,
  loading,
  loadingLabel,
}: ManualFormSearchableSelectProps) {
  const { t } = useTranslation();
  const hasError = !!error;

  return (
    <BaseFormField label={label} id={id} required={required} error={error}>
      <SearchableSelect
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? t("common.select")}
        searchPlaceholder={searchPlaceholder ?? t("common.search")}
        emptyMessage={emptyMessage ?? t("common.noResults")}
        hasError={hasError}
        disabled={disabled}
        clearable={clearable}
        loading={loading}
        loadingLabel={loadingLabel}
      />
    </BaseFormField>
  );
}

export { FieldGroup };
