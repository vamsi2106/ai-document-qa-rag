import "./SuggestedQuestions.css";

export default function SuggestedQuestions({
  questions,
  disabled,
  onSelect,
}) {
  if (!questions.length) return null;

  return (
    <section className="card suggestions">
      <div className="card__header">
        <h2>Suggested</h2>
        <span className="card__hint">AI generated</span>
      </div>
      <div className="suggestions__list">
        {questions.map((q) => (
          <button
            key={q}
            type="button"
            className="suggestions__btn"
            disabled={disabled}
            onClick={() => onSelect(q)}
          >
            <span>{q}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="m9 6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </section>
  );
}
