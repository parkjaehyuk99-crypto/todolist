import './ProgressMeter.css';

export default function ProgressMeter({ done, total }) {
  const pct = total ? (done / total) * 100 : 0;
  return (
    <div className="progress-meter">
      <p className="progress-meter__text">{done} of {total} done</p>
      <div
        className="progress-meter__track"
        role="progressbar"
        aria-label="Completed tasks"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <span className="progress-meter__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
