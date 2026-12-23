"use client";
import { useAuth } from "@clerk/nextjs";
import { SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import UploadZone from "@/components/UploadZone";
import SampleContractDropdown from "@/components/SampleContractDropdown";
import Flow from "@/components/Flow";
import Faq from "@/components/Faq";
import Play from "@/components/Play";

export default function HomePage() {
  const { isSignedIn } = useAuth();

  return (
    <main className="min-h-screen">
      <nav className="topbar">
        <div className="topbar-inner">
          <span className="brand flex items-center gap-2"><img src="/logo.svg" alt="" width={28} height={28} />LexAI</span>
          <div className="row">
            {!isSignedIn ? (
              <>
                <SignInButton mode="modal"><button className="btn">Sign in</button></SignInButton>
                <Link href="/sign-up" className="btn btn-primary">Create account</Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" className="link small">Dashboard</Link>
                <UserButton />
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-[62rem] px-5 py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <h1 className="text-4xl sm:text-5xl !leading-[1.12] font-semibold text-balance">Know what you are signing before you sign it.</h1>
            <p className="muted mt-4 text-lg max-w-md">
              LexAI reads a contract, marks the risky clauses, checks them against the Indian
              Contract Act, and drafts replacement wording you can export to Word.
            </p>
            <div className="mt-8">{isSignedIn ? <UploadZone /> : <SampleContractDropdown />}</div>
            {!isSignedIn && (
              <p className="small muted mt-4">
                To upload your own PDF, <Link href="/sign-up" className="link">create a free account</Link>.
              </p>
            )}
          </div>

          <figure className="card lg:sticky lg:top-24">
            <p className="small muted mb-3">Clause 4, sample employment agreement</p>
            <p className="doc">
              Employee shall not{" "}
              <del className="redline">join or work for any competing company anywhere in India for twenty-four (24) months after termination</del>{" "}
              <ins className="redline">solicit the Company&apos;s clients or staff for twelve (12) months after termination</ins>.
            </p>
            <figcaption className="mt-4 pt-4 border-t border-[var(--line)] small">
              <span className="tag tag-high">High risk</span>
              <span className="ml-2">A non-compete after employment is void under Section 27 of the Indian Contract Act, 1872.</span>
              <span className="block muted mt-2">Illustration of a redline. Your results come from your own document.</span>
            </figcaption>
          </figure>
        </div>

        <Flow />
        <Play className="mt-24">
        <dl className="border-t border-[var(--line)]">
          {[
            ["Side-by-side redlines", "Compare your wording with the proposed wording, edit it, then accept it into the full text."],
            ["Indian Contract Act audit", "Sections 27 and 28, unilateral arbitrator appointment, and stamp duty omissions."],
            ["Standard clause checklist", "18 items, including liability caps, indemnity, force majeure, dispute seat and data protection."],
            ["Word export", "Download the negotiated agreement as a .docx with revisions and a summary."],
          ].map(([term, desc], i) => (
            <div key={term} style={{ "--d": `${i * 110}ms` } as React.CSSProperties} className="m-rise grid sm:grid-cols-[16rem_1fr] gap-1 sm:gap-6 py-5 border-b border-[var(--line)]">
              <dt className="serif font-semibold text-lg">{term}</dt>
              <dd className="muted max-w-xl">{desc}</dd>
            </div>
          ))}
        </dl>
        </Play>

        <Faq />

        <footer className="mt-20 border-t border-[var(--line)] pt-6 flex flex-wrap justify-between gap-3 small muted">
          <span className="row"><img src="/logo.svg" alt="" width={20} height={20} /> LexAI is a review aid, not legal advice.</span>
          <span>Built with Next.js, Gemini and Supabase</span>
        </footer>
      </div>
    </main>
  );
}
