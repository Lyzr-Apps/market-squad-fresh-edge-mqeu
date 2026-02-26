'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Loader2 } from 'lucide-react'
import {
  FiFileText, FiShare2, FiSearch, FiImage, FiCheckCircle,
  FiHome, FiCopy, FiDownload, FiRefreshCw, FiSend,
  FiChevronDown, FiChevronUp, FiClock, FiActivity,
  FiAlertCircle, FiX, FiMenu, FiChevronRight, FiChevronLeft,
  FiFilter, FiTrash2, FiEdit, FiZap, FiTrendingUp, FiTarget,
  FiEye, FiMessageSquare, FiCheck, FiXCircle
} from 'react-icons/fi'

// ============================================================
// CONSTANTS
// ============================================================

const BLOG_AGENT_ID = '69a035cff8abd4bd5d76b5e6'
const SOCIAL_AGENT_ID = '69a035cfc6a798eabfb32aaf'
const SEO_AGENT_ID = '69a035cf3dc260b752bd75ab'
const GRAPHIC_AGENT_ID = '69a035d0ad0e3e516efdf612'

const THEME_VARS = {
  '--background': '222 47% 6%',
  '--foreground': '210 40% 96%',
  '--card': '222 47% 9%',
  '--card-foreground': '210 40% 96%',
  '--primary': '217 91% 60%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '215 28% 17%',
  '--secondary-foreground': '210 40% 96%',
  '--muted': '215 28% 17%',
  '--muted-foreground': '215 20% 55%',
  '--accent': '215 28% 17%',
  '--accent-foreground': '210 40% 96%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '210 40% 98%',
  '--border': '217 33% 17%',
  '--input': '217 33% 17%',
  '--ring': '217 91% 60%',
} as React.CSSProperties

// ============================================================
// TYPES
// ============================================================

interface BlogResult {
  title?: string
  meta_description?: string
  target_keywords?: string
  word_count?: string
  blog_content?: string
  research_summary?: string
}

interface SocialResult {
  linkedin_post?: string
  linkedin_hashtags?: string
  twitter_thread?: string
  twitter_hashtags?: string
  content_calendar_suggestion?: string
  engagement_tips?: string
}

interface SeoResult {
  seo_score?: string
  keyword_analysis?: string
  content_structure_review?: string
  competitive_gaps?: string
  recommendations?: string
  related_keywords?: string
}

interface GraphicResult {
  design_notes?: string
  usage_recommendations?: string
  design_description?: string
}

interface ApprovalItem {
  id: string
  type: 'blog' | 'social' | 'seo' | 'graphic'
  title: string
  content: Record<string, unknown>
  imageUrl?: string
  status: 'pending' | 'approved' | 'revision' | 'rejected' | 'published'
  createdAt: string
  comments: { author: string; text: string; time: string }[]
  approvals: { marketing: boolean; legal: boolean; brand: boolean; executive: boolean }
}

interface AgentInfo {
  id: string
  name: string
  purpose: string
  icon: React.ReactNode
}

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_BLOG: BlogResult = {
  title: 'The Future of AI-Driven Product Analytics: 5 Trends Reshaping B2B SaaS in 2025',
  meta_description: 'Discover how AI-driven product analytics is transforming B2B SaaS companies. Explore 5 key trends including predictive analytics, real-time user segmentation, and automated insight generation.',
  target_keywords: 'AI product analytics, B2B SaaS analytics, predictive analytics, user segmentation, product-led growth',
  word_count: '2150',
  blog_content: '# The Future of AI-Driven Product Analytics\n\n## Introduction\n\nThe landscape of B2B SaaS is undergoing a seismic shift. As companies race to become more data-driven, **AI-powered product analytics** has emerged as the critical differentiator between market leaders and laggards.\n\n## Trend 1: Predictive User Behavior Modeling\n\nModern analytics platforms now leverage machine learning to predict user behavior before it happens. This enables product teams to:\n\n- Identify at-risk accounts 30 days before churn\n- Predict feature adoption patterns\n- Optimize onboarding flows in real-time\n\n## Trend 2: Real-Time Cohort Segmentation\n\nGone are the days of static user segments. AI-driven platforms dynamically segment users based on behavioral patterns, creating **micro-cohorts** that update in real-time.\n\n## Trend 3: Automated Insight Generation\n\nThe most impactful trend is the rise of automated insights. Rather than requiring analysts to dig through dashboards, AI systems surface anomalies and opportunities proactively.\n\n## Trend 4: Privacy-First Analytics\n\nWith evolving regulations, B2B SaaS companies are adopting privacy-preserving analytics techniques including differential privacy and federated learning.\n\n## Trend 5: Product-Led Growth Intelligence\n\nAI analytics now directly feeds into PLG strategies, helping companies identify which product experiences drive conversion and expansion.\n\n## Conclusion\n\nThe companies that embrace these AI analytics trends will have a significant competitive advantage in 2025 and beyond.',
  research_summary: '**Research Sources:** Analysis of 45 B2B SaaS companies, Gartner 2024 Analytics Report, interviews with 12 product leaders. **Key Finding:** Companies using AI analytics see 3.2x faster time-to-insight and 28% improvement in user retention metrics.'
}

const SAMPLE_SOCIAL: SocialResult = {
  linkedin_post: 'AI is reshaping how B2B SaaS companies understand their users.\n\nAfter analyzing 45 leading companies, we found 5 key trends:\n\n1. Predictive user behavior modeling\n2. Real-time cohort segmentation\n3. Automated insight generation\n4. Privacy-first analytics\n5. PLG intelligence\n\nThe result? 3.2x faster time-to-insight and 28% better retention.\n\nThe question isn\'t whether to adopt AI analytics -- it\'s how fast you can implement it.\n\nWhat\'s your experience with AI-driven product analytics? Share below.',
  linkedin_hashtags: '#B2BSaaS #ProductAnalytics #AIAnalytics #ProductLedGrowth #DataDriven #SaaS',
  twitter_thread: '1/ AI is fundamentally changing B2B SaaS analytics. Here are the 5 trends you need to know:\n\n2/ Predictive Behavior Modeling: Identify churn risk 30 days early. Predict feature adoption. Optimize onboarding in real-time.\n\n3/ Real-Time Segmentation: Static cohorts are dead. AI creates dynamic micro-segments that update continuously.\n\n4/ Automated Insights: Stop digging through dashboards. Let AI surface anomalies and opportunities proactively.\n\n5/ Privacy-First Analytics: Differential privacy and federated learning are becoming standard, not optional.\n\n6/ PLG Intelligence: AI analytics now directly drives product-led growth by identifying conversion triggers.\n\n7/ The bottom line: Companies using AI analytics see 3.2x faster insights and 28% better retention. The future is now.',
  twitter_hashtags: '#B2BSaaS #AIAnalytics #ProductLedGrowth #DataDriven',
  content_calendar_suggestion: '**Week 1:** Publish LinkedIn post (Tuesday 9am EST) + Twitter thread (Wednesday 11am EST)\n**Week 2:** Share infographic on trends (LinkedIn + Twitter)\n**Week 3:** Poll: "Which AI analytics trend matters most to your team?"\n**Week 4:** Case study post highlighting one company\'s results',
  engagement_tips: '- **Timing:** Post on LinkedIn Tuesday-Thursday, 8-10am in your audience\'s timezone\n- **Engagement hooks:** Ask a direct question at the end of LinkedIn posts\n- **Thread strategy:** Keep Twitter threads to 5-7 tweets for optimal engagement\n- **Hashtag limit:** Use 3-5 hashtags on LinkedIn, 2-3 on Twitter\n- **Visual content:** Add an image or carousel to increase engagement by 2-3x'
}

const SAMPLE_SEO: SeoResult = {
  seo_score: '78',
  keyword_analysis: '**Primary Keyword:** "AI product analytics" - Search Volume: 2,400/mo, Difficulty: 45/100\n**Secondary Keywords:**\n- "B2B SaaS analytics" - 1,800/mo, Difficulty: 38\n- "predictive analytics SaaS" - 890/mo, Difficulty: 42\n- "product-led growth analytics" - 720/mo, Difficulty: 35\n\n**Keyword Density:** Primary keyword appears 8 times (0.37%) - within optimal range of 0.3-0.5%',
  content_structure_review: '- H1 tag present and optimized\n- 5 H2 subheadings with logical flow\n- Meta description: 156 characters (optimal: 150-160)\n- Content length: 2,150 words (good for competitive SERP)\n- Internal linking: Needs 3-5 more internal links\n- Image alt tags: Missing - needs optimization\n- Reading level: Grade 11 (suitable for B2B audience)',
  competitive_gaps: '**Top 3 Competitors for "AI product analytics":**\n1. Amplitude Blog - Ranks #1, 3,200 words, 45 backlinks\n2. Mixpanel Guide - Ranks #3, 2,800 words, 32 backlinks\n3. Heap Analytics - Ranks #5, 2,100 words, 28 backlinks\n\n**Gaps to Address:**\n- Competitors include case studies with specific metrics\n- Top-ranking pages have interactive elements (calculators, tools)\n- Missing: comparison tables and visual data representations',
  recommendations: '1. **High Priority:** Add 3-5 internal links to related content pages\n2. **High Priority:** Include a data visualization or infographic\n3. **Medium Priority:** Add image alt tags with target keywords\n4. **Medium Priority:** Include 2-3 external authoritative sources\n5. **Low Priority:** Add a table of contents for improved navigation\n6. **Low Priority:** Create an FAQ section targeting "People Also Ask" queries',
  related_keywords: 'product analytics tools, SaaS metrics dashboard, user behavior analytics, data-driven product management, AI-powered insights, customer analytics platform, product intelligence, behavioral analytics SaaS'
}

const SAMPLE_GRAPHIC: GraphicResult = {
  design_notes: 'Created a clean, modern blog header featuring abstract data visualization elements with a gradient color scheme (deep blue to teal). The design incorporates subtle circuit-pattern overlays to convey AI/technology themes while maintaining a professional B2B aesthetic.',
  usage_recommendations: '- **Blog Header:** Use at full width (1200x630px) at the top of the blog post\n- **Social Sharing:** Optimized for LinkedIn and Twitter card previews\n- **Email Newsletter:** Can be cropped to 600px width for email headers\n- **Landing Page:** Suitable as a hero section background with text overlay',
  design_description: 'A professional blog header graphic featuring flowing data streams and neural network nodes against a dark gradient background. Abstract geometric shapes suggest analytics dashboards and data flow. The color palette uses brand-aligned blues and teals with white accent highlights.'
}

const SAMPLE_APPROVAL_QUEUE: ApprovalItem[] = [
  {
    id: 'appr-001',
    type: 'blog',
    title: 'The Future of AI-Driven Product Analytics',
    content: SAMPLE_BLOG as unknown as Record<string, unknown>,
    status: 'pending',
    createdAt: '2025-02-25T14:30:00Z',
    comments: [
      { author: 'Sarah M.', text: 'Great draft, needs stronger CTA at the end.', time: '2025-02-25T15:00:00Z' }
    ],
    approvals: { marketing: true, legal: false, brand: false, executive: false }
  },
  {
    id: 'appr-002',
    type: 'social',
    title: 'LinkedIn + Twitter Campaign: AI Analytics Trends',
    content: SAMPLE_SOCIAL as unknown as Record<string, unknown>,
    status: 'approved',
    createdAt: '2025-02-24T10:15:00Z',
    comments: [],
    approvals: { marketing: true, legal: true, brand: true, executive: false }
  },
  {
    id: 'appr-003',
    type: 'seo',
    title: 'SEO Report: AI Product Analytics Content',
    content: SAMPLE_SEO as unknown as Record<string, unknown>,
    status: 'revision',
    createdAt: '2025-02-23T09:00:00Z',
    comments: [
      { author: 'James T.', text: 'Need to address the competitive gap analysis before publishing.', time: '2025-02-23T11:00:00Z' }
    ],
    approvals: { marketing: true, legal: true, brand: false, executive: false }
  }
]

// ============================================================
// AGENTS INFO
// ============================================================

const AGENTS: AgentInfo[] = [
  { id: BLOG_AGENT_ID, name: 'Blog Production Manager', purpose: 'Orchestrates research & writing for blog posts', icon: <FiFileText className="w-4 h-4" /> },
  { id: SOCIAL_AGENT_ID, name: 'Social Content Agent', purpose: 'Creates platform-specific social media content', icon: <FiShare2 className="w-4 h-4" /> },
  { id: SEO_AGENT_ID, name: 'SEO Analyst Agent', purpose: 'Analyzes SEO optimization & competitive gaps', icon: <FiSearch className="w-4 h-4" /> },
  { id: GRAPHIC_AGENT_ID, name: 'Brand Graphic Agent', purpose: 'Generates on-brand marketing visuals', icon: <FiImage className="w-4 h-4" /> },
]

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-4 mb-1 text-slate-100">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-white">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part
  )
}

function parseAgentResult(result: Record<string, unknown> | undefined): Record<string, unknown> {
  let parsed = result as Record<string, unknown> | string | undefined
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed) } catch { return { text: parsed } }
  }
  return (parsed as Record<string, unknown>) ?? {}
}

function generateId(): string {
  return 'appr-' + Math.random().toString(36).substring(2, 9)
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'blog': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'social': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    case 'seo': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    case 'graphic': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    case 'approved': return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'revision': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'published': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }
}

function copyToClipboard(text: string): void {
  if (typeof navigator !== 'undefined' && navigator?.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// NAV ITEMS
// ============================================================

type SectionKey = 'dashboard' | 'blog' | 'social' | 'seo' | 'graphics' | 'approval'

const NAV_ITEMS: { key: SectionKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
  { key: 'blog', label: 'Blog Production', icon: <FiFileText className="w-5 h-5" /> },
  { key: 'social', label: 'Social Content', icon: <FiShare2 className="w-5 h-5" /> },
  { key: 'seo', label: 'SEO Analysis', icon: <FiSearch className="w-5 h-5" /> },
  { key: 'graphics', label: 'Brand Graphics', icon: <FiImage className="w-5 h-5" /> },
  { key: 'approval', label: 'Approval Queue', icon: <FiCheckCircle className="w-5 h-5" /> },
]

// ============================================================
// SCORE GAUGE COMPONENT
// ============================================================

function ScoreGauge({ score }: { score: number }) {
  const clampedScore = Math.max(0, Math.min(100, score))
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (clampedScore / 100) * circumference
  const color = clampedScore >= 80 ? '#22c55e' : clampedScore >= 50 ? '#eab308' : '#ef4444'

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" stroke="#1e293b" strokeWidth="8" fill="none" />
        <circle cx="60" cy="60" r="54" stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{clampedScore}</span>
        <span className="text-xs text-slate-400">/ 100</span>
      </div>
    </div>
  )
}

// ============================================================
// INLINE NOTIFICATION COMPONENT
// ============================================================

function InlineNotification({ message, type, onDismiss }: { message: string; type: 'success' | 'error' | 'info'; onDismiss: () => void }) {
  const colors = type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
  const IconEl = type === 'success' ? FiCheckCircle : type === 'error' ? FiAlertCircle : FiActivity

  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border ${colors} mb-4 animate-in fade-in`}>
      <div className="flex items-center gap-2">
        <IconEl className="w-4 h-4 flex-shrink-0" />
        <span className="text-sm">{message}</span>
      </div>
      <button onClick={onDismiss} className="hover:opacity-70 transition-opacity"><FiX className="w-4 h-4" /></button>
    </div>
  )
}

// ============================================================
// LOADING COMPONENT
// ============================================================

function LoadingOverlay({ messages }: { messages: string[] }) {
  const [msgIdx, setMsgIdx] = useState(0)

  useEffect(() => {
    if (messages.length <= 1) return
    const interval = setInterval(() => {
      setMsgIdx(prev => (prev + 1) % messages.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-6">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-slate-700 border-t-blue-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <FiZap className="w-6 h-6 text-blue-400" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <p className="text-slate-300 font-medium">{messages[msgIdx] ?? 'Processing...'}</p>
        <p className="text-xs text-slate-500">This may take a moment</p>
      </div>
      <Progress value={undefined} className="w-64 h-1.5" />
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  // --- Navigation ---
  const [activeSection, setActiveSection] = useState<SectionKey>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleData, setSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // --- Notification ---
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)

  // --- Blog State ---
  const [blogForm, setBlogForm] = useState({ topic: '', audience: 'Marketing Teams', tone: 'Professional', wordCount: '2000' })
  const [blogLoading, setBlogLoading] = useState(false)
  const [blogResult, setBlogResult] = useState<BlogResult | null>(null)
  const [blogError, setBlogError] = useState<string | null>(null)

  // --- Social State ---
  const [socialForm, setSocialForm] = useState({ brief: '', platforms: { linkedin: true, twitter: true, instagram: false, facebook: false }, campaign: '', voice: 'Professional' })
  const [socialLoading, setSocialLoading] = useState(false)
  const [socialResult, setSocialResult] = useState<SocialResult | null>(null)
  const [socialError, setSocialError] = useState<string | null>(null)

  // --- SEO State ---
  const [seoForm, setSeoForm] = useState({ content: '', keywords: '', competitors: '' })
  const [seoLoading, setSeoLoading] = useState(false)
  const [seoResult, setSeoResult] = useState<SeoResult | null>(null)
  const [seoError, setSeoError] = useState<string | null>(null)

  // --- Graphics State ---
  const [graphicForm, setGraphicForm] = useState({ brief: '', type: 'Blog Header', colors: '', style: 'Minimalist' })
  const [graphicLoading, setGraphicLoading] = useState(false)
  const [graphicResult, setGraphicResult] = useState<GraphicResult | null>(null)
  const [graphicImageUrl, setGraphicImageUrl] = useState<string | null>(null)
  const [graphicError, setGraphicError] = useState<string | null>(null)

  // --- Approval Queue ---
  const [approvalQueue, setApprovalQueue] = useState<ApprovalItem[]>([])
  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(null)
  const [approvalFilter, setApprovalFilter] = useState<string>('all')
  const [approvalStatusFilter, setApprovalStatusFilter] = useState<string>('all')
  const [newComment, setNewComment] = useState('')

  // --- Collapsible Research ---
  const [researchOpen, setResearchOpen] = useState(false)

  // --- Copy feedback ---
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)

  // Load sample data
  useEffect(() => {
    if (sampleData) {
      setBlogResult(SAMPLE_BLOG)
      setSocialResult(SAMPLE_SOCIAL)
      setSeoResult(SAMPLE_SEO)
      setGraphicResult(SAMPLE_GRAPHIC)
      setGraphicImageUrl('https://placehold.co/1200x630/1e3a5f/ffffff?text=AI+Analytics+Blog+Header')
      setApprovalQueue(SAMPLE_APPROVAL_QUEUE)
      setBlogForm({ topic: 'AI-driven product analytics trends for B2B SaaS', audience: 'Marketing Teams', tone: 'Thought Leadership', wordCount: '2000' })
      setSocialForm({ brief: 'Create social content about AI analytics trends in B2B SaaS, highlighting 5 key trends and data showing 3.2x faster insights.', platforms: { linkedin: true, twitter: true, instagram: false, facebook: false }, campaign: 'AI Analytics Trends Q1', voice: 'Professional' })
      setSeoForm({ content: 'AI-driven product analytics is transforming B2B SaaS...', keywords: 'AI product analytics, B2B SaaS analytics, predictive analytics', competitors: 'amplitude.com, mixpanel.com' })
      setGraphicForm({ brief: 'Create a modern blog header for an article about AI-driven product analytics in B2B SaaS', type: 'Blog Header', colors: '#1e3a5f, #0ea5e9, #f0f9ff', style: 'Tech-Forward' })
    } else {
      setBlogResult(null)
      setSocialResult(null)
      setSeoResult(null)
      setGraphicResult(null)
      setGraphicImageUrl(null)
      setApprovalQueue([])
      setBlogForm({ topic: '', audience: 'Marketing Teams', tone: 'Professional', wordCount: '2000' })
      setSocialForm({ brief: '', platforms: { linkedin: true, twitter: true, instagram: false, facebook: false }, campaign: '', voice: 'Professional' })
      setSeoForm({ content: '', keywords: '', competitors: '' })
      setGraphicForm({ brief: '', type: 'Blog Header', colors: '', style: 'Minimalist' })
      setBlogError(null)
      setSocialError(null)
      setSeoError(null)
      setGraphicError(null)
    }
  }, [sampleData])

  // --- Copy with feedback ---
  const handleCopy = useCallback((text: string, label: string) => {
    copyToClipboard(text)
    setCopyFeedback(label)
    setTimeout(() => setCopyFeedback(null), 2000)
  }, [])

  // --- Agent call handlers ---
  const handleBlogGenerate = useCallback(async () => {
    if (!blogForm.topic.trim()) return
    setBlogLoading(true)
    setBlogError(null)
    setBlogResult(null)
    setActiveAgentId(BLOG_AGENT_ID)
    try {
      const message = `Write a ${blogForm.wordCount}-word blog post about "${blogForm.topic}" for a ${blogForm.audience} audience in a ${blogForm.tone} tone. Target B2B SaaS readers.`
      const result = await callAIAgent(message, BLOG_AGENT_ID)
      if (result?.success) {
        const parsed = parseAgentResult(result?.response?.result as Record<string, unknown>)
        setBlogResult(parsed as unknown as BlogResult)
      } else {
        setBlogError(result?.error ?? 'Failed to generate blog post. Please try again.')
      }
    } catch (err) {
      setBlogError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setBlogLoading(false)
      setActiveAgentId(null)
    }
  }, [blogForm])

  const handleSocialGenerate = useCallback(async () => {
    if (!socialForm.brief.trim()) return
    setSocialLoading(true)
    setSocialError(null)
    setSocialResult(null)
    setActiveAgentId(SOCIAL_AGENT_ID)
    try {
      const platforms = Object.entries(socialForm.platforms).filter(([, v]) => v).map(([k]) => k).join(', ')
      const message = `Create social media content for ${platforms} platforms. Campaign: "${socialForm.campaign}". Brand voice: ${socialForm.voice}. Content brief: ${socialForm.brief}`
      const result = await callAIAgent(message, SOCIAL_AGENT_ID)
      if (result?.success) {
        const parsed = parseAgentResult(result?.response?.result as Record<string, unknown>)
        setSocialResult(parsed as unknown as SocialResult)
      } else {
        setSocialError(result?.error ?? 'Failed to generate social content. Please try again.')
      }
    } catch (err) {
      setSocialError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setSocialLoading(false)
      setActiveAgentId(null)
    }
  }, [socialForm])

  const handleSeoAnalysis = useCallback(async () => {
    if (!seoForm.content.trim()) return
    setSeoLoading(true)
    setSeoError(null)
    setSeoResult(null)
    setActiveAgentId(SEO_AGENT_ID)
    try {
      const message = `Analyze the following content for SEO optimization. Target keywords: ${seoForm.keywords || 'auto-detect'}. ${seoForm.competitors ? `Competitor URLs: ${seoForm.competitors}` : ''}\n\nContent:\n${seoForm.content}`
      const result = await callAIAgent(message, SEO_AGENT_ID)
      if (result?.success) {
        const parsed = parseAgentResult(result?.response?.result as Record<string, unknown>)
        setSeoResult(parsed as unknown as SeoResult)
      } else {
        setSeoError(result?.error ?? 'Failed to run SEO analysis. Please try again.')
      }
    } catch (err) {
      setSeoError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setSeoLoading(false)
      setActiveAgentId(null)
    }
  }, [seoForm])

  const handleGraphicGenerate = useCallback(async () => {
    if (!graphicForm.brief.trim()) return
    setGraphicLoading(true)
    setGraphicError(null)
    setGraphicResult(null)
    setGraphicImageUrl(null)
    setActiveAgentId(GRAPHIC_AGENT_ID)
    try {
      const message = `Create a ${graphicForm.type} graphic. Style: ${graphicForm.style}. ${graphicForm.colors ? `Brand colors: ${graphicForm.colors}.` : ''} Brief: ${graphicForm.brief}`
      const result = await callAIAgent(message, GRAPHIC_AGENT_ID)
      if (result?.success) {
        const parsed = parseAgentResult(result?.response?.result as Record<string, unknown>)
        setGraphicResult(parsed as unknown as GraphicResult)
        const imageFiles = result?.module_outputs?.artifact_files
        const url = Array.isArray(imageFiles) && imageFiles.length > 0 ? imageFiles[0]?.file_url : null
        setGraphicImageUrl(url ?? null)
      } else {
        setGraphicError(result?.error ?? 'Failed to generate graphic. Please try again.')
      }
    } catch (err) {
      setGraphicError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setGraphicLoading(false)
      setActiveAgentId(null)
    }
  }, [graphicForm])

  // --- Approval Queue actions ---
  const sendToApproval = useCallback((type: ApprovalItem['type'], title: string, content: Record<string, unknown>, imageUrl?: string) => {
    const item: ApprovalItem = {
      id: generateId(),
      type,
      title: title || `${type.charAt(0).toUpperCase() + type.slice(1)} Content`,
      content,
      imageUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
      comments: [],
      approvals: { marketing: false, legal: false, brand: false, executive: false }
    }
    setApprovalQueue(prev => [item, ...prev])
    setNotification({ message: `${type.charAt(0).toUpperCase() + type.slice(1)} content sent to approval queue`, type: 'success' })
  }, [])

  const updateApprovalStatus = useCallback((id: string, status: ApprovalItem['status']) => {
    setApprovalQueue(prev => prev.map(item => item.id === id ? { ...item, status } : item))
    setSelectedApproval(prev => prev?.id === id ? { ...prev, status } : prev)
    setNotification({ message: `Status updated to ${status}`, type: 'info' })
  }, [])

  const updateApprovalCheckbox = useCallback((id: string, dept: keyof ApprovalItem['approvals'], value: boolean) => {
    setApprovalQueue(prev => prev.map(item => item.id === id ? { ...item, approvals: { ...item.approvals, [dept]: value } } : item))
    setSelectedApproval(prev => prev?.id === id ? { ...prev, approvals: { ...prev.approvals, [dept]: value } } : prev)
  }, [])

  const addComment = useCallback((id: string) => {
    if (!newComment.trim()) return
    const comment = { author: 'You', text: newComment.trim(), time: new Date().toISOString() }
    setApprovalQueue(prev => prev.map(item => item.id === id ? { ...item, comments: [...item.comments, comment] } : item))
    setSelectedApproval(prev => prev?.id === id ? { ...prev, comments: [...prev.comments, comment] } : prev)
    setNewComment('')
  }, [newComment])

  const removeFromQueue = useCallback((id: string) => {
    setApprovalQueue(prev => prev.filter(item => item.id !== id))
    if (selectedApproval?.id === id) setSelectedApproval(null)
  }, [selectedApproval])

  // --- Stats ---
  const queueStats = {
    total: approvalQueue.length,
    pending: approvalQueue.filter(i => i.status === 'pending').length,
    approved: approvalQueue.filter(i => i.status === 'approved').length,
    published: approvalQueue.filter(i => i.status === 'published').length,
  }

  const filteredQueue = approvalQueue.filter(item => {
    if (approvalFilter !== 'all' && item.type !== approvalFilter) return false
    if (approvalStatusFilter !== 'all' && item.status !== approvalStatusFilter) return false
    return true
  })

  // ============================================================
  // RENDER SECTIONS
  // ============================================================

  // --- DASHBOARD ---
  function renderDashboard() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Content Operations Overview</h2>
          <p className="text-slate-400 text-sm">Monitor your content pipeline and jump into any workflow</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Content Generated', value: (blogResult ? 1 : 0) + (socialResult ? 1 : 0) + (seoResult ? 1 : 0) + (graphicResult ? 1 : 0), icon: <FiFileText className="w-5 h-5" />, color: 'text-blue-400' },
            { label: 'Pending Approval', value: queueStats.pending, icon: <FiClock className="w-5 h-5" />, color: 'text-yellow-400' },
            { label: 'Approved', value: queueStats.approved, icon: <FiCheckCircle className="w-5 h-5" />, color: 'text-green-400' },
            { label: 'Published', value: queueStats.published, icon: <FiTrendingUp className="w-5 h-5" />, color: 'text-purple-400' },
          ].map((stat, idx) => (
            <Card key={idx} className="bg-slate-800/50 border-slate-700/50 hover:bg-slate-800/80 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className={stat.color}>{stat.icon}</span>
                  <span className="text-3xl font-bold text-white">{stat.value}</span>
                </div>
                <p className="text-sm text-slate-400">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-200">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { key: 'blog' as SectionKey, label: 'Create Blog Post', icon: <FiFileText className="w-4 h-4" />, desc: 'Generate SEO-optimized blog content' },
                { key: 'social' as SectionKey, label: 'Create Social Content', icon: <FiShare2 className="w-4 h-4" />, desc: 'Multi-platform social campaigns' },
                { key: 'seo' as SectionKey, label: 'Run SEO Analysis', icon: <FiSearch className="w-4 h-4" />, desc: 'Analyze & optimize content for search' },
                { key: 'graphics' as SectionKey, label: 'Generate Graphics', icon: <FiImage className="w-4 h-4" />, desc: 'On-brand marketing visuals' },
              ].map((action) => (
                <button
                  key={action.key}
                  onClick={() => setActiveSection(action.key)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/60 transition-colors group text-left"
                >
                  <div className="p-2 rounded-md bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition-colors">{action.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200">{action.label}</p>
                    <p className="text-xs text-slate-500">{action.desc}</p>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-200">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {approvalQueue.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <FiActivity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activity</p>
                  <p className="text-xs mt-1">Generate content to see activity here</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {approvalQueue.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-700/20">
                      <Badge variant="outline" className={`text-xs ${getTypeColor(item.type)}`}>{item.type}</Badge>
                      <span className="text-sm text-slate-300 truncate flex-1">{item.title}</span>
                      <Badge variant="outline" className={`text-xs ${getStatusColor(item.status)}`}>{item.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-200">AI Agents</CardTitle>
            <CardDescription className="text-slate-500 text-xs">Agents powering your content operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AGENTS.map((agent) => (
                <div key={agent.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-700/20 border border-slate-700/40">
                  <div className={`p-2 rounded-md ${activeAgentId === agent.id ? 'bg-green-500/20 text-green-400' : 'bg-slate-600/30 text-slate-400'} transition-colors`}>
                    {agent.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200">{agent.name}</p>
                    <p className="text-xs text-slate-500">{agent.purpose}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // --- BLOG PRODUCTION ---
  function renderBlogProduction() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Blog Production</h2>
          <p className="text-slate-400 text-sm">Generate SEO-optimized blog posts with AI-powered research and writing</p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-200 flex items-center gap-2"><FiEdit className="w-4 h-4 text-blue-400" /> Blog Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Topic / Keyword</Label>
              <Input
                placeholder="e.g., AI-driven product analytics for B2B SaaS"
                value={blogForm.topic}
                onChange={(e) => setBlogForm(prev => ({ ...prev, topic: e.target.value }))}
                className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-slate-300 text-sm">Target Audience</Label>
                <Select value={blogForm.audience} onValueChange={(v) => setBlogForm(prev => ({ ...prev, audience: v }))}>
                  <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['C-Suite', 'Marketing Teams', 'Developers', 'Product Managers', 'General B2B'].map(o => (
                      <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Content Tone</Label>
                <Select value={blogForm.tone} onValueChange={(v) => setBlogForm(prev => ({ ...prev, tone: v }))}>
                  <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['Professional', 'Conversational', 'Technical', 'Thought Leadership'].map(o => (
                      <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Word Count Target</Label>
                <Select value={blogForm.wordCount} onValueChange={(v) => setBlogForm(prev => ({ ...prev, wordCount: v }))}>
                  <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['1500', '2000', '2500'].map(o => (
                      <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o} words</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={handleBlogGenerate}
              disabled={blogLoading || !blogForm.topic.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {blogLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : <><FiZap className="mr-2 w-4 h-4" /> Generate Blog Post</>}
            </Button>
          </CardContent>
        </Card>

        {blogError && (
          <Card className="bg-red-500/5 border-red-500/30">
            <CardContent className="p-4 flex items-center gap-3">
              <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-red-400">{blogError}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleBlogGenerate} className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {blogLoading && (
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardContent className="p-0">
              <LoadingOverlay messages={['Researching your topic...', 'Analyzing competitive landscape...', 'Crafting your blog draft...', 'Optimizing for SEO...', 'Finalizing content...']} />
            </CardContent>
          </Card>
        )}

        {blogResult && !blogLoading && (
          <div className="space-y-4">
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">{blogResult?.title ?? 'Untitled Blog Post'}</h3>

                {blogResult?.meta_description && (
                  <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-4">
                    <p className="text-xs text-blue-400 font-medium mb-1">META DESCRIPTION</p>
                    <p className="text-sm text-slate-300">{blogResult.meta_description}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {blogResult?.target_keywords && blogResult.target_keywords.split(',').map((kw, i) => (
                    <Badge key={i} variant="outline" className="bg-slate-700/30 text-slate-300 border-slate-600 text-xs">{kw.trim()}</Badge>
                  ))}
                  {blogResult?.word_count && (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">{blogResult.word_count} words</Badge>
                  )}
                </div>

                <Separator className="bg-slate-700 mb-4" />

                <div className="prose prose-invert max-w-none">
                  {renderMarkdown(blogResult?.blog_content ?? '')}
                </div>
              </CardContent>
            </Card>

            {blogResult?.research_summary && (
              <Collapsible open={researchOpen} onOpenChange={setResearchOpen}>
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-slate-700/20 transition-colors pb-3">
                      <CardTitle className="text-sm text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-2"><FiSearch className="w-4 h-4 text-blue-400" /> Research Summary</span>
                        {researchOpen ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                      </CardTitle>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      {renderMarkdown(blogResult.research_summary)}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )}

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => sendToApproval('blog', blogResult?.title ?? 'Blog Post', blogResult as unknown as Record<string, unknown>)} className="bg-green-600 hover:bg-green-700 text-white">
                <FiSend className="mr-2 w-4 h-4" /> Send to Approval
              </Button>
              <Button variant="outline" onClick={handleBlogGenerate} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiRefreshCw className="mr-2 w-4 h-4" /> Regenerate
              </Button>
              <Button variant="outline" onClick={() => handleCopy(blogResult?.blog_content ?? '', 'blog')} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiCopy className="mr-2 w-4 h-4" /> {copyFeedback === 'blog' ? 'Copied!' : 'Copy Content'}
              </Button>
            </div>
          </div>
        )}

        {!blogResult && !blogLoading && !blogError && (
          <Card className="bg-slate-800/30 border-slate-700/30 border-dashed">
            <CardContent className="py-16 text-center">
              <FiFileText className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400 mb-1">Ready to create your next blog post</h3>
              <p className="text-sm text-slate-500">Enter a topic above and let our AI agents research and write a complete blog post</p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // --- SOCIAL CONTENT ---
  function renderSocialContent() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Social Content</h2>
          <p className="text-slate-400 text-sm">Generate platform-specific social media content for your campaigns</p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-200 flex items-center gap-2"><FiShare2 className="w-4 h-4 text-purple-400" /> Content Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Content Brief</Label>
              <Textarea
                placeholder="Paste your blog content or describe what social content you need..."
                value={socialForm.brief}
                onChange={(e) => setSocialForm(prev => ({ ...prev, brief: e.target.value }))}
                className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-purple-500 min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300 text-sm mb-2 block">Platforms</Label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'linkedin' as const, label: 'LinkedIn' },
                    { key: 'twitter' as const, label: 'Twitter/X' },
                    { key: 'instagram' as const, label: 'Instagram' },
                    { key: 'facebook' as const, label: 'Facebook' },
                  ].map(p => (
                    <div key={p.key} className="flex items-center gap-2">
                      <Checkbox
                        id={`platform-${p.key}`}
                        checked={socialForm.platforms[p.key]}
                        onCheckedChange={(checked) => setSocialForm(prev => ({ ...prev, platforms: { ...prev.platforms, [p.key]: !!checked } }))}
                        className="border-slate-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                      />
                      <Label htmlFor={`platform-${p.key}`} className="text-sm text-slate-300 cursor-pointer">{p.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Campaign Name</Label>
                <Input
                  placeholder="e.g., Q1 Product Launch"
                  value={socialForm.campaign}
                  onChange={(e) => setSocialForm(prev => ({ ...prev, campaign: e.target.value }))}
                  className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500"
                />
              </div>
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Brand Voice</Label>
              <Select value={socialForm.voice} onValueChange={(v) => setSocialForm(prev => ({ ...prev, voice: v }))}>
                <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 w-full md:w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {['Professional', 'Casual', 'Bold', 'Inspirational'].map(o => (
                    <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleSocialGenerate}
              disabled={socialLoading || !socialForm.brief.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {socialLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : <><FiZap className="mr-2 w-4 h-4" /> Generate Social Content</>}
            </Button>
          </CardContent>
        </Card>

        {socialError && (
          <Card className="bg-red-500/5 border-red-500/30">
            <CardContent className="p-4 flex items-center gap-3">
              <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400 flex-1">{socialError}</p>
              <Button variant="outline" size="sm" onClick={handleSocialGenerate} className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {socialLoading && (
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardContent className="p-0">
              <LoadingOverlay messages={['Analyzing your content brief...', 'Crafting LinkedIn post...', 'Building Twitter thread...', 'Generating engagement strategies...']} />
            </CardContent>
          </Card>
        )}

        {socialResult && !socialLoading && (
          <div className="space-y-4">
            <Tabs defaultValue="linkedin" className="w-full">
              <TabsList className="bg-slate-800 border border-slate-700">
                <TabsTrigger value="linkedin" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-400">LinkedIn</TabsTrigger>
                <TabsTrigger value="twitter" className="data-[state=active]:bg-sky-600 data-[state=active]:text-white text-slate-400">Twitter/X</TabsTrigger>
                <TabsTrigger value="calendar" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white text-slate-400">Calendar</TabsTrigger>
                <TabsTrigger value="tips" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white text-slate-400">Tips</TabsTrigger>
              </TabsList>

              <TabsContent value="linkedin">
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm text-slate-300">LinkedIn Post</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => handleCopy(socialResult?.linkedin_post ?? '', 'linkedin')} className="text-slate-400 hover:text-white">
                        <FiCopy className="w-3 h-3 mr-1" /> {copyFeedback === 'linkedin' ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/50 whitespace-pre-wrap text-sm text-slate-300">
                      {socialResult?.linkedin_post ?? 'No content generated'}
                    </div>
                    {socialResult?.linkedin_hashtags && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {socialResult.linkedin_hashtags.split(/[\s,]+/).filter(Boolean).map((tag, i) => (
                          <Badge key={i} variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">{tag.startsWith('#') ? tag : `#${tag}`}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="twitter">
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm text-slate-300">Twitter/X Thread</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => handleCopy(socialResult?.twitter_thread ?? '', 'twitter')} className="text-slate-400 hover:text-white">
                        <FiCopy className="w-3 h-3 mr-1" /> {copyFeedback === 'twitter' ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {(socialResult?.twitter_thread ?? '').split(/\n\n/).filter(Boolean).map((tweet, i) => (
                        <div key={i} className="p-3 rounded-lg bg-slate-900/50 border border-slate-700/50">
                          <p className="text-sm text-slate-300 whitespace-pre-wrap">{tweet}</p>
                        </div>
                      ))}
                    </div>
                    {socialResult?.twitter_hashtags && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {socialResult.twitter_hashtags.split(/[\s,]+/).filter(Boolean).map((tag, i) => (
                          <Badge key={i} variant="outline" className="bg-sky-500/10 text-sky-400 border-sky-500/20 text-xs">{tag.startsWith('#') ? tag : `#${tag}`}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="calendar">
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-300">Content Calendar Suggestion</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(socialResult?.content_calendar_suggestion ?? 'No calendar suggestion available')}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tips">
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-300">Engagement Tips</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                      {renderMarkdown(socialResult?.engagement_tips ?? 'No tips available')}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => sendToApproval('social', `Social Campaign: ${socialForm.campaign || 'Untitled'}`, socialResult as unknown as Record<string, unknown>)} className="bg-green-600 hover:bg-green-700 text-white">
                <FiSend className="mr-2 w-4 h-4" /> Send to Approval
              </Button>
              <Button variant="outline" onClick={handleSocialGenerate} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiRefreshCw className="mr-2 w-4 h-4" /> Regenerate
              </Button>
              <Button variant="outline" onClick={() => {
                const all = `LINKEDIN:\n${socialResult?.linkedin_post ?? ''}\n\n${socialResult?.linkedin_hashtags ?? ''}\n\nTWITTER:\n${socialResult?.twitter_thread ?? ''}\n\n${socialResult?.twitter_hashtags ?? ''}`
                handleCopy(all, 'all-social')
              }} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiCopy className="mr-2 w-4 h-4" /> {copyFeedback === 'all-social' ? 'Copied!' : 'Copy All'}
              </Button>
            </div>
          </div>
        )}

        {!socialResult && !socialLoading && !socialError && (
          <Card className="bg-slate-800/30 border-slate-700/30 border-dashed">
            <CardContent className="py-16 text-center">
              <FiShare2 className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400 mb-1">Create multi-platform social content</h3>
              <p className="text-sm text-slate-500">Enter a content brief and select platforms to generate targeted social media posts</p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // --- SEO ANALYSIS ---
  function renderSeoAnalysis() {
    const scoreNum = parseInt(seoResult?.seo_score ?? '0', 10)
    const validScore = !isNaN(scoreNum) ? scoreNum : 0

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">SEO Analysis</h2>
          <p className="text-slate-400 text-sm">Analyze content for SEO optimization, keyword gaps, and competitive positioning</p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-200 flex items-center gap-2"><FiTarget className="w-4 h-4 text-emerald-400" /> Analysis Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Content to Analyze</Label>
              <Textarea
                placeholder="Paste your content or article URL..."
                value={seoForm.content}
                onChange={(e) => setSeoForm(prev => ({ ...prev, content: e.target.value }))}
                className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-emerald-500 min-h-[120px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300 text-sm">Target Keywords (comma-separated)</Label>
                <Input
                  placeholder="e.g., AI analytics, B2B SaaS, product-led growth"
                  value={seoForm.keywords}
                  onChange={(e) => setSeoForm(prev => ({ ...prev, keywords: e.target.value }))}
                  className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500"
                />
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Competitor URLs (optional)</Label>
                <Input
                  placeholder="e.g., competitor1.com, competitor2.com"
                  value={seoForm.competitors}
                  onChange={(e) => setSeoForm(prev => ({ ...prev, competitors: e.target.value }))}
                  className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500"
                />
              </div>
            </div>
            <Button
              onClick={handleSeoAnalysis}
              disabled={seoLoading || !seoForm.content.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {seoLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : <><FiSearch className="mr-2 w-4 h-4" /> Run SEO Analysis</>}
            </Button>
          </CardContent>
        </Card>

        {seoError && (
          <Card className="bg-red-500/5 border-red-500/30">
            <CardContent className="p-4 flex items-center gap-3">
              <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400 flex-1">{seoError}</p>
              <Button variant="outline" size="sm" onClick={handleSeoAnalysis} className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {seoLoading && (
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardContent className="p-0">
              <LoadingOverlay messages={['Analyzing content structure...', 'Evaluating keyword density...', 'Scanning competitive landscape...', 'Generating recommendations...']} />
            </CardContent>
          </Card>
        )}

        {seoResult && !seoLoading && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="p-6 text-center">
                  <p className="text-xs text-slate-400 mb-3 font-medium uppercase tracking-wider">SEO Score</p>
                  <ScoreGauge score={validScore} />
                  <p className="text-xs text-slate-500 mt-2">{validScore >= 80 ? 'Excellent' : validScore >= 50 ? 'Needs Improvement' : 'Critical Issues'}</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700/50 lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-slate-300">Keyword Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMarkdown(seoResult?.keyword_analysis ?? 'No keyword analysis available')}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-slate-300">Content Structure Review</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMarkdown(seoResult?.content_structure_review ?? 'No review available')}
                </CardContent>
              </Card>

              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-slate-300">Competitive Gaps</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMarkdown(seoResult?.competitive_gaps ?? 'No competitive analysis available')}
                </CardContent>
              </Card>
            </div>

            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-slate-300">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                  {renderMarkdown(seoResult?.recommendations ?? 'No recommendations available')}
                </div>
              </CardContent>
            </Card>

            {seoResult?.related_keywords && (
              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-slate-300">Related Keywords</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {seoResult.related_keywords.split(',').map((kw, i) => (
                      <Badge key={i} variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs cursor-pointer hover:bg-emerald-500/20 transition-colors">{kw.trim()}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => sendToApproval('seo', 'SEO Analysis Report', seoResult as unknown as Record<string, unknown>)} className="bg-green-600 hover:bg-green-700 text-white">
                <FiSend className="mr-2 w-4 h-4" /> Send to Approval
              </Button>
              <Button variant="outline" onClick={handleSeoAnalysis} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiRefreshCw className="mr-2 w-4 h-4" /> Re-analyze
              </Button>
              <Button variant="outline" onClick={() => {
                const report = `SEO SCORE: ${seoResult?.seo_score ?? 'N/A'}\n\nKEYWORD ANALYSIS:\n${seoResult?.keyword_analysis ?? ''}\n\nCONTENT STRUCTURE:\n${seoResult?.content_structure_review ?? ''}\n\nCOMPETITIVE GAPS:\n${seoResult?.competitive_gaps ?? ''}\n\nRECOMMENDATIONS:\n${seoResult?.recommendations ?? ''}\n\nRELATED KEYWORDS:\n${seoResult?.related_keywords ?? ''}`
                handleCopy(report, 'seo-report')
              }} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiCopy className="mr-2 w-4 h-4" /> {copyFeedback === 'seo-report' ? 'Copied!' : 'Export Report'}
              </Button>
            </div>
          </div>
        )}

        {!seoResult && !seoLoading && !seoError && (
          <Card className="bg-slate-800/30 border-slate-700/30 border-dashed">
            <CardContent className="py-16 text-center">
              <FiSearch className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400 mb-1">Run a comprehensive SEO analysis</h3>
              <p className="text-sm text-slate-500">Paste your content and target keywords to get a detailed SEO report with actionable recommendations</p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // --- BRAND GRAPHICS ---
  function renderBrandGraphics() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Brand Graphics</h2>
          <p className="text-slate-400 text-sm">Generate on-brand marketing visuals for blogs, social media, and more</p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-200 flex items-center gap-2"><FiImage className="w-4 h-4 text-orange-400" /> Design Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Design Brief</Label>
              <Textarea
                placeholder="Describe the graphic you need..."
                value={graphicForm.brief}
                onChange={(e) => setGraphicForm(prev => ({ ...prev, brief: e.target.value }))}
                className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-orange-500 min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-slate-300 text-sm">Graphic Type</Label>
                <Select value={graphicForm.type} onValueChange={(v) => setGraphicForm(prev => ({ ...prev, type: v }))}>
                  <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['Blog Header', 'Social Banner - LinkedIn', 'Social Banner - Twitter', 'Promotional Graphic', 'Email Header', 'Infographic'].map(o => (
                      <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Brand Colors (optional)</Label>
                <Input
                  placeholder="e.g., #1e3a5f, #0ea5e9"
                  value={graphicForm.colors}
                  onChange={(e) => setGraphicForm(prev => ({ ...prev, colors: e.target.value }))}
                  className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500"
                />
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Style Preference</Label>
                <Select value={graphicForm.style} onValueChange={(v) => setGraphicForm(prev => ({ ...prev, style: v }))}>
                  <SelectTrigger className="mt-1 bg-slate-900/50 border-slate-700 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['Minimalist', 'Bold & Modern', 'Corporate', 'Creative', 'Tech-Forward'].map(o => (
                      <SelectItem key={o} value={o} className="text-slate-200 focus:bg-slate-700">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={handleGraphicGenerate}
              disabled={graphicLoading || !graphicForm.brief.trim()}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {graphicLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : <><FiImage className="mr-2 w-4 h-4" /> Generate Graphic</>}
            </Button>
          </CardContent>
        </Card>

        {graphicError && (
          <Card className="bg-red-500/5 border-red-500/30">
            <CardContent className="p-4 flex items-center gap-3">
              <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400 flex-1">{graphicError}</p>
              <Button variant="outline" size="sm" onClick={handleGraphicGenerate} className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                <FiRefreshCw className="w-3 h-3 mr-1" /> Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {graphicLoading && (
          <Card className="bg-slate-800/50 border-slate-700/50">
            <CardContent className="p-0">
              <LoadingOverlay messages={['Analyzing your design brief...', 'Generating visual concept...', 'Rendering your graphic...', 'Applying brand styling...']} />
            </CardContent>
          </Card>
        )}

        {(graphicResult || graphicImageUrl) && !graphicLoading && (
          <div className="space-y-4">
            {graphicImageUrl && (
              <Card className="bg-slate-800/50 border-slate-700/50 overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative bg-slate-900 flex items-center justify-center min-h-[300px]">
                    <img
                      src={graphicImageUrl}
                      alt="Generated graphic"
                      className="max-w-full max-h-[500px] object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {graphicResult?.design_notes && (
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-300">Design Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(graphicResult.design_notes)}
                  </CardContent>
                </Card>
              )}

              {graphicResult?.usage_recommendations && (
                <Card className="bg-slate-800/50 border-slate-700/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-300">Usage Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderMarkdown(graphicResult.usage_recommendations)}
                  </CardContent>
                </Card>
              )}
            </div>

            {graphicResult?.design_description && (
              <Card className="bg-slate-800/50 border-slate-700/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-slate-300">Design Description</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderMarkdown(graphicResult.design_description)}
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => sendToApproval('graphic', `${graphicForm.type} Graphic`, graphicResult as unknown as Record<string, unknown>, graphicImageUrl ?? undefined)} className="bg-green-600 hover:bg-green-700 text-white">
                <FiSend className="mr-2 w-4 h-4" /> Send to Approval
              </Button>
              {graphicImageUrl && (
                <Button variant="outline" asChild className="border-slate-600 text-slate-300 hover:bg-slate-700">
                  <a href={graphicImageUrl} target="_blank" rel="noopener noreferrer" download>
                    <FiDownload className="mr-2 w-4 h-4" /> Download
                  </a>
                </Button>
              )}
              <Button variant="outline" onClick={handleGraphicGenerate} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                <FiRefreshCw className="mr-2 w-4 h-4" /> Regenerate
              </Button>
            </div>
          </div>
        )}

        {!graphicResult && !graphicImageUrl && !graphicLoading && !graphicError && (
          <Card className="bg-slate-800/30 border-slate-700/30 border-dashed">
            <CardContent className="py-16 text-center">
              <FiImage className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400 mb-1">Generate professional marketing graphics</h3>
              <p className="text-sm text-slate-500">Describe your design needs and let AI create on-brand visuals for your campaigns</p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // --- APPROVAL QUEUE ---
  function renderApprovalQueue() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Approval Queue</h2>
          <p className="text-slate-400 text-sm">Review, approve, and manage all generated content</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <FiFilter className="w-4 h-4 text-slate-400" />
            <Select value={approvalFilter} onValueChange={setApprovalFilter}>
              <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200 w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="all" className="text-slate-200 focus:bg-slate-700">All Types</SelectItem>
                <SelectItem value="blog" className="text-slate-200 focus:bg-slate-700">Blog</SelectItem>
                <SelectItem value="social" className="text-slate-200 focus:bg-slate-700">Social</SelectItem>
                <SelectItem value="seo" className="text-slate-200 focus:bg-slate-700">SEO</SelectItem>
                <SelectItem value="graphic" className="text-slate-200 focus:bg-slate-700">Graphic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Select value={approvalStatusFilter} onValueChange={setApprovalStatusFilter}>
            <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-200 w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all" className="text-slate-200 focus:bg-slate-700">All Statuses</SelectItem>
              <SelectItem value="pending" className="text-slate-200 focus:bg-slate-700">Pending</SelectItem>
              <SelectItem value="approved" className="text-slate-200 focus:bg-slate-700">Approved</SelectItem>
              <SelectItem value="revision" className="text-slate-200 focus:bg-slate-700">Needs Revision</SelectItem>
              <SelectItem value="rejected" className="text-slate-200 focus:bg-slate-700">Rejected</SelectItem>
              <SelectItem value="published" className="text-slate-200 focus:bg-slate-700">Published</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="bg-slate-800/50 text-slate-300 border-slate-700">{filteredQueue.length} item{filteredQueue.length !== 1 ? 's' : ''}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className={`space-y-3 ${selectedApproval ? 'lg:col-span-1' : 'lg:col-span-3'}`}>
            {filteredQueue.length === 0 ? (
              <Card className="bg-slate-800/30 border-slate-700/30 border-dashed">
                <CardContent className="py-12 text-center">
                  <FiCheckCircle className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                  <h3 className="text-base font-medium text-slate-400 mb-1">No items in queue</h3>
                  <p className="text-sm text-slate-500">Generate content and send it to approval to see items here</p>
                </CardContent>
              </Card>
            ) : (
              filteredQueue.map((item) => (
                <Card
                  key={item.id}
                  className={`bg-slate-800/50 border-slate-700/50 cursor-pointer hover:bg-slate-800/80 transition-colors ${selectedApproval?.id === item.id ? 'ring-1 ring-blue-500/50' : ''}`}
                  onClick={() => setSelectedApproval(item)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className={`text-xs ${getTypeColor(item.type)}`}>{item.type}</Badge>
                        <Badge variant="outline" className={`text-xs ${getStatusColor(item.status)}`}>{item.status}</Badge>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); removeFromQueue(item.id) }} className="text-slate-500 hover:text-red-400 transition-colors">
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-200 mb-1 truncate">{item.title}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FiClock className="w-3 h-3" />
                      <span>{new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      {item.comments.length > 0 && (
                        <span className="flex items-center gap-1 ml-2"><FiMessageSquare className="w-3 h-3" /> {item.comments.length}</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {selectedApproval && (
            <div className="lg:col-span-2">
              <Card className="bg-slate-800/50 border-slate-700/50 sticky top-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className={`text-xs ${getTypeColor(selectedApproval.type)}`}>{selectedApproval.type}</Badge>
                        <Badge variant="outline" className={`text-xs ${getStatusColor(selectedApproval.status)}`}>{selectedApproval.status}</Badge>
                      </div>
                      <CardTitle className="text-base text-slate-200">{selectedApproval.title}</CardTitle>
                    </div>
                    <button onClick={() => setSelectedApproval(null)} className="text-slate-400 hover:text-white">
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ScrollArea className="h-[200px] rounded-lg bg-slate-900/50 border border-slate-700/50 p-4">
                    {selectedApproval.imageUrl && (
                      <img src={selectedApproval.imageUrl} alt="Graphic preview" className="max-w-full rounded-lg mb-3" />
                    )}
                    <div className="space-y-1">
                      {Object.entries(selectedApproval.content).map(([key, value]) => (
                        <div key={key}>
                          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-0.5">{key.replace(/_/g, ' ')}</p>
                          <div className="text-sm text-slate-300 mb-2">{typeof value === 'string' ? renderMarkdown(value) : <span>{JSON.stringify(value)}</span>}</div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div>
                    <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Department Approvals</p>
                    <div className="grid grid-cols-2 gap-2">
                      {(['marketing', 'legal', 'brand', 'executive'] as const).map(dept => (
                        <div key={dept} className="flex items-center gap-2 p-2 rounded-md bg-slate-700/20">
                          <Checkbox
                            id={`dept-${dept}`}
                            checked={selectedApproval.approvals[dept]}
                            onCheckedChange={(checked) => updateApprovalCheckbox(selectedApproval.id, dept, !!checked)}
                            className="border-slate-600 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                          />
                          <Label htmlFor={`dept-${dept}`} className="text-xs text-slate-300 capitalize cursor-pointer">{dept}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">Comments ({selectedApproval.comments.length})</p>
                    <div className="space-y-2 mb-3 max-h-[120px] overflow-y-auto">
                      {selectedApproval.comments.length === 0 ? (
                        <p className="text-xs text-slate-500">No comments yet</p>
                      ) : (
                        selectedApproval.comments.map((c, i) => (
                          <div key={i} className="p-2 rounded-md bg-slate-700/20 text-xs">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-slate-300">{c.author}</span>
                              <span className="text-slate-500">{new Date(c.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-slate-400">{c.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') addComment(selectedApproval.id) }}
                        className="bg-slate-900/50 border-slate-700 text-slate-200 text-sm placeholder:text-slate-500"
                      />
                      <Button size="sm" onClick={() => addComment(selectedApproval.id)} disabled={!newComment.trim()} className="bg-blue-600 hover:bg-blue-700 text-white">
                        <FiSend className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <Separator className="bg-slate-700" />

                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => updateApprovalStatus(selectedApproval.id, 'approved')} className="bg-green-600 hover:bg-green-700 text-white">
                      <FiCheck className="w-3 h-3 mr-1" /> Approve
                    </Button>
                    <Button size="sm" onClick={() => updateApprovalStatus(selectedApproval.id, 'revision')} className="bg-amber-600 hover:bg-amber-700 text-white">
                      <FiEdit className="w-3 h-3 mr-1" /> Request Revision
                    </Button>
                    <Button size="sm" onClick={() => updateApprovalStatus(selectedApproval.id, 'rejected')} variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                      <FiXCircle className="w-3 h-3 mr-1" /> Reject
                    </Button>
                    <Button size="sm" onClick={() => updateApprovalStatus(selectedApproval.id, 'published')} className="bg-blue-600 hover:bg-blue-700 text-white">
                      <FiTrendingUp className="w-3 h-3 mr-1" /> Publish
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-slate-950 text-slate-200 flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-0 md:w-16'} flex-shrink-0 bg-slate-900/80 border-r border-slate-800 transition-all duration-300 overflow-hidden relative z-20`}>
          <div className="flex flex-col h-screen">
            {/* Sidebar Header */}
            <div className={`p-4 border-b border-slate-800 ${sidebarOpen ? '' : 'md:p-2'}`}>
              {sidebarOpen ? (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
                    <FiZap className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-sm font-bold text-white truncate">Marketing Command Center</h1>
                    <p className="text-xs text-slate-500 truncate">AI Content Ops</p>
                  </div>
                </div>
              ) : (
                <div className="hidden md:flex items-center justify-center">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
                    <FiZap className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}
            </div>

            {/* Nav Items */}
            <nav className="flex-1 py-3 px-2 space-y-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setActiveSection(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left ${activeSection === item.key ? 'bg-blue-600/20 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'} ${!sidebarOpen ? 'md:justify-center md:px-2' : ''}`}
                >
                  {item.icon}
                  {sidebarOpen && <span className="text-sm font-medium truncate">{item.label}</span>}
                  {item.key === 'approval' && queueStats.pending > 0 && sidebarOpen && (
                    <Badge className="ml-auto bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">{queueStats.pending}</Badge>
                  )}
                </button>
              ))}
            </nav>

            {/* Sidebar Footer - Agent Status */}
            {sidebarOpen && (
              <div className="p-3 border-t border-slate-800">
                <p className="text-xs text-slate-500 mb-2 font-medium">Agent Status</p>
                <div className="space-y-1.5">
                  {AGENTS.map((agent) => (
                    <div key={agent.id} className="flex items-center gap-2 text-xs">
                      <div className={`w-1.5 h-1.5 rounded-full ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
                      <span className="text-slate-400 truncate">{agent.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="h-14 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-900/50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                {sidebarOpen ? <FiChevronLeft className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
              </button>
              <div className="hidden sm:block">
                <h2 className="text-sm font-semibold text-slate-200">
                  {NAV_ITEMS.find(i => i.key === activeSection)?.label ?? 'Dashboard'}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-green-400">Agent Active</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleData}
                  onCheckedChange={setSampleData}
                  className="data-[state=checked]:bg-blue-600"
                />
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-6xl mx-auto p-4 md:p-6">
              {notification && (
                <InlineNotification
                  message={notification.message}
                  type={notification.type}
                  onDismiss={() => setNotification(null)}
                />
              )}

              {activeSection === 'dashboard' && renderDashboard()}
              {activeSection === 'blog' && renderBlogProduction()}
              {activeSection === 'social' && renderSocialContent()}
              {activeSection === 'seo' && renderSeoAnalysis()}
              {activeSection === 'graphics' && renderBrandGraphics()}
              {activeSection === 'approval' && renderApprovalQueue()}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
