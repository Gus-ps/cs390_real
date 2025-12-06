const FormField = ({ label, type = 'text', name, value, onChange, placeholder, error, autoComplete }) => {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
      {error && <small className="field-error">{error}</small>}
    </label>
  );
};

export default FormField;
