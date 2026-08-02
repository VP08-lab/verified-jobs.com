import React, { useState } from 'react';
import { 
  Building, Briefcase, Lock, CheckCircle2, CreditCard, ShieldCheck, 
  Plus, Edit3, Trash2, RotateCcw, Eye, Calendar, MapPin, DollarSign, 
  Sparkles, Check, X, ArrowRight, FileText, Download, User, LogOut, RefreshCw, AlertCircle
} from 'lucide-react';
import { Job, EmployerProfile } from '../types';

interface EmployerPortalPageProps {
  jobs: Job[];
  currentEmployer: EmployerProfile | null;
  onEmployerLogin: (employer: EmployerProfile) => void;
  onEmployerLogout: () => void;
  onAddJob: (job: Job) => void;
  onUpdateJob: (job: Job) => void;
  onDeleteJob: (jobId: string) => void;
  onSelectJob: (job: Job) => void;
  onGoToHome: () => void;
  isAdminMode?: boolean;
}

export default function EmployerPortalPage({
  jobs,
  currentEmployer,
  onEmployerLogin,
  onEmployerLogout,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  onSelectJob,
  onGoToHome,
  isAdminMode = false
}: EmployerPortalPageProps) {
  // Auth Mode: 'signin' | 'signup'
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Sign Up Form State
  const [signUpData, setSignUpData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    businessNumber: '',
    industry: 'Healthcare',
    password: ''
  });

  // Sign In Form State
  const [signInData, setSignInData] = useState({
    email: '',
    password: ''
  });

  const [authError, setAuthError] = useState('');

  // Portal View Mode when logged in: 'dashboard' | 'create-job' | 'membership-payment'
  const [viewMode, setViewMode] = useState<'dashboard' | 'create-job' | 'membership-payment'>('dashboard');

  // Membership Payment State ($18.50 CAD + HST)
  const [isProcessingMembershipPayment, setIsProcessingMembershipPayment] = useState(false);
  const [membershipPaymentSuccess, setMembershipPaymentSuccess] = useState<any>(null);

  // Payment Form Input for Membership or Job Posting
  const [paymentForm, setPaymentForm] = useState({
    method: 'credit_card',
    cardNumber: '4500 8820 9144 3012',
    expiry: '08/29',
    cvv: '884',
    cardHolder: 'CORPORATE ACCOUNT'
  });

  // Job Creation Wizard State: Step 1 (Details) -> Step 2 (Published)
  const [postingStep, setPostingStep] = useState<1 | 2>(1);

  const [newJobData, setNewJobData] = useState({
    title: '',
    industry: 'Healthcare',
    city: 'Toronto',
    province: 'Greater Toronto Area',
    jobType: 'Full-time' as const,
    remoteType: 'On-site' as const,
    experience: 'Mid Level' as const,
    salary: '$35.00 - $45.00 / hour',
    isUrgent: true,
    isLMIAAvailable: false,
    requiresPoliceCheck: true,
    description: '',
    requirementsStr: '',
    benefitsStr: ''
  });

  const [isProcessingJobPayment, setIsProcessingJobPayment] = useState(false);
  const [publishedJob, setPublishedJob] = useState<Job | null>(null);
  const [publishedPaymentReceipt, setPublishedPaymentReceipt] = useState<any>(null);

  // Job Editing State inside Dashboard
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // Quick Demo Employer Auto-Fill
  const handleQuickDemoFill = (company: string, email: string) => {
    setSignUpData({
      companyName: company,
      contactName: 'Sarah Jenkins (Hiring Manager)',
      email: email,
      phone: '(416) 555-0199',
      businessNumber: 'BN 849204812 RT0001',
      industry: 'Healthcare',
      password: 'password123'
    });
  };

  // Sign Up Submission
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpData.companyName || !signUpData.email || !signUpData.contactName) {
      setAuthError('Please fill in all required company details.');
      return;
    }
    setAuthError('');

    // Generate new unverified employer profile (requiring 1-time membership payment)
    const newEmp: EmployerProfile = {
      id: 'EMP-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000),
      companyName: signUpData.companyName,
      contactName: signUpData.contactName,
      email: signUpData.email,
      phone: signUpData.phone || '(416) 555-0100',
      businessNumber: signUpData.businessNumber || 'BN 883920192 RT0001',
      industry: signUpData.industry,
      isMembershipPaid: false
    };

    onEmployerLogin(newEmp);
    setViewMode('membership-payment');
  };

  // Sign In Submission
  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInData.email) {
      setAuthError('Please enter your work email address.');
      return;
    }
    setAuthError('');

    // Check if there's existing saved employer matching this email, or create session
    const cached = localStorage.getItem('vjc_current_employer');
    let emp: EmployerProfile;

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.email === signInData.email) {
          emp = parsed;
        } else {
          emp = {
            id: 'EMP-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000),
            companyName: signInData.email.split('@')[0].toUpperCase() + ' Corp',
            contactName: 'Employer Administrator',
            email: signInData.email,
            phone: '(416) 555-0122',
            industry: 'Technology',
            isMembershipPaid: true,
            membershipPaidAt: new Date().toISOString().split('T')[0],
            membershipTxnId: 'TXN-EMP-VERIFIED'
          };
        }
      } catch (err) {
        emp = {
          id: 'EMP-2026-884920',
          companyName: 'Ontario Health Partners',
          contactName: 'Recruitment Officer',
          email: signInData.email,
          phone: '(416) 555-0188',
          industry: 'Healthcare',
          isMembershipPaid: true,
          membershipPaidAt: '2026-07-20',
          membershipTxnId: 'TXN-EMP-884920'
        };
      }
    } else {
      emp = {
        id: 'EMP-2026-884920',
        companyName: 'Ontario Health Partners',
        contactName: 'Recruitment Officer',
        email: signInData.email,
        phone: '(416) 555-0188',
        industry: 'Healthcare',
        isMembershipPaid: true,
        membershipPaidAt: '2026-07-20',
        membershipTxnId: 'TXN-EMP-884920'
      };
    }

    onEmployerLogin(emp);
    if (!emp.isMembershipPaid) {
      setViewMode('membership-payment');
    } else {
      setViewMode('dashboard');
    }
  };

  // Process $18.50 CAD Joining Fee Payment
  const handlePayMembershipFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployer) return;
    setIsProcessingMembershipPayment(true);

    setTimeout(() => {
      const now = new Date();
      const txnId = 'TXN-EMP-' + now.getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
      
      const updatedEmployer: EmployerProfile = {
        ...currentEmployer,
        isMembershipPaid: true,
        membershipPaidAt: now.toISOString().split('T')[0],
        membershipTxnId: txnId
      };

      onEmployerLogin(updatedEmployer);
      setIsProcessingMembershipPayment(false);
      setMembershipPaymentSuccess({
        transactionId: txnId,
        amount: '$18.50 CAD',
        tax: '$2.41 HST (13%)',
        total: '$20.91 CAD',
        date: now.toLocaleString()
      });
      setViewMode('dashboard');
    }, 1200);
  };

  // Publish Verified Job Listing directly
  const handlePublishJobDirectly = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentEmployer) return;
    setIsProcessingJobPayment(true);

    setTimeout(() => {
      const now = new Date();
      const jobTxnId = 'JOB-VERIFIED-' + now.getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
      const newJobId = 'job-emp-' + Date.now();

      // Split requirements & benefits by line or comma
      const reqList = newJobData.requirementsStr
        ? newJobData.requirementsStr.split('\n').filter(r => r.trim().length > 0)
        : ['Valid Ontario credentials or proof of training', 'Clear communication and team collaboration'];

      const benList = newJobData.benefitsStr
        ? newJobData.benefitsStr.split('\n').filter(b => b.trim().length > 0)
        : ['Competitive compensation package', 'Comprehensive medical and dental benefits'];

      // Generate initials for visual logo
      const initials = currentEmployer.companyName
        .split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'CP';

      const createdJob: Job = {
        id: newJobId,
        title: newJobData.title || 'Senior Position',
        company: currentEmployer.companyName,
        logoColor: 'bg-indigo-600 text-white',
        logoText: initials,
        salary: newJobData.salary || '$30.00 - $40.00 / hour',
        city: newJobData.city || 'Toronto',
        province: newJobData.province || 'Greater Toronto Area',
        industry: newJobData.industry || 'Healthcare',
        jobType: newJobData.jobType,
        remoteType: newJobData.remoteType,
        experience: newJobData.experience,
        isUrgent: newJobData.isUrgent,
        isLMIAAvailable: newJobData.isLMIAAvailable,
        isImmigrationFriendly: true,
        requiresPoliceCheck: newJobData.requiresPoliceCheck,
        employerVerificationLevel: 'Premium',
        description: newJobData.description || `Immediate opening at ${currentEmployer.companyName}. We are seeking dedicated candidates to join our Ontario operations. Verified credentials required.`,
        requirements: reqList,
        benefits: benList,
        postedAt: now.toISOString().split('T')[0],
        postedByEmployerId: currentEmployer.id,
        status: 'Active'
      };

      onAddJob(createdJob);
      setIsProcessingJobPayment(false);
      setPublishedJob(createdJob);
      setPublishedPaymentReceipt({
        transactionId: jobTxnId,
        date: now.toLocaleString(),
        jobTitle: createdJob.title
      });
      setPostingStep(2);
    }, 1000);
  };

  // Admin Master Employer profile fallback when in Admin Editor Mode
  const adminEmployer: EmployerProfile = {
    id: 'emp-admin',
    companyName: 'Master Admin Control Hub',
    contactName: 'Site Administrator',
    email: 'admin@verified-jobs.com',
    phone: '1-800-ADMIN-CONTROL',
    industry: 'Government / Administration',
    isMembershipPaid: true,
    membershipPaidAt: 'System Admin'
  };

  const activeEmployer = currentEmployer || (isAdminMode ? adminEmployer : null);

  // Filter jobs for active employer, OR show ALL jobs if in Admin / Editor Mode!
  const employerJobs = isAdminMode
    ? jobs
    : jobs.filter(j => 
        j.postedByEmployerId === activeEmployer?.id || 
        (activeEmployer && j.company.toLowerCase() === activeEmployer.companyName.toLowerCase())
      );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* EDITOR MODE ADMIN BANNER */}
        {isAdminMode && (
          <div className="bg-amber-500 text-slate-950 p-4 rounded-2xl border-2 border-amber-600 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-950 text-amber-400 rounded-xl font-black">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <strong className="text-sm font-black uppercase tracking-wider block">Admin Editor Mode Active — Full System Control</strong>
                <p className="text-xs font-semibold text-slate-900">
                  You have complete administrative authority to view, edit, or <strong>delete any job listing</strong> ({jobs.length} total active & paid posts).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TOP HERO HEADER */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden border border-slate-800">
          <div className="absolute right-0 top-0 -translate-y-12 translate-x-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/30 text-amber-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                <Building className="w-3.5 h-3.5 text-amber-400" />
                <span>ONTARIO EMPLOYERS & RECRUITER HUB</span>
              </div>
              
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Verified Candidate Access & Job Posting
              </h1>
              
              <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
                Connect directly with top job seekers and active candidates across Ontario. One-time <strong>$18.50 CAD</strong> employer registration unlocks direct applicant hiring, talent matching, and job posting.
              </p>
            </div>

            {/* Price Badge Cards */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl flex flex-col justify-center min-w-[150px]">
                <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">1-Time Joining Fee</span>
                <div className="text-xl font-black text-amber-300">$18.50 <span className="text-xs font-semibold text-slate-300">CAD</span></div>
                <span className="text-[10px] text-slate-300">Employer Account Verification</span>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN BODY AREA: IF NOT LOGGED IN & NOT ADMIN -> AUTH MODAL / FORMS */}
        {!activeEmployer ? (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
            {/* Auth Tab Switching Header */}
            <div className="flex border-b border-slate-200 bg-slate-50/70 p-1.5">
              <button
                onClick={() => { setAuthMode('signin'); setAuthError(''); }}
                className={`flex-1 py-3 text-xs sm:text-sm font-extrabold rounded-2xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  authMode === 'signin'
                    ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className="w-4 h-4 text-indigo-600" />
                <span>Employer Sign In</span>
              </button>

              <button
                onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                className={`flex-1 py-3 text-xs sm:text-sm font-extrabold rounded-2xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  authMode === 'signup'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Sign Up ($18.50 CAD 1-Time)</span>
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {/* Error Banner */}
              {authError && (
                <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs font-bold flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {/* SIGN IN FORM */}
              {authMode === 'signin' && (
                <form onSubmit={handleSignInSubmit} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Sign In to Employer Portal</h3>
                    <p className="text-xs text-slate-500">Access your self-serve dashboard to post, edit, or renew job listings.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Work Email Address *</label>
                    <input
                      type="email"
                      required
                      value={signInData.email}
                      onChange={e => setSignInData({ ...signInData, email: e.target.value })}
                      placeholder="e.g. hr@ontariohealth.ca"
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                    <input
                      type="password"
                      required
                      value={signInData.password}
                      onChange={e => setSignInData({ ...signInData, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-slate-900 to-indigo-950 hover:from-slate-800 hover:to-indigo-900 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </button>

                  {/* Demo Quick Sign-in Shortcuts */}
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Instant Demo Logins:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSignInData({ email: 'careers@torontograce.ca', password: 'password123' });
                        }}
                        className="p-2.5 text-left border border-slate-200 rounded-xl hover:bg-slate-50 text-xs cursor-pointer transition-colors"
                      >
                        <strong className="block text-slate-800 font-bold">Toronto Grace Health</strong>
                        <span className="text-[10px] text-slate-500">careers@torontograce.ca</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSignInData({ email: 'recruiting@baystreetcap.ca', password: 'password123' });
                        }}
                        className="p-2.5 text-left border border-slate-200 rounded-xl hover:bg-slate-50 text-xs cursor-pointer transition-colors"
                      >
                        <strong className="block text-slate-800 font-bold">Bay Street Capital</strong>
                        <span className="text-[10px] text-slate-500">recruiting@baystreetcap.ca</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* SIGN UP FORM */}
              {authMode === 'signup' && (
                <form onSubmit={handleSignUpSubmit} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Employer Registration</h3>
                    <p className="text-xs text-slate-500">Register your organization to post jobs and search background-checked candidates.</p>
                  </div>

                  {/* Fee Notification Box */}
                  <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl flex items-start space-x-3 text-amber-900">
                    <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <strong className="block font-bold">1-Time Registration Fee Required ($18.50 CAD)</strong>
                      <p className="text-amber-800 text-[11px] leading-relaxed">
                        To maintain candidate privacy and prevent spam listings, a one-time verification fee of <strong>$18.50 CAD</strong> is required upon account creation.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization Name *</label>
                      <input
                        type="text"
                        required
                        value={signUpData.companyName}
                        onChange={e => setSignUpData({ ...signUpData, companyName: e.target.value })}
                        placeholder="e.g. HealthCare Ontario Inc."
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person Name *</label>
                      <input
                        type="text"
                        required
                        value={signUpData.contactName}
                        onChange={e => setSignUpData({ ...signUpData, contactName: e.target.value })}
                        placeholder="e.g. Jane Doe (HR Director)"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Work Email Address *</label>
                      <input
                        type="email"
                        required
                        value={signUpData.email}
                        onChange={e => setSignUpData({ ...signUpData, email: e.target.value })}
                        placeholder="hr@company.com"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={signUpData.phone}
                        onChange={e => setSignUpData({ ...signUpData, phone: e.target.value })}
                        placeholder="(416) 555-0199"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Business Registration Number (Optional)</label>
                      <input
                        type="text"
                        value={signUpData.businessNumber}
                        onChange={e => setSignUpData({ ...signUpData, businessNumber: e.target.value })}
                        placeholder="BN 123456789 RT0001"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Primary Industry Sector</label>
                      <select
                        value={signUpData.industry}
                        onChange={e => setSignUpData({ ...signUpData, industry: e.target.value })}
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      >
                        {['Healthcare', 'Construction', 'Engineering', 'IT', 'Government', 'Retail', 'Hospitality', 'Warehouse', 'Transportation', 'Finance', 'Education', 'Customer Service'].map(ind => (
                          <option key={ind} value={ind}>{ind}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Create Account Password *</label>
                    <input
                      type="password"
                      required
                      value={signUpData.password}
                      onChange={e => setSignUpData({ ...signUpData, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <span>Proceed to 1-Time Membership Payment ($18.50 CAD)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="pt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Need instant demo values?</span>
                    <button
                      type="button"
                      onClick={() => handleQuickDemoFill('Apex Logistics Ontario', 'hr@apexlogistics.ca')}
                      className="text-indigo-600 font-bold hover:underline cursor-pointer"
                    >
                      ⚡ Auto-Fill Demo Employer
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ) : (

          /* LOGGED IN EMPLOYER AREA OR ADMIN EDITOR MODE */
          <div className="space-y-6">

            {/* EMPLOYER PROFILE HEADER CARD */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-md">
                  {activeEmployer.companyName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-black text-slate-900">{activeEmployer.companyName}</h2>
                    {activeEmployer.isMembershipPaid && (
                      <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{isAdminMode ? 'Master Admin Active' : 'Verified Employer ($18.50 Paid)'}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Contact: <strong className="text-slate-800">{activeEmployer.contactName}</strong> ({activeEmployer.email}) • ID: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-700 font-bold">{activeEmployer.id}</code>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {activeEmployer.isMembershipPaid && (
                  <button
                    onClick={() => { setViewMode('create-job'); setPostingStep(1); }}
                    className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Post New Job</span>
                  </button>
                )}

                <button
                  onClick={() => setViewMode('dashboard')}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    viewMode === 'dashboard'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isAdminMode ? 'Manage All Job Listings' : 'My Dashboard'}
                </button>

                {currentEmployer && (
                  <button
                    onClick={onEmployerLogout}
                    className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </div>

            {/* MEMBERSHIP PAYMENT NEEDED SCREEN */}
            {(!activeEmployer.isMembershipPaid || viewMode === 'membership-payment') && !isAdminMode ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl max-w-2xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                  <div className="inline-flex p-3 bg-amber-100 text-amber-800 rounded-2xl mb-1">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">1-Time Employer Membership Activation</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                    Complete your one-time registration payment of <strong>$18.50 CAD</strong> to activate your employer profile, start posting listings, and access candidate verified badges.
                  </p>
                </div>

                {/* Price Summary Breakdown Box */}
                <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                    <span className="text-slate-300">1-Time Employer Registration Fee:</span>
                    <span className="font-bold">$18.50 CAD</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-white/10">
                    <span className="text-slate-300">Ontario HST (13%):</span>
                    <span className="font-bold">$2.41 CAD</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-black pt-1">
                    <span className="text-amber-300">Total Amount Due:</span>
                    <span className="text-amber-300 text-lg">$20.91 CAD</span>
                  </div>
                </div>

                {/* Simulated Payment Gateway Form */}
                <form onSubmit={handlePayMembershipFee} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cardholder Name *</label>
                    <input
                      type="text"
                      required
                      value={paymentForm.cardHolder}
                      onChange={e => setPaymentForm({ ...paymentForm, cardHolder: e.target.value })}
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Credit / Debit Card Number *</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={paymentForm.cardNumber}
                        onChange={e => setPaymentForm({ ...paymentForm, cardNumber: e.target.value })}
                        className="w-full text-xs p-3 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono font-bold"
                      />
                      <CreditCard className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date *</label>
                      <input
                        type="text"
                        required
                        value={paymentForm.expiry}
                        onChange={e => setPaymentForm({ ...paymentForm, expiry: e.target.value })}
                        placeholder="MM/YY"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Security Code (CVV) *</label>
                      <input
                        type="text"
                        required
                        value={paymentForm.cvv}
                        onChange={e => setPaymentForm({ ...paymentForm, cvv: e.target.value })}
                        placeholder="123"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessingMembershipPayment}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-black shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {isProcessingMembershipPayment ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Card & Activating ($20.91 CAD)...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5 text-emerald-200" />
                        <span>Pay $20.91 CAD & Activate Employer Account</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : viewMode === 'create-job' ? (

              /* JOB CREATION WIZARD MODE: [Create Job Listing] -> [Listing Published] */
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl max-w-4xl mx-auto space-y-6">
                
                {/* WIZARD PROGRESS BAR */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-6 max-w-md mx-auto">
                  {[
                    { step: 1, label: '1. Job Details' },
                    { step: 2, label: '2. Published Live' }
                  ].map((s) => (
                    <div key={s.step} className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                        postingStep === s.step
                          ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300'
                          : postingStep > s.step
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {postingStep > s.step ? <Check className="w-4 h-4" /> : s.step}
                      </div>
                      <span className={`text-xs font-extrabold ${
                        postingStep === s.step ? 'text-indigo-600' : 'text-slate-500'
                      }`}>{s.label}</span>
                    </div>
                  ))}
                </div>

                {/* STEP 1: JOB DETAILS FORM */}
                {postingStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-black text-slate-900">Create Job Listing Details</h3>
                      <p className="text-xs text-slate-500">Provide complete information about the position to attract pre-screened candidates across Ontario.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
                        <input
                          type="text"
                          required
                          value={newJobData.title}
                          onChange={e => setNewJobData({ ...newJobData, title: e.target.value })}
                          placeholder="e.g. Registered Practical Nurse, Financial Analyst, Logistics Coordinator"
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Industry Sector *</label>
                        <select
                          value={newJobData.industry}
                          onChange={e => setNewJobData({ ...newJobData, industry: e.target.value })}
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        >
                          {['Healthcare', 'Construction', 'Engineering', 'IT', 'Government', 'Retail', 'Hospitality', 'Warehouse', 'Transportation', 'Finance', 'Education', 'Customer Service'].map(i => (
                            <option key={i} value={i}>{i}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">City Location *</label>
                        <input
                          type="text"
                          required
                          value={newJobData.city}
                          onChange={e => setNewJobData({ ...newJobData, city: e.target.value })}
                          placeholder="e.g. Toronto, Mississauga, Ottawa"
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Ontario Region *</label>
                        <select
                          value={newJobData.province}
                          onChange={e => setNewJobData({ ...newJobData, province: e.target.value })}
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        >
                          <option value="Greater Toronto Area">Greater Toronto Area</option>
                          <option value="Ottawa & Eastern Ontario">Ottawa & Eastern Ontario</option>
                          <option value="Hamilton, Niagara & Halton">Hamilton, Niagara & Halton</option>
                          <option value="Southwestern Ontario">Southwestern Ontario</option>
                          <option value="Northern Ontario">Northern Ontario</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Salary or Hourly Rate *</label>
                        <input
                          type="text"
                          required
                          value={newJobData.salary}
                          onChange={e => setNewJobData({ ...newJobData, salary: e.target.value })}
                          placeholder="e.g. $35.00 - $45.00 / hour"
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Job Type</label>
                        <select
                          value={newJobData.jobType}
                          onChange={e => setNewJobData({ ...newJobData, jobType: e.target.value as any })}
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        >
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                          <option value="Temporary">Temporary</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Work Setup</label>
                        <select
                          value={newJobData.remoteType}
                          onChange={e => setNewJobData({ ...newJobData, remoteType: e.target.value as any })}
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        >
                          <option value="On-site">On-site</option>
                          <option value="Hybrid">Hybrid</option>
                          <option value="Remote">Remote</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Experience Level</label>
                        <select
                          value={newJobData.experience}
                          onChange={e => setNewJobData({ ...newJobData, experience: e.target.value as any })}
                          className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"
                        >
                          <option value="Entry Level">Entry Level</option>
                          <option value="Mid Level">Mid Level</option>
                          <option value="Senior Level">Senior Level</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newJobData.requiresPoliceCheck}
                          onChange={e => setNewJobData({ ...newJobData, requiresPoliceCheck: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span>Require Criminal Background Check</span>
                      </label>

                      <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newJobData.isUrgent}
                          onChange={e => setNewJobData({ ...newJobData, isUrgent: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span>Mark as Urgent Hiring</span>
                      </label>

                      <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newJobData.isLMIAAvailable}
                          onChange={e => setNewJobData({ ...newJobData, isLMIAAvailable: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span>LMIA Support Available</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Job Description *</label>
                      <textarea
                        rows={4}
                        required
                        value={newJobData.description}
                        onChange={e => setNewJobData({ ...newJobData, description: e.target.value })}
                        placeholder="Detailed role description..."
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Key Requirements (One per line)</label>
                      <textarea
                        rows={3}
                        value={newJobData.requirementsStr}
                        onChange={e => setNewJobData({ ...newJobData, requirementsStr: e.target.value })}
                        placeholder="Valid CNO registration&#10;Minimum 2 years hospital experience"
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                      />
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setViewMode('dashboard')}
                        className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        disabled={isProcessingJobPayment}
                        onClick={() => {
                          if (!newJobData.title || !newJobData.city) {
                            alert('Please provide a job title and city.');
                            return;
                          }
                          handlePublishJobDirectly();
                        }}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-lg transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
                      >
                        {isProcessingJobPayment ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-white" />
                            <span>Publishing Verified Listing...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-white" />
                            <span>Publish Verified Job Listing</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: PUBLISHED SUCCESS */}
                {postingStep === 2 && publishedJob && (
                  <div className="text-center space-y-6 py-4">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-black text-slate-900">Job Listing Successfully Published!</h3>
                      <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                        Your listing for <strong>"{publishedJob.title}"</strong> is now live on verified-jobs.com under Ontario job search results.
                      </p>
                    </div>

                    {/* Receipt/Details Box */}
                    {publishedPaymentReceipt && (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 max-w-md mx-auto text-left space-y-2 text-xs">
                        <div className="flex justify-between text-slate-500 font-mono">
                          <span>Listing Ref Code:</span>
                          <strong className="text-slate-900 font-bold">{publishedPaymentReceipt.transactionId}</strong>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Listing Status:</span>
                          <strong className="text-emerald-700 font-bold">Active & Verified</strong>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>Published Date:</span>
                          <strong className="text-slate-900 font-bold">{publishedPaymentReceipt.date}</strong>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        onClick={() => {
                          setViewMode('dashboard');
                          setPostingStep(1);
                        }}
                        className="w-full sm:w-auto px-6 py-3 bg-slate-900 text-white font-extrabold rounded-xl text-xs hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        Return to Employer Dashboard
                      </button>

                      <button
                        onClick={() => {
                          onGoToHome();
                          onSelectJob(publishedJob);
                        }}
                        className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-extrabold rounded-xl text-xs hover:bg-indigo-700 transition-all cursor-pointer shadow-md flex items-center justify-center space-x-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Live Listing on Portal</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (

              /* MAIN DASHBOARD: SELF-SERVE JOB MANAGEMENT TABLE */
              <div className="space-y-6">

                {/* Metrics Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 font-bold block">Active Posted Listings</span>
                      <strong className="text-2xl font-black text-slate-900">{employerJobs.length}</strong>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 font-bold block">Employer Membership</span>
                      <strong className="text-sm font-black text-emerald-700 uppercase">1-TIME ACTIVE ($18.50 CAD)</strong>
                    </div>
                  </div>
                </div>

                {/* JOB LISTINGS SECTION */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Self-Serve Job Listings Directory</h3>
                      <p className="text-xs text-slate-500">Edit, close, renew, or post new job listings for {currentEmployer.companyName}.</p>
                    </div>

                    <button
                      onClick={() => { setViewMode('create-job'); setPostingStep(1); }}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-1.5 self-start sm:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Post New Job</span>
                    </button>
                  </div>

                  {employerJobs.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
                      <Briefcase className="w-10 h-10 text-slate-400 mx-auto" />
                      <div className="space-y-1">
                        <strong className="text-slate-800 font-bold block text-sm">No Active Jobs Posted Yet</strong>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                          Click below to create your verified job listing for {currentEmployer.companyName}.
                        </p>
                      </div>
                      <button
                        onClick={() => { setViewMode('create-job'); setPostingStep(1); }}
                        className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                      >
                        Create Job Listing
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {employerJobs.map((job) => (
                        <div
                          key={job.id}
                          className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                                {job.company}
                              </span>
                              <h4 className="text-base font-extrabold text-slate-900">{job.title}</h4>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                                job.status === 'Closed'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              }`}>
                                {job.status || 'Active'}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="flex items-center space-x-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span>{job.city}, {job.province}</span>
                              </span>
                              <span>•</span>
                              <span className="font-bold text-slate-700">{job.salary}</span>
                              <span>•</span>
                              <span>Posted {job.postedAt}</span>
                            </p>
                          </div>

                          {/* Controls: Edit, Close/Open, Renew, Delete */}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => onSelectJob(job)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>

                            <button
                              onClick={() => setEditingJob(job)}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => {
                                const newStatus = job.status === 'Closed' ? 'Active' : 'Closed';
                                onUpdateJob({ ...job, status: newStatus });
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1 ${
                                job.status === 'Closed'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {job.status === 'Closed' ? 'Re-open' : 'Close Listing'}
                            </button>

                            <button
                              onClick={() => {
                                setViewMode('create-job');
                                setNewJobData({
                                  title: job.title,
                                  industry: job.industry,
                                  city: job.city,
                                  province: job.province,
                                  jobType: job.jobType,
                                  remoteType: job.remoteType,
                                  experience: job.experience,
                                  salary: job.salary,
                                  isUrgent: job.isUrgent,
                                  isLMIAAvailable: job.isLMIAAvailable,
                                  requiresPoliceCheck: job.requiresPoliceCheck,
                                  description: job.description,
                                  requirementsStr: job.requirements.join('\n'),
                                  benefitsStr: job.benefits.join('\n')
                                });
                                setPostingStep(1);
                              }}
                              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Renew</span>
                            </button>

                            <button
                              onClick={() => {
                                onDeleteJob(job.id);
                              }}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1"
                              title="Delete job listing"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Inline Job Edit Modal for Dashboard */}
      {editingJob && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 relative space-y-4">
            <button
              onClick={() => setEditingJob(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black text-slate-900">Edit Job Listing</h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={editingJob.title}
                  onChange={e => setEditingJob({ ...editingJob, title: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Salary / Hourly Pay</label>
                <input
                  type="text"
                  value={editingJob.salary}
                  onChange={e => setEditingJob({ ...editingJob, salary: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City Location</label>
                <input
                  type="text"
                  value={editingJob.city}
                  onChange={e => setEditingJob({ ...editingJob, city: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingJob.description}
                  onChange={e => setEditingJob({ ...editingJob, description: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setEditingJob(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onUpdateJob(editingJob);
                  setEditingJob(null);
                }}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
