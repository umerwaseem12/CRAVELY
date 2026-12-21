import { Link } from "react-router-dom";
import { useSeo } from "../lib/seo";

export default function NotFound() {
  useSeo({ title: "Page Not Found", noindex: true });
  return (
    <div className="page narrow">
      <div className="empty-state">
        <span className="section-kicker">404</span>
        <h1>This page slipped off the plate</h1>
        <p>The link may be old, or the page moved.</p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
