import AgentDashboard from "@/components/agent-dashboard";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 bg-[radial-gradient(circle_at_top,_#183082,_transparent_45%),radial-gradient(circle_at_bottom,_#150b35,_transparent_35%)] text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 md:px-10 md:py-12">
        <AgentDashboard />
      </div>
    </main>
  );
}
