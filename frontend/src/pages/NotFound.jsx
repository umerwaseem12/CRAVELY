import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page narrow">
      <div className="empty-state">
        <span className="section-kicker">404</span>
        <h3>This page slipped off the plate</h3>
        <p>The link may be old, or the page moved.</p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
