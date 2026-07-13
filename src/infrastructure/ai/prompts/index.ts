import { PROMPT_VERSION } from "@/domain/schemas/interview";

/**
 * Central prompt catalog — Phase 6 activates interview prompts.
 * Generation, scoring, and search prompts are reserved for later phases.
 */

export {
  INTERVIEW_SYSTEM_PROMPT,
  JSON_REPAIR_SYSTEM_PROMPT,
  INTERVIEW_QUESTION_BANK,
} from "./interview-prompts";
export { PromptManager, promptManager } from "./prompt-manager";

export const PROMPT_CATALOG = {
  interview: "interview_system",
  jsonRepair: "json_repair",
  ideaDiscovery: "idea_discovery",
  missingInformation: "missing_information",
  clarification: "clarification",
  problemDiscovery: "problem_discovery",
  personaDiscovery: "persona_discovery",
  mvpDiscovery: "mvp_discovery",
  riskDiscovery: "risk_discovery",
  technicalFeasibility: "technical_feasibility",
  businessPotential: "business_potential",
  conversationSummary: "conversation_summary",
} as const;

/** Phase 7+ prompts — exported as versioned strings, not wired yet. */
export const FUTURE_PROMPTS = {
  ideaDiscovery: `You discover the core idea behind a voice capture. Version ${PROMPT_VERSION}.`,
  missingInformation: `You identify missing information slots before generation. Version ${PROMPT_VERSION}.`,
  clarification: `You ask one clarifying question when ambiguity remains. Version ${PROMPT_VERSION}.`,
  problemDiscovery: `You explore the problem space without summarizing. Version ${PROMPT_VERSION}.`,
  personaDiscovery: `You identify who experiences the problem and in what context. Version ${PROMPT_VERSION}.`,
  mvpDiscovery: `You define the smallest valuable MVP. Version ${PROMPT_VERSION}.`,
  riskDiscovery: `You surface risks, constraints, and failure modes. Version ${PROMPT_VERSION}.`,
  technicalFeasibility: `You assess build complexity and dependencies. Version ${PROMPT_VERSION}.`,
  businessPotential: `You evaluate monetization and market upside. Version ${PROMPT_VERSION}.`,
  conversationSummary: `You summarize interview outcomes for downstream generation. Version ${PROMPT_VERSION}.`,
} as const;
