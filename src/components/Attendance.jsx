export default function Attendance({ notices }) {
  return (
    <div className="attendance">
      {notices.map(line => <p key={line}>{line}</p>)}
    </div>
  );
}
