// A preview only. An enabled flag alone must never activate this form.
export default function Rsvp({ config }) {
  return (
    <div className="rsvp-preview">
      <p>{config.deadline ? `${config.replyBy} ${config.deadline}` : config.prompt}</p>
      <fieldset disabled>
        <legend>{config.preview}</legend>
        <label>Full name<input type="text" placeholder="Your full name" autoComplete="off" /></label>
        <div className="rsvp-options">
          <label><input type="radio" name="attendance" /> {config.accept}</label>
          <label><input type="radio" name="attendance" /> {config.decline}</label>
        </div>
        <label>
          Number of guests
          <input type="number" min="1" max={config.maxGuests} defaultValue="1" />
        </label>
        <button className="primary" type="button">Send RSVP</button>
      </fieldset>
      <p className="fine-print">{config.privacy}</p>
    </div>
  );
}
