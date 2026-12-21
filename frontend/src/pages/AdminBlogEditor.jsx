import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { marked } from "marked";
import { ArrowLeft, Check, ImagePlus, Save, Trash2, Upload, X } from "lucide-react";
import AdminShell from "../components/admin/AdminShell";
import { Loader } from "../components/ui/Loader";
import { api } from "../lib/api";
import { useSeo } from "../lib/seo";

const EMPTY = {
  title: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  excerpt: "",
  coverImage: "",
  coverImageAlt: "",
  content: "",
  status: "DRAFT",
};

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminBlogEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const textareaRef = useRef(null);

  useSeo({ title: isNew ? "New Blog Post — Admin" : "Edit Blog Post — Admin", noindex: true });

  const [form, setForm] = useState(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [postId, setPostId] = useState(id || null);

  useEffect(() => {
    if (isNew) return undefined;
    let active = true;
    setLoading(true);
    api
      .get(`/api/admin/blog/${id}`)
      .then((data) => {
        if (!active) return;
        const post = data.post;
        setForm({
          title: post.title || "",
          slug: post.slug || "",
          metaTitle: post.metaTitle || "",
          metaDescription: post.metaDescription || "",
          excerpt: post.excerpt || "",
          coverImage: post.coverImage || "",
          coverImageAlt: post.coverImageAlt || "",
          content: post.content || "",
          status: post.status || "DRAFT",
        });
        setSlugTouched(true);
        setPostId(post.id);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isNew]);

  const previewHtml = useMemo(() => marked.parse(form.content || ""), [form.content]);

  const checklist = useMemo(() => {
    const html = previewHtml || "";
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    const imageTags = html.match(/<img\b[^>]*>/gi) || [];
    const allContentImagesHaveAlt = imageTags.every((tag) => /alt\s*=\s*["'][^"']+["']/i.test(tag));
    const hasCoverAlt = !form.coverImage.trim() || form.coverImageAlt.trim().length > 0;
    const hasInternalLink =
      /href\s*=\s*["'](\/|https:\/\/cravely1\.vercel\.app)/i.test(html) ||
      /\]\((\/|https:\/\/cravely1\.vercel\.app)/i.test(form.content);
    return [
      { ok: h1Count === 0, label: "One H1 only (page title is the only H1)" },
      { ok: form.metaDescription.trim().length > 0, label: "Has a meta description" },
      { ok: allContentImagesHaveAlt && hasCoverAlt, label: "All images have alt text" },
      { ok: hasInternalLink, label: "Content has an internal link" },
    ];
  }, [previewHtml, form.coverImage, form.coverImageAlt, form.metaDescription, form.content]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleTitleChange(value) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }));
  }

  async function handleUpload(file, target) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG or WebP images are allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller.");
      return;
    }
    try {
      setError("");
      setUploading(target);
      const data = await api.uploadFile("/api/admin/blog/upload", file);
      if (target === "cover") {
        setForm((prev) => ({ ...prev, coverImage: data.url }));
        setNotice("Cover image uploaded");
      } else {
        const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        const snippet = `\n\n![${alt}](${data.url})\n\n`;
        setForm((prev) => {
          const textarea = textareaRef.current;
          const start = textarea?.selectionStart ?? prev.content.length;
          const end = textarea?.selectionEnd ?? prev.content.length;
          return {
            ...prev,
            content: prev.content.slice(0, start) + snippet + prev.content.slice(end),
          };
        });
        setNotice("Image added to content");
      }
      setTimeout(() => setNotice(""), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading("");
    }
  }

  async function save(nextStatus) {
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    try {
      setError("");
      setSaving(true);
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        excerpt: form.excerpt.trim(),
        coverImage: form.coverImage.trim(),
        coverImageAlt: form.coverImageAlt.trim(),
        content: marked.parse(form.content || ""),
        status: nextStatus,
      };
      const data = postId
        ? await api.put(`/api/admin/blog/${postId}`, payload)
        : await api.post("/api/admin/blog", payload);
      setForm((prev) => ({
        ...prev,
        slug: data.post.slug,
        status: data.post.status,
      }));
      setPostId(data.post.id);
      setNotice("Post saved");
      setTimeout(() => setNotice(""), 2500);
      if (!postId) navigate(`/admin/blog/${data.post.id}/edit`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePost() {
    if (!postId) return;
    const ok = window.confirm(`Delete "${form.title || "this post"}"? This cannot be undone.`);
    if (!ok) return;
    try {
      setError("");
      setSaving(true);
      await api.delete(`/api/admin/blog/${postId}`);
      navigate("/admin/blog");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title={isNew ? "New blog post" : "Edit blog post"}
      hint="Write the post, check SEO, then save as draft or publish"
      active="blog"
    >
      {notice ? <div className="toast admin-toast">{notice}</div> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {loading ? (
        <Loader label="Loading post…" />
      ) : (
        <form
          className="panel blog-editor-form admin-blog-panel"
          onSubmit={(event) => {
            event.preventDefault();
            save(form.status);
          }}
        >
          <div className="panel-head">
            <h2>{isNew ? "Create post" : "Edit post"}</h2>
            <div className="head-actions">
              <Link to="/admin/blog" className="btn btn-ghost btn-sm">
                <ArrowLeft size={14} /> Back to posts
              </Link>
              {form.status === "PUBLISHED" && form.slug ? (
                <a href={`/blog/${form.slug}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  View live post
                </a>
              ) : null}
              {!isNew ? (
                <button type="button" className="link-btn danger" onClick={deletePost} disabled={saving}>
                  <Trash2 size={14} /> Delete
                </button>
              ) : null}
            </div>
          </div>

          <div className="form-grid">
            <label className="span-2">
              Title *
              <input
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                maxLength={200}
                required
              />
            </label>

            <label>
              Slug (URL)
              <input
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  updateField("slug", slugify(event.target.value));
                }}
                placeholder="auto-generated from title"
                maxLength={120}
              />
            </label>

            <label>
              Slug preview
              <input value={`/blog/${form.slug || "your-post-slug"}`} readOnly />
            </label>

            <label>
              Meta title
              <input
                value={form.metaTitle}
                onChange={(event) => updateField("metaTitle", event.target.value)}
                maxLength={60}
                placeholder="Leave empty to use title | CRAVELY"
              />
              <span className={`char-count ${form.metaTitle.length > 60 ? "is-over" : ""}`}>
                {form.metaTitle.length}/60
              </span>
            </label>

            <label>
              Meta description
              <textarea
                rows={3}
                value={form.metaDescription}
                onChange={(event) => updateField("metaDescription", event.target.value)}
                maxLength={160}
              />
              <span className={`char-count ${form.metaDescription.length > 160 ? "is-over" : ""}`}>
                {form.metaDescription.length}/160
              </span>
            </label>

            <label className="span-2">
              Excerpt
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(event) => updateField("excerpt", event.target.value)}
                maxLength={500}
              />
              <span className="char-count">{form.excerpt.length}/500</span>
            </label>

            <label>
              Cover image URL
              <input
                value={form.coverImage}
                onChange={(event) => updateField("coverImage", event.target.value)}
                placeholder="/images/... or https://..."
              />
            </label>

            <label>
              Cover image alt text
              <input
                value={form.coverImageAlt}
                onChange={(event) => updateField("coverImageAlt", event.target.value)}
                maxLength={200}
              />
            </label>

            <div className="span-2 blog-cover-row">
              <label className="btn btn-ghost btn-sm blog-upload-btn">
                <Upload size={14} /> {uploading === "cover" ? "Uploading…" : "Upload cover image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(event) => {
                    handleUpload(event.target.files?.[0], "cover");
                    event.target.value = "";
                  }}
                />
              </label>
              <small className="muted">JPG, PNG or WebP, max 2 MB.</small>
              {form.coverImage ? (
                <img src={form.coverImage} alt={form.coverImageAlt || "Cover preview"} className="blog-cover-preview admin-blog-cover-preview" />
              ) : null}
            </div>
          </div>

          <div className="blog-editor-grid">
            <label>
              Content (Markdown or safe HTML)
              <div className="blog-editor-tools">
                <label className="btn btn-ghost btn-sm blog-upload-btn">
                  <ImagePlus size={14} /> {uploading === "inline" ? "Uploading…" : "Upload in-post image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(event) => {
                      handleUpload(event.target.files?.[0], "inline");
                      event.target.value = "";
                    }}
                  />
                </label>
                <small className="muted">Use ## for H2, ### for H3, and [text](/) for links.</small>
              </div>
              <textarea
                ref={textareaRef}
                rows={20}
                value={form.content}
                onChange={(event) => updateField("content", event.target.value)}
                placeholder={"## Heading\n\nWrite the post here...\n\n- Point one\n- Point two"}
              />
            </label>

            <div>
              <span className="blog-editor-preview-label">Preview</span>
              <div className="blog-content blog-editor-preview admin-blog-preview-frame" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            </div>
          </div>

          <div className="blog-editor-footer">
            <div className="seo-box">
              <h3>SEO checklist</h3>
              <ul className="seo-checklist">
                {checklist.map((item) => (
                  <li key={item.label} className={item.ok ? "ok" : "bad"}>
                    {item.ok ? <Check size={14} /> : <X size={14} />} {item.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="blog-editor-actions">
              {form.status === "PUBLISHED" ? (
                <>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Save size={15} /> {saving ? "Saving…" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={saving}
                    onClick={() => save("DRAFT")}
                  >
                    Unpublish
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-ghost" disabled={saving} onClick={() => save("DRAFT")}>
                    <Save size={15} /> {saving ? "Saving…" : "Save draft"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={saving}
                    onClick={() => save("PUBLISHED")}
                  >
                    Publish
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
