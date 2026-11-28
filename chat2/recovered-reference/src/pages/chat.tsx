import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  MessageCircle, Users, UserPlus, Search, Send, Plus, X, Check, LogOut,
  Settings, ChevronLeft, Menu, Bell,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient, useSession } from '@/lib/auth/auth-client';
import { chatApi, type Conversation, type Group, type Message, type UserProfile, type FriendRequest } from '@/lib/chat-api';
import Avatar from '@/components/chat/Avatar';
import { chat } from 'virtual:content';

type Tab = 'chats' | 'groups' | 'friends';
type ActiveChat = { type: 'dm'; conv: Conversation } | { type: 'group'; group: Group };

function formatTime(dateStr?: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' });
}

// ── Message bubble ──────────────────────────────────────────────────────────
function MessageBubble({ msg, isMine }: { msg: Message; isMine: boolean }) {
  return (
    <div className={`flex gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'} items-end mb-2`}>
      {!isMine && <Avatar name={msg.sender?.displayName || msg.sender?.username} avatarUrl={msg.sender?.avatarUrl} size="sm" />}
      <div className={`max-w-[70%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
        {!isMine && (
          <span className="text-xs text-muted-foreground mb-1 ml-1">
            {msg.sender?.displayName || msg.sender?.username}
          </span>
        )}
        <div className={[
          'px-4 py-2 rounded-2xl text-sm leading-relaxed break-words',
          isMine ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm',
        ].join(' ')}>
          {msg.content}
        </div>
        <span className="text-[10px] text-muted-foreground mt-1 mx-1">{formatTime(msg.createdAt)}</span>
      </div>
    </div>
  );
}

// ── Search users modal ──────────────────────────────────────────────────────
function SearchUsersModal({ onClose, onStartChat, friends }: {
  onClose: () => void;
  onStartChat: (userId: string) => void;
  friends: UserProfile[];
}) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<UserProfile[]>([]);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (q.length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      try { setResults(await chatApi.searchUsers(q)); } finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const isFriend = (id: string) => friends.some(f => f.id === id);

  async function sendRequest(userId: string) {
    try {
      await chatApi.sendFriendRequest(userId);
      setSent(s => new Set([...s, userId]));
    } catch (e) {
      alert(String(e));
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-2xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">搜尋用戶</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>
        <Input placeholder="輸入用戶名搜尋…" value={q} onChange={e => setQ(e.target.value)} autoFocus />
        <div className="mt-4 flex flex-col gap-2 max-h-64 overflow-y-auto">
          {loading && <p className="text-sm text-muted-foreground text-center py-4">搜尋中…</p>}
          {!loading && results.map(u => (
            <div key={u.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted">
              <Avatar name={u.displayName || u.username} avatarUrl={u.avatarUrl} size="sm" status={u.status} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{u.displayName || u.username}</p>
                <p className="text-xs text-muted-foreground">@{u.username}</p>
              </div>
              {isFriend(u.id) ? (
                <Button size="sm" variant="outline" onClick={() => { onStartChat(u.id); onClose(); }}>
                  發訊息
                </Button>
              ) : sent.has(u.id) ? (
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Check size={12} />已發送</span>
              ) : (
                <Button size="sm" onClick={() => sendRequest(u.id)}>加好友</Button>
              )}
            </div>
          ))}
          {!loading && q.length >= 2 && results.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">找不到用戶</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Create group modal ──────────────────────────────────────────────────────
function CreateGroupModal({ onClose, friends, onCreated }: {
  onClose: () => void;
  friends: UserProfile[];
  onCreated: (g: Group) => void;
}) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  function toggle(id: string) {
    setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const g = await chatApi.createGroup(name, desc, [...selected]);
      onCreated(g);
      onClose();
    } catch (e) { alert(String(e)); } finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-2xl w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">建立群組</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>
        <div className="flex flex-col gap-3">
          <Input placeholder="群組名稱" value={name} onChange={e => setName(e.target.value)} />
          <Input placeholder="群組描述（選填）" value={desc} onChange={e => setDesc(e.target.value)} />
          <p className="text-sm font-medium text-muted-foreground">邀請好友</p>
          <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
            {friends.map(f => (
              <label key={f.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted cursor-pointer">
                <input type="checkbox" checked={selected.has(f.id)} onChange={() => toggle(f.id)} className="accent-primary" />
                <Avatar name={f.displayName || f.username} avatarUrl={f.avatarUrl} size="sm" />
                <span className="text-sm">{f.displayName || f.username}</span>
              </label>
            ))}
            {!friends.length && <p className="text-sm text-muted-foreground text-center py-2">先加好友才能邀請</p>}
          </div>
          <Button onClick={handleCreate} disabled={loading || !name.trim()} className="bg-primary text-primary-foreground rounded-full">
            {loading ? '建立中…' : '建立群組'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Profile modal ───────────────────────────────────────────────────────────
function ProfileModal({ profile, onClose, onSaved }: {
  profile: UserProfile;
  onClose: () => void;
  onSaved: (p: UserProfile) => void;
}) {
  const [form, setForm] = useState({ displayName: profile.displayName || '', bio: profile.bio || '' });
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    try {
      await chatApi.updateProfile(form);
      onSaved({ ...profile, ...form });
      onClose();
    } catch (e) { alert(String(e)); } finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-2xl w-full max-w-sm p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">個人資料</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>
        <div className="flex flex-col items-center gap-4 mb-6">
          <Avatar name={profile.displayName || profile.username} avatarUrl={profile.avatarUrl} size="lg" status={profile.status} />
          <div className="text-center">
            <p className="font-semibold text-foreground">{profile.displayName || profile.username}</p>
            <p className="text-sm text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Input placeholder="暱稱" value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} />
          <Input placeholder="個人簡介" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
          <Button onClick={handleSave} disabled={loading} className="bg-primary text-primary-foreground rounded-full">
            {loading ? '儲存中…' : '儲存'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main Chat Page ──────────────────────────────────────────────────────────
export default function ChatPage() {
  const navigate = useNavigate();
  const { user: sessionUser, isPending } = useSession();
  const [tab, setTab] = useState<Tab>('chats');
  const [activeChat, setActiveChat] = useState<ActiveChat | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [groups, setGroupsList] = useState<Group[]>([]);
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auth guard
  useEffect(() => {
    if (!isPending && !sessionUser) navigate('/login');
  }, [isPending, sessionUser, navigate]);

  // Load profile + initial data
  useEffect(() => {
    if (!sessionUser) return;
    chatApi.getProfile().then(setProfile).catch(() => null);
    loadSidebarData();
  }, [sessionUser]);

  async function loadSidebarData() {
    const [convs, grps, frs, freqs] = await Promise.all([
      chatApi.getConversations().catch(() => []),
      chatApi.getGroups().catch(() => []),
      chatApi.getFriends().catch(() => []),
      chatApi.getFriendRequests().catch(() => []),
    ]);
    setConversations(convs);
    setGroupsList(grps);
    setFriends(frs);
    setFriendRequests(freqs);
  }

  // Load messages for active chat
  const loadMessages = useCallback(async () => {
    if (!activeChat) return;
    try {
      const msgs = activeChat.type === 'dm'
        ? await chatApi.getMessages(activeChat.conv.id)
        : await chatApi.getGroupMessages(activeChat.group.id);
      setMessages(msgs);
    } catch { /* ignore */ }
  }, [activeChat]);

  useEffect(() => {
    setMessages([]);
    loadMessages();
    if (pollRef.current) clearInterval(pollRef.current);
    if (activeChat) {
      pollRef.current = setInterval(loadMessages, 3000);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [activeChat, loadMessages]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!inputText.trim() || !activeChat || sending) return;
    setSending(true);
    const text = inputText.trim();
    setInputText('');
    try {
      const msg = activeChat.type === 'dm'
        ? await chatApi.sendMessage(activeChat.conv.id, text)
        : await chatApi.sendGroupMessage(activeChat.group.id, text);
      setMessages(prev => [...prev, msg]);
      loadSidebarData();
    } catch (e) {
      setInputText(text);
      alert(String(e));
    } finally {
      setSending(false);
    }
  }

  async function handleStartChat(userId: string) {
    const conv = await chatApi.createConversation(userId);
    await loadSidebarData();
    const friend = friends.find(f => f.id === userId);
    const other = friend || { id: userId };
    setActiveChat({ type: 'dm', conv: { ...conv, other: other as UserProfile, unreadCount: 0 } });
    setTab('chats');
    setSidebarOpen(false);
  }

  async function handleRespondRequest(id: number, action: 'accept' | 'reject') {
    await chatApi.respondFriendRequest(id, action);
    loadSidebarData();
  }

  async function handleLogout() {
    await authClient.signOut();
    navigate('/');
  }

  const currentUserId = sessionUser?.id || '';

  if (isPending) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const chatTitle = activeChat
    ? activeChat.type === 'dm'
      ? (activeChat.conv.other?.displayName || activeChat.conv.other?.username || '聊天')
      : activeChat.group.name
    : '';

  return (
    <>
      <Helmet>
        <title>聊天 — BHT Chat</title>
        <meta name="description" content="BHT Chat 即時通訊 — 私訊、群聊、好友系統。" />
        <meta name="robots" content="noindex" />
      </Helmet>
      <h1 className="sr-only">BHT Chat 聊天室</h1>
      <div className="h-screen flex overflow-hidden bg-background">
        {/* ── Sidebar ── */}
        <aside className={[
          'flex flex-col border-r border-border bg-background transition-all duration-200',
          'w-80 shrink-0',
          sidebarOpen ? 'flex' : 'hidden md:flex',
        ].join(' ')}>
          {/* Sidebar header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <MessageCircle size={14} className="text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">{chat.appName}</span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowSearch(true)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" aria-label="搜尋用戶">
                <Search size={16} />
              </button>
              <button onClick={() => setShowProfile(true)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" aria-label="個人資料">
                <Settings size={16} />
              </button>
              <button onClick={handleLogout} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" aria-label="登出">
                <LogOut size={16} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {([['chats', '私訊', MessageCircle], ['groups', '群組', Users], ['friends', '好友', UserPlus]] as const).map(([t, label, Icon]) => (
              <button key={t} onClick={() => setTab(t)}
                className={['flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors relative',
                  tab === t ? 'text-primary' : 'text-muted-foreground hover:text-foreground'].join(' ')}>
                <Icon size={16} />
                {label}
                {t === 'friends' && friendRequests.length > 0 && (
                  <span className="absolute top-1.5 right-1/4 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] flex items-center justify-center font-bold">
                    {friendRequests.length}
                  </span>
                )}
                {tab === t && <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-primary rounded-full" />}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto">
            {/* Chats tab */}
            {tab === 'chats' && (
              <div>
                {conversations.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
                    <MessageCircle size={32} className="opacity-30" />
                    <p className="text-sm">還沒有私訊</p>
                    <button onClick={() => setShowSearch(true)} className="text-xs text-primary hover:underline">搜尋用戶開始聊天</button>
                  </div>
                )}
                {conversations.map(conv => (
                  <button key={conv.id} onClick={() => { setActiveChat({ type: 'dm', conv }); setSidebarOpen(false); }}
                    className={['w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left',
                      activeChat?.type === 'dm' && activeChat.conv.id === conv.id ? 'bg-muted' : ''].join(' ')}>
                    <Avatar name={conv.other?.displayName || conv.other?.username} avatarUrl={conv.other?.avatarUrl} status={conv.other?.status} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{conv.other?.displayName || conv.other?.username}</p>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{formatTime(conv.lastMessageAt)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{conv.lastMessage?.content || '開始聊天'}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Groups tab */}
            {tab === 'groups' && (
              <div>
                <div className="px-4 py-2">
                  <Button size="sm" onClick={() => setShowCreateGroup(true)}
                    className="w-full bg-primary/10 text-primary hover:bg-primary/20 rounded-xl border-0 gap-2">
                    <Plus size={14} /> 建立群組
                  </Button>
                </div>
                {groups.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
                    <Users size={32} className="opacity-30" />
                    <p className="text-sm">還沒有群組</p>
                  </div>
                )}
                {groups.map(g => (
                  <button key={g.id} onClick={() => { setActiveChat({ type: 'group', group: g }); setSidebarOpen(false); }}
                    className={['w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left',
                      activeChat?.type === 'group' && activeChat.group.id === g.id ? 'bg-muted' : ''].join(' ')}>
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold text-sm shrink-0">
                      {g.name.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{g.name}</p>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{g.memberCount} 人</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{g.lastMessage?.content || g.description || '群組聊天'}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Friends tab */}
            {tab === 'friends' && (
              <div>
                {friendRequests.length > 0 && (
                  <div className="px-4 py-2 border-b border-border">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                      <Bell size={12} /> 好友請求
                    </p>
                    {friendRequests.map(req => (
                      <div key={req.id} className="flex items-center gap-3 py-2">
                        <Avatar name={req.sender?.displayName || req.sender?.username} avatarUrl={req.sender?.avatarUrl} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{req.sender?.displayName || req.sender?.username}</p>
                          <p className="text-xs text-muted-foreground">@{req.sender?.username}</p>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleRespondRequest(req.id, 'accept')}
                            className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90">
                            <Check size={12} />
                          </button>
                          <button onClick={() => handleRespondRequest(req.id, 'reject')}
                            className="w-7 h-7 rounded-full bg-muted text-muted-foreground flex items-center justify-center hover:bg-muted/80">
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="px-4 py-2">
                  <button onClick={() => setShowSearch(true)} className="w-full flex items-center gap-2 py-2 text-sm text-primary hover:underline">
                    <UserPlus size={14} /> 搜尋並加好友
                  </button>
                </div>
                {friends.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
                    <UserPlus size={32} className="opacity-30" />
                    <p className="text-sm">還沒有好友</p>
                  </div>
                )}
                {friends.map(f => (
                  <div key={f.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted">
                    <Avatar name={f.displayName || f.username} avatarUrl={f.avatarUrl} status={f.status} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{f.displayName || f.username}</p>
                      <p className="text-xs text-muted-foreground">@{f.username}</p>
                    </div>
                    <Button size="sm" variant="outline" className="text-xs shrink-0" onClick={() => handleStartChat(f.id)}>
                      發訊息
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile bar */}
          {profile && (
            <div className="border-t border-border px-4 py-3 flex items-center gap-3">
              <Avatar name={profile.displayName || profile.username} avatarUrl={profile.avatarUrl} size="sm" status="online" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{profile.displayName || profile.username}</p>
                <p className="text-xs text-muted-foreground">@{profile.username}</p>
              </div>
            </div>
          )}
        </aside>

        {/* ── Chat area ── */}
        <main className="flex-1 flex flex-col min-w-0">
          {activeChat ? (
            <>
              {/* Chat header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-background shrink-0">
                <button className="md:hidden p-1.5 text-muted-foreground hover:text-foreground" onClick={() => { setActiveChat(null); setSidebarOpen(true); }}>
                  <ChevronLeft size={20} />
                </button>
                {activeChat.type === 'dm' ? (
                  <Avatar name={activeChat.conv.other?.displayName || activeChat.conv.other?.username} avatarUrl={activeChat.conv.other?.avatarUrl} status={activeChat.conv.other?.status} />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold text-sm shrink-0">
                    {activeChat.group.name.slice(0, 2)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{chatTitle}</p>
                  {activeChat.type === 'group' && (
                    <p className="text-xs text-muted-foreground">{activeChat.group.memberCount} 位成員</p>
                  )}
                  {activeChat.type === 'dm' && activeChat.conv.other?.status === 'online' && (
                    <p className="text-xs text-primary">線上</p>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                    <MessageCircle size={40} className="opacity-20" />
                    <p className="text-sm">{chat.emptyMessages}</p>
                  </div>
                )}
                {messages.map(msg => (
                  <MessageBubble key={msg.id} msg={msg} isMine={msg.senderId === currentUserId} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="px-4 py-3 border-t border-border bg-background shrink-0">
                <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex items-center gap-2">
                  <Input
                    placeholder="輸入訊息…"
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    className="flex-1 rounded-full bg-muted border-0 focus-visible:ring-1"
                    disabled={sending}
                  />
                  <Button type="submit" size="icon" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shrink-0" disabled={!inputText.trim() || sending}>
                    <Send size={16} />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4">
              <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
                <MessageCircle size={36} className="text-primary" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-foreground">{chat.appName}</p>
                <p className="text-sm mt-1">{chat.taglineSubtitle}</p>
              </div>
              <Button onClick={() => setShowSearch(true)} className="bg-primary text-primary-foreground rounded-full gap-2">
                <Search size={16} /> <span>{chat.searchCta}</span>
              </Button>
              <button className="md:hidden text-sm text-primary hover:underline" onClick={() => setSidebarOpen(true)}>
                <Menu size={14} className="inline mr-1" />查看側邊欄
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showSearch && (
        <SearchUsersModal onClose={() => setShowSearch(false)} onStartChat={handleStartChat} friends={friends} />
      )}
      {showCreateGroup && (
        <CreateGroupModal onClose={() => setShowCreateGroup(false)} friends={friends}
          onCreated={g => { setGroupsList(prev => [g, ...prev]); setActiveChat({ type: 'group', group: { ...g, memberCount: 1 } }); }} />
      )}
      {showProfile && profile && (
        <ProfileModal profile={profile} onClose={() => setShowProfile(false)} onSaved={setProfile} />
      )}
    </>
  );
}

;window.__airoRenderReceipts?.evaluated("/src/pages/chat.tsx","3fc3fe9aae18695792d35b079e42c53cef4e7ba82da8857a3582cee1bf7b33bc");