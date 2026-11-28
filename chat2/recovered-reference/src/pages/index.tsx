import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { MessageCircle, Users, UserPlus, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { home } from 'virtual:content';

const iconMap: Record<string, React.ReactNode> = {
  MessageCircle: <MessageCircle size={24} />,
  Users: <Users size={24} />,
  UserPlus: <UserPlus size={24} />,
};

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>BHT Chat — 隨時隨地，暢快聊天</title>
        <meta name="description" content="BHT Chat 讓你用用戶名就能註冊，無需手機號，馬上與朋友私訊、建立群組聊天。簡單、親切、即時。" />
        <meta property="og:title" content="BHT Chat — 隨時隨地，暢快聊天" />
        <meta property="og:description" content="BHT Chat 讓你用用戶名就能註冊，無需手機號，馬上與朋友私訊、建立群組聊天。" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'BHT Chat',
          applicationCategory: 'CommunicationApplication',
          description: '即時通訊聊天應用，支援私訊、群聊、好友系統，無需手機號即可註冊。',
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-background pt-16 pb-20 md:pt-24 md:pb-28">
          <div
            className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none opacity-[0.06]"
            style={{ background: 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }}
          />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Text */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' as const }}
                className="flex flex-col gap-6"
              >
                <div className="inline-flex items-center gap-2 self-start rounded-full px-4 py-1.5 text-sm font-medium text-primary bg-[hsl(var(--primary)/0.1)]">
                  <Check size={14} />
                  <span>{home.hero.badge}</span>
                </div>
                <h1 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">
                  {home.hero.title}
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                  {home.hero.subtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      size="lg"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 text-base font-medium shadow-sm"
                      asChild
                    >
                      <Link to="/register">{home.hero.ctaPrimary}</Link>
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="rounded-full px-8 text-base font-medium border-border"
                      asChild
                    >
                      <Link to="/#features" className="flex items-center gap-2">
                        {home.hero.ctaSecondary}
                        <ArrowRight size={16} />
                      </Link>
                    </Button>
                  </motion.div>
                </div>
              </motion.div>

              {/* Phone Mockup */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' as const }}
                className="flex justify-center lg:justify-end"
              >
                <div className="relative">
                  <div className="relative w-[260px] h-[520px] bg-foreground rounded-[40px] p-3 shadow-2xl">
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-foreground rounded-full z-10" />
                    <div className="w-full h-full bg-background rounded-[30px] overflow-hidden flex flex-col">
                      <div className="bg-background border-b border-border px-4 pt-8 pb-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                          小
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-foreground">小明</p>
                          <p className="text-[10px] text-primary">線上</p>
                        </div>
                      </div>
                      <div className="flex-1 px-3 py-3 flex flex-col gap-2 overflow-hidden">
                        {home.mockMessages.map((msg) => (
                          <div key={msg.id} className={`flex ${msg.mine ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={[
                                'max-w-[75%] px-3 py-1.5 rounded-2xl text-[11px] leading-relaxed',
                                msg.mine
                                  ? 'bg-primary text-primary-foreground rounded-br-sm'
                                  : 'bg-muted text-foreground rounded-bl-sm',
                              ].join(' ')}
                            >
                              {msg.text}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="px-3 pb-4 pt-2 border-t border-border flex items-center gap-2">
                        <div className="flex-1 bg-muted rounded-full px-3 py-1.5 text-[10px] text-muted-foreground">
                          輸入訊息…
                        </div>
                        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                          <ArrowRight size={12} className="text-primary-foreground" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                    className="absolute -right-4 top-16 bg-background border border-border rounded-2xl px-3 py-2 shadow-lg flex items-center gap-2"
                  >
                    <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    <span className="text-xs font-medium text-foreground">即時送達</span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.75, duration: 0.4 }}
                    className="absolute -left-6 bottom-24 bg-background border border-border rounded-2xl px-3 py-2 shadow-lg flex items-center gap-2"
                  >
                    <Users size={12} className="text-primary shrink-0" />
                    <span className="text-xs font-medium text-foreground">群組聊天</span>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 md:py-28 bg-muted/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-14"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">{home.features.title}</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">{home.features.subtitle}</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {home.features.items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  className="bg-background rounded-2xl p-8 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[hsl(var(--primary)/0.1)] flex items-center justify-center text-primary mb-5">
                    {iconMap[item.icon]}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-20 md:py-28 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-14"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">{home.howItWorks.title}</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">{home.howItWorks.subtitle}</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              <div className="hidden md:block absolute top-10 left-[calc(16.67%+16px)] right-[calc(16.67%+16px)] h-px bg-border" />
              {home.howItWorks.steps.map((step, i) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.12 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="relative z-10 w-20 h-20 rounded-full bg-background border-2 border-primary flex items-center justify-center mb-6 shadow-sm">
                    <span className="text-2xl font-bold text-primary">{step.number}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 md:py-24 bg-primary">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col md:flex-row items-center justify-between gap-8"
            >
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-3">{home.cta.title}</h2>
                <p className="text-primary-foreground/80 text-lg">{home.cta.subtitle}</p>
              </div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="shrink-0">
                <Button
                  size="lg"
                  className="bg-background text-foreground hover:bg-background/90 rounded-full px-10 text-base font-semibold shadow-md"
                  asChild
                >
                  <Link to="/register">{home.cta.button}</Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}

;window.__airoRenderReceipts?.evaluated("/src/pages/index.tsx","e3da8a3697240bf7817704cef7e8810c90a296576d533989399a98e35932eefe");