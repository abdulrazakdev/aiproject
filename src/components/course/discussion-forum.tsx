"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { MessageSquare, ThumbsUp, ThumbsDown, CheckCircle, Plus, Send, ChevronDown, ChevronUp } from "lucide-react";

interface DiscussionForumProps {
  courseId: string;
}

export function DiscussionForum({ courseId }: DiscussionForumProps) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [filter, setFilter] = useState("recent");

  useEffect(() => {
    fetchPosts();
  }, [courseId]);

  async function fetchPosts() {
    try {
      const res = await fetch(`/api/discussions?courseId=${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePost() {
    if (!newTitle.trim() || !newContent.trim()) return;
    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent, courseId }),
      });
      if (res.ok) {
        setNewTitle("");
        setNewContent("");
        setShowForm(false);
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleReply(postId: string) {
    if (!replyContent.trim()) return;
    try {
      const res = await fetch(`/api/discussions/${postId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyContent }),
      });
      if (res.ok) {
        setReplyContent("");
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleVote(postId: string, value: number) {
    try {
      await fetch(`/api/discussions/${postId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Discussion ({posts.length})</h3>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1" /> Ask a Question
        </Button>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {["recent", "popular", "unanswered"].map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="text-xs capitalize">
            {f}
          </Button>
        ))}
      </div>

      {/* New Post Form */}
      {showForm && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <Input placeholder="Question title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
            <Textarea placeholder="Describe your question..." value={newContent} onChange={(e) => setNewContent(e.target.value)} rows={3} />
            <div className="flex gap-2 justify-end">
              <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button size="sm" onClick={handleCreatePost}>Post Question</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <MessageSquare className="h-12 w-12 mx-auto mb-2 text-gray-300" />
          <p>No discussions yet. Be the first to ask!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-4">
                <div className="flex gap-3">
                  {/* Votes */}
                  <div className="flex flex-col items-center gap-1">
                    <button onClick={() => handleVote(post.id, 1)} className="p-1 hover:text-blue-600 text-gray-400">
                      <ThumbsUp className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-medium">{post.votes?.reduce((a: number, v: any) => a + v.value, 0) || 0}</span>
                    <button onClick={() => handleVote(post.id, -1)} className="p-1 hover:text-red-600 text-gray-400">
                      <ThumbsDown className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-sm">{post.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[10px]">{getInitials(post.user?.name || "")}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-gray-500">{post.user?.name}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {post.isResolved && <Badge variant="outline" className="text-green-600 text-xs"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>}
                        <Badge variant="secondary" className="text-xs">
                          <MessageSquare className="h-3 w-3 mr-1" />{post.replies?.length || 0}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mt-2">{post.content}</p>

                    <button
                      onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                      className="text-xs text-blue-600 mt-2 flex items-center gap-1 hover:underline"
                    >
                      {expandedPost === post.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      {expandedPost === post.id ? "Hide" : "Show"} replies ({post.replies?.length || 0})
                    </button>

                    {expandedPost === post.id && (
                      <div className="mt-3 space-y-3 pl-4 border-l-2 border-gray-100">
                        {post.replies?.map((reply: any) => (
                          <div key={reply.id} className="flex gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px]">{getInitials(reply.user?.name || "")}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium">{reply.user?.name}</span>
                                {reply.isAnswer && <Badge className="text-[10px] px-1 py-0 bg-green-100 text-green-700">Answer</Badge>}
                                <span className="text-[10px] text-gray-400">{new Date(reply.createdAt).toLocaleDateString()}</span>
                              </div>
                              <p className="text-xs text-gray-600 mt-0.5">{reply.content}</p>
                            </div>
                          </div>
                        ))}

                        <div className="flex gap-2 mt-2">
                          <Input
                            placeholder="Write a reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="text-xs h-8"
                          />
                          <Button size="sm" className="h-8" onClick={() => handleReply(post.id)}>
                            <Send className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
