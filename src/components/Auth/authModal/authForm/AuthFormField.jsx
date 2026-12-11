import { useId } from "react";

export default function AuthFormField({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    error,
    right,
    extraLabel,
    id,
    inputRef,
    name,
    autoComplete,
    inputMode,
    required = true,
}) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
        <div className="auth-form-field">
            <div className="auth-form-field-heading">
                <label htmlFor={inputId}>{label}</label>
                {extraLabel}
            </div>
            <div className="auth-form-input-wrap" data-invalid={Boolean(error)}>
                <input
                    ref={inputRef}
                    id={inputId}
                    name={name}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    required={required}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                />
                {right}
            </div>
            {error && <p id={errorId} role="alert" className="auth-form-field-error">{error}</p>}
        </div>
    );
}
