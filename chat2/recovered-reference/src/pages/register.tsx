import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { MessageCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth/auth-client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('兩次密碼不一致'); return; }
    if (form.username.length < 3) { setError('用戶名至少 3 個字元'); return; }
    if (form.password.length < 6) { setError('密碼至少 6 個字元'); return; }
    setLoading(true);
    try {
      const email = form.username.toLowerCase() + '@bhtchat.local';
      const result = await authClient.signUp.email({ email, password: form.password, name: form.username });
      if (result.error) { setError(result.error.message || '註冊失敗，請重試'); return; }
      await fetch('/api/profile/username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username }),
      });
      navigate('/chat');
    } catch {
      setError('網路錯誤，請重試');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Helmet>
        <title>註冊 — BHT Chat</title>
        <meta name="description" content="建立你的 BHT Chat 帳號，開始與朋友即時聊天。" />
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center mb-4">
              <MessageCircle size={24} className="text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">建立帳號</h1>
            <p className="text-muted-foreground text-sm mt-1">加入 BHT Chat，開始聊天</p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="username">用戶名</Label>
              <Input id="username" placeholder="輸入用戶名（3-32 字元）" value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                autoComplete="username" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">密碼</Label>
              <div className="relative">
                <Input id="password" type={showPw ? 'text' : 'password'} placeholder="至少 6 個字元"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="new-password" required />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPw(v => !v)} aria-label={showPw ? '隱藏密碼' : '顯示密碼'}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirm">確認密碼</Label>
              <Input id="confirm" type="password" placeholder="再次輸入密碼" value={form.confirm}
                onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                autoComplete="new-password" required />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button type="submit" className="w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90 mt-1" disabled={loading}>
              {loading ? '註冊中…' : '立即註冊'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            已有帳號？{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">登入</Link>
          </p>
        </div>
      </div>
    </>
  );
}

;window.__airoRenderReceipts?.evaluated("/src/pages/register.tsx","b4f912e059bf40b3752e54322108b2d5dc708178ab860f09639886d442baf3bc");