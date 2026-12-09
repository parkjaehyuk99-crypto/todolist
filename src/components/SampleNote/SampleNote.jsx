import './SampleNote.css';

export default function SampleNote({ onClear }) {
  return (
    <p className="sample-note">
      Sample tasks · <button type="button" className="sample-note__clear" onClick={onClear}>Clear all</button>
    </p>
  );
}
