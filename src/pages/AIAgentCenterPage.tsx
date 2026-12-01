import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Globe2,
  Layers,
  Loader2,
  Play,
  ShieldAlert,
  Sparkles,
  Waypoints,
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import { AIAgentState } from '../types/disaster';
import { DemoDataBadge } from '../components/ui/SeverityBadge';

const AGENT_ICONS: Record<string, React.FC<{ className?: string }>> = {
  'agent-image': Cpu,
  'agent-damage': Layers,
  'agent-geo': Globe2,
  'agent-priority': ShieldAlert,
  'agent-response': Waypoints,
};

export const AIAgentCenterPage: React.FC = () => {
  const { agents, runAgentPipeline, isPipelineRunning, setActivePage } = useDisaster();
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id ?? 'agent-image');

  const selectedAgent: AIAgentState =
    agents.find((a) => a.id === selectedAgentId) ?? agents[0];

  const statusBadge = (status: AIAgentState['status']) => {
    switch (status) {
      case 'Running':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/50 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            <Loader2 className="h-3 w-3 animate-spin" />
            RUNNING
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/40 bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300">
            <CheckCircle2 className="h-3 w-3" />
            COMPLETED
          </span>
        );
      case 'Warning':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/40 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
            WARNING
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-navy-600 bg-navy-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
            IDLE
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-teal-400" />
            <h2 className="text-base font-bold text-white">
              Multi-Agent Disaster Assessment Orchestration
            </h2>
            <DemoDataBadge label="DEMO ORCHESTRATOR" />
          </div>
          <p className="text-xs text-slate-400">
            Five autonomous specialist agents collaborate sequentially from raw satellite/drone
            pixels to prioritized emergency dispatch routes.
          </p>
        </div>

        <button
          type="button"
          onClick={runAgentPipeline}
          disabled={isPipelineRunning}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-sky-500 px-4 py-2.5 text-xs font-bold text-navy-950 shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPipelineRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Executing 5-Agent Cycle...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Trigger Full Agentic Workflow
            </>
          )}
        </button>
      </div>

      {/* Visual Workflow Pipeline */}
      <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Agent Collaboration Workflow</h3>
            <p className="text-xs text-slate-400">
              Click any node in the pipeline to inspect its handoff inputs, outputs &amp; reasoning
            </p>
          </div>
          <span className="font-mono text-[11px] text-teal-300">
            STAGE 1 → STAGE 5 PIPELINE
          </span>
        </div>

        <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          {agents.map((agent, index) => {
            const Icon = AGENT_ICONS[agent.id] ?? Bot;
            const isSelected = selectedAgent.id === agent.id;
            const isRunning = agent.status === 'Running';
            return (
              <React.Fragment key={agent.id}>
                <button
                  type="button"
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`flex flex-1 flex-col rounded-xl border p-3.5 text-left transition ${
                    isRunning
                      ? 'border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10'
                      : isSelected
                        ? 'border-teal-400 bg-teal-500/10'
                        : 'border-navy-700 bg-navy-950/70 hover:border-navy-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-slate-400">
                      STEP 0{agent.order}
                    </span>
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                        isRunning
                          ? 'bg-sky-500/25 text-sky-300'
                          : 'bg-navy-800 text-teal-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-bold text-white">{agent.name}</div>
                  <div className="mt-1 text-[11px] text-slate-400">{agent.shortName}</div>
                  <div className="mt-3 flex items-center justify-between">
                    {statusBadge(agent.status)}
                    <span className="font-mono text-[10px] text-slate-400">
                      {agent.latencyMs}ms
                    </span>
                  </div>
                </button>

                {index < agents.length - 1 && (
                  <div className="flex items-center justify-center text-slate-500">
                    <ArrowRight
                      className={`h-4 w-4 rotate-90 lg:rotate-0 ${
                        isRunning ? 'animate-pulse text-sky-400' : 'text-teal-500/60'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Agent Deep Dive + All 5 Agent Cards */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Selected Agent Inspector */}
        <div className="rounded-2xl border border-teal-500/40 bg-navy-900/95 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-teal-400">
              AGENT 0{selectedAgent.order} INSPECTOR
            </span>
            {statusBadge(selectedAgent.status)}
          </div>
          <h3 className="mt-2 text-base font-bold text-white">{selectedAgent.name}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{selectedAgent.role}</p>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-navy-700 bg-navy-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active Task
              </div>
              <p className="mt-1 text-xs text-slate-100">{selectedAgent.currentTask}</p>
            </div>

            <div className="rounded-xl border border-navy-700 bg-navy-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Agent Result (DEMO DATA)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-teal-200">
                {selectedAgent.resultSummary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-navy-700 bg-navy-950 p-3">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Inputs</div>
                <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                  {selectedAgent.inputs.map((inp) => (
                    <li key={inp}>• {inp}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-navy-700 bg-navy-950 p-3">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Outputs</div>
                <ul className="mt-1.5 space-y-1 text-[11px] text-sky-300">
                  {selectedAgent.outputs.map((out) => (
                    <li key={out}>• {out}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs">
              <span className="text-slate-400">Model Confidence</span>
              <span className="font-mono font-bold text-teal-300">
                {Math.round(selectedAgent.confidence * 100)}%
              </span>
            </div>

            {selectedAgent.id === 'agent-response' && (
              <button
                type="button"
                onClick={() => setActivePage('rescue-planning')}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-3 py-2 text-xs font-bold text-navy-950 transition hover:bg-teal-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                View Generated Dispatch Plans
              </button>
            )}
          </div>
        </div>

        {/* All 5 Specialized Agent Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-2">
          {agents.map((agent) => {
            const Icon = AGENT_ICONS[agent.id] ?? Bot;
            const isSelected = selectedAgent.id === agent.id;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-teal-500/60 bg-navy-900'
                    : 'border-navy-700/80 bg-navy-900/80 hover:border-navy-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{agent.name}</h4>
                      <span className="font-mono text-[10px] text-slate-400">
                        Confidence {Math.round(agent.confidence * 100)}% · {agent.latencyMs}ms
                      </span>
                    </div>
                  </div>
                  {statusBadge(agent.status)}
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-slate-500">
                      Current Task:
                    </span>
                    <p className="mt-0.5 text-slate-300">{agent.currentTask}</p>
                  </div>
                  <div className="rounded-lg bg-navy-950/80 p-2.5">
                    <span className="text-[10px] font-semibold uppercase text-orange-300">
                      Result (DEMO DATA):
                    </span>
                    <p className="mt-0.5 text-slate-200">{agent.resultSummary}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
