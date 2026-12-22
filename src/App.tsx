import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown, ArrowUpRight, Github, Mail, Menu, X, Code2, Database,
  Globe2, Smartphone, Terminal, Layers3, Sparkles, Send, CheckCircle2,
  ExternalLink, LockKeyhole, LogOut, Plus, Pencil, Trash2, LoaderCircle,
  Cpu, Braces, Server, Workflow
} from 'lucide-react'
import { hasSupabase, supabase, type Project } from './lib/supabase'

const fallbackProjects: Project[] = [
  { id: 'school', title: '7-MAKTAB', slug: '7-maktab', category: 'Education platform', description: 'Maktab uchun yangiliklar, galereya, tadbirlar va administrator boshqaruv panelini birlashtirgan rasmiy raqamli platforma.', image_url: null, tech_stack: ['React', 'TypeScript', 'Supabase', 'Cloudflare'], github_url: 'https://github.com/bekruzbek-dev/maktab-tizim', live_url: 'https://maktab-tizim.bekruz219.workers.dev/', featured: true, sort_order: 1 },
  { id: 'itex', title: 'ITEX EDU', slug: 'itex-edu', category: 'Learning platform', description: 'Ta’lim jarayonini raqamli muhitga olib kirishga yo‘naltirilgan ITEX EDU loyihasi.', image_url: null, tech_stack: ['Web', 'Supabase'], github_url: null, live_url: 'https://itex-school.netlify.app/', featured: true, sort_order: 2 },
  { id: 'voice', title: 'OVOZ', slug: 'ovoz', category: 'Voice assistant concept', description: 'O‘zbek tiliga yo‘naltirilgan ovozli yordamchi konsepsiyasi va brauzer nutq texnologiyalari tajribasi.', image_url: null, tech_stack: ['JavaScript', 'Web Speech API', 'HTML', 'CSS'], github_url: 'https://github.com/bekruzbek-dev/OVOZ', live_url: null, featured: false, sort_order: 3 },
  { id: 'brend', title: 'BREND ROWS', slug: 'brend-rows', category: 'Android commerce', description: 'Mobil savdo tajribasiga yo‘naltirilgan Android do‘kon ilovasi loyihasi.', image_url: null, tech_stack: ['Android'], github_url: 'https://github.com/bekruzbek-dev/brend-rows-app', live_url: null, featured: false, sort_order: 4 },
]

const stack = [
  { name: 'React', icon: Braces, group: 'Frontend' }, { name: 'TypeScript', icon: Code2, group: 'Frontend' },
  { name: 'JavaScript', icon: Terminal, group: 'Frontend' }, { name: 'Tailwind CSS', icon: Layers3, group: 'Frontend' },
  { name: 'Supabase', icon: Database, group: 'Backend' }, { name: 'Python', icon: Code2, group: 'Backend' },
  { name: 'Node.js', icon: Server, group: 'Backend' }, { name: 'Cloudflare', icon: Globe2, group: 'Tools' },
  { name: 'Git & GitHub', icon: Github, group: 'Tools' }, { name: 'Framer Motion', icon: Workflow, group: 'Tools' },
  { name: 'Android', icon: Smartphone, group: 'Tools' }, { name: 'AI tools', icon: Cpu, group: 'Tools' },
]

const reveal = { hidden: { opacity:  0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: .65, ease: [0.22, 1, 0.36, 1] as const } } }

function App() {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)
  const [session, setSession] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [editing, setEditing] = useState<Project | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', slug: '', category: 'Web application', description: '', image_url: '', tech_stack: 'React, TypeScript', github_url: '', live_url: '', featured: true, sort_order: 10 })

  useEffect(() => {
    if (!supabase) return
    supabase.from('projects').select('*').eq('published', true).order('sort_order').then(({ data }) => {
      if (data?.length) setProjects(data as Project[])
    })
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const check = async () => {
      if (!supabase || !session?.user?.id) { setIsAdmin(false); return }
      const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      setIsAdmin(data?.role === 'admin')
    }
    void check()
  }, [session])

  useEffect(() => {
    if (window.location.hash === '#admin') setAdminOpen(true)
  }, [])

  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false) }

  const sendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!supabase) { setNotice('Xabar yuborish uchun Supabase sozlamalari kerak.'); return }
    setSending(true); setNotice('')
    const formElement = e.currentTarget
    const fd = new FormData(formElement)
    const { error } = await supabase.from('messages').insert({ name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message') })
    setSending(false)
    if (error) setNotice('Xabar yuborilmadi. Birozdan so‘ng qayta urinib ko‘ring.')
    else { setSent(true); formElement.reset() }
  }

  const login = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    const { error } = await supabase.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
    if (error) setNotice('Email yoki parol noto‘g‘ri.')
    else setNotice('')
  }

  const startEdit = (p?: Project) => {
    setEditing(p ?? null)
    setForm(p ? { title: p.title, slug: p.slug, category: p.category, description: p.description, image_url: p.image_url ?? '', tech_stack: p.tech_stack.join(', '), github_url: p.github_url ?? '', live_url: p.live_url ?? '', featured: p.featured, sort_order: p.sort_order } : { title: '', slug: '', category: 'Web application', description: '', image_url: '', tech_stack: 'React, TypeScript', github_url: '', live_url: '', featured: true, sort_order: 10 })
  }

  const saveProject = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !isAdmin) return
    setSaving(true)
    const payload = { title: form.title, slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), category: form.category, description: form.description, image_url: form.image_url || null, tech_stack: form.tech_stack.split(',').map(s => s.trim()).filter(Boolean), github_url: form.github_url || null, live_url: form.live_url || null, featured: form.featured, sort_order: Number(form.sort_order), published: true }
    const result = editing ? await supabase.from('projects').update(payload).eq('id', editing.id) : await supabase.from('projects').insert(payload)
    setSaving(false)
    if (result.error) { setNotice('Saqlashda xatolik: ' + result.error.message); return }
    const { data } = await supabase.from('projects').select('*').eq('published', true).order('sort_order')
    if (data) setProjects(data as Project[])
    setEditing(null); setNotice('Loyiha saqlandi.')
  }

  const deleteProject = async (id: string) => {
    if (!supabase || !isAdmin || !window.confirm('Bu loyihani o‘chirishni tasdiqlaysizmi?')) return
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) setNotice(error.message)
    else setProjects(old => old.filter(p => p.id !== id))
  }

  const logout = async () => { await supabase?.auth.signOut(); setIsAdmin(false) }

  return (
    <div className="min-h-screen overflow-hidden bg-[#09090d] text-[#f5f5f7]">
      <div className="noise" />
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.06] bg-[#09090d]/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 md:px-10">
          <a href="#home" className="font-display text-lg font-bold tracking-[-.06em]">BEHRUZBEK<span className="text-violet-400">®</span></a>
          <nav className="hidden items-center gap-9 text-xs text-white/55 md:flex">
            <a className="nav-link" href="#about">Men haqimda</a><a className="nav-link" href="#stack">Texnologiyalar</a><a className="nav-link" href="#projects">Loyihalar</a><a className="nav-link" href="#contact">Bog‘lanish</a>
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setAdminOpen(true)} className="hidden rounded-full border border-white/10 px-4 py-2 text-[11px] text-white/60 transition hover:border-violet-400/50 hover:text-white sm:block">Admin <span className="ml-1 text-violet-400">↗</span></button>
            <button className="rounded-xl border border-white/10 p-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menyuni ochish">{menuOpen ? <X size={19}/> : <Menu size={19}/>}</button>
          </div>
        </div>
        <AnimatePresence>{menuOpen && <motion.nav initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden border-t border-white/10 bg-[#0d0d13] px-6 md:hidden"><div className="flex flex-col gap-5 py-6 text-sm text-white/70">{[['Men haqimda','about'],['Texnologiyalar','stack'],['Loyihalar','projects'],['Bog‘lanish','contact']].map(([label,id])=><button key={id} onClick={()=>scrollTo(id)} className="text-left">{label}</button>)}</div></motion.nav>}</AnimatePresence>
      </header>

      <main>
        <section id="home" className="hero relative flex min-h-[760px] items-center px-5 pb-20 pt-32 md:min-h-screen md:px-10">
          <div className="hero-grid absolute inset-0" /><div className="orb orb-one"/><div className="orb orb-two"/>
          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
            <motion.div initial="hidden" animate="show" variants={reveal}>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2 font-mono text-[10px] uppercase tracking-[.18em] text-violet-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"/> Available for creative projects</div>
              <p className="mb-4 font-mono text-xs tracking-[.2em] text-white/35">SALOM, MEN</p>
              <h1 className="font-display text-[clamp(3.7rem,9vw,8.3rem)] font-semibold leading-[.88] tracking-[-.085em]">Behruzbek<br/><span className="gradient-text">Eraliyev.</span></h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/55 md:text-xl">G‘oyalarni zamonaviy raqamli mahsulotlarga aylantiruvchi <span className="text-white">Full-stack Developer.</span></p>
              <div className="mt-10 flex flex-wrap gap-3"><button onClick={()=>scrollTo('projects')} className="group flex items-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-black transition hover:bg-violet-300">Loyihalarim <ArrowUpRight size={17} className="transition group-hover:translate-x-1 group-hover:-translate-y-1"/></button><button onClick={()=>scrollTo('contact')} className="rounded-full border border-white/15 px-6 py-4 text-sm text-white/75 transition hover:border-violet-400/60 hover:bg-white/5">Bog‘lanish</button></div>
              <div className="mt-16 flex items-center gap-8 border-t border-white/10 pt-7"><div><div className="font-display text-2xl font-semibold">04<span className="text-violet-400">+</span></div><div className="mt-1 text-[10px] uppercase tracking-widest text-white/35">Loyihalar</div></div><div className="h-9 w-px bg-white/10"/><div><div className="font-display text-2xl font-semibold">Full<span className="text-violet-400">-</span>stack</div><div className="mt-1 text-[10px] uppercase tracking-widest text-white/35">Yo‘nalish</div></div></div>
            </motion.div>
            <motion.div initial={{opacity:0,scale:.88,rotate:5}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:1,delay:.2}} className="relative mx-auto hidden aspect-square w-full max-w-[510px] lg:block">
              <div className="absolute inset-[8%] rounded-[38%] border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-[#11111b] to-orange-400/10 shadow-[0_0_100px_rgba(139,92,246,.12)]"/>
              <div className="absolute inset-[18%] rounded-[34%] border border-white/10 bg-[#11111a]/80 backdrop-blur-xl"/>
              <div className="absolute inset-0 flex items-center justify-center"><div className="relative flex h-48 w-48 items-center justify-center rounded-[2.5rem] border border-violet-300/25 bg-gradient-to-br from-violet-500/20 to-orange-400/10 shadow-[0_0_90px_rgba(168,85,247,.22)]"><Code2 size={94} strokeWidth={1} className="text-violet-200"/><span className="absolute -right-8 -top-6 rounded-xl border border-white/10 bg-[#171720] px-3 py-2 font-mono text-[10px] text-violet-200">{"<dev />"}</span></div></div>
              <div className="float-chip absolute left-0 top-[22%]"><Braces size={17}/> React</div><div className="float-chip absolute bottom-[18%] right-0"><Database size={17}/> Supabase</div><div className="float-chip absolute bottom-[5%] left-[15%]"><Sparkles size={16}/> Build ideas</div>
              <div className="absolute right-[13%] top-[8%] h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_18px_#fb923c]"/><div className="absolute bottom-[22%] left-[7%] h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_18px_#a855f7]"/>
            </motion.div>
          </div>
          <button onClick={()=>scrollTo('about')} className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] uppercase tracking-[.25em] text-white/30"><ArrowDown size={17} className="animate-bounce"/> Scroll to explore</button>
        </section>

        <section id="about" className="section-wrap"><motion.div initial="hidden" whileInView="show" viewport={{once:true,amount:.2}} variants={reveal} className="grid gap-12 md:grid-cols-[.7fr_1.3fr]"><div><p className="eyebrow">01 / MEN HAQIMDA</p><h2 className="section-title">Kod ortida<br/><span className="gradient-text">g‘oya bor.</span></h2></div><div className="max-w-2xl pt-2"><p className="text-xl leading-relaxed text-white/75 md:text-2xl">Men Behruzbek Eraliyev — foydali, qulay va zamonaviy raqamli tajribalar yaratishga qiziqadigan Full-stack Developer.</p><p className="mt-6 leading-8 text-white/45">Interfeys dizaynidan tortib ma’lumotlar bazasi va deploy jarayonigacha bo‘lgan bosqichlarda ishlayman. Har bir loyihada toza arxitektura, tezkorlik va foydalanuvchi uchun qulaylikni muhim deb bilaman.</p><div className="mt-9 flex flex-wrap gap-2"><span className="tag">Creative thinking</span><span className="tag">Problem solving</span><span className="tag">Continuous learning</span></div></div></motion.div></section>

        <section id="stack" className="section-wrap border-y border-white/[0.06] bg-[#0c0c12]"><div className="mb-14 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">02 / TECH STACK</p><h2 className="section-title">Asboblarim<span className="gradient-text">.</span></h2></div><p className="max-w-sm text-sm leading-7 text-white/40">G‘oyalarni ishlaydigan mahsulotga aylantirishda foydalanadigan texnologiyalarim.</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{stack.map((item,i)=><motion.div key={item.name} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.035}} whileHover={{y:-5,borderColor:'rgba(168,85,247,.45)'}} className="stack-card group"><item.icon size={23} strokeWidth={1.5} className="text-violet-300 transition group-hover:scale-110"/><div className="mt-5 font-medium">{item.name}</div><div className="mt-1 font-mono text-[9px] uppercase tracking-[.18em] text-white/30">{item.group}</div></motion.div>)}</div></section>

        <section id="projects" className="section-wrap"><div className="mb-14 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">03 / SELECTED WORK</p><h2 className="section-title">Tanlangan<br className="sm:hidden"/> loyihalar<span className="gradient-text">.</span></h2></div><p className="max-w-sm text-sm leading-7 text-white/40">Har bir loyiha — yangi muammo, yangi yechim va yangi tajriba.</p></div><div className="grid gap-5 md:grid-cols-2">{projects.map((p,i)=><motion.article key={p.id} layout initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{delay:i*.08}} className="project-card group"><div className="project-art"><div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(168,85,247,.22),transparent_45%),linear-gradient(135deg,#151520,#0c0c12)]"/><div className="project-orbit"/><div className="relative z-10 flex h-full flex-col justify-between p-7"><div className="flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-[.2em] text-violet-200/70">{p.category}</span><span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[9px] text-white/35">0{i+1}</span></div><div className="font-display text-4xl font-bold tracking-[-.06em] text-white/90 md:text-5xl">{p.title}</div></div></div><div className="p-7"><div className="flex items-start justify-between gap-4"><h3 className="font-display text-xl font-semibold">{p.title}</h3><ArrowUpRight size={19} className="shrink-0 text-white/35 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-300"/></div><p className="mt-3 min-h-[76px] text-sm leading-7 text-white/45">{p.description}</p><div className="mt-5 flex flex-wrap gap-2">{p.tech_stack.map(t=><span className="tag" key={t}>{t}</span>)}</div><div className="mt-7 flex gap-5 border-t border-white/[0.07] pt-5 text-xs">{p.github_url && <a className="inline-flex items-center gap-2 text-white/55 transition hover:text-white" href={p.github_url} target="_blank" rel="noreferrer"><Github size={15}/> GitHub <ExternalLink size={11}/></a>}{p.live_url && <a className="inline-flex items-center gap-2 text-violet-300 transition hover:text-violet-200" href={p.live_url} target="_blank" rel="noreferrer"><Globe2 size={15}/> Live demo <ExternalLink size={11}/></a>}</div></div></motion.article>)}</div><p className="mt-6 text-center font-mono text-[10px] text-white/25">{hasSupabase ? 'PROJECTS · LIVE FROM SUPABASE' : 'DEMO CONTENT · SUPABASE ULANISHI SOZLANGACH ADMIN ORQALI YANGILANADI'}</p></section>

        <section className="section-wrap border-y border-white/[0.06] bg-[#0c0c12]"><div className="grid gap-12 md:grid-cols-[.7fr_1.3fr]"><div><p className="eyebrow">04 / HOW I WORK</p><h2 className="section-title">Jarayon<br/><span className="gradient-text">muhim.</span></h2></div><div className="grid gap-7 sm:grid-cols-2">{[['01','Tadqiqot','Muammo va foydalanuvchi ehtiyojini tushunish.'],['02','Rejalash','Arxitektura, texnologiya va aniq yo‘l xaritasi.'],['03','Yaratish','Interfeys, backend va integratsiyalarni ishlab chiqish.'],['04','Takomillashtirish','Sinov, optimizatsiya va doimiy rivojlantirish.']].map(([n,t,d])=><div key={n} className="border-t border-white/10 pt-5"><span className="font-mono text-xs text-violet-300">{n}</span><h3 className="mt-4 font-display text-xl font-semibold">{t}</h3><p className="mt-2 text-sm leading-7 text-white/40">{d}</p></div>)}</div></div></section>

        <section id="contact" className="section-wrap"><div className="grid gap-14 lg:grid-cols-[.9fr_1.1fr]"><div><p className="eyebrow">05 / CONTACT</p><h2 className="section-title">Birgalikda<br/>nimadir <span className="gradient-text">yaratamiz.</span></h2><p className="mt-6 max-w-md leading-8 text-white/45">Yangi g‘oya, loyiha yoki hamkorlik haqida gaplashmoqchimisiz? Xabaringizni qoldiring.</p><div className="mt-10 space-y-5"><a href="mailto:hello@behruzbek.dev" className="flex items-center gap-3 text-sm text-white/60 transition hover:text-violet-300"><Mail size={17}/> Email orqali bog‘lanish <ArrowUpRight size={14}/></a><a href="https://github.com/bekruzbek-dev" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm text-white/60 transition hover:text-violet-300"><Github size={17}/> GitHub <ArrowUpRight size={14}/></a></div></div><div className="glass-panel p-6 md:p-9"><div className="mb-7 flex items-center justify-between"><h3 className="font-display text-xl font-semibold">Xabar yuborish</h3><Send size={18} className="text-violet-300"/></div>{sent ? <div className="flex min-h-64 flex-col items-center justify-center text-center"><CheckCircle2 size={42} className="text-emerald-400"/><h4 className="mt-5 text-lg font-semibold">Xabaringiz yuborildi!</h4><p className="mt-2 text-sm text-white/40">Tez orada siz bilan bog‘lanaman.</p><button onClick={()=>setSent(false)} className="mt-6 text-xs text-violet-300">Yana xabar yuborish</button></div> : <form onSubmit={sendMessage} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="field-label">Ismingiz<input required name="name" placeholder="Ismingiz" className="field-input"/></label><label className="field-label">Email<input required type="email" name="email" placeholder="email@example.com" className="field-input"/></label></div><label className="field-label">Mavzu<input name="subject" placeholder="Loyiha haqida" className="field-input"/></label><label className="field-label">Xabaringiz<textarea required name="message" rows={5} placeholder="Xabaringizni yozing..." className="field-input resize-none"/></label><button disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-4 text-sm font-semibold transition hover:bg-violet-400 disabled:opacity-60">{sending ? <LoaderCircle className="animate-spin" size={17}/> : <Send size={16}/>} {sending ? 'Yuborilmoqda...' : 'Xabarni yuborish'}</button>{notice && <p className="text-xs text-amber-300">{notice}</p>}</form>}</div></div></section>
      </main>

      <footer className="border-t border-white/[0.07] px-5 py-8 md:px-10"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4"><a href="#home" className="font-display font-bold tracking-[-.05em]">BEHRUZBEK<span className="text-violet-400">®</span></a><p className="font-mono text-[9px] tracking-widest text-white/30">DESIGNED & BUILT WITH PURPOSE · © {new Date().getFullYear()}</p><button onClick={()=>setAdminOpen(true)} className="text-[10px] text-white/25 transition hover:text-violet-300">Admin access</button></div></footer>

      <AnimatePresence>{adminOpen && <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4 backdrop-blur-md"><div className="flex min-h-full items-center justify-center py-8"><motion.div initial={{opacity:0,y:20,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}} className="w-full max-w-3xl rounded-3xl border border-white/10 bg-[#111119] p-6 shadow-2xl md:p-8"><div className="mb-7 flex items-center justify-between"><div><p className="eyebrow">PRIVATE WORKSPACE</p><h2 className="font-display text-2xl font-semibold">Admin panel</h2></div><button onClick={()=>{setAdminOpen(false);setNotice('')}} className="rounded-full border border-white/10 p-2 text-white/60 hover:text-white"><X size={18}/></button></div>{!hasSupabase ? <div className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5 text-sm leading-7 text-amber-100/70">Admin panelni ishga tushirish uchun Supabase loyihasi va <code>.env</code> kalitlarini sozlash kerak. SQL sxemasi <code>supabase/schema.sql</code> faylida.</div> : !session ? <form onSubmit={login} className="mx-auto max-w-md space-y-4"><p className="text-sm text-white/45">Administrator hisobingiz bilan kiring.</p><input type="email" required value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} placeholder="Admin email" className="field-input"/><input type="password" required value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} placeholder="Parol" className="field-input"/><button className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 py-3 text-sm font-semibold"><LockKeyhole size={16}/> Kirish</button>{notice && <p className="text-xs text-amber-300">{notice}</p>}</form> : !isAdmin ? <div className="text-sm text-amber-200">Bu hisobda administrator ruxsati yo‘q.</div> : <div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-white/45">{projects.length} ta loyiha</p><div className="flex gap-2"><button onClick={()=>startEdit()} className="flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold"><Plus size={15}/> Yangi loyiha</button><button onClick={logout} className="rounded-xl border border-white/10 p-2.5 text-white/50 hover:text-white" title="Chiqish"><LogOut size={16}/></button></div></div>{editing !== null || form.title ? <form onSubmit={saveProject} className="mb-7 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:grid-cols-2"><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Loyiha nomi" className="field-input"/><input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="slug (ixtiyoriy)" className="field-input"/><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Kategoriya" className="field-input"/><input value={form.tech_stack} onChange={e=>setForm({...form,tech_stack:e.target.value})} placeholder="React, TypeScript..." className="field-input"/><input value={form.github_url} onChange={e=>setForm({...form,github_url:e.target.value})} placeholder="GitHub URL" className="field-input"/><input value={form.live_url} onChange={e=>setForm({...form,live_url:e.target.value})} placeholder="Live URL" className="field-input"/><input value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="Rasm URL (ixtiyoriy)" className="field-input"/><input type="number" value={form.sort_order} onChange={e=>setForm({...form,sort_order:Number(e.target.value)})} placeholder="Tartib" className="field-input"/><textarea required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Loyiha tavsifi" className="field-input sm:col-span-2"/><label className="flex items-center gap-2 text-xs text-white/60"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> Featured loyiha</label><div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={()=>{setEditing(null);setForm({...form,title:''})}} className="rounded-xl border border-white/10 px-4 py-2 text-xs">Bekor qilish</button><button disabled={saving} className="rounded-xl bg-violet-500 px-5 py-2 text-xs font-semibold">{saving?'Saqlanmoqda...':'Saqlash'}</button></div></form> : null}<div className="space-y-2">{projects.map(p=><div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{p.title}</p><p className="text-[10px] text-white/35">{p.category}</p></div><div className="flex gap-1"><button onClick={()=>startEdit(p)} className="rounded-lg p-2 text-white/45 hover:bg-white/5 hover:text-violet-300"><Pencil size={15}/></button><button onClick={()=>deleteProject(p.id)} className="rounded-lg p-2 text-white/45 hover:bg-white/5 hover:text-red-300"><Trash2 size={15}/></button></div></div>)}</div>{notice && <p className="mt-4 text-xs text-emerald-300">{notice}</p>}</div>}</motion.div></div></motion.div>}</AnimatePresence>
    </div>
  )
}
export default App
