import { cx } from '../../lib/cx.js';
import { CATEGORIES, PRIORITIES, PRIORITY_TEXT } from '../../lib/tasks.js';
import { draftMeta } from '../../lib/composer.js';
import Button from '../Button/Button.jsx';
import StepNav from '../StepNav/StepNav.jsx';
import StepPicker from '../StepPicker/StepPicker.jsx';
import { StarIcon } from '../Icons/Icons.jsx';
import './Composer.css';

export default function Composer({ ref, composer, compact, onCommit, onCancelEdit }) {
  const { state, flow, currentStep, primaryLabel, refs } = composer;
  const { values, selected, stepIndex, editingId, error } = state;
  const editing = !!editingId;
  const title = values.title.trim();
  const emptyTitle = !title;
  const invalid = !!error;

  const cancel = () => onCancelEdit(editingId);

  const handleSubmit = e => {
    e.preventDefault();
    const r = composer.submit();
    if (r && r.fields) {
      onCommit(r.fields, r.editingId);
      composer.reset({ focus: true });
    }
  };

  const handleKeyDown = e => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      handleSubmit(e);
      return;
    }
    if (e.key === 'Escape') {
      if (editing) cancel();
      else if (stepIndex > 0) composer.goTo(0);
    }
  };

  const submitButton = <Button type="submit" variant="primary">{primaryLabel}</Button>;

  return (
    <section ref={ref} className={cx('composer', compact && 'composer--compact')} aria-label="Add a task">
      <div className="composer__intro">
        <StarIcon className="composer__star" />
        {!compact && (
          <p className="composer__tagline">Write down your daily routine and put your plans into action!</p>
        )}
        <p className="composer__mode">{editing ? 'EDITING' : 'NEW TASK'}</p>
        <h2 className={cx('composer__draft-title', emptyTitle && 'composer__draft-title--empty')}>
          {title || "What's next?"}
        </h2>
        <p className="composer__draft-meta">{draftMeta(state)}</p>
        <StepNav flow={flow} stepIndex={stepIndex} values={values} onGo={composer.goTo} />
      </div>
      <form className="composer__panel composer__panel--inverse" noValidate onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
        <div className="composer__step" key={currentStep}>
          {currentStep === 'title' && (
            <>
              <div className="composer__row">
                <label className="sr-only" htmlFor="composer-title">Task title</label>
                <input
                  id="composer-title"
                  ref={refs.title}
                  className={cx('composer__input', invalid && 'composer__input--invalid')}
                  maxLength={80}
                  autoComplete="off"
                  aria-invalid={invalid || undefined}
                  aria-describedby="composer-message"
                  placeholder={selected.length ? 'Title.. (Enter for next step)' : 'Title.. (Enter to add)'}
                  value={values.title}
                  onChange={e => composer.setField('title', e.target.value)}
                />
                {submitButton}
              </div>
              <StepPicker selected={selected} onToggle={composer.toggleStep} />
            </>
          )}
          {currentStep === 'details' && (
            <div className="composer__row">
              <label className="sr-only" htmlFor="composer-detail">Details</label>
              <input
                id="composer-detail"
                ref={refs.details}
                className="composer__input"
                maxLength={200}
                autoComplete="off"
                placeholder="Details.."
                value={values.detail}
                onChange={e => composer.setField('detail', e.target.value)}
              />
              {submitButton}
            </div>
          )}
          {currentStep === 'deadline' && (
            <div className="composer__row">
              <label className="composer__field">
                <span className="composer__label">Date</span>
                <input
                  ref={refs.deadline}
                  type="date"
                  className="composer__input"
                  value={values.date}
                  onChange={e => composer.setField('date', e.target.value)}
                />
              </label>
              <label className="composer__field">
                <span className="composer__label">Time</span>
                <input
                  type="time"
                  className="composer__input"
                  value={values.time}
                  onChange={e => composer.setField('time', e.target.value)}
                />
              </label>
              {submitButton}
            </div>
          )}
          {currentStep === 'meta' && (
            <div className="composer__row">
              <label className="composer__field">
                <span className="composer__label">Category</span>
                <select
                  ref={refs.meta}
                  className="composer__input composer__input--select"
                  value={values.category}
                  onChange={e => composer.setField('category', e.target.value)}
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <fieldset className="composer__priority">
                <legend className="composer__label">Task Priority</legend>
                {PRIORITIES.map(p => (
                  <label key={p} className="composer__radio">
                    <input
                      type="radio"
                      name="priority"
                      value={p}
                      className="composer__radio-input"
                      checked={values.priority === p}
                      onChange={() => composer.setField('priority', p)}
                    />
                    {PRIORITY_TEXT[p]}
                  </label>
                ))}
              </fieldset>
              {submitButton}
            </div>
          )}
        </div>
        <div className="composer__footer">
          {stepIndex > 0 && (
            <button type="button" className="composer__link" onClick={composer.back}>← Back</button>
          )}
          {editing && (
            <button type="button" className="composer__link" onClick={cancel}>Cancel edit</button>
          )}
          <p id="composer-message" className="composer__message" role="status" aria-live="polite">{error}</p>
        </div>
      </form>
    </section>
  );
}
