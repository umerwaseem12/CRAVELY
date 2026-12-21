import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import AdminShell from "../components/admin/AdminShell";
import { Loader } from "../components/ui/Loader";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";
import { useSeo } from "../lib/seo";

export default function AdminBlogList() {
  useSeo({ title: "Blog Posts — Admin", noindex: true });

  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  };

  const load = useCallback(async () => {
    const query = filter ? `?limit=50&status=${filter}` : "?limit=50";
    const data = await api.get(`/api/admin/blog${query}`);
    setPosts(data.posts || []);
  }, [filter]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load()
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  async function togglePublish(post) {
    const nextStatus = post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      setError("");
      await api.put(`/api/admin/blog/${post.id}`, { status: nextStatus });
      await load();
      flash(nextStatus === "PUBLISHED" ? "Post published" : "Post moved to drafts");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deletePost(post) {
    const ok = window.confirm(`Delete "${post.title}"? This cannot be undone.`);
    if (!ok) return;
    try {
      setError("");
      await api.delete(`/api/admin/blog/${post.id}`);
      await load();
      flash("Post deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AdminShell title="Blog" hint="Create, edit, publish and delete blog posts" active="blog">
      {notice ? <div className="toast admin-toast">{notice}</div> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <section className="panel admin-blog-panel">
        <div className="panel-head">
          <h2>Blog posts ({posts.length})</h2>
          <div className="head-actions">
            <select
              className="inline-select-input"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter posts by status"
            >
              <option value="">All posts</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Drafts</option>
            </select>
            <Link to="/admin/blog/new" className="btn btn-primary btn-sm">
              <Plus size={14} /> New post
            </Link>
          </div>
        </div>

        {loading ? (
          <Loader label="Loading blog posts…" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th>Author</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="admin-blog-post-cell">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt=""
                            className="admin-blog-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <span className="admin-blog-thumb admin-blog-thumb-empty" aria-hidden="true" />
                        )}
                        <div className="admin-blog-post-meta">
                          <strong>{post.title}</strong>
                          <span className="admin-blog-slug">/{post.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{post.slug}</td>
                    <td>
                      <span className={`badge ${post.status === "PUBLISHED" ? "success" : "warning"}`}>
                        {post.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>{post.author || "CRAVELY Kitchen"}</td>
                    <td>{formatDate(post.updatedAt)}</td>
                    <td className="row-actions">
                      <Link to={`/admin/blog/${post.id}/edit`} className="link-btn">
                        <Pencil size={13} /> Edit
                      </Link>
                      <button type="button" className="link-btn" onClick={() => togglePublish(post)}>
                        {post.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="link-btn danger" onClick={() => deletePost(post)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <p className="muted">No blog posts yet. Create your first post.</p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
