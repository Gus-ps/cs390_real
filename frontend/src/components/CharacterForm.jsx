import { useEffect, useState } from 'react';

const empty = { name: '', className: '', race: '', campaignTopic: '', backstory: '' };

const CharacterForm = ({ onSubmit, submitting, initialData, submitLabel = 'Save' }) => {
  const [form, setForm] = useState(initialData || empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(initialData || empty);
    setErrors({});
  }, [initialData]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name required';
    if (!form.className.trim()) errs.className = 'Class required';
    if (!form.race.trim()) errs.race = 'Race required';
    if (!form.campaignTopic.trim()) errs.campaignTopic = 'Topic required';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit(form);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="grid two">
        <label className="field">
          <span>Name</span>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Lyra Dawn" required />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </label>
        <label className="field">
          <span>Class</span>
          <input
            name="className"
            value={form.className}
            onChange={handleChange}
            placeholder="Arcane Ranger"
            required
          />
          {errors.className && <small className="field-error">{errors.className}</small>}
        </label>
      </div>
      <div className="grid two">
        <label className="field">
          <span>Race</span>
          <input name="race" value={form.race} onChange={handleChange} placeholder="Moon Elf" required />
          {errors.race && <small className="field-error">{errors.race}</small>}
        </label>
        <label className="field">
          <span>Campaign Topic</span>
          <input
            name="campaignTopic"
            value={form.campaignTopic}
            onChange={handleChange}
            placeholder="Shattered Isles"
            required
          />
          {errors.campaignTopic && <small className="field-error">{errors.campaignTopic}</small>}
        </label>
      </div>
      <label className="field">
        <span>Backstory</span>
        <textarea
          name="backstory"
          value={form.backstory}
          onChange={handleChange}
          placeholder="A brief origin tale..."
          rows={3}
        />
      </label>
      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? 'Working...' : submitLabel}
      </button>
    </form>
  );
};

export default CharacterForm;
