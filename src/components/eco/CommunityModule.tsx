import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, ThumbsUp, Flag, Send, EyeOff, Eye, Trash2 } from 'lucide-react';
import { CommunityPostRecord, Language } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ECO_I18N } from '../../lib/ecoI18n';
import {
  addComment,
  createCommunityPost,
  deleteOwned,
  incrementPostField,
  listComments,
  listCommunityPosts,
  moderatePostHidden,
} from '../../lib/ecoService';

interface CommentRow {
  id: string;
  authorName: string;
  content: string;
}

export function CommunityModule({ lang }: { lang: Language }) {
  const { user, profile, isAdmin } = useAuth();
  const et = ECO_I18N[lang];
  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [title, setTitle] = useState('');
  const [cropTag, setCropTag] = useState('Paddy');
  const [content, setContent] = useState('');
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, CommentRow[]>>({});
  const [commentDraft, setCommentDraft] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setPosts(await listCommunityPosts<CommunityPostRecord>(isAdmin));
    } catch {
      // ignore
    }
  }, [user, isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !content.trim()) return;
    await createCommunityPost({
      authorId: user.uid,
      authorName: profile?.displayName || user.displayName || 'Farmer',
      district: profile?.district || '',
      cropTag,
      title,
      content,
    });
    setTitle('');
    setContent('');
    void load();
  };

  const toggleComments = async (postId: string) => {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null);
      return;
    }
    setOpenCommentsPostId(postId);
    const list = await listComments<CommentRow>(postId);
    setComments((prev) => ({ ...prev, [postId]: list }));
  };

  const handleAddComment = async (postId: string) => {
    if (!user || !commentDraft.trim()) return;
    await addComment(postId, {
      authorId: user.uid,
      authorName: profile?.displayName || user.displayName || 'Farmer',
      content: commentDraft,
    });
    setCommentDraft('');
    const list = await listComments<CommentRow>(postId);
    setComments((prev) => ({ ...prev, [postId]: list }));
  };

  if (!user) {
    return (
      <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
        {et.community.signInNote}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handlePost} className="soft-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-forest-900" />
          <h2 className="text-base font-bold text-forest-950">{et.community.title}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={et.community.postTitle} className="min-h-[42px] sm:col-span-2 rounded-xl border border-forest-900/15 px-3 text-sm" />
          <input value={cropTag} onChange={(e) => setCropTag(e.target.value)} placeholder={et.community.cropTag} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
        </div>
        <textarea required value={content} onChange={(e) => setContent(e.target.value)} rows={3} placeholder={et.community.placeholder} className="w-full rounded-xl border border-forest-900/15 p-3 text-sm" />
        <button type="submit" className="min-h-[42px] rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer">
          {et.community.publish}
        </button>
      </form>

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className={`soft-card-sm rounded-2xl p-4 space-y-2.5 ${p.hiddenByAdmin ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-leaf-700">
                  {p.cropTag} · {p.authorName} {p.district ? `(${p.district})` : ''}
                  {p.hiddenByAdmin ? ' · HIDDEN' : ''}
                </p>
                <h3 className="text-sm font-bold text-forest-950">{p.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={async () => {
                      await moderatePostHidden(p.id, !p.hiddenByAdmin);
                      void load();
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-amber-50 px-2.5 text-[11px] font-semibold text-amber-900 cursor-pointer"
                  >
                    {p.hiddenByAdmin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{p.hiddenByAdmin ? et.community.restore : et.community.hide}</span>
                  </button>
                )}
                {(p.authorId === user.uid || isAdmin) && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteOwned('communityPosts', p.id);
                      setPosts((prev) => prev.filter((x) => x.id !== p.id));
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
                    aria-label={et.common.delete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs leading-relaxed text-forest-900/85">{p.content}</p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={async () => {
                  await incrementPostField(p.id, 'likesCount');
                  setPosts((prev) => prev.map((x) => (x.id === p.id ? { ...x, likesCount: x.likesCount + 1 } : x)));
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-900/75 hover:text-forest-950 cursor-pointer tabular-nums"
              >
                <ThumbsUp className="h-3.5 w-3.5" /> {p.likesCount}
              </button>
              <button
                type="button"
                onClick={() => void toggleComments(p.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-900/75 hover:text-forest-950 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" /> {et.community.comments}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await incrementPostField(p.id, 'reportsCount');
                  setPosts((prev) => prev.map((x) => (x.id === p.id ? { ...x, reportsCount: x.reportsCount + 1 } : x)));
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700/80 hover:text-red-800 cursor-pointer tabular-nums"
              >
                <Flag className="h-3.5 w-3.5" /> {et.community.report} ({p.reportsCount})
              </button>
            </div>

            {openCommentsPostId === p.id && (
              <div className="border-t border-forest-900/10 pt-3 space-y-2">
                {(comments[p.id] || []).map((c) => (
                  <div key={c.id} className="rounded-xl bg-mint-50 px-3 py-2 text-xs">
                    <span className="font-bold text-forest-950">{c.authorName}: </span>
                    <span className="text-forest-900/85">{c.content}</span>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder={et.community.writeComment}
                    className="min-h-[38px] flex-1 rounded-xl border border-forest-900/15 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddComment(p.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-white cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
