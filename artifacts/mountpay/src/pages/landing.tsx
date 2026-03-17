import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Menu, X, ShieldCheck, Zap, Globe, ArrowRight,
  Send, Wallet, Smartphone, CheckCircle2, Lock,
  KeyRound, Shield, FileCheck, Phone, Star, User
} from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] opacity-50 mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/20 blur-[120px] opacity-50 mix-blend-screen" />
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` 
          }}
        />
      </div>

      {/* SECTION 1: NAVBAR */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background/80 backdrop-blur-md border-b border-white/10 py-4" : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Zap className="text-white w-6 h-6 fill-white" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-white">MountPay</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:bg-white/10">Log In</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-primary hover:bg-primary/90 text-white border-0">Create Free Account</Button>
            </Link>
          </div>

          <button 
            className="md:hidden text-white p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl pt-24 px-6 md:hidden">
          <div className="flex flex-col gap-6 text-lg font-medium">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-white/80 hover:text-white">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-white/80 hover:text-white">How it Works</a>
            <a href="#security" onClick={() => setMobileMenuOpen(false)} className="text-white/80 hover:text-white">Security</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-white/80 hover:text-white">Pricing</a>
            <div className="h-px bg-white/10 my-4" />
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full justify-center text-white border-white/20 h-12">Log In</Button>
            </Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full justify-center bg-primary text-white h-12">Create Free Account</Button>
            </Link>
          </div>
        </div>
      )}

      {/* SECTION 2: HERO */}
      <section className="relative z-10 pt-32 pb-20 md:pt-40 md:pb-32 container max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="flex-1 text-center lg:text-left"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-sm font-medium text-primary mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Trusted by 10,000+ Nigerians
            </motion.div>
            
            <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-display font-bold text-white leading-[1.1] mb-6">
              The Smartest Way to Move Money in <span className="text-gradient">Nigeria</span>
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-10">
              Experience lightning-fast transfers, seamless bill payments, and unparalleled security. Join thousands moving money smarter with MountPay.
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-lg h-14 px-8 bg-primary hover:bg-primary/90">
                  Create Free Account <ArrowRight size={20} />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-white/20 text-white hover:bg-white/5">
                  See How It Works
                </Button>
              </a>
            </motion.div>

            <motion.div variants={fadeInUp} className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-white/10 text-left">
              <div>
                <div className="text-2xl font-bold text-white">₦2.5B+</div>
                <div className="text-sm text-white/50">Transferred</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">50k+</div>
                <div className="text-sm text-white/50">Users</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">99.9%</div>
                <div className="text-sm text-white/50">Uptime</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">&lt; 3s</div>
                <div className="text-sm text-white/50">Transfers</div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotateY: 20 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
            className="flex-1 w-full max-w-md relative perspective-1000 hidden lg:block"
          >
            {/* Mock Wallet Card */}
            <div className="relative z-10 p-8 rounded-3xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] backdrop-blur-xl shadow-2xl overflow-hidden transform-gpu hover:scale-105 transition-transform duration-500 group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="flex justify-between items-start mb-12 relative z-10">
                <div>
                  <div className="text-white/50 text-sm font-medium mb-1">Available Balance</div>
                  <div className="text-4xl font-display font-bold text-white tracking-tight">₦ 50,000.00</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="flex justify-between items-end relative z-10">
                <div>
                  <div className="text-white/50 text-xs uppercase tracking-wider mb-1">Card Holder</div>
                  <div className="text-white font-medium">David O.</div>
                </div>
                <div className="flex gap-1.5">
                  {[1,2,3,4].map(i => <div key={i} className="w-2 h-2 rounded-full bg-white/50" />)}
                  <div className="text-white font-medium ml-2">4092</div>
                </div>
              </div>
            </div>

            {/* Decorative elements around card */}
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-primary/30 blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-accent/30 blur-2xl" />
            
            {/* Floating Transaction Pill */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -left-12 top-20 z-20 px-4 py-3 rounded-2xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] backdrop-blur-lg flex items-center gap-3 shadow-xl"
            >
              <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
                <ArrowRight className="w-4 h-4 text-success rotate-90" />
              </div>
              <div>
                <div className="text-xs text-white/60">Received</div>
                <div className="text-sm font-bold text-white">+₦15,000</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3: FEATURES */}
      <section id="features" className="relative z-10 py-32 bg-background/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
            className="text-center mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Everything You Need, <br className="hidden md:block"/> Nothing You Don't
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Powerful financial tools wrapped in an intuitive, beautiful experience.
            </p>
          </motion.div>

          {/* Feature 1 */}
          <div className="flex flex-col md:flex-row items-center gap-16 mb-32">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="flex-1 space-y-6"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 text-primary">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-display font-bold text-white">Instant Transfers</h3>
              <p className="text-lg text-white/60 leading-relaxed">
                Send money to any Nigerian bank or MountPay user in under 3 seconds. Zero hidden fees. We built our infrastructure for speed and reliability.
              </p>
              <ul className="space-y-3 pt-4">
                {['Free MountPay to MountPay transfers', 'Instant bank payouts', 'Real-time notifications'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <CheckCircle2 className="w-5 h-5 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-1 w-full relative"
            >
              <div className="p-8 rounded-3xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] backdrop-blur-md">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/20 mx-auto mb-2 flex items-center justify-center">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-sm font-medium text-white">You</div>
                  </div>
                  <motion.div 
                    className="flex-1 relative h-2 bg-white/10 rounded-full overflow-hidden"
                  >
                    <motion.div 
                      className="absolute top-0 left-0 bottom-0 bg-primary w-1/2 rounded-full"
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    />
                  </motion.div>
                  <div className="flex-1 p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="w-12 h-12 rounded-full bg-accent/20 mx-auto mb-2 flex items-center justify-center">
                      <User className="w-6 h-6 text-accent" />
                    </div>
                    <div className="text-sm font-medium text-white">Receiver</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Feature 2 */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-16 mb-32">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="flex-1 space-y-6"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center border border-accent/30 text-accent">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-display font-bold text-white">Smart Wallet</h3>
              <p className="text-lg text-white/60 leading-relaxed">
                Top up instantly, track every naira, and fund with your card or bank transfer. Your dashboard gives you full control over your finances.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-1 w-full"
            >
              <div className="p-6 rounded-3xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] backdrop-blur-md">
                <div className="mb-6 pb-6 border-b border-white/10">
                  <div className="text-white/50 text-sm mb-1">Total Balance</div>
                  <div className="text-3xl font-bold text-white">₦ 125,450.00</div>
                </div>
                <div className="space-y-4">
                  {[
                    { name: "Transfer to Alice", amount: "-₦15,000", time: "Today, 10:23 AM" },
                    { name: "Wallet Topup", amount: "+₦50,000", time: "Yesterday, 2:45 PM", isPos: true },
                    { name: "MTN Airtime", amount: "-₦1,000", time: "Yesterday, 9:12 AM" }
                  ].map((tx, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.isPos ? 'bg-success/20 text-success' : 'bg-white/10 text-white/60'}`}>
                          {tx.isPos ? <ArrowRight className="w-4 h-4 -rotate-45" /> : <ArrowRight className="w-4 h-4 rotate-45" />}
                        </div>
                        <div>
                          <div className="text-white font-medium text-sm">{tx.name}</div>
                          <div className="text-white/40 text-xs">{tx.time}</div>
                        </div>
                      </div>
                      <div className={`font-medium ${tx.isPos ? 'text-success' : 'text-white'}`}>{tx.amount}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Feature 3 */}
          <div className="flex flex-col md:flex-row items-center gap-16">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              className="flex-1 space-y-6"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center border border-orange-500/30 text-orange-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-display font-bold text-white">Airtime & Data Made Easy</h3>
              <p className="text-lg text-white/60 leading-relaxed">
                Stay connected without leaving the app. Buy airtime and data bundles for all major Nigerian networks in seconds directly from your balance.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-1 w-full"
            >
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: "MTN", color: "bg-yellow-500", text: "text-black" },
                  { name: "Airtel", color: "bg-red-500", text: "text-white" },
                  { name: "Glo", color: "bg-green-500", text: "text-white" },
                  { name: "9Mobile", color: "bg-emerald-700", text: "text-white" }
                ].map((net, i) => (
                  <div key={i} className="aspect-video rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] backdrop-blur-md flex items-center justify-center group hover:bg-white/5 transition-all cursor-pointer">
                    <div className={`px-4 py-2 rounded-full font-bold text-sm ${net.color} ${net.text} shadow-lg shadow-${net.color}/20 group-hover:scale-110 transition-transform`}>
                      {net.name}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS */}
      <section id="how-it-works" className="relative z-10 py-32">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Up and Running in 60 Seconds
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              We've made getting started as frictionless as possible.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-white/10 z-0 border-t border-dashed border-white/20" />
            
            {[
              { step: "01", title: "Create Account", desc: "Fill in your details and verify your email. Takes less than a minute.", icon: User },
              { step: "02", title: "Fund Wallet", desc: "Add money instantly via card or bank transfer to start transacting.", icon: Wallet },
              { step: "03", title: "Send & Pay", desc: "Transfer money, buy airtime, and manage everything from one place.", icon: Send }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="relative z-10 text-center"
              >
                <div className="w-24 h-24 mx-auto rounded-full bg-background border border-white/10 shadow-xl flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-2 rounded-full bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-background font-bold flex items-center justify-center text-sm shadow-lg">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-white/60">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: SOCIAL PROOF / STATS */}
      <section className="relative z-10 py-32 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-4xl md:text-5xl font-display font-bold text-white mb-2">₦2.5B+</div>
              <div className="text-white/60 font-medium">Total Volume</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="text-4xl md:text-5xl font-display font-bold text-white mb-2">50,000+</div>
              <div className="text-white/60 font-medium">Happy Users</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="text-4xl md:text-5xl font-display font-bold text-white mb-2">99.9%</div>
              <div className="text-white/60 font-medium">Uptime</div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="text-4xl md:text-5xl font-display font-bold text-white mb-2">4.9★</div>
              <div className="text-white/60 font-medium">App Rating</div>
            </motion.div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Alice K.",
                role: "Small Business Owner",
                text: "Sent ₦20,000 to my sister in Abuja in literally 3 seconds. MountPay is 🔥.",
                initials: "AK"
              },
              {
                name: "Emeka O.",
                role: "Freelancer",
                text: "Best fintech app I've used. The dashboard is clean and everything just works.",
                initials: "EO"
              },
              {
                name: "Fatima M.",
                role: "Student",
                text: "I use MountPay for all my airtime and data. Never failed me once.",
                initials: "FM"
              }
            ].map((test, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] backdrop-blur-sm relative"
              >
                <div className="flex text-yellow-500 mb-6">
                  {[1,2,3,4,5].map(star => <Star key={star} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-white/80 text-lg mb-8 leading-relaxed">"{test.text}"</p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center text-white font-bold">
                    {test.initials}
                  </div>
                  <div>
                    <div className="text-white font-medium">{test.name}</div>
                    <div className="text-white/50 text-sm">{test.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: SECURITY */}
      <section id="security" className="relative z-10 py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="p-12 md:p-16 rounded-[2.5rem] bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] backdrop-blur-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row gap-16 items-center relative z-10">
              <div className="flex-1">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-8">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
                  Your Money is <br/> Fort Knox Safe
                </h2>
                <p className="text-lg text-white/60 mb-8 max-w-md">
                  We employ bank-grade security protocols to ensure your data and funds are always protected. Sleep easy knowing we've got your back.
                </p>
              </div>
              
              <div className="flex-1 w-full">
                <div className="space-y-4">
                  {[
                    { icon: Lock, text: "256-bit AES Encryption" },
                    { icon: KeyRound, text: "JWT Token Authentication" },
                    { icon: FileCheck, text: "NDIC Compliant Standards" },
                    { icon: ShieldCheck, text: "Zero-Knowledge Architecture" },
                    { icon: Phone, text: "2FA Ready" }
                  ].map((feature, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.1 }}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <feature.icon className="w-6 h-6 text-primary" />
                      <span className="text-white font-medium text-lg">{feature.text}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: PRICING */}
      <section id="pricing" className="relative z-10 py-32 bg-background/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              No hidden fees, no surprises. Choose the plan that fits your needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
            {/* Starter */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-8 rounded-3xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)]"
            >
              <h3 className="text-xl font-medium text-white mb-2">Starter</h3>
              <div className="text-4xl font-bold text-white mb-6">Free</div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Smart Wallet</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Transfers (₦10/tx)</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Airtime & Data</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> 5 Beneficiaries</li>
              </ul>
              <Link href="/register">
                <Button variant="outline" className="w-full text-white border-white/20 hover:bg-white/10">Get Starter</Button>
              </Link>
            </motion.div>

            {/* Growth */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="p-8 rounded-3xl bg-[rgba(99,102,241,0.1)] border border-primary/30 relative transform md:-translate-y-4 shadow-2xl shadow-primary/20"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 rounded-full bg-primary text-white text-xs font-bold uppercase tracking-wider">
                Most Popular
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Growth</h3>
              <div className="text-4xl font-bold text-white mb-6">₦500<span className="text-lg text-white/50 font-normal">/mo</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> Everything in Starter</li>
                <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> Free Transfers</li>
                <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> Unlimited Beneficiaries</li>
                <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> Priority Support</li>
              </ul>
              <Link href="/register">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white">Upgrade to Growth</Button>
              </Link>
            </motion.div>

            {/* Business */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-8 rounded-3xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)]"
            >
              <h3 className="text-xl font-medium text-white mb-2">Business</h3>
              <div className="text-4xl font-bold text-white mb-6">₦2,000<span className="text-lg text-white/50 font-normal">/mo</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Everything in Growth</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> API Access</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Team Accounts</li>
                <li className="flex items-center gap-3 text-white/70"><CheckCircle2 className="w-5 h-5 text-primary" /> Custom Limits</li>
              </ul>
              <Link href="/register">
                <Button variant="outline" className="w-full text-white border-white/20 hover:bg-white/10">Contact Sales</Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 8: CTA BANNER */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-5xl mx-auto rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden bg-gradient-to-br from-primary to-accent">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMSIvPgo8L3N2Zz4=')] opacity-30 mix-blend-overlay" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-6">
              Ready to Move Money Smarter?
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-10">
              Join thousands of Nigerians using MountPay. No credit card required. Free forever on the Starter plan.
            </p>
            <Link href="/register">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 h-16 px-10 text-xl rounded-2xl">
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9: FOOTER */}
      <footer className="relative z-10 border-t border-white/10 pt-20 pb-10 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-16">
            <div className="col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Zap className="text-white w-4 h-4 fill-white" />
                </div>
                <span className="font-display font-bold text-xl text-white">MountPay</span>
              </div>
              <p className="text-white/60 max-w-xs">
                The smartest way to move money in Nigeria. Fast, secure, and reliable financial services for everyone.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-4">Product</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li><a href="#" className="hover:text-white transition-colors">Transfers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Airtime & Data</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Smart Wallet</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-4">Legal</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/40">
              © {new Date().getFullYear()} MountPay Ltd. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-white/40 hover:text-white"><Globe className="w-5 h-5" /></a>
              <a href="#" className="text-white/40 hover:text-white"><Shield className="w-5 h-5" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}