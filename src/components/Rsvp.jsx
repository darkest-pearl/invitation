// A preview only. An enabled flag alone must never activate this form.
export default function Rsvp({ config }) {
  return (
    <div className="rsvp-preview">
      <p>{config.deadline ? `${config.replyBy} ${config.deadline}` : config.prompt}</p>
      <fieldset disabled>
        <legend>{config.preview}</legend>
        <label>{config.name}<input type="text" autoComplete="off" /></label>
        <div className="rsvp-options">
          <label><input type="radio" name="attendance" /> {config.accept}</label>
          <label><input type="radio" name="attendance" /> {config.decline}</label>
        </div>
        <label>
          {config.count}
          <input type="number" min="1" max={config.maxGuests} />
        </label>
        <button type="button">{config.submit}</button>
      </fieldset>
      <p className="privacy-note">{config.privacy}</p>
    </div>
  );
}
